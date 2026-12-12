import { dateTime } from '../analytics/fmt';
import { formatDuration } from '../../utils/duration';

// What goes on the printed slips. Only fields the screens already show, with the same words.
const text = v => (v === null || v === undefined || v === '' ? '-' : v);
const mins = v => (v === null || v === undefined ? '-' : formatDuration(v));

export function srSlip(row, basis, config) {
  const h = row.handling?.[basis] || row.handling?.assigned;
  const turnaround = basis === 'raised' ? row.turnaround_raised_minutes : row.turnaround_assigned_minutes;
  const rows = [
    ['SR No', row.display_id],
    ['Subject', text(row.subject)],
    ['Status', text(row.status)],
    ['Priority', text(row.priority)],
    ['Category', text(row.category)],
    ['Technician', row.technician || '(Unassigned)'],
    ['Requester', text(row.requester)],
    { section: 'Times' },
    ['Raised', dateTime(row.created_at)],
    ['Assigned', dateTime(row.assigned_at)],
    ['Completed', dateTime(row.completed_at)],
  ];
  if (h?.history_ready) {
    rows.push(
      { section: 'Handling' },
      ['First reply', h.first_response_minutes === null ? 'No reply yet' : mins(h.first_response_minutes)],
      ['Reassigned', h.reassignments ? `${h.reassignments}×` : 'Never'],
      ['Reopened', h.reopens ? `${h.reopens}×` : 'Never'],
      ['Replies (team / requester)', `${h.tech_replies} / ${h.requester_replies}`],
      ['Time on hold', mins(h.hold_minutes)],
      ['Work logged', h.worklog_count ? mins(h.worklog_minutes) : 'None'],
    );
  }
  return {
    kind: 'SR slip', name: `SR ${row.display_id}`, code: row.display_id,
    heading: config.app_name, sub: config.org_name, rows,
    total: [`Turnaround since ${basis === 'raised' ? 'raised' : 'assigned'}`, turnaround === null || turnaround === undefined ? (row.status === 'Closed' ? '-' : 'Still open') : formatDuration(turnaround)],
  };
}

const RUN = { deep: 'Deep sync', quick: 'Sync', history: 'SR history' };
const RESULT = { success: 'Done', failed: 'Failed', running: 'Running' };

export function syncSlip(run, took, startedBy, message, config) {
  const n = v => (v ?? 0).toLocaleString();
  return {
    kind: 'Sync receipt', name: `${RUN[run.mode] || run.mode} #${run.id}`,
    heading: config.app_name, sub: config.org_name,
    rows: [
      ['Type', RUN[run.mode] || run.mode],
      ['Result', RESULT[run.status] || run.status],
      ['Started by', startedBy],
      { section: 'Times' },
      ['Started', dateTime(run.started_at)],
      ['Finished', dateTime(run.finished_at)],
      ['Took', took],
      { section: 'SRs' },
      ['New', n(run.inserted)],
      ['Changed', n(run.updated)],
      ['Gone', n(run.removed)],
      ...(message ? [{ section: 'Message' }, ['Note', message]] : []),
    ],
    total: ['SRs read', n(run.fetched)],
  };
}
