import { localDateKey } from '../pet/dateUtils.js';
import { addDays } from './cycle.js';
import { useLocal, MOODS, applyMood } from './useLocal.js';

export default function MoodPage() {
  const today = localDateKey();
  const [moods, setMoods] = useLocal('bg-mood-v1', {});
  const cur = MOODS.find((m) => m.id === moods[today]);
  const pick = (id) => { setMoods((p) => ({ ...p, [today]: id })); applyMood(id); };
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  return (
    <section className="page">
      <h2 className="script">Ruh halin</h2>
      <p className="lead">Bugün nasıl hissediyorsun? Seçtiğin ruh haline göre sitenin ışığı da değişir.</p>
      <div className="moods" role="group" aria-label="Ruh hali">
        {MOODS.map((m) => (<button key={m.id} className={`mood__b${cur?.id === m.id ? ' on' : ''}`} onClick={() => pick(m.id)} aria-pressed={cur?.id === m.id}><span>{m.e}</span>{m.label}</button>))}
      </div>
      {cur && <div className="card mood__say" key={cur.id}><p className="mood__line">{cur.line}</p><p className="muted">{cur.tip}</p></div>}
      <h4 className="sub">Son 7 gün</h4>
      <div className="week" aria-label="Son 7 gün">{week.map((k) => <span key={k} title={k}>{MOODS.find((m) => m.id === moods[k])?.e ?? '·'}</span>)}</div>
    </section>
  );
}
