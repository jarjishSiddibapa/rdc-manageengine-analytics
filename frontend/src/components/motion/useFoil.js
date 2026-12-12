// Handlers that tell the CSS where the pointer is, so a foil sheen can follow it.
const move = e => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${((e.clientX - box.left) / box.width) * 100}%`);
  e.currentTarget.style.setProperty('--my', `${((e.clientY - box.top) / box.height) * 100}%`);
};
const HANDLERS = { onPointerMove: move };

export default function useFoil() { return HANDLERS; }
