import { memo, useEffect, useRef, useState } from 'react';
import { Button, Popconfirm, Space } from 'antd';
import { CheckOutlined, CloudSyncOutlined, DeploymentUnitOutlined, LoadingOutlined } from '@ant-design/icons';
import { MorphLabel } from './motion/ActionButton';
import { useAuth } from '../context/Auth';
import { useSync } from '../context/Sync';

// "Sync SRs" fetches only what changed since the last sync; "Deep Sync SRs" re-reads every SR in ManageEngine.
// The status object changes with every poll while a sync runs (the SR counter); the buttons only care about two yes/no facts, so they
// are drawn by a memoised view and stay still between polls.
export default function SyncButtons({ size = 'middle', vertical = false }) {
  const { canSync } = useAuth();
  const { status, start } = useSync();
  if (!canSync) return null;
  return <SyncButtonsView size={size} vertical={vertical} running={!!status?.running} mode={status?.running?.mode} failed={status?.latest?.status === 'failed'} disabled={!status?.configured} start={start} />;
}

// The label of the button that is running says so, then "Synced" for a moment once it has worked.
function useJustFinished(running, mode, failed) {
  const last = useRef(null);
  const [done, setDone] = useState(null);
  useEffect(() => {
    if (running) { last.current = mode; setDone(null); return undefined; }
    if (!last.current || failed) { last.current = null; return undefined; }
    setDone(last.current);
    last.current = null;
    const timer = setTimeout(() => setDone(null), 4000);
    return () => clearTimeout(timer);
  }, [running, mode, failed]);
  return done;
}

const SyncButtonsView = memo(function SyncButtonsView({ size, vertical, running, mode, failed, disabled, start }) {
  const done = useJustFinished(running, mode, failed);
  const stateOf = kind => (running && mode === kind ? 'busy' : done === kind ? 'done' : 'idle');
  const quick = stateOf('quick');
  const deep = stateOf('deep');
  const why = disabled ? 'ManageEngine is not configured yet' : running ? 'A sync is already running' : undefined;
  return (
    <Space size={8} orientation={vertical ? 'vertical' : 'horizontal'} style={vertical ? { width: '100%' } : undefined} wrap>
      <Button type="primary" size={size} block={vertical} icon={quick === 'busy' ? <LoadingOutlined /> : quick === 'done' ? <CheckOutlined /> : <CloudSyncOutlined />} disabled={disabled || running} title={why || 'Fetch only the SRs that changed since the last sync'} aria-label="Sync SRs" onClick={() => start('quick')}><MorphLabel className="sync-btn-text" stateKey={quick}>{quick === 'busy' ? 'Syncing…' : quick === 'done' ? 'Synced' : 'Sync SRs'}</MorphLabel></Button>
      <Popconfirm
        title="Run a deep sync?"
        description="Reads every SR in ManageEngine from the newest to the very first and refreshes this app's copy. It can take several minutes. Sync SRs is enough for day-to-day."
        okText="Deep sync" onConfirm={() => start('deep')} disabled={disabled || running}
      >
        <Button size={size} block={vertical} icon={deep === 'busy' ? <LoadingOutlined /> : deep === 'done' ? <CheckOutlined /> : <DeploymentUnitOutlined />} disabled={disabled || running} aria-label="Deep Sync SRs" title={why || 'Re-read every SR from ManageEngine'}><MorphLabel className="sync-btn-text" stateKey={deep}>{deep === 'busy' ? 'Deep syncing…' : deep === 'done' ? 'Deep synced' : 'Deep Sync SRs'}</MorphLabel></Button>
      </Popconfirm>
    </Space>
  );
});
