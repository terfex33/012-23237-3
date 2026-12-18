import { useEffect, useState } from 'react';
import { MUSIC } from '../config.js';

// Modül seviyesinde: sekme değişse de müzik kesilmez.
const audio = typeof Audio !== 'undefined' ? new Audio() : null;
let current = { mood: null, title: '' };
const base = import.meta.env.BASE_URL;

export default function MusicPlayer() {
  const [, force] = useState(0);
  useEffect(() => {
    if (!audio) return;
    const up = () => force((n) => n + 1);
    const evs = ['play', 'pause', 'ended'];
    evs.forEach((e) => audio.addEventListener(e, up));
    return () => evs.forEach((e) => audio.removeEventListener(e, up));
  }, []);
  if (!MUSIC.length || !audio) return null;

  const choose = (m) => {
    if (current.mood === m.id) { audio.paused ? audio.play() : audio.pause(); return; }
    const t = m.tracks[Math.floor(Math.random() * m.tracks.length)];
    audio.src = `${base}${t.file}`; current = { mood: m.id, title: t.title };
    audio.onended = () => { current = { mood: null, title: '' }; choose(m); };
    audio.play().catch(() => {});
  };
  const playing = !audio.paused;
  return (
    <div className="music">
      <p className="music__t">Ruh haline göre müzik</p>
      <div className="row">
        {MUSIC.map((m) => (
          <button key={m.id} className={`btn btn--ghost${current.mood === m.id && playing ? ' music__on' : ''}`} onClick={() => choose(m)}>{m.label}</button>
        ))}
      </div>
      {current.title && <p className="muted">{playing ? '♪ ' : 'Duraklatıldı: '}{current.title}</p>}
    </div>
  );
}
