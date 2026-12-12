// A knob that clicks into set positions. Click or drag up to turn it up, or use the arrow keys.
import { useRef } from 'react';

export default function Knob({ options, value, onChange, label, format = String }) {
  const index = Math.max(0, options.indexOf(value));
  const last = options.length - 1;
  const angle = i => -120 + (240 * i) / Math.max(1, last);
  const drag = useRef(null);
  const set = i => { const next = options[Math.min(last, Math.max(0, i))]; if (next !== value) onChange(next); };

  return (
    <div className="knob-wrap">
      <div
        className="knob" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={index} aria-valuetext={format(value)}
        onKeyDown={e => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); set(index + 1); }
          if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); set(index - 1); }
        }}
        onPointerDown={e => { drag.current = { y: e.clientY, index, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => {
          if (!drag.current) return;
          const steps = Math.round((drag.current.y - e.clientY) / 16);
          if (steps) { drag.current.moved = true; set(drag.current.index + steps); }
        }}
        onPointerUp={() => { if (drag.current && !drag.current.moved) set(index === last ? 0 : index + 1); drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        {options.map((o, i) => <i key={o} className={`knob-notch${i <= index ? ' on' : ''}`} style={{ transform: `rotate(${angle(i)}deg)` }} />)}
        <span className="knob-cap" style={{ transform: `rotate(${angle(index)}deg)` }} />
      </div>
      <span className="knob-value" aria-hidden="true">{format(value)}</span>
    </div>
  );
}
