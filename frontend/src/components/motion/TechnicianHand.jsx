import { memo } from 'react';
import { fmtInt } from '../analytics/fmt';
import { formatDuration } from '../../utils/duration';
import useFoil from './useFoil';

const initials = name => String(name).split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

// The five technicians with the most closed SRs, held like a hand of cards. Each card opens that technician.
function TechnicianHand({ rows, onOpen, figure, word }) {
  const sheen = useFoil();
  const top = rows.filter(t => t.key !== '(Unassigned)' && t.closed > 0).sort((a, b) => b.closed - a.closed).slice(0, 5);
  if (top.length < 2) return null;
  return (
    <section className="card hand-card" aria-labelledby="top-hand">
      <header className="card-head"><div><h3 className="card-title" id="top-hand">Most SRs closed</h3><div className="card-sub">The top {top.length} for these filters. Pick a card to open the technician.</div></div></header>
      <ol className="hand" style={{ '--n': top.length }}>
        {top.map((t, i) => (
          <li key={t.key} style={{ '--i': i - (top.length - 1) / 2, '--d': `${i * 60}ms` }}>
            <button type="button" className={`pcard${i === 0 ? ' foil' : ''}`} onClick={() => onOpen(t.key)} {...(i === 0 ? sheen : {})}
              aria-label={`${i + 1}. ${t.key}: ${fmtInt(t.closed)} SRs closed, ${word} turnaround ${formatDuration(figure(t))}. Open`}
            >
              <span className="pcard-rank" aria-hidden="true">#{i + 1}</span>
              <span className="avatar" aria-hidden="true">{initials(t.key)}</span>
              <span className="pcard-name">{t.key}</span>
              <span className="pcard-big"><b>{fmtInt(t.closed)}</b> closed</span>
              <span className="pcard-line">{word} {formatDuration(figure(t))}</span>
              <span className="pcard-line">{fmtInt(t.open)} open now</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default memo(TechnicianHand);
