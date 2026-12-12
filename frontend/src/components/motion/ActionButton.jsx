import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from 'antd';
import { CheckOutlined, LoadingOutlined } from '@ant-design/icons';

// A label that changes without the button jumping: the width eases to the new text while it fades in.
export function MorphLabel({ stateKey, className, children }) {
  const inner = useRef(null);
  const [width, setWidth] = useState();
  // Only a label that has changed animates: the first one is simply there.
  const [first] = useState(stateKey);
  const [moved, setMoved] = useState(false);
  if (!moved && stateKey !== first) setMoved(true);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.offsetWidth || undefined);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [stateKey]);
  return (
    <span className={`morph${className ? ` ${className}` : ''}`} style={width ? { width } : undefined}>
      <span ref={inner} key={stateKey} className={moved ? 'morph-in' : 'morph-still'}>{children}</span>
    </span>
  );
}

// A button that says what it is doing: label -> working -> done. `run` returns false when it failed (and reports the reason itself).
export default function ActionButton({ run, icon, label, busyLabel, doneLabel, ...rest }) {
  const [state, setState] = useState('idle');
  const timer = useRef(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; clearTimeout(timer.current); };
  }, []);

  async function click() {
    if (state === 'busy') return;
    clearTimeout(timer.current);
    setState('busy');
    let ok = false;
    try { ok = (await run()) !== false; } finally {
      if (alive.current) {
        setState(ok ? 'done' : 'idle');
        if (ok) timer.current = setTimeout(() => setState('idle'), 2200);
      }
    }
  }

  const text = state === 'busy' ? busyLabel : state === 'done' ? doneLabel : label;
  return (
    <Button {...rest} className={`act act-${state}`} icon={state === 'busy' ? <LoadingOutlined /> : state === 'done' ? <CheckOutlined /> : icon} aria-busy={state === 'busy'} onClick={click}>
      <MorphLabel stateKey={state}><span aria-live="polite">{text}</span></MorphLabel>
    </Button>
  );
}
