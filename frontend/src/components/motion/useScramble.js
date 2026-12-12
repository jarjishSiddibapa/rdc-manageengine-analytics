import { useEffect, useRef, useState } from 'react';
import { useCalm } from '../../hooks/useMedia';

// Changed text settles into place left to right through random characters of the same kind (digits stay digits).
// Returns the string to draw; it is always the real text again once the reveal ends.
const POOLS = [[/[0-9]/, '0123456789'], [/[A-Z]/, 'ABCDEFGHJKLMNPQRSTUVWXYZ'], [/[a-z]/, 'abcdefghijkmnpqrstuvwxyz']];
const scramble = char => {
  const pool = POOLS.find(([test]) => test.test(char))?.[1];
  return pool ? pool[Math.floor(Math.random() * pool.length)] : char;
};

export default function useScramble(text, { onMount = false, ms = 650 } = {}) {
  const calm = useCalm();
  const target = String(text ?? '');
  const previous = useRef(onMount ? '' : target);
  const [frame, setFrame] = useState(null);

  useEffect(() => {
    const from = previous.current;
    previous.current = target;
    if (calm || from === target || !target) { setFrame(null); return undefined; }
    const start = performance.now();
    let raf = 0;
    let drawn = 0;
    const tick = now => {
      const progress = (now - start) / ms;
      if (progress >= 1) { setFrame(null); return; }
      if (now - drawn > 45) {
        drawn = now;
        const settled = Math.floor(progress * target.length);
        setFrame([...target].map((c, i) => (i < settled || from[i] === c ? c : scramble(c))).join(''));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // A slowed-down or background window may not draw in time: the real text still arrives on schedule.
    const settle = setTimeout(() => { cancelAnimationFrame(raf); setFrame(null); }, ms + 80);
    return () => { cancelAnimationFrame(raf); clearTimeout(settle); setFrame(null); };
  }, [target, calm, ms]);

  return frame ?? target;
}
