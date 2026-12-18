import { useEffect, useRef, useState } from 'react';
import { SITE } from '../config.js';
import MusicPlayer from './MusicPlayer.jsx';
import { useCouple, STATUS } from '../couple/store.js';
import { COUPLE } from '../config.js';
import { useGallery, addGalleryPhoto, updateGalleryPhoto, delPhoto, fileToDataUrl, askPersist } from '../photos/photoStore.js';
import PhotoSlot from '../photos/PhotoSlot.jsx';

const pad = (n) => String(n).padStart(2, '0');
function useElapsed(start) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.floor((now - new Date(start).getTime()) / 1000));
  return { gün: Math.floor(s / 86400), saat: Math.floor(s / 3600) % 24, dakika: Math.floor(s / 60) % 60, saniye: s % 60 };
}
// Her gün (yerel saate göre gece yarısı) listeden sıradaki not görünür.
const dailyNote = () => { const d = new Date(); const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return SITE.notes[day % SITE.notes.length] ?? SITE.idleNote; };
const since = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

export function HomePage({ goStitch, goSchool }) {
  const t = useElapsed(SITE.startDate);
  const c = useCouple();
  const [note, setNote] = useState(null);
  const daily = dailyNote();
  const next = () => setNote((p) => { const cur = p ?? daily; let n; do { n = SITE.notes[Math.floor(Math.random() * SITE.notes.length)]; } while (n === cur && SITE.notes.length > 1); return n; });
  const live = Object.values(COUPLE).map((p) => ({ p, st: c.people[p.id] })).filter(({ st }) => st.status || st.asleep);
  return (
    <section className="page home">
      <h1 className="script">{SITE.herName}</h1>
      <p className="lead">{SITE.subtitle}</p>
      <div className="clock" aria-label="Birlikte geçen süre">
        {Object.entries(t).map(([k, v]) => (<div key={k} className="clock__cell"><b>{k === 'gün' ? v : pad(v)}</b><span>{k}</span></div>))}
      </div>
      <p className="muted">19 Mayıs'tan beri birlikte</p>
      {live.length > 0 && (
        <div className="live" aria-label="Şu an">
          {live.map(({ p, st }) => (
            <button key={p.id} className={`live__chip${st.asleep ? ' live__chip--night' : ''}`} onClick={goSchool}>
              <i className="live__dot" /><b>{p.name}</b> {st.asleep ? `uyuyor (${since(st.at)})` : `${STATUS.find((x) => x.id === st.status)?.short} (${since(st.statusAt)})`}
            </button>
          ))}
        </div>
      )}
      <div className="row">
        <button className="btn btn--pink" onClick={next}>Beni gülümset</button>
        <button className="btn btn--ghost" onClick={goStitch}>Stitch'e git</button>
      </div>
      <div className="notecard"><small className="notecard__tag">{note ? 'Sana bir not ✦' : 'Bugünün notu ✦'}</small><span key={note ?? 'daily'} className="notecard__text">{note ?? daily}</span></div>
      <MusicPlayer />
    </section>
  );
}

function Lightbox({ src, onClose }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (<div className="lightbox" onClick={onClose} role="dialog" aria-modal="true"><img src={src} alt="" /><button className="lightbox__x" aria-label="Kapat">×</button></div>);
}

// Anılar: telefonun galerisinden fotoğraf seç, bu cihazda kalıcı saklanır.
export function MemoriesPage() {
  const items = useGallery();
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const add = async (e) => {
    const files = [...(e.target.files ?? [])]; e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    for (const f of files) await addGalleryPhoto({ src: await fileToDataUrl(f), caption: '', at: Date.now() });
    askPersist(); setBusy(false);
  };
  const date = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <section className="page">
      <h2 className="script">Anılarımız</h2>
      <p className="lead">Telefonunun galerisinden fotoğraf seç. Burada kalır, istediğin zaman yenisini ekleyebilirsin.</p>
      <button className="dropzone" onClick={() => input.current?.click()} disabled={busy}>
        <span className="dropzone__plus">＋</span>{busy ? 'Yükleniyor...' : 'Fotoğraf ekle'}<small>Birden fazla seçebilirsin</small>
      </button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={add} />
      {items.length === 0 && <p className="muted">Henüz fotoğraf yok. İlk anıyı sen ekle.</p>}
      <div className="polaroids">
        {items.map((m, i) => (
          <article key={m.key} className="polaroid" style={{ '--r': `${[-3, 2, -1.5, 3, -2.5][i % 5]}deg` }}>
            <button className="polaroid__photo" onClick={() => setOpen(m.src)} aria-label="Fotoğrafı büyüt"><img src={m.src} alt={m.caption || 'Anı'} loading="lazy" /></button>
            <input className="polaroid__cap" defaultValue={m.caption} maxLength={60} placeholder="Bir şey yaz..." aria-label="Fotoğraf yazısı" onBlur={(e) => e.target.value !== m.caption && updateGalleryPhoto(m.key, { caption: e.target.value })} />
            <p className="polaroid__date">{date(m.at)}</p>
            <button className="polaroid__x" onClick={() => { if (window.confirm('Bu fotoğraf silinsin mi?')) delPhoto(m.key); }} aria-label="Fotoğrafı sil">×</button>
          </article>
        ))}
      </div>
      {open && <Lightbox src={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

export function LetterPage() {
  return (
    <section className="page page--wide">
      <h2 className="script">Sana mektup</h2>
      <div className="spread">
        <article className="paper paper--left"><div className="paper__ph2"><PhotoSlot id="letter-photo" fallback={SITE.letterPhoto} /></div>{SITE.letterCaption && <p className="cap">{SITE.letterCaption}</p>}<span className="paper__heart">♥</span></article>
        <article className="paper paper--right"><p className="paper__to">{SITE.letterTo}</p>{SITE.letter}</article>
      </div>
    </section>
  );
}
