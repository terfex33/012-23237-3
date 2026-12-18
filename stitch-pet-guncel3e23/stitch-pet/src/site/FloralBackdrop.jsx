// Yumuşak, hafifçe sallanan çiçek katmanı. İçerik üstte kalır, tıklamayı engellemez.
const PETALS = [0, 60, 120, 180, 240, 300];
function Flower({ c, k }) {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      {PETALS.map((a) => <ellipse key={a} cx="0" cy="-22" rx="11" ry="22" fill={c} transform={`rotate(${a})`} />)}
      <circle r="9" fill={k} />
    </svg>
  );
}
const SPOTS = [
  [3, 8, 120, '#f7c6d0', 0], [88, 4, 150, '#ffd9e2', 1.2], [14, 62, 90, '#e98aa1', .6], [92, 52, 110, '#f7c6d0', 2],
  [45, 90, 140, '#ffd9e2', .3], [72, 82, 80, '#e98aa1', 1.6], [30, 18, 60, '#fff4ea', 2.4], [60, 40, 54, '#f7c6d0', .9],
  [6, 88, 100, '#fff4ea', 1.8], [80, 24, 64, '#fff4ea', 2.8], [52, 6, 70, '#e98aa1', 1.1], [24, 44, 48, '#ffd9e2', 2.2],
];
export default function FloralBackdrop({ lush = false }) {
  return (
    <div className={`floral${lush ? ' floral--lush' : ''}`} aria-hidden="true">
      {SPOTS.map(([x, y, s, c, d], i) => (
        <span key={i} className="floral__f" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }}><Flower c={c} k="#d9b36a" /></span>
      ))}
    </div>
  );
}
