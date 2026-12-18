import { useEffect, useRef, useState } from 'react';
import { SITE, INTRO } from '../config.js';
import Particles, { Reveal } from './Particles.jsx';
import PhotoSlot from '../photos/PhotoSlot.jsx';
import { usePhoto, putPhoto, fileToDataUrl, askPersist } from '../photos/photoStore.js';

const months = () => Math.max(1, Math.floor((Date.now() - new Date(SITE.startDate).getTime()) / (30.44 * 864e5)));

function EnvelopeScreen({ onRead }) {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const go = () => { if (open) return; setOpen(true); setTimeout(() => { setRead(true); onRead(); }, 1300); };
  return (
    <div className="s-env">
      <div className="waves" aria-hidden="true" />
      <h1 className="script">Sana bir mektup var!</h1>
      <div className={`envelope${open ? ' open' : ''}${read ? ' gone' : ''}`}>
        <div className="env__back" /><div className="env__letter"><span>♥</span></div>
        <div className="env__front" /><div className="env__flap" />
        <button className="seal" onClick={go} aria-label="Mektubu aç">♥</button>
        {!open && <><i className="spark sp1">✦</i><i className="spark sp2">✦</i><i className="spark sp3">✧</i></>}
      </div>
      {!open && <p className="hint">Açmak için mühre dokun</p>}
      {read && (
        <article className="unfold">
          {INTRO.letterText.map((l, i) => <p key={i} style={{ animationDelay: `${0.5 + i * 0.9}s` }}>{l}</p>)}
        </article>
      )}
    </div>
  );
}

function HeroScreen() {
  const bg = usePhoto('intro-hero');
  const input = useRef(null);
  const pickBg = async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { await putPhoto('intro-hero', await fileToDataUrl(f)); askPersist(); } };
  return (
    <div className="s-hero" style={bg ? { backgroundImage: `url(${bg})` } : INTRO.heroPhoto ? { backgroundImage: `url(${import.meta.env.BASE_URL}${INTRO.heroPhoto})` } : undefined}>
      <div className="s-hero__text"><h1 className="script"><Reveal text={INTRO.heroTitle} /></h1><p className="script"><Reveal text={INTRO.heroSub} /></p></div>
      <span className="floaty f1">♥</span><span className="floaty f2">♥</span><span className="floaty f3">♥</span>
      <button className="chip-btn" onClick={() => input.current?.click()}>＋ Kapak fotoğrafı</button>
      <input ref={input} type="file" accept="image/*" hidden onChange={pickBg} />
    </div>
  );
}

function MessageScreen() {
  return (
    <div className="s-msg">
      <figure className="frame frame--l"><PhotoSlot id="intro-msg-0" fallback={INTRO.msgPhotos[0]} /></figure>
      <div className="msgcard"><h2>{INTRO.msgTitle}</h2><p>{INTRO.msgText}</p></div>
      <figure className="frame frame--r"><PhotoSlot id="intro-msg-1" fallback={INTRO.msgPhotos[1]} /></figure>
    </div>
  );
}

function PolaroidScreen() {
  const rot = [-6, 3, -3, 5, 4, -4, 2, -5];
  return (
    <div className="s-poly">
      <h2 className="script"><Reveal text={`Birlikte ${months()} Ay`} /></h2>
      <div className="scatter">
        {INTRO.polaroids.map((p, i) => (
          <figure key={i} className="pol" style={{ '--r': `${rot[i % 8]}deg`, '--d': `${i * 0.12}s` }}><div className="pol__ph"><PhotoSlot id={`intro-pol-${i}`} fallback={p} /></div></figure>
        ))}
      </div>
    </div>
  );
}

function FilmScreen() {
  return (
    <div className="s-film">
      <p className="film__cap">{INTRO.filmTitle}</p>
      <div className="strip"><div className="strip__row">{INTRO.filmPhotos.map((p, i) => <figure key={i}><PhotoSlot id={`intro-film-${i}`} fallback={p} /></figure>)}</div></div>
      <p className="film__cap">{INTRO.filmCaption}</p>
    </div>
  );
}

function LetterScreen() {
  const [written, setWritten] = useState(false);
  useEffect(() => { const t = setTimeout(() => setWritten(true), 1500); return () => clearTimeout(t); }, []);
  return (
    <div className="s-letter">
      <div className="sheets">
        <article className="sheet sheet--l"><div className="sheet__photo"><PhotoSlot id="letter-photo" fallback={SITE.letterPhoto} /></div>{SITE.letterCaption && <p className="cap">{SITE.letterCaption}</p>}<i>♥</i></article>
        <article className="sheet sheet--r"><div className={`ink${written ? ' write' : ''}`}><b>{SITE.letterTo}</b>{'\n'}{SITE.letter}</div></article>
      </div>
    </div>
  );
}

// Fotoğraf makinesi: dokun → 3-2-1 → flaş → fotoğraflar tek tek basılır ve yavaşça belirir.
function CameraScreen() {
  const [phase, setPhase] = useState('idle'); // idle | count | printed
  const [n, setN] = useState(3);
  const [flash, setFlash] = useState(false);
  const timers = useRef([]); const later = (f, ms) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const shoot = () => {
    if (phase === 'count') return;
    setPhase('count'); setN(3);
    later(() => setN(2), 700); later(() => setN(1), 1400);
    later(() => { setFlash(true); }, 2100); later(() => { setPhase('printed'); }, 2250); later(() => setFlash(false), 2800);
  };
  return (
    <div className="s-camera">
      <span className="cloth-f cf1">✿</span><span className="cloth-f cf2">❀</span><span className="cloth-f cf3">✿</span><span className="cloth-f cf4">❀</span>
      <div className="photos-out">
        {phase === 'printed' && INTRO.cameraPhotos.map((p, i) => (
          <figure key={i} className="pol pol--print" style={{ '--r': `${[-8, 2, 7][i % 3]}deg`, '--d': `${i * 0.7}s` }}><div className="pol__ph"><PhotoSlot id={`intro-cam-${i}`} fallback={p} label="Fotoğraf" /></div></figure>
        ))}
      </div>
      <div className="camera-wrap">
        <button className={`camera${phase === 'count' ? ' camera--arm' : ''}`} onClick={shoot} aria-label="Fotoğraf çek">
          <svg viewBox="0 0 240 190" aria-hidden="true">
            <defs>
              <linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f3f7" /><stop offset="1" stopColor="#b9bfca" /></linearGradient>
              <radialGradient id="cl" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#6c7ba8" /><stop offset=".45" stopColor="#262b3c" /><stop offset="1" stopColor="#0d0f18" /></radialGradient>
            </defs>
            <path d="M104 28l16 16 16-16-9-14-7 7-7-7z" fill="#e0446a" /><path d="M120 44l-12 26M120 44l12 26" stroke="#c23a5c" strokeWidth="5" strokeLinecap="round" />
            <rect x="14" y="46" width="212" height="132" rx="28" fill="url(#cb)" /><rect x="14" y="46" width="212" height="46" rx="28" fill="#fff" opacity=".65" />
            <rect x="26" y="108" width="34" height="58" rx="14" fill="#9aa1b0" opacity=".5" />
            <circle cx="120" cy="116" r="50" fill="#8b93a6" /><circle cx="120" cy="116" r="42" fill="url(#cl)" /><circle cx="120" cy="116" r="28" fill="#10131f" /><circle cx="120" cy="116" r="14" fill="#1b2140" />
            <ellipse cx="104" cy="100" rx="11" ry="7" fill="#fff" opacity=".55" transform="rotate(-30 104 100)" /><circle cx="134" cy="130" r="3.4" fill="#9fb0ff" opacity=".6" />
            <rect x="170" y="56" width="40" height="22" rx="7" fill="#fff" stroke="#d3d8e0" strokeWidth="2" /><circle className="camera__bulb" cx="190" cy="67" r="6" fill="#ffe9a8" />
            <circle cx="44" cy="68" r="8" fill="#ff8fb1" /><circle cx="44" cy="68" r="3.5" fill="#ffd0de" />
            <rect x="196" y="100" width="20" height="10" rx="5" fill="#d86a85" />
          </svg>
          {phase === 'count' && <span className="camera__n" key={n}>{n}</span>}
        </button>
        <i className="camera__slot" aria-hidden="true" />
      </div>
      {phase === 'idle' && <p className="hint hint--pill">{INTRO.cameraHint}</p>}
      {phase === 'printed' && <p className="hint hint--pill">Fotoğrafa dokunup kendi fotoğrafını ekle. <button className="link" onClick={() => setPhase('idle')}>Tekrar çek</button></p>}
      {flash && <div className="flash" />}
      {phase === 'printed' && <div className="burst" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--a': `${i * 15}deg`, '--dist': `${130 + (i % 5) * 45}px`, animationDelay: `${(i % 4) * 60}ms` }}>♥</i>)}</div>}
    </div>
  );
}

const SCREENS = [EnvelopeScreen, HeroScreen, MessageScreen, PolaroidScreen, FilmScreen, LetterScreen, CameraScreen];

export default function Intro({ onDone }) {
  const [i, setI] = useState(0);
  const [envRead, setEnvRead] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const last = i === SCREENS.length - 1;
  const canNext = i > 0 || envRead;
  const finish = () => { setLeaving(true); setTimeout(onDone, 600); };
  const next = () => { if (!canNext) return; if (last) finish(); else setI(i + 1); };
  useEffect(() => { const k = (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft' && i > 1) setI(i - 1); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); });
  const Screen = SCREENS[i];
  return (
    <div className={`story${leaving ? ' story--leave' : ''}`}>
      <div className="story__screen" key={i}><Screen onRead={() => setEnvRead(true)} /></div>
      <Particles kind={i % 2 ? 'hearts' : 'petals'} count={10} />
      <button className="story__skip" onClick={finish}>Atla</button>
      <div className="story__nav">
        {i > 1 && <button className="btn btn--ghost" onClick={() => setI(i - 1)}>Geri</button>}
        <div className="dots" aria-hidden="true">{SCREENS.map((_, n) => <i key={n} className={n === i ? 'on' : ''} />)}</div>
        {canNext && <button className="btn btn--pink" onClick={next}>{last ? 'Siteye gir ♥' : 'Devam'}</button>}
      </div>
    </div>
  );
}
