import { useEffect, useState } from 'react';
import { SITE } from './config.js';
import { usePet } from './pet/petStore.js';
import StitchCompanion from './pet/StitchCompanion.jsx';
import PetNamingScreen from './pet/PetNamingScreen.jsx';
import PetDashboard from './pet/PetDashboard.jsx';
import Lock, { isUnlocked } from './site/Lock.jsx';
import Intro from './site/Intro.jsx';
import Gate, { isOpen } from './site/Gate.jsx';
import Icon from './site/Icon.jsx';
import FloralBackdrop from './site/FloralBackdrop.jsx';
import { HomePage, MemoriesPage, LetterPage } from './site/Pages.jsx';
import MoodPage from './mood/MoodPage.jsx';
import PlannerPage from './mood/PlannerPage.jsx';
import PeriodPage from './mood/PeriodPage.jsx';
import SleepPage from './couple/SleepPage.jsx';
import SchoolPage from './school/SchoolPage.jsx';
import { startCouple, useCouple } from './couple/store.js';
import { readTodayMood, applyMood } from './mood/useLocal.js';
import { localDateKey } from './pet/dateUtils.js';

const TABS = [
  { id: 'home', label: 'Ana sayfa', icon: 'home', group: 0 },
  { id: 'memories', label: 'Anılar', icon: 'image', group: 0 },
  { id: 'letter', label: 'Mektup', icon: 'mail', group: 0 },
  { id: 'school', label: 'Okul', icon: 'book', group: 1 },
  { id: 'planner', label: 'Planlar', icon: 'calendar', group: 1 },
  { id: 'mood', label: 'Ruh hali', icon: 'smile', group: 1 },
  { id: 'period', label: 'Regl takvimi', icon: 'drop', group: 1 },
  { id: 'night', label: 'İyi geceler', icon: 'moon', group: 1 },
  { id: 'stitch', label: 'Stitch', icon: 'paw', group: 2 },
];
const LUSH = ['mood', 'planner', 'period', 'night', 'school'];
// Yüzen Stitch alt menünün ve üst çubuğun üstüne çıkmasın.
const getInset = () => ({ left: 48, bottom: window.innerWidth >= 860 ? 118 : 96 });

function StitchTab() {
  const pet = usePet();
  const [welcome, setWelcome] = useState(false);
  return (
    <section className="page page--wide">
      {pet.named ? <PetDashboard welcome={welcome} /> : <PetNamingScreen onNamed={() => setWelcome(true)} />}
    </section>
  );
}

function Toast() {
  const { toast, dismissToast } = useCouple();
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(dismissToast, 7000); return () => clearTimeout(t); }, [toast, dismissToast]);
  if (!toast) return null;
  return (
    <div className={`toast toast--${toast.kind}`} role="status" key={toast.id}>
      <span aria-hidden="true">✦</span><p>{toast.text}</p><button onClick={dismissToast} aria-label="Kapat">×</button>
    </div>
  );
}

export default function App() {
  const pet = usePet();
  const afterGate = () => (isUnlocked() ? 'intro' : 'lock');
  const [stage, setStage] = useState(() => (isOpen() ? afterGate() : 'gate')); // gate | lock | intro | site
  const [tab, setTab] = useState('home');
  const [dir, setDir] = useState('fwd');
  useEffect(() => { applyMood(readTodayMood(localDateKey())); }, []);
  useEffect(() => { if (stage === 'site') startCouple(); }, [stage]);
  if (stage === 'gate') return <Gate onOpen={() => setStage(afterGate())} />;
  if (stage === 'lock') return <Lock onUnlock={() => setStage('intro')} />;
  if (stage === 'intro') return <Intro onDone={() => setStage('site')} />;

  const idx = (id) => TABS.findIndex((t) => t.id === id);
  const go = (id) => { if (id === tab) return; setDir(idx(id) > idx(tab) ? 'fwd' : 'back'); setTab(id); };
  const alert = pet.named && (pet.dead || pet.danger);
  const days = Math.max(0, Math.floor((Date.now() - new Date(SITE.startDate).getTime()) / 864e5));
  const cur = TABS[idx(tab)];

  return (
    <div className="shell">
      <FloralBackdrop lush={LUSH.includes(tab)} />
      <header className="topbar">
        <span className="topbar__brand script">{SITE.herName}</span>
        <span className="topbar__title" key={tab}>{cur.label}</span>
        <span className="topbar__chip">♥ {days}. gün</span>
      </header>
      <main className={`content dir-${dir}`} key={tab}>
        {tab === 'home' && <HomePage goStitch={() => go('stitch')} goSchool={() => go('school')} />}
        {tab === 'memories' && <MemoriesPage />}
        {tab === 'letter' && <LetterPage />}
        {tab === 'school' && <SchoolPage />}
        {tab === 'planner' && <PlannerPage />}
        {tab === 'mood' && <MoodPage />}
        {tab === 'period' && <PeriodPage />}
        {tab === 'night' && <SleepPage />}
        {tab === 'stitch' && <StitchTab />}
      </main>
      <nav className="dock" aria-label="Bölümler">
        {TABS.map((t, i) => (
          <span key={t.id} className="dock__cell">
            {i > 0 && TABS[i - 1].group !== t.group && <i className="dock__sep" aria-hidden="true" />}
            <button className={`dock__item${tab === t.id ? ' on' : ''}`} onClick={() => go(t.id)} aria-label={t.label} aria-current={tab === t.id ? 'page' : undefined}>
              <Icon name={t.icon} />
              <span className="dock__tip" aria-hidden="true">{t.label}</span>
              {tab === t.id && <i className="dock__bloom" aria-hidden="true">✿</i>}
              {t.id === 'stitch' && alert && <i className="dock__badge" aria-label="Stitch'in ilgiye ihtiyacı var">!</i>}
            </button>
          </span>
        ))}
      </nav>
      <Toast />
      {pet.named && <StitchCompanion name={pet.name} hidden={tab === 'stitch' || pet.dead} getInset={getInset} dirt={pet.dirt} tired={pet.tired} />}
    </div>
  );
}
