import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// A window or drawer that covers the screen closes on the browser's Back (the back gesture on a phone) instead of leaving the
// page, and on moving to another page. While it is open it has its own history entry; `name` marks that entry.
export default function useBackClose(open, onClose, name) {
  const location = useLocation();
  const navigate = useNavigate();
  // Read through refs: what matters is the latest of each at the moment the window opens or closes.
  const latest = useRef({});
  latest.current = { location, navigate, onClose };
  const entry = useRef('none'); // 'none' | 'asked' (pushed, not seen yet) | 'shown'
  const marked = !!location.state?.[name];
  // The address can change while the window is open (choosing filters in the sheet). Going back must not undo that.
  const seen = useRef(null);
  const keep = useRef(null);
  if (marked && open) seen.current = location;

  useEffect(() => {
    const { location: at, navigate: go } = latest.current;
    if (open && entry.current === 'none') {
      entry.current = 'asked';
      seen.current = null;
      keep.current = null;
      go({ pathname: at.pathname, search: at.search, hash: at.hash }, { state: { ...at.state, [name]: true } });
    } else if (!open && entry.current !== 'none') {
      // Closed with its own button: its history entry goes with it.
      entry.current = 'none';
      keep.current = seen.current;
      go(-1);
    }
  }, [open, name]);

  useEffect(() => {
    if (marked) {
      if (entry.current === 'asked') entry.current = 'shown';
      return;
    }
    const { location: at, navigate: go } = latest.current;
    if (entry.current === 'shown') {
      entry.current = 'none';
      keep.current = seen.current;
      latest.current.onClose();
    }
    const want = keep.current;
    keep.current = null;
    if (want && want.pathname === at.pathname && want.search !== at.search) go({ pathname: at.pathname, search: want.search, hash: at.hash }, { replace: true, state: at.state });
  }, [marked, location.key]);
}
