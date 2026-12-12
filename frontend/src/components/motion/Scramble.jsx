import useScramble from './useScramble';

// Text that decodes into place when it changes. Screen readers only ever get the real value.
export default function Scramble({ text, onMount = false, ms, className }) {
  const shown = useScramble(text, { onMount, ms });
  if (shown === String(text ?? '')) return <span className={className}>{shown}</span>;
  return (
    <span className={className}>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
