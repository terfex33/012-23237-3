// Süzülen kalpler / yapraklar / ışıltılar. Sadece süs, tıklamayı engellemez.
const GLYPH = { hearts: ['♥', '♡'], petals: ['✿', '❀'], sparkle: ['✦', '✧'] };
export default function Particles({ kind = 'hearts', count = 16 }) {
  const g = GLYPH[kind];
  return (
    <div className={`particles particles--${kind}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ left: `${(i * 37 + 11) % 100}%`, fontSize: `${12 + ((i * 7) % 18)}px`, animationDuration: `${9 + ((i * 3) % 9)}s`, animationDelay: `-${(i * 1.7) % 12}s` }}>{g[i % g.length]}</span>
      ))}
    </div>
  );
}
export function Reveal({ text }) {
  return (
    <span className="reveal" aria-label={text}>
      {[...text].map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{c === ' ' ? '\u00A0' : c}</span>)}
    </span>
  );
}
