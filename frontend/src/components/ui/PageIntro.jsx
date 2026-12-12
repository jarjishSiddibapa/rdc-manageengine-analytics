import { useState } from 'react';

// The sentence or two under a page's title. On a phone it shows two lines and a "More" button, so the figures start higher up.
export default function PageIntro({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`page-intro${open ? ' open' : ''}`}>
      <p>{children}</p>
      <button type="button" className="intro-more" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? 'Less' : 'More'}</button>
    </div>
  );
}
