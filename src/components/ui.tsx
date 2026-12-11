import type { ReactNode } from 'react';

/** Format a number with thousands separators. */
export const fmt = (v: number, digits = 0) =>
  Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '–';
/** Format a share (0–1) as a percentage. */
export const pct = (v: number, digits = 0) => (Number.isFinite(v) ? fmt(v * 100, digits) + '%' : '–');

interface SliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  show?: (v: number) => string;
  hint?: string;
}

/** A labelled range slider. The label and the shown value stay in sync with `value`. */
export function Slider({ id, label, value, min, max, step, onChange, show, hint }: SliderProps) {
  return (
    <div className="field">
      <label htmlFor={id}>
        <span>{label}</span>
        <output htmlFor={id}>{show ? show(value) : value}</output>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

interface SegmentedProps<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}

/** A row of buttons where exactly one is pressed. Generic: works for strings and numbers. */
export function Segmented<T extends string | number>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="seg" role="group" aria-label={label}>
        {options.map(o => (
          <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A small number card. `tone` colours the value: good, warn or neutral. */
export function Tile({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: string; tone?: 'good' | 'warn' }) {
  return (
    <div className={'tile ' + (tone ?? '')}>
      <div className="tile-k">{label}</div>
      <div className="tile-v">{value}</div>
      {sub && <div className="tile-s">{sub}</div>}
    </div>
  );
}

/** A coloured square for a class. */
export const Swatch = ({ color }: { color: string }) => <span className="sw" style={{ background: color }} aria-hidden="true" />;

/** A highlighted sentence that explains the current result. */
export const Say = ({ children }: { children: ReactNode }) => <p className="say">{children}</p>;
