import {TOTAL_HA} from '../lib/landscape';
import {useLab} from '../state/LabContext';
import type { StepDef } from '../steps/types';
import { CLASSES } from '../lib/classes';
import { Swatch } from '../components/ui';

function StatTile(props:{label: string; value:number; unit:string}){
    return (
        <div>
            <p>{props.label}</p>
            <p><b>{props.value.toLocaleString()} {props.unit}</b></p>
        </div>
    )
}



export function Controls(){
    return (
        <div className="controls">
             <h3>Pre-analysis</h3>
             <p className="muted">No setting yet</p>
        </div>
    )
   
}

export function Results(){
    const {d} = useLab();
    const forestHa = d.mapCells[0];
    const share = Math.round((forestHa / TOTAL_HA) * 100);
    return(
        <div className="results">
            <h2>Pre-analysis</h2>
            <StatTile label="Total area" value={TOTAL_HA} unit="ha" />
            <StatTile label="Forest on the map" value={forestHa} unit="ha" />
            <StatTile label="Share of forest" value={share} unit="%" />

            <table>
                <thead>
                    <tr>
                        <th>Class</th>
                        <th>Map area (ha)</th>
                        <th>Share</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        CLASSES.map(c=> 
                                    <tr key={c.id}>
                                        <td><Swatch color={c.color} />{c.name}</td>
                                        <td>{d.mapCells[c.id].toLocaleString()}</td>
                                        <td>{Math.round((d.mapCells[c.id] / TOTAL_HA) * 100)} %</td>
                                    </tr> 
                                )
                    }

                </tbody>
            </table>
        </div>
    )
}

export const esbaePre: StepDef = {
  id: 'esbaePre',
  n: 1,
  title: 'Pre-analysis',
  short: 'A first look at the map',
  output: 'A first idea of forest area',
  guide: {
    tagline: 'A rough guess, only to plan the work',
    plain: [
      'Notebook 01 looks at an <b>existing map</b> to get a first idea of how much forest there is.',
      'Every map has errors, so these numbers are <b>not the answer</b>. They are only used to plan how many sample points we need.',
      'The real area, with its margin of error, comes at the end, from points that people interpret.',
    ],
    tools: [{ name: 'SEPAL JupyterLab', detail: 'Notebook 01_pre-analysis.ipynb in sepal-contrib/eSBAE_notebooks.' }],
    watch: 'Do not report the map numbers from this step as your result. They carry all the map errors.',
    links: [{ label: 'SEPAL docs: eSBAE', url: 'https://docs.sepal.io/en/latest/workflows/eSBAE.html' }],
  },
  tasks: [
    { label: 'Open the Pre-analysis step', done: l => !!l.visited.esbaePre }    
  ],
  quiz: [],
  Controls,
  Results,
};