import { useState } from 'react';

export default function ListEditor({ items, setItems, placeholder, empty }) {
  const [t, setT] = useState('');
  const add = (e) => { e.preventDefault(); const text = t.trim(); if (!text) return; setItems((p) => [...p, { id: Date.now() + Math.random(), text, done: false }]); setT(''); };
  const flip = (id) => setItems((p) => p.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const del = (id) => setItems((p) => p.filter((x) => x.id !== id));
  return (
    <div>
      <form className="add" onSubmit={add}><input value={t} onChange={(e) => setT(e.target.value)} placeholder={placeholder} maxLength={120} aria-label={placeholder} /><button className="btn btn--pink btn--sm" disabled={!t.trim()}>Ekle</button></form>
      {items.length === 0 && <p className="muted">{empty}</p>}
      <ul className="todo">
        {items.map((x) => (
          <li key={x.id} className={x.done ? 'done' : ''}>
            <label><input type="checkbox" checked={x.done} onChange={() => flip(x.id)} /><span>{x.text}</span></label>
            <button className="link" onClick={() => del(x.id)} aria-label={`${x.text} sil`}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
