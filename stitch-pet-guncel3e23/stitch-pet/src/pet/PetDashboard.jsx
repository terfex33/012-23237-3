import { useEffect, useRef, useState } from 'react';
import { usePet } from './petStore.js';
import { FOODS, MAX_FEEDS_PER_DAY } from './petState.js';
import { LINES, pick } from './behavior.js';
import StitchSprite from './StitchSprite.jsx';
import FoodIcon from './FoodIcon.jsx';
import Garden from './Garden.jsx';

const dateTR = (k) => (k ? new Date(`${k}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : 'henüz yok');
const BUBBLES = Array.from({ length: 16 }, (_, i) => ({ l: 8 + ((i * 53) % 84), s: 10 + ((i * 7) % 22), d: (i % 8) * 0.35 }));
const WORDS = { food: 'aç', wash: 'kirli', sleep: 'uykusuz' };

function Meter({ label, pct, risk }) {
  return (
    <div className={`meter${risk >= 0.6 ? ' meter--warn' : ''}`}><span>{label}</span><div className="meter__bar"><i style={{ width: `${pct}%` }} /></div><span>%{pct}</span></div>
  );
}

function Alive({ welcome }) {
  const pet = usePet();
  const [mode, setMode] = useState(welcome ? 'wave' : 'idle');
  const [said, setSaid] = useState(welcome ? `Merhaba, ben ${pet.name}!` : '');
  const [menu, setMenu] = useState(false);
  const [food, setFood] = useState(null);
  const [party, setParty] = useState(false);
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState('');
  const [scene, setScene] = useState('room'); // room | bath | curtain | bed
  const timers = useRef([]); const bedTimer = useRef(0);
  const modeRef = useRef(mode); modeRef.current = mode;
  const sceneRef = useRef(scene); sceneRef.current = scene;
  const petRef = useRef(pet); petRef.current = pet;
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); return t; };
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(bedTimer.current); }, []);

  const talk = (t, ms = 2600) => { setSaid(t); later(() => setSaid((c) => (c === t ? '' : c)), ms); };
  useEffect(() => { if (welcome) { later(() => setMode('idle'), 2200); later(() => setSaid(''), 3000); } }, []); // eslint-disable-line

  useEffect(() => {
    let t;
    const loop = () => {
      t = setTimeout(() => {
        if (modeRef.current === 'idle' && sceneRef.current === 'room') {
          const m = pick(petRef.current.tired >= 2 ? ['yawn', 'sit', 'look'] : petRef.current.dirt >= 2 ? ['scratch', 'look', 'sit'] : ['look', 'wave', 'sit', 'flower', 'dance', 'jump']);
          setMode(m);
          if (m === 'flower') talk(pick(LINES.flower), 3000);
          later(() => { if (modeRef.current === m) setMode('idle'); }, m === 'flower' ? 3600 : 2800);
        }
        loop();
      }, 5000 + Math.random() * 5000);
    };
    loop(); return () => clearTimeout(t);
  }, []);

  const bathing = scene === 'bath' || scene === 'curtain';
  const busy = scene !== 'room';
  const poke = () => {
    if (modeRef.current === 'eat' || busy) return;
    setMode('react'); talk(pick(pet.dirt >= 2 ? LINES.dirty : LINES.poke), 1800); later(() => setMode('idle'), 1400);
  };
  const give = (id) => {
    setMenu(false);
    const r = pet.feed(id);
    if (!r.fed) { talk(pick(LINES.full)); return; }
    setFood(id); later(() => setFood(null), 900);
    setMode('eat'); talk(pick(LINES.fed), 2000);
    later(() => { setMode('happy'); later(() => setMode('idle'), 2200); }, 2000);
    if (r.dailyReward) later(() => { setParty(true); talk(r.streakReset && r.streak === 1 ? 'Yeniden başlıyoruz!' : `Günlük bakım tamam! ${r.streak}. gün`, 3000); later(() => setParty(false), 2400); }, 1200);
  };

  // Yıka: 1. basış -> küvet, 2. basış -> perde çekilir, yıkanır, perde açılır.
  const washBtn = () => {
    setMenu(false);
    if (scene === 'room') { setScene('bath'); setMode('happy'); talk(pet.dirt > 0 ? 'Köpük zamanı!' : 'Zaten temizim ama olsun!', 2400); return; }
    if (scene === 'bath') {
      setScene('curtain'); talk('Perdeyi çekiyorum...', 1500);
      later(() => pet.wash(), 1700);
      later(() => { setScene('bath'); talk('Tertemiz oldum!', 2400); setMode('happy'); }, 3000);
      later(() => { setScene('room'); setMode('idle'); }, 5800);
    }
  };
  const leaveBath = () => { setScene('room'); setMode('idle'); };

  // Uyut: yatak sahnesi, ay ve yıldızlar. Bir süre sonra kendiliğinden uyanır.
  const wake = () => { clearTimeout(bedTimer.current); setScene('room'); setMode('react'); talk('Günaydın!', 2200); later(() => setMode('idle'), 1200); };
  const goBed = () => {
    if (scene !== 'room') return;
    setMenu(false); setScene('bed'); setMode('sleep'); pet.sleep(); talk('İyi geceler...', 2200);
    bedTimer.current = setTimeout(() => { if (sceneRef.current === 'bed') wake(); }, 9000);
  };

  const flower = () => {
    if (scene !== 'room') return;
    setMenu(false); setMode('flower'); talk(pick(LINES.flower), 3200);
    setParty(true); later(() => setParty(false), 2200); later(() => setMode('happy'), 3600); later(() => setMode('idle'), 5400);
  };
  const saveName = (e) => { e.preventDefault(); if (pet.rename(draft)) setEdit(false); };
  const needs = Object.entries(pet.risks).filter(([, r]) => r >= 0.6).map(([k]) => WORDS[k]);

  return (
    <div className="dash">
      <div className={`world${bathing ? ' world--bath' : ''}${scene === 'bed' ? ' world--bed' : ''}`}>
        {scene === 'room' && <Garden />}
        <div className="shower" aria-hidden="true"><i /><u className={scene === 'curtain' ? 'on' : ''} /></div>
        {scene === 'bed' && <><div className="moon" aria-hidden="true" /><div className="stars" aria-hidden="true" /></>}
        {said && <div className="world__bubble" role="status">{said}</div>}
        {food && <div className="world__food"><FoodIcon id={food} /></div>}
        <button className="world__pet" onClick={poke} aria-label={`${pet.name} ile oyna`}>
          <StitchSprite mode={mode} facing={1} dirt={pet.dirt} tired={pet.tired} />
        </button>
        {bathing && <div className="bubbles" aria-hidden="true">{BUBBLES.map((b, i) => <i key={i} style={{ left: `${b.l}%`, width: b.s, height: b.s, animationDelay: `${b.d}s` }} />)}</div>}
        {bathing && <div className="tub" aria-hidden="true" />}
        {scene === 'bed' && <div className="bedcover" aria-hidden="true" />}
        <div className={`curtain${scene === 'curtain' ? ' curtain--closed' : ''}`} aria-hidden="true" />
        {party && <div className="hearts" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--x': `${(i - 7) * 26}px`, '--d': `${i * 70}ms` }}>♥</i>)}</div>}
      </div>

      <aside className="panel">
        <div className="panel__name">
          {edit ? (
            <form onSubmit={saveName}><input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={20} aria-label="Yeni ad" autoFocus /><button className="btn btn--pink btn--sm">Kaydet</button></form>
          ) : (<><h2 className="script">{pet.name}</h2><button className="link" onClick={() => { setDraft(pet.name); setEdit(true); }}>Adı değiştir</button></>)}
        </div>
        {needs.length > 0 && <p className="alert" role="alert">Dikkat! {pet.name} çok {needs.join(', ')}. İlgilenmezsen kaybedebilirsin.</p>}
        <div className="streak">
          <h3>Günlük bakım serisi</h3>
          <p className="streak__n"><b>{pet.streak}</b> gün birlikte</p>
          <p className={`streak__state${pet.fedToday ? ' ok' : ''}`}>{pet.fedToday ? '✓ Bugün beslendi' : 'Bugün henüz beslenmedi'}</p>
          <p className="muted">Son besleme: {dateTR(pet.lastFedDate)} · Bugün {pet.feedsToday}/{MAX_FEEDS_PER_DAY} yemek</p>
          {pet.streakBroken && <p className="muted">Seri bozuldu, bugün yeniden başlayabilirsin.</p>}
        </div>
        <Meter label="Tokluk" pct={pet.hungerPct} risk={pet.risks.food} />
        <Meter label="Temizlik" pct={pet.cleanPct} risk={pet.risks.wash} />
        <Meter label="Enerji" pct={pet.energyPct} risk={pet.risks.sleep} />
        <div className="feed">
          <div className="feed__btns">
            <button className="btn btn--pink" onClick={() => setMenu((m) => !m)} disabled={!pet.canFeed || busy} aria-expanded={menu}>{pet.canFeed ? 'Besle' : 'Tok'}</button>
            <button className="btn btn--ghost" onClick={washBtn} disabled={scene === 'curtain' || scene === 'bed'}>{scene === 'curtain' ? 'Yıkanıyor...' : 'Yıka'}</button>
            <button className="btn btn--ghost" onClick={goBed} disabled={scene !== 'room'}>Uyut</button>
            <button className="btn btn--ghost" onClick={flower} disabled={scene !== 'room'}>Çiçek</button>
          </div>
          {scene === 'bath' && <button className="link" onClick={leaveBath}>Küvetten çıkar</button>}
          {scene === 'bed' && <button className="link" onClick={wake}>Uyandır</button>}
          {menu && (
            <div className="feed__menu" role="menu">
              {FOODS.map((f) => (<button key={f.id} role="menuitem" onClick={() => give(f.id)}><span className="feed__icon"><FoodIcon id={f.id} /></span>{f.label}</button>))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function Grave({ pet, onRevive }) {
  return (
    <div className="dash">
      <div className="world world--grave">
        <div className="stars" aria-hidden="true" /><div className="moon" aria-hidden="true" />
        <div className="ghost"><StitchSprite mode="dead" facing={1} /></div>
        <svg className="tomb" viewBox="0 0 160 190" aria-hidden="true">
          <path d="M20 190V70a60 60 0 0 1 120 0v120z" fill="#b9bfc9" /><path d="M20 190V70a60 60 0 0 1 120 0v120z" fill="none" stroke="#8d95a3" strokeWidth="5" />
          <text x="80" y="92" textAnchor="middle" fontSize="22" fontWeight="700" fill="#5b6270" fontFamily="Cormorant Garamond, serif">R.I.P</text>
          <path d="M80 150c-9-12-26-3-17 11l17 17 17-17c9-14-8-23-17-11z" fill="#d86a85" />
        </svg>
        <div className="world__ground world__ground--dark" />
        <div className="grass" aria-hidden="true">{['#f7c6d0', '#fff4ea', '#e98aa1', '#f7c6d0', '#fff4ea'].map((c, i) => <i key={i} style={{ background: c, left: `${12 + i * 17}%` }} />)}</div>
      </div>
      <aside className="panel">
        <h2 className="script">{pet.name}</h2>
        <p className="grave__t">{pet.name} aramızdan ayrıldı...</p>
        <p>{pet.deathReason}</p>
        <p className="muted">Ama sevgiyle çağırırsan geri gelir.</p>
        <button className="btn btn--pink btn--wide" onClick={onRevive}>Geri getir ♥</button>
        {pet.deaths > 0 && <p className="muted">Şimdiye kadar {pet.deaths} kez kaybedildi.</p>}
      </aside>
    </div>
  );
}

export default function PetDashboard({ welcome }) {
  const pet = usePet();
  const [revived, setRevived] = useState(false);
  if (pet.dead) return <Grave pet={pet} onRevive={() => { pet.revive(); setRevived(true); }} />;
  return <Alive welcome={welcome || revived} />;
}
