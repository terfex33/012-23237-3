import { localDateKey } from '../pet/dateUtils.js';
import { analyse } from './cycle.js';
import MonthGrid, { fmtDay } from './MonthGrid.jsx';

export default function Calendar({ days, setDays }) {
  const today = localDateKey();
  const info = analyse(days, today);
  const set = new Set(days);
  const toggle = (k) => setDays((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  return (
    <div>
      <MonthGrid onDay={toggle} pressed={(k) => set.has(k)} cellClass={(k) => `${set.has(k) ? 'mark' : ''}${info.predictedSet.has(k) && !set.has(k) ? ' pred' : ''}`} />
      <p className="cal__sum">
        {info.next
          ? <>Tahmini sonraki başlangıç: <b>{fmtDay(info.next.start)}</b>{info.until > 0 ? ` (${info.until} gün sonra)` : info.until === 0 ? ' (bugün)' : ' (başlamış olabilir)'}.</>
          : 'Başlangıç gününü işaretle, sonrasını ben hesaplayayım.'}
      </p>
      <p className="muted">Ortalama döngü: {info.cycle} gün · Süre: {info.plen} gün. Güne dokununca işaretlenir / kalkar. Dolu = girdiğin gün, kesikli = tahmin.</p>
    </div>
  );
}
