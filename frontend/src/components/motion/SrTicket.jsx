import { dateTime } from '../analytics/fmt';
import { useCalm } from '../../hooks/useMedia';
import { formatDuration } from '../../utils/duration';
import Barcode from './Barcode';
import Scramble from './Scramble';
import Stamp from './Stamp';

const TONE = { Closed: 'good', Open: 'brand', 'On Hold': 'warn', Resolved: 'good', Cancelled: 'muted' };

// Tips a few degrees towards the pointer (mouse only).
const tilt = e => {
  if (e.pointerType !== 'mouse') return;
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 4}deg`);
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 4}deg`);
};
const flat = e => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); };

// The head of the SR window, drawn as a service ticket: the request on the left, the turnaround on the tear-off stub.
export default function SrTicket({ row, basis }) {
  const calm = useCalm();
  const turnaround = basis === 'raised' ? row.turnaround_raised_minutes : row.turnaround_assigned_minutes;
  const value = turnaround === null || turnaround === undefined ? (row.status === 'Closed' ? '-' : 'Still open') : formatDuration(turnaround);
  return (
    <div className="ticket" onPointerMove={calm ? undefined : tilt} onPointerLeave={flat}>
      <div className="ticket-main">
        <div className="ticket-top">
          <div style={{ minWidth: 0 }}>
            <div className="ticket-kicker">Service request{row.category ? ` · ${row.category}` : ''}</div>
            <div className="ticket-subject">{row.subject || '(No subject)'}</div>
          </div>
          <Stamp value={row.status} tone={TONE[row.status] || 'brand'} />
        </div>
        <dl className="ticket-facts">
          <div><dt>Technician</dt><dd>{row.technician || '(Unassigned)'}</dd></div>
          <div><dt>Requester</dt><dd>{row.requester || '-'}</dd></div>
          <div><dt>Raised</dt><dd>{dateTime(row.created_at)}</dd></div>
          <div><dt>Assigned</dt><dd>{dateTime(row.assigned_at)}</dd></div>
          <div><dt>Completed</dt><dd>{dateTime(row.completed_at)}</dd></div>
        </dl>
      </div>
      <div className="ticket-stub">
        <div>
          <div className="ticket-kicker">Turnaround</div>
          <div className="ticket-value">{value}</div>
          <div className="ticket-basis">{basis === 'raised' ? 'since raised' : 'since assigned'}</div>
        </div>
        <div className="ticket-code">
          <Barcode value={row.display_id} height={28} />
          <div>SR <Scramble text={row.display_id} onMount /></div>
        </div>
      </div>
    </div>
  );
}
