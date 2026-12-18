import { useState } from 'react';
import { localDateKey } from '../pet/dateUtils.js';

const DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
export const fmtDay = (k) => new Date(`${k}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });

// Ortak ay görünümü: Pazartesi başlar. Günün görünümü dışarıdan verilir.
export default function MonthGrid({ cellClass, onDay, dot, selected, pressed }) {
  const today = localDateKey();
  const [cur, setCur] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const lead = (new Date(cur.y, cur.m, 1).getDay() + 6) % 7;
  const total = new Date(cur.y, cur.m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => localDateKey(new Date(cur.y, cur.m, i + 1)))];
  const move = (n) => setCur((c) => { const d = new Date(c.y, c.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const title = new Date(cur.y, cur.m, 1).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  return (
    <div>
      <div className="cal__head"><button className="link" onClick={() => move(-1)} aria-label="Önceki ay">‹</button><b>{title}</b><button className="link" onClick={() => move(1)} aria-label="Sonraki ay">›</button></div>
      <div className="cal" key={title}>
        {DAYS.map((d) => <span key={d} className="cal__dow">{d}</span>)}
        {cells.map((k, i) => k ? (
          <button key={k} onClick={() => onDay(k)} aria-pressed={pressed ? pressed(k) : undefined} aria-label={fmtDay(k)}
            className={`cal__d ${cellClass?.(k) ?? ''}${k === today ? ' today' : ''}${k === selected ? ' sel' : ''}`}>
            {Number(k.slice(8))}{dot?.(k) && <i className="cal__dot" />}
          </button>
        ) : <span key={`e${i}`} />)}
      </div>
    </div>
  );
}
