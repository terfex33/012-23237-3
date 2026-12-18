import { useEffect, useRef, useState } from 'react';
import { LOCK } from '../config.js';
import Particles from './Particles.jsx';

const KEY = 'bg-unlocked-v1';
// Büyük/küçük harf, boşluk, noktalama ve Türkçe karakter farkını yok say.
export const norm = (s) => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
export const isUnlocked = () => { if (!LOCK.enabled || !LOCK.questions.length) return true; try { return LOCK.remember && localStorage.getItem(KEY) === '1'; } catch { return false; } };

function Padlock({ open, shake }) {
  return (
    <svg viewBox="0 0 120 140" className={`padlock${open ? ' open' : ''}${shake ? ' shake' : ''}`} aria-hidden="true">
      <path className="padlock__shackle" d="M36 62V42a24 24 0 0 1 48 0v20" fill="none" stroke="#e8d4a2" strokeWidth="10" strokeLinecap="round" />
      <rect x="18" y="60" width="84" height="66" rx="16" fill="url(#g)" /><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0d79a" /><stop offset="1" stopColor="#b88a3c" /></linearGradient></defs>
      <path d="M60 80c-6-8-18-2-12 8l12 12 12-12c6-10-6-16-12-8z" fill="#8b1a2b" />
    </svg>
  );
}

export default function Lock({ onUnlock }) {
  const qs = LOCK.questions;
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [pieces, setPieces] = useState([]);
  const [wrong, setWrong] = useState(0);
  const [shake, setShake] = useState(false);
  const [phase, setPhase] = useState('quiz'); // quiz | final | open
  const timers = useRef([]); const later = (f, ms) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = () => { setPhase('open'); try { if (LOCK.remember) localStorage.setItem(KEY, '1'); } catch { /* yok say */ } later(onUnlock, 1700); };
  const bad = () => { setWrong((w) => w + 1); setShake(true); later(() => setShake(false), 500); };
  const submit = (e) => {
    e.preventDefault();
    if (!val.trim()) return;
    if (phase === 'final') { norm(val) === norm(LOCK.finalCode) ? open() : bad(); return; }
    const q = qs[i];
    if (q.answers.some((a) => norm(a) === norm(val))) {
      setPieces((p) => [...p, q.piece]); setVal(''); setWrong(0);
      if (i + 1 < qs.length) later(() => setI(i + 1), 650);
      else later(() => (LOCK.finalCode ? setPhase('final') : open()), 800);
    } else bad();
  };
  const q = qs[Math.min(i, qs.length - 1)];
  const asking = phase === 'quiz' && pieces.length === i;

  return (
    <div className="lock">
      <Particles kind="petals" count={18} /><Particles kind="sparkle" count={12} />
      <div className="lock__card">
        <Padlock open={phase === 'open'} shake={shake} />
        <h1 className="script">{phase === 'open' ? 'Kapı açıldı!' : LOCK.title}</h1>
        {phase !== 'open' && <p className="lead">{LOCK.intro}</p>}
        <div className="pieces" aria-label="Açılan parçalar">
          {qs.map((_, n) => <span key={n} className={pieces[n] ? 'got' : ''}>{pieces[n] ?? '?'}</span>)}
        </div>
        {phase !== 'open' && (
          <form onSubmit={submit} key={`${phase}${i}`}>
            <p className="lock__q">{phase === 'final' ? 'Son şifreyi yaz.' : `${i + 1}/${qs.length}  ${q.q}`}</p>
            <div className="lock__row">
              <input value={val} onChange={(e) => setVal(e.target.value)} disabled={phase === 'quiz' && !asking} placeholder="Cevabın" aria-label="Cevap" autoFocus autoComplete="off" />
              <button className="btn btn--pink" disabled={!val.trim()}>Aç</button>
            </div>
            <p className="lock__hint" role="status">{wrong >= 1 && wrong < 2 && 'Olmadı, bir daha dene.'}{wrong >= 2 && `İpucu: ${phase === 'final' ? LOCK.finalHint : q.hint}`}</p>
          </form>
        )}
      </div>
    </div>
  );
}
