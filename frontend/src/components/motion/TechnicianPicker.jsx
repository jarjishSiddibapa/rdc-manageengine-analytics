import { useMemo, useState } from 'react';
import { Grid, Select } from 'antd';
import { fmtInt } from '../analytics/fmt';
import { useAgg } from '../../utils/agg';
import { technicianOptions } from '../../utils/technicians';
import { formatDuration, formatPct } from '../../utils/duration';

// The technician search box, with each person's figures beside their name and more on the one being pointed at.
// `rows` are the overview figures; a page that does not have them passes `load`, which is called when the list is first opened.
export default function TechnicianPicker({ technicians, rows, load, onChange, value = null, placeholder, style, label }) {
  const wide = Grid.useBreakpoint().md;
  const A = useAgg();
  const [fetched, setFetched] = useState(null);
  const [pointed, setPointed] = useState(null);
  const figures = rows || fetched;
  const byName = useMemo(() => new Map((figures || []).map(r => [r.key, r])), [figures]);
  const options = useMemo(() => technicianOptions(technicians), [technicians]);
  const shown = byName.get(pointed || value);

  async function opened(open) {
    if (!open) { setPointed(null); return; }
    if (rows || fetched || !load) return;
    try { setFetched(await load()); } catch { /* the names still work without the figures */ }
  }

  return (
    <Select
      showSearch className="tech-picker" placeholder={placeholder} style={style} aria-label={label} value={value} onChange={onChange}
      optionFilterProp="label" options={options} onOpenChange={opened} listHeight={320} listItemHeight={44}
      popupMatchSelectWidth={wide ? 560 : true}
      optionRender={option => {
        const row = byName.get(option.value);
        return (
          <div className="picker-row" onMouseEnter={() => setPointed(option.value)}>
            <span>{option.label}</span>
            {row && <small>{fmtInt(row.closed)} closed · {A.word} {formatDuration(A.pick(row))}</small>}
          </div>
        );
      }}
      popupRender={menu => (wide ? (
        <div className="picker-pop">
          <div className="picker-list">{menu}</div>
          <div className="picker-detail" aria-hidden="true">
            {shown ? (
              <div key={shown.key}>
                <b>{shown.key}</b>
                <dl>
                  <div><dt>Closed</dt><dd>{fmtInt(shown.closed)}</dd></div>
                  <div><dt>Open now</dt><dd>{fmtInt(shown.open)}</dd></div>
                  <div><dt>Closure rate</dt><dd>{formatPct(shown.closure_rate_pct)}</dd></div>
                  <div><dt>Average</dt><dd>{formatDuration(shown.avg_minutes)}</dd></div>
                  <div><dt>Median</dt><dd>{formatDuration(shown.median_minutes)}</dd></div>
                  <div><dt>Reopened</dt><dd>{formatPct(shown.handling?.reopened_pct)}</dd></div>
                </dl>
              </div>
            ) : <span className="picker-hint">{figures ? 'Point at a name to see their figures' : 'Loading figures…'}</span>}
          </div>
        </div>
      ) : menu)}
    />
  );
}
