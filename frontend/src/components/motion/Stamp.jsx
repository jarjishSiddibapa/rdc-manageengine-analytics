import useFoil from './useFoil';

// A postage-stamp shaped badge with perforated edges. `foil` adds the holographic sheen kept for first place.
export default function Stamp({ value, label, tone = 'brand', foil = false, title }) {
  const sheen = useFoil();
  return (
    <div className={`stamp stamp-${tone}${foil ? ' foil' : ''}`} title={title} {...(foil ? sheen : {})}>
      <div className="stamp-face">
        <b>{value}</b>
        {label && <span>{label}</span>}
      </div>
    </div>
  );
}
