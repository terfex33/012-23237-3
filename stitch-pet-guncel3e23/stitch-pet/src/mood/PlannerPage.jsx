import { useState } from 'react';
import { localDateKey } from '../pet/dateUtils.js';
import { useLocal } from './useLocal.js';
import MonthGrid, { fmtDay } from './MonthGrid.jsx';
import ListEditor from './ListEditor.jsx';

export default function PlannerPage() {
  const today = localDateKey();
  const [events, setEvents] = useLocal('bg-events-v1', []);
  const [todos, setTodos] = useLocal('bg-todos-v1', []);
  const [notes, setNotes] = useLocal('bg-notes-v1', '');
  const [acts, setActs] = useLocal('bg-activities-v1', []);
  const [sel, setSel] = useState(today);
  const [txt, setTxt] = useState('');
  const [tab, setTab] = useState('todo');
  const has = new Set(events.map((e) => e.date));
  const dayEvents = events.filter((e) => e.date === sel);
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const add = (e) => { e.preventDefault(); const t = txt.trim(); if (!t) return; setEvents((p) => [...p, { id: Date.now() + Math.random(), date: sel, text: t }]); setTxt(''); };

  return (
    <section className="page page--wide">
      <h2 className="script">Planlarımız</h2>
      <div className="mood__grid">
        <div className="card">
          <h3>Takvim</h3>
          <MonthGrid onDay={setSel} selected={sel} dot={(k) => has.has(k)} />
          <h4 className="sub">{fmtDay(sel)}</h4>
          <form className="add" onSubmit={add}><input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Bu güne bir plan ekle" maxLength={100} aria-label="Plan" /><button className="btn btn--pink btn--sm" disabled={!txt.trim()}>Ekle</button></form>
          <ul className="todo">{dayEvents.map((e) => <li key={e.id}><span>{e.text}</span><button className="link" onClick={() => setEvents((p) => p.filter((x) => x.id !== e.id))} aria-label={`${e.text} sil`}>×</button></li>)}</ul>
          {!dayEvents.length && <p className="muted">Bu gün için plan yok.</p>}
          {upcoming.length > 0 && <><h4 className="sub">Yaklaşanlar</h4><ul className="up">{upcoming.map((e) => <li key={e.id}><b>{fmtDay(e.date)}</b> {e.text}</li>)}</ul></>}
        </div>
        <div className="card">
          <div className="seg" role="tablist">
            <button role="tab" aria-selected={tab === 'todo'} className={tab === 'todo' ? 'on' : ''} onClick={() => setTab('todo')}>Yapılacaklar</button>
            <button role="tab" aria-selected={tab === 'note'} className={tab === 'note' ? 'on' : ''} onClick={() => setTab('note')}>Not defteri</button>
          </div>
          {tab === 'todo'
            ? <ListEditor items={todos} setItems={setTodos} placeholder="Yapılacak bir şey ekle" empty="Henüz bir şey yok." />
            : <textarea className="notebook" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Aklından geçenleri buraya yaz..." aria-label="Not defteri" />}
        </div>
        <div className="card card--wide">
          <h3>Birlikte kesinlikle yapmamız gerekenler</h3>
          <ListEditor items={acts} setItems={setActs} placeholder="Birlikte yapmak istediğin bir şey yaz" empty="İlk aktiviteyi sen yaz." />
        </div>
      </div>
      <p className="muted priv">Yazdıkların sadece bu cihazda, tarayıcında saklanır.</p>
    </section>
  );
}
