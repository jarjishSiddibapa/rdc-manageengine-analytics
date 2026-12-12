import { useEffect, useRef, useState } from 'react';
import { Button, Popover } from 'antd';
import { useCalm } from '../../hooks/useMedia';

// For actions that cannot be undone: the button fills while it is held (mouse, finger, Space or Enter) and only then acts.
// Letting go early does nothing. With reduced motion it is an ordinary button inside the same confirmation.
export default function HoldButton({ children, onConfirm, ms = 1200 }) {
  const calm = useCalm();
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const stop = () => {
    clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  const start = () => {
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => { stop(); onConfirm(); }, ms);
  };
  const isKey = e => e.key === ' ' || e.key === 'Enter';

  if (calm) return <Button type="primary" danger onClick={onConfirm}>{String(children).replace(/^Hold to (\w)/, (_, c) => c.toUpperCase())}</Button>;
  return (
    <button
      type="button" className={`hold-btn${holding ? ' holding' : ''}`} style={{ '--hold-ms': `${ms}ms` }}
      onPointerDown={e => { if (e.button === 0) start(); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop}
      onKeyDown={e => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) start(); } }}
      onKeyUp={e => { if (isKey(e)) { e.preventDefault(); stop(); } }}
      onContextMenu={e => e.preventDefault()}
      // Screen readers "click" without pressing anything; the confirmation around the button is their safeguard.
      onClick={e => { if (e.detail === 0) onConfirm(); }}
    >
      <span className="hold-fill" aria-hidden="true" />
      <span className="hold-text" aria-live="polite">{holding ? 'Keep holding…' : children}</span>
    </button>
  );
}

// A small "are you sure" bubble whose confirm button has to be held.
export function HoldConfirm({ title, description, holdText, onConfirm, disabled, children }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open} trigger="click" onOpenChange={value => setOpen(value && !disabled)}
      content={(
        <div className="hold-confirm" role="alertdialog" aria-label={title}>
          <b>{title}</b>
          <p>{description}</p>
          <div>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <HoldButton onConfirm={() => { setOpen(false); onConfirm(); }}>{holdText}</HoldButton>
          </div>
        </div>
      )}
    >
      {children}
    </Popover>
  );
}
