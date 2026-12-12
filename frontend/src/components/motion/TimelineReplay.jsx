import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Button } from 'antd';
import { CaretRightOutlined, PauseOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons';
import { dateTime } from '../analytics/fmt';
import { formatDuration } from '../../utils/duration';
import Knob from './Knob';

const SPEEDS = [0.5, 1, 2, 4];

// The SR's history as a tape: press play and the events come back one by one, in order.
// `position` is the event on screen (null = not started); the list below highlights the same one.
export default function TimelineReplay({ row, events, kindOf, position, onPosition }) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = events.length - 1;
  const at = position === null ? 0 : position;
  const done = last ? at / last : 0;
  const event = position === null ? null : events[at];
  const meta = event ? kindOf(event) : null;

  useEffect(() => {
    if (!playing) return undefined;
    if (at >= last) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => onPosition(at + 1), 1200 / speed);
    return () => clearTimeout(timer);
  }, [playing, at, last, speed, onPosition]);

  function toggle() {
    if (!playing && (position === null || at >= last)) onPosition(0);
    setPlaying(!playing);
  }
  const step = by => { setPlaying(false); onPosition(Math.min(last, Math.max(0, position === null ? 0 : at + by))); };
  const elapsed = event ? dayjs(event.at).diff(dayjs(events[0].at), 'minute') : 0;

  return (
    <div className={`tape${playing ? ' playing' : ''}`}>
      <div className="tape-cassette" aria-hidden="true">
        <div className="tape-label"><b>SR {row.display_id}</b><span>{row.subject}</span></div>
        <div className="tape-window">
          <span className="tape-spool" style={{ '--wound': `${6 + 13 * (1 - done)}px` }}><i /></span>
          <span className="tape-bridge" />
          <span className="tape-spool" style={{ '--wound': `${6 + 13 * done}px` }}><i /></span>
        </div>
        <div className="tape-count">{String(position === null ? 0 : at + 1).padStart(3, '0')} / {String(events.length).padStart(3, '0')}</div>
      </div>

      <div className="tape-deck">
        <div className="tape-now" aria-live={playing ? 'off' : 'polite'}>
          {event ? (
            <div key={event.seq} className="tape-event">
              <span className="an-kind-label" style={{ color: meta.color }}>{meta.label}</span>
              <span>{event.summary}</span>
              <small>{dateTime(event.at)}{event.actor ? ` · by ${event.actor}` : ''}{elapsed > 0 ? ` · ${formatDuration(elapsed)} after it was raised` : ''}</small>
            </div>
          ) : <div className="tape-event"><b>Replay this SR</b><small>Press play to go through its {events.length} events in order.</small></div>}
        </div>
        <input
          type="range" className="tape-scrub" min={0} max={last} value={at} style={{ '--done': `${done * 100}%` }} aria-label="Position in the SR history"
          aria-valuetext={`Event ${at + 1} of ${events.length}`} onChange={e => { setPlaying(false); onPosition(Number(e.target.value)); }}
        />
        <div className="tape-controls">
          <Button icon={<StepBackwardOutlined />} onClick={() => step(-1)} aria-label="Previous event" />
          <Button type="primary" shape="circle" size="large" icon={playing ? <PauseOutlined /> : <CaretRightOutlined />} onClick={toggle} aria-label={playing ? 'Pause the replay' : 'Play the replay'} />
          <Button icon={<StepForwardOutlined />} onClick={() => step(1)} aria-label="Next event" />
          <Knob options={SPEEDS} value={speed} onChange={setSpeed} label="Replay speed" format={v => `${v}×`} />
        </div>
      </div>
    </div>
  );
}
