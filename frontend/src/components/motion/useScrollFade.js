import { useCallback, useRef } from 'react';

// Softens the edges of a scrolling box, only on the side where there is more to see. Use as: <div ref={fade} className="scroll-fade">.
export default function useScrollFade() {
  const cleanup = useRef(null);
  return useCallback(node => {
    cleanup.current?.();
    cleanup.current = null;
    if (!node) return;
    const update = () => {
      node.dataset.fadeTop = String(node.scrollTop > 2);
      node.dataset.fadeBottom = String(node.scrollTop + node.clientHeight < node.scrollHeight - 2);
    };
    node.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    update();
    cleanup.current = () => { node.removeEventListener('scroll', update); observer.disconnect(); };
  }, []);
}
