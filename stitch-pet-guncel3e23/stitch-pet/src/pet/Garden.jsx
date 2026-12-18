import { useEffect, useState } from 'react';

// Stitch'in bahçesi: günün saatine göre gündüz / akşam / gece. Çiçekler sallanır, kelebekler uçar.
const phaseOf = (h) => (h >= 6 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night');
const COLORS = ['#ff9ab5', '#fff4ea', '#ffd36e', '#c9a7ff', '#ff7f9b', '#ffffff'];
const BLOOMS = Array.from({ length: 16 }, (_, i) => ({ x: 3 + i * 6.1 + ((i * 7) % 4), s: 20 + ((i * 11) % 22), c: COLORS[i % COLORS.length], h: 8 + ((i * 5) % 9), d: (i % 6) * 0.5 }));

function Bloom({ c }) {
  return (
    <svg viewBox="-20 -34 40 70" aria-hidden="true">
      <path d="M0 0v34" stroke="#3f8a4c" strokeWidth="3" strokeLinecap="round" /><path d="M0 22c8-8 14-6 15-4-3 8-9 9-15 4z" fill="#4ea15b" />
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-9" rx="5.6" ry="9" fill={c} transform={`rotate(${a})`} />)}
      <circle r="4.6" fill="#ffd36e" />
    </svg>
  );
}

export default function Garden() {
  const [phase, setPhase] = useState(() => phaseOf(new Date().getHours()));
  useEffect(() => { const t = setInterval(() => setPhase(phaseOf(new Date().getHours())), 60000); return () => clearInterval(t); }, []);
  return (
    <div className={`garden garden--${phase}`} aria-hidden="true">
      <div className="garden__sky" />
      {phase === 'night' ? <div className="moon moon--sm" /> : <div className="garden__sun"><i /></div>}
      {phase === 'night' && <div className="stars" />}
      {phase !== 'night' && <><span className="cloud c1" /><span className="cloud c2" /><span className="cloud c3" /></>}
      <div className="hill hill--back" /><div className="hill hill--front" />
      <div className="meadow">
        {BLOOMS.map((b, i) => <span key={i} className="bloom" style={{ left: `${b.x}%`, width: b.s, height: b.s * 1.75, bottom: `${b.h}%`, animationDelay: `${b.d}s` }}><Bloom c={b.c} /></span>)}
      </div>
      {phase !== 'night'
        ? <><span className="bfly b1" /><span className="bfly b2" /></>
        : <>{Array.from({ length: 9 }, (_, i) => <i key={i} className="firefly" style={{ left: `${8 + i * 10}%`, top: `${40 + ((i * 17) % 40)}%`, animationDelay: `${i * 0.6}s` }} />)}</>}
    </div>
  );
}
