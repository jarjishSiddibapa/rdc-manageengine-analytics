// A real Code 39 barcode (a handheld scanner reads it back as the SR number). n = narrow, w = wide; bars and spaces alternate.
const CODE39 = {
  0: 'nnnwwnwnn', 1: 'wnnwnnnnw', 2: 'nnwwnnnnw', 3: 'wnwwnnnnn', 4: 'nnnwwnnnw', 5: 'wnnwwnnnn', 6: 'nnwwwnnnn',
  7: 'nnnwnnwnw', 8: 'wnnwnnwnn', 9: 'nnwwnnwnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn',
};

export default function Barcode({ value, height = 34 }) {
  const text = String(value ?? '');
  if (!text || ![...text].every(c => c !== '*' && CODE39[c])) return null;
  const bars = [];
  let x = 10; // the quiet zone scanners need on both sides
  for (const char of `*${text}*`) {
    [...CODE39[char]].forEach((width, i) => {
      const w = width === 'w' ? 2.5 : 1;
      if (i % 2 === 0) bars.push(<rect key={`${x}`} x={x} y="0" width={w} height={height} />);
      x += w;
    });
    x += 1;
  }
  const total = x + 9;
  return (
    <svg className="barcode" viewBox={`0 0 ${total} ${height}`} width={total * 1.4} height={height} preserveAspectRatio="none" role="img" aria-label={`Barcode of ${text}`}>
      <rect width={total} height={height} fill="#fff" />
      <g fill="#0f1330">{bars}</g>
    </svg>
  );
}
