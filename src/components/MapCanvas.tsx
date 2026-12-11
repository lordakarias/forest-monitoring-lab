import { useEffect, useMemo, useRef, useState } from 'react';
import { CLASSES } from '../lib/classes';
import { H, W } from '../lib/landscape';
import { useLab, type LayerId } from '../state/LabContext';
import { paintLayer } from './colors';

const LAYERS: { id: LayerId; label: string }[] = [
  { id: 'reference', label: 'High-res view (what interpreters see)' },
  { id: 'mosaic', label: 'Mosaic (your satellite composite)' },
  { id: 'map', label: 'Land cover map (the classification)' },
];

/**
 * The map in the middle of the screen.
 * It paints the chosen layer into a small off-screen image (240 × 160 cells), scales it up,
 * then draws the points for the current step on top.
 */
export function MapCanvas() {
  const lab = useLab();
  const { d, s, step, layer, setLayer, selected, setSelected, highlight } = lab;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 720, h: 480 });
  const [readout, setReadout] = useState('Move over the map');

  // The base image only changes when its inputs change, so build it in a useMemo.
  const base = useMemo(() => {
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const ctx = off.getContext('2d')!;
    const img = ctx.createImageData(W, H);
    paintLayer(img, layer, d.land, d.cls.map, d.mosaic, s.season, s.cloudMask);
    ctx.putImageData(img, 0, 0);
    return off;
  }, [layer, d.land, d.cls, d.mosaic, s.season, s.cloudMask]);

  // Keep the canvas sharp when the window is resized.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const ro = new ResizeObserver(() => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      setSize({ w: Math.round(r.width * dpr), h: Math.round(r.height * dpr) });
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // Which points to draw for this step.
  const showSamples = ['design', 'interpret', 'matrix'].includes(step);
  const showTraining = step === 'classify';

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    cv.width = size.w; cv.height = size.h;
    const ctx = cv.getContext('2d')!;
    ctx.imageSmoothingEnabled = layer !== 'map';
    ctx.drawImage(base, 0, 0, size.w, size.h);
    const sx = size.w / W, sy = size.h / H;
    const cx = (i: number) => ((i % W) + 0.5) * sx;
    const cy = (i: number) => (Math.floor(i / W) + 0.5) * sy;
    const r = Math.max(2.4, sx * 1.15);

    if (showTraining) {
      for (const p of d.cls.train) {
        ctx.beginPath(); ctx.arc(cx(p.i), cy(p.i), r, 0, 7);
        ctx.fillStyle = CLASSES[p.c].color; ctx.fill();
        ctx.lineWidth = Math.max(1, r * 0.45); ctx.strokeStyle = '#fff'; ctx.stroke();
      }
    }
    if (showSamples) {
      if (step === 'matrix' && highlight) { ctx.fillStyle = 'rgba(10,14,12,.45)'; ctx.fillRect(0, 0, size.w, size.h); }
      d.samples.forEach((p, k) => {
        const ref = d.refs[k];
        const inCell = highlight && p.mapClass === highlight[0] && ref === highlight[1];
        if (step === 'matrix' && highlight && !inCell) return;
        const color = step === 'design' ? CLASSES[p.mapClass].color : CLASSES[ref].color;
        const rr = inCell ? r * 1.6 : r * 0.85;
        ctx.beginPath(); ctx.arc(cx(p.i), cy(p.i), rr, 0, 7);
        ctx.fillStyle = color; ctx.fill();
        const wrong = step !== 'design' && ref !== p.mapClass;
        ctx.lineWidth = Math.max(1, rr * 0.4);
        ctx.strokeStyle = step === 'matrix' && wrong ? '#ff4d4d' : lab.manual[p.i] !== undefined ? '#ffd84f' : '#ffffff';
        ctx.stroke();
      });
      const sel = d.samples.find(p => p.id === selected);
      if (sel && step === 'interpret') {
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd84f';
        ctx.beginPath(); ctx.arc(cx(sel.i), cy(sel.i), r * 3, 0, 7); ctx.stroke();
      }
    }
  }, [base, size, showSamples, showTraining, step, d.samples, d.refs, d.cls, highlight, selected, layer, lab.manual]);

  const cellAt = (e: React.MouseEvent) => {
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * W);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * H);
    return x >= 0 && y >= 0 && x < W && y < H ? { x, y, i: y * W + x } : null;
  };

  const onMove = (e: React.MouseEvent) => {
    const c = cellAt(e);
    if (!c) return;
    const mapped = CLASSES[d.cls.map[c.i]].name;
    setReadout(`${c.x * 100} m, ${c.y * 100} m · map says ${mapped}`);
  };

  // Click near a sample point to open it (Interpretation step).
  const onClick = (e: React.MouseEvent) => {
    const c = cellAt(e);
    if (!c || !showSamples) return;
    let best: number | null = null, bestD = 4;
    for (const p of d.samples) {
      const dist = Math.hypot((p.i % W) - c.x, Math.floor(p.i / W) - c.y);
      if (dist < bestD) { bestD = dist; best = p.id; }
    }
    if (best !== null) { setSelected(best); if (step !== 'interpret') lab.go('interpret'); }
  };

  return (
    <section className="stage" aria-label="Map">
      <div className="stagebar">
        <span className="rtype">Simulated area · 24 × 16 km</span>
        <span className="grow" />
        <label htmlFor="layer" className="rtype muted">Layer</label>
        <select id="layer" value={layer} onChange={e => setLayer(e.target.value as LayerId)}>
          {LAYERS.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
      </div>
      <div className="mapwrap" ref={boxRef}>
        <canvas
          ref={canvasRef}
          onMouseMove={onMove}
          onMouseLeave={() => setReadout('Move over the map')}
          onClick={onClick}
          aria-label="Map of the simulated area"
          style={{ cursor: showSamples ? 'pointer' : 'crosshair' }}
        />
        <div className="readout">{readout}</div>
        <div className="scale" aria-hidden="true">5 km<i /></div>
        <Legend />
      </div>
    </section>
  );
}

function Legend() {
  const { layer, step, s } = useLab();
  if (layer === 'map' || ((step === 'interpret' || step === 'matrix') && layer !== 'mosaic')) {
    return (
      <div className="legend">
        {CLASSES.map(c => <div key={c.id} className="row"><span className="sw" style={{ background: c.color }} />{c.name}</div>)}
        {step === 'matrix' && <div className="row"><span className="sw ring-red" />Map ≠ interpreter</div>}
        {step === 'interpret' && <div className="row"><span className="sw ring-gold" />Labelled by you</div>}
      </div>
    );
  }
  if (layer === 'mosaic') {
    return (
      <div className="legend">
        <div>Natural colour</div>
        <div className="row"><span className="sw" style={{ background: s.cloudMask ? '#3a3a40' : '#eceef0' }} />{s.cloudMask ? 'No clear view (masked)' : 'Cloud left in the mosaic'}</div>
      </div>
    );
  }
  return null;
}
