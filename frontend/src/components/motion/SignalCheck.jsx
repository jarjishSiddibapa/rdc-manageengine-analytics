import { ApiOutlined, MailOutlined } from '@ant-design/icons';
import BrandMark from '../ui/BrandMark';

const HEAD = { testing: 'Testing…', ok: 'It works', fail: 'It did not work' };

// A connection test as a tap between this app and the other server: lights run while it waits, then a tick or a cross.
export default function SignalCheck({ kind, testing, result }) {
  const state = testing ? 'testing' : result ? (result.ok ? 'ok' : 'fail') : null;
  if (!state) return null;
  const Icon = kind === 'smtp' ? MailOutlined : ApiOutlined;
  return (
    <div className={`signal signal-${state}`} role="status">
      <div className="signal-link" aria-hidden="true">
        <BrandMark size={34} />
        <span className="signal-waves"><i /><i /><i /></span>
        <span className="signal-reader">
          <Icon />
          <span className="signal-lights"><i /><i /><i /><i /></span>
        </span>
        {state !== 'testing' && (
          <svg className="signal-mark" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="16" />
            <path pathLength="1" d={state === 'ok' ? 'M10 19l5.5 5.5L26 13' : 'M12 12l12 12M24 12L12 24'} />
          </svg>
        )}
      </div>
      <div className="signal-text">
        <b>{HEAD[state]}</b>
        <span>{state === 'testing' ? `Waiting for the ${kind === 'smtp' ? 'mail server' : 'ManageEngine server'} to answer` : result.message}</span>
      </div>
    </div>
  );
}
