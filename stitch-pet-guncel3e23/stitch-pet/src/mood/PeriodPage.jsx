import { useLocal } from './useLocal.js';
import Calendar from './Calendar.jsx';

export default function PeriodPage() {
  const [days, setDays] = useLocal('bg-period-v1', []);
  return (
    <section className="page">
      <h2 className="script">Regl takvimi</h2>
      <p className="lead">Başladığı günleri işaretle. Sonraki tarihi ortalamaya göre tahmin ederim.</p>
      <div className="card"><Calendar days={days} setDays={setDays} /></div>
      <p className="muted priv">Bu bilgiler sadece bu cihazda, tarayıcında saklanır. Hiçbir yere gönderilmez.</p>
    </section>
  );
}
