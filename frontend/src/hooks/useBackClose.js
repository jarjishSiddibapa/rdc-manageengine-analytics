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

  useEffect(() => {
    const { location: at, navigate: go } = latest.current;
    if (open && entry.current === 'none') {
      entry.current = 'asked';
      go({ pathname: at.pathname, search: at.search, hash: at.hash }, { state: { ...at.state, [name]: true } });
    } else if (!open && entry.current !== 'none') {
      // Closed with its own button: its history entry goes with it.
      entry.current = 'none';
      go(-1);
    }
  }, [open, name]);

  useEffect(() => {
    if (marked) {
      if (entry.current === 'asked') entry.current = 'shown';
    } else if (entry.current === 'shown') {
      entry.current = 'none';
      latest.current.onClose();
    }
  }, [marked, location.key]);
}
