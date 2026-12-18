import { useEffect, useMemo, useRef, useState } from 'react';
import { GATE } from '../config.js';
import Particles from './Particles.jsx';

const KEY = 'bg-gate-v1';
try { if (!GATE.remember) localStorage.removeItem(KEY); } catch { /* yok say */ } // eski kayıt kalmışsa sil
export const isOpen = () => { if (!GATE.enabled) return true; try { return GATE.remember && localStorage.getItem(KEY) === '1'; } catch { return false; } };
const CELL = 64, MID = 200; // bir rakamın yüksekliği, şeridin ortası
const digit = (v) => ((v % 10) + 10) % 10;

function Wheel({ index, value, onChange, locked, label }) {
  const drag = useRef(null);
  const strip = useMemo(() => Array.from({ length: MID * 2 }, (_, i) => digit(i - MID)), []);
  const set = (n) => !locked && onChange(Math.max(-MID + 3, Math.min(MID - 3, n)));
  const down = (e) => { if (locked) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { y: e.clientY, v: value }; };
  const move = (e) => { if (!drag.current) return; set(drag.current.v + Math.round((drag.current.y - e.clientY) / 42)); };
  const up = () => { drag.current = null; };
  const wheel = (e) => { e.preventDefault(); set(value + (e.deltaY > 0 ? 1 : -1)); };
  const key = (e) => { if (e.key === 'ArrowUp') { e.preventDefault(); set(value + 1); } else if (e.key === 'ArrowDown') { e.preventDefault(); set(value - 1); } };
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; el?.addEventListener('wheel', wheel, { passive: false }); return () => el?.removeEventListener('wheel', wheel); });

  return (
    <div className="gw">
      <button type="button" className="gw__btn" onClick={() => set(value + 1)} aria-label={`${label} artır`} tabIndex={-1}>▲</button>
      <div ref={ref} className="gw__win" role="spinbutton" tabIndex={0} aria-label={label} aria-valuenow={digit(value)} aria-valuemin={0} aria-valuemax={9}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
        <div className="gw__strip" style={{ transform: `translateY(${-(value + MID) * CELL + CELL}px)` }}>
          {strip.map((d, i) => <span key={i} className={i - MID === value ? 'on' : ''}>{d}</span>)}
        </div>
      </div>
      <button type="button" className="gw__btn" onClick={() => set(value - 1)} aria-label={`${label} azalt`} tabIndex={-1}>▼</button>
    </div>
  );
}

export default function Gate({ onOpen }) {
  const len = GATE.code.length;
  const [vals, setVals] = useState(() => Array(len).fill(0));
  const [phase, setPhase] = useState('idle'); // idle | open
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const code = vals.map(digit).join('');
  const hit = code === GATE.code;

  useEffect(() => {
    if (!hit || phase === 'open') return;
    setPhase('open');
    try { if (GATE.remember) localStorage.setItem(KEY, '1'); } catch { /* yok say */ }
    try { navigator.vibrate?.([60, 40, 120]); } catch { /* yok say */ }
    timer.current = setTimeout(onOpen, 2100);
  }, [hit, phase, onOpen]);

  const change = (i) => (v) => { setVals((a) => a.map((x, j) => (j === i ? v : x))); try { navigator.vibrate?.(8); } catch { /* yok say */ } };
  const open = phase === 'open';

  return (
    <div className={`lock gate${open ? ' gate--open' : ''}`}>
      <Particles kind="petals" count={20} /><Particles kind="sparkle" count={14} />
      <div className="gate__glow" aria-hidden="true" />
      <main className="gate__card">
        <h1 className="script">{open ? 'Kapı açıldı!' : GATE.title}</h1>
        <div className="combo">
          <svg className="combo__shackle" viewBox="0 0 200 120" aria-hidden="true">
            <defs><linearGradient id="sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8c6a2c" /><stop offset=".45" stopColor="#f6e3ad" /><stop offset="1" stopColor="#9a7430" /></linearGradient></defs>
            <path d="M42 118V58a58 58 0 0 1 116 0v60" fill="none" stroke="url(#sh)" strokeWidth="16" strokeLinecap="round" />
          </svg>
          <div className="combo__body">
            <span className="combo__screw" aria-hidden="true" /><span className="combo__screw combo__screw--r" aria-hidden="true" />
            <div className="combo__wheels" role="group" aria-label="Şifre kilidi">
              {vals.map((v, i) => <Wheel key={i} index={i} value={v} onChange={change(i)} locked={open} label={`${i + 1}. rakam`} />)}
              <i className="combo__lens" aria-hidden="true" />
            </div>
            <span className="combo__heart" aria-hidden="true">♥</span>
          </div>
        </div>
        <p className="lead gate__hint" role="status">{open ? 'Hoş geldin sevgilim ♥' : GATE.hint}</p>
      </main>
    </div>
  );
}
