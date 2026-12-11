import { SEASONS, type Season } from '../lib/mosaic';
import { useLab } from '../state/LabContext';
import { fmt, pct, Say, Segmented, Tile } from '../components/ui';
import { LINKS, type StepDef } from './types';

function Controls() {
  const { s, set, flag } = useLab();
  return (
    <div className="controls">
      <h3>Mosaic settings</h3>
      <Segmented<Season>
        label="Dates"
        value={s.season}
        options={(Object.keys(SEASONS) as Season[]).map(k => ({ value: k, label: SEASONS[k].label }))}
        onChange={v => { set({ season: v }); if (v === 'wet') flag('wetTried'); }}
      />
      <p className="muted small">{SEASONS[s.season].ethiopia}</p>
      <label className="check">
        <input type="checkbox" checked={s.cloudMask} onChange={e => { set({ cloudMask: e.target.checked }); if (!e.target.checked) flag('maskOff'); }} />
        Mask clouds and shadows
      </label>
    </div>
  );
}

function Results() {
  const { d, s } = useLab();
  const share = d.mosaic.problemShare;
  return (
    <div className="results">
      <h2>Your mosaic</h2>
      <div className="tiles">
        <Tile label="Period" value={SEASONS[s.season].label} sub={SEASONS[s.season].ethiopia} />
        <Tile label="Area with no clear view" value={pct(share, 1)} sub={fmt(d.mosaic.problemHa) + ' ha'} tone={share > 0.02 ? 'warn' : 'good'} />
        <Tile label="Cloud masking" value={s.cloudMask ? 'On' : 'Off'} />
      </div>
      <Say>
        {share < 0.005
          ? <><b>Clean mosaic.</b> Almost every pixel had at least one clear view. The classification can use the whole area.</>
          : s.cloudMask
            ? <><b>{pct(share, 1)} has no clear view</b> (grey). The classifier will guess there, so the map gets worse. Try the dry season or the whole year.</>
            : <><b>Clouds stay in the mosaic</b> (white). The classifier will read clouds as land. Turn masking back on.</>}
      </Say>
      <p className="muted small">The mosaic's errors don't stop at this step: watch how the map in the next step gets worse when the mosaic has gaps.</p>
    </div>
  );
}

export const mosaic: StepDef = {
  id: 'mosaic',
  n: 1,
  title: 'Mosaic',
  short: 'One cloud-free image',
  output: 'Mosaic image',
  guide: {
    tagline: 'Many satellite scenes become one clean picture',
    plain: [
      'A satellite passes every few days, but clouds hide the ground in many scenes. A <b>mosaic</b> (composite) combines all the scenes of a period. For each pixel it drops the cloudy views and keeps a typical clear value, such as the median.',
      'The <b>period</b> matters. In Kiremt (June–September) many pixels are cloudy in every scene, so some have no clear view at all. The dry season (Bega) gives clean mosaics, but trees that lose their leaves can look like bare land.',
    ],
    tools: [
      { name: 'SEPAL · Optical mosaic recipe', detail: 'Panels: AOI (area), DAT (dates), SRC (Landsat, Sentinel-2), SCN (scenes), CMP (composite: cloud masking, median or medoid).' },
      { name: 'SEPAL · Radar mosaic recipe', detail: 'Sentinel-1 sees through clouds. Useful where optical mosaics have gaps.' },
    ],
    watch: 'Don\'t mix seasons between two dates you want to compare: a dry-season and a wet-season mosaic look different even where nothing changed (FAO white paper, Section 1.2).',
    links: [LINKS.sepalWorkflows, LINKS.faoPaper],
    video: { ep: 2, title: 'Optical mosaic: from many scenes to one cloud-free image', min: 8 },
  },
  tasks: [
    { label: 'Try the rainy season and look at the grey gaps', done: l => !!l.flags.wetTried },
    { label: 'Turn cloud masking off and see the clouds stay', done: l => !!l.flags.maskOff },
    { label: 'Go back to a clean mosaic (under 1% with no view)', done: l => !!l.flags.wetTried && l.d.mosaic.problemShare < 0.01 && l.s.cloudMask },
  ],
  quiz: [
    {
      q: 'Why does a Kiremt mosaic have gaps?',
      options: ['Satellites stop flying in the rainy season', 'Some pixels are cloudy in every scene of the period', 'The median does not work in rainy months'],
      answer: 1,
      why: 'If a pixel is never seen clearly, the mosaic has nothing to show there.',
    },
    {
      q: 'You turn cloud masking off. What happens?',
      options: ['Clouds stay in the image and can be classified as land', 'The mosaic becomes sharper', 'Nothing'],
      answer: 0,
      why: 'Without masking, cloudy values go into the composite and the classifier reads them as land cover.',
    },
  ],
  Controls,
  Results,
};
