import { Pagination, Spin, Tag } from 'antd';
import { ANT_STATUS_TAG } from '../theme';
import { formatDuration } from '../utils/duration';
import { dateTime, fmtInt } from './analytics/fmt';

export const CARD_SORTS = [
  { value: 'start_at:desc', label: 'Newest first' },
  { value: 'start_at:asc', label: 'Oldest first' },
  { value: 'closed_at:desc', label: 'Recently closed' },
  { value: 'tat_minutes:desc', label: 'Slowest to close' },
  { value: 'age_minutes:desc', label: 'Open the longest' },
];

const has = v => v !== null && v !== undefined;

// The SR list on a phone: one card for each SR, saying what a table row says in the order it is read.
export default function RecordCards({ rows, loading, showTechnician, page, size, total, onPage, onOpen, empty }) {
  return (
    <Spin spinning={loading}>
      {rows.length === 0 ? <div style={{ minHeight: 120 }}>{loading ? null : empty}</div> : (
        <ul className="sr-cards">
          {rows.map(row => {
            const closed = row.status === 'Closed';
            const time = closed ? row.tat_minutes : row.age_minutes;
            return (
              <li key={row.id}>
                <button type="button" className="sr-card" onClick={() => onOpen(row.id)}>
                  <span className="sr-card-top">
                    <b>SR {row.sr_number}</b>
                    <Tag color={ANT_STATUS_TAG[row.status]}>{row.status}</Tag>
                    {has(time) && <span className="sr-card-time"><small>{closed ? 'took' : 'open'}</small> {formatDuration(time)}</span>}
                  </span>
                  <span className="sr-card-subject">{row.description || '(No subject)'}</span>
                  <span className="sr-card-meta">
                    {[showTechnician ? row.technician : null, row.category, closed && row.closed_at ? `Closed ${dateTime(row.closed_at)}` : `Since ${dateTime(row.start_at)}`].filter(Boolean).join(' · ')}
                  </span>
                  {(row.overdue || row.reassignments > 0 || row.reopens > 0) && (
                    <span className="sr-card-flags">
                      {row.overdue && <Tag color="red">Overdue</Tag>}
                      {row.reassignments > 0 && <Tag color="orange">Reassigned {row.reassignments}×</Tag>}
                      {row.reopens > 0 && <Tag color="red">Reopened {row.reopens}×</Tag>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {total > size && (
        <div className="sr-cards-pages">
          <Pagination simple current={page} pageSize={size} total={total} onChange={onPage} showSizeChanger={false} />
          <span className="an-muted">{fmtInt(total)} SRs</span>
        </div>
      )}
    </Spin>
  );
}
