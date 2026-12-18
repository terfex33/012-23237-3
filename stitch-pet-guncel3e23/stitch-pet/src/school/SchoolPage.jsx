import { useEffect, useState } from 'react';
import { COUPLE } from '../config.js';
import { useLocal } from '../mood/useLocal.js';
import { useCouple, STATUS } from '../couple/store.js';
import PhotoSlot from '../photos/PhotoSlot.jsx';
import { DAYS, nowState, sorted, fmtLeft, validTime } from './schedule.js';

const hhmm = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

export default function SchoolPage() {
  const c = useCouple();
  const [person, setPerson] = useState(c.who ?? 'him');
  const [data, setData] = useLocal('bg-school-v1', { her: {}, him: {} });
  const [now, setNow] = useState(() => new Date());
  const [day, setDay] = useState(() => new Date().getDay());
  const [form, setForm] = useState({ name: '', start: '', end: '', kind: 'ders' });
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 20000); return () => clearInterval(t); }, []);

  const days = data[person] ?? {};
  const lessons = sorted(days[day]);
  const today = sorted(days[now.getDay()]);
  const st = nowState(today, now);
  const live = c.people[person];
  const liveStatus = STATUS.find((s) => s.id === live.status);
  const mine = c.who === person;
  const name = COUPLE[person].name;

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !validTime(form.start) || !validTime(form.end)) return;
    setData((p) => ({ ...p, [person]: { ...p[person], [day]: [...(p[person]?.[day] ?? []), { id: Date.now() + Math.random(), ...form, name: form.name.trim() }] } }));
    setForm((f) => ({ ...f, name: '' }));
  };
  const del = (id) => setData((p) => ({ ...p, [person]: { ...p[person], [day]: (p[person]?.[day] ?? []).filter((l) => l.id !== id) } }));

  let headline = 'Bugün için ders girilmemiş.', sub = 'Aşağıdan ders programını ekleyebilirsin.';
  if (st.kind === 'in') { headline = `${st.cur.name} ${st.cur.kind === 'kurs' ? 'kursunda' : 'dersinde'}`; sub = `Bitmesine ${fmtLeft(st.curLeft)} var${st.next ? ` · sonra ${st.next.name} (${st.next.start})` : ''}`; }
  else if (st.kind === 'before') { headline = 'Henüz başlamadı'; sub = `İlk ders ${st.next.name}, ${fmtLeft(st.nextIn)} sonra (${st.next.start})`; }
  else if (st.kind === 'break') { headline = 'Teneffüs / ara'; sub = `Sıradaki: ${st.next.name} (${st.next.start}), ${fmtLeft(st.nextIn)} sonra`; }
  else if (st.kind === 'done') { headline = 'Bugünkü programı bitti'; sub = 'Dinlenme zamanı.'; }

  return (
    <section className="page page--wide school">
      <h2 className="script">Okul</h2>
      <div className="seg seg--person" role="tablist" aria-label="Kişi">
        {Object.values(COUPLE).map((p) => <button key={p.id} role="tab" aria-selected={person === p.id} className={person === p.id ? 'on' : ''} onClick={() => setPerson(p.id)}>{p.name}</button>)}
      </div>

      <div className="school__top">
        <div className="card school__now">
          <p className="school__who">{name}{liveStatus ? <span className={`badge badge--${live.status}`}> şu an {liveStatus.short}</span> : null}</p>
          <h3>{headline}</h3>
          <p>{sub}</p>
          {st.schoolLeft != null && <p className="school__left"><b>{fmtLeft(st.schoolLeft)}</b> sonra okul çıkışı ({st.lastClass.end})</p>}
          {st.schoolLeft == null && st.kind !== 'none' && st.kind !== 'before' && st.lastClass && <p className="school__left">Okul çıkışı {st.lastClass.end}'ydı.</p>}
          {liveStatus && live.statusAt > 0 && <p className="muted">{hhmm(live.statusAt)}'den beri {liveStatus.short}.</p>}
          {!c.who ? (
            <div><p className="muted">Durumunu paylaşmak için bu cihazda kim olduğunu seç:</p><div className="row">{Object.values(COUPLE).map((p) => <button key={p.id} className="btn btn--ghost btn--sm" onClick={() => c.choose(p.id)}>{p.name}</button>)}</div></div>
          ) : mine ? (
            <div><p className="muted">Şu an ne yapıyorsun?</p><div className="chips">{STATUS.map((s) => <button key={s.id} className={`chip${live.status === s.id ? ' on' : ''}`} onClick={() => c.setStatus(s.id)} aria-pressed={live.status === s.id}>{s.label}</button>)}</div></div>
          ) : <p className="muted">Durumunu {name} kendi cihazından seçer.</p>}
        </div>
        <div className="card school__photo">
          <h3>Ders programı fotoğrafı</h3>
          <PhotoSlot id={`school-${person}`} label="Programın fotoğrafını ekle" />
          <p className="muted">Fotoğrafa bakarak aşağıya dersleri yaz.</p>
        </div>
      </div>

      <div className="card">
        <div className="daytabs" role="tablist" aria-label="Gün">
          {DAYS.map((d) => <button key={d.n} role="tab" aria-selected={day === d.n} className={`${day === d.n ? 'on' : ''}${now.getDay() === d.n ? ' today' : ''}`} onClick={() => setDay(d.n)}>{d.s}</button>)}
        </div>
        <ul className="lessons">
          {lessons.map((l) => (
            <li key={l.id} className={`lesson lesson--${l.kind}${st.cur?.id === l.id ? ' now' : ''}`}>
              <b>{l.start}–{l.end}</b><span>{l.name}</span><em>{l.kind === 'kurs' ? 'Kurs' : 'Ders'}</em>
              <button className="link" onClick={() => del(l.id)} aria-label={`${l.name} sil`}>×</button>
            </li>
          ))}
        </ul>
        {!lessons.length && <p className="muted">{DAYS.find((d) => d.n === day).l} için ders yok.</p>}
        <form className="lessonform" onSubmit={add}>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ders / kurs adı" maxLength={40} aria-label="Ders adı" />
          <input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} aria-label="Başlangıç" />
          <input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} aria-label="Bitiş" />
          <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} aria-label="Tür"><option value="ders">Ders</option><option value="kurs">Kurs</option></select>
          <button className="btn btn--pink btn--sm" disabled={!form.name.trim() || !form.start || !form.end}>Ekle</button>
        </form>
      </div>
      <p className="muted priv">Ders programları ve fotoğraf bu cihazda saklanır. "Şu an okuldayım" gibi durumlar iki cihaz arasında paylaşılır (Firebase kuruluysa).</p>
    </section>
  );
}
