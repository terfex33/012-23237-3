import { useSyncExternalStore } from 'react';
import { initialState, sanitize, setName, feed, wash, sleep, revive, checkDeath, getView } from './petState.js';
import { msUntilMidnight } from './dateUtils.js';

const KEY = 'stitch-pet-v1';
const listeners = new Set();
let state = load();
let tick = 0; // gün değişince görünümü yenilemek için
state = checkDeath(state);
let view = getView(state);

function load() {
  try { return sanitize(JSON.parse(localStorage.getItem(KEY))); }
  catch { return initialState(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* özel mod / dolu: sessizce geç */ }
}
function emit() {
  const d = checkDeath(state);
  if (d !== state) { state = d; save(); }
  view = getView(state);
  listeners.forEach((l) => l());
}

// Gece yarısı geçince (sayfa açıkken) arayüz yeni güne geçsin.
function scheduleMidnight() {
  setTimeout(() => { tick++; emit(); scheduleMidnight(); }, msUntilMidnight());
}
if (typeof window !== 'undefined') {
  scheduleMidnight();
  setInterval(emit, 60000); // kirlilik zamanla artsın diye dakikada bir tazele
  // Başka sekmede değişiklik olursa senkronla.
  window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); emit(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) emit(); });
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
const getSnapshot = () => view;

export const petActions = {
  rename(name) {
    const r = setName(state, name);
    if (r.ok) { state = r.state; save(); emit(); }
    return r.ok;
  },
  feed(foodId) {
    const r = feed(state, foodId);
    if (r.result.fed) { state = r.state; save(); emit(); }
    return r.result;
  },
  wash() { state = wash(state); save(); emit(); },
  sleep() { state = sleep(state); save(); emit(); },
  revive() { state = revive(state); save(); emit(); },
  setPref(key, value) {
    state = { ...state, prefs: { ...state.prefs, [key]: value } };
    save(); emit();
  },
  getPrefs: () => state.prefs,
};

export function usePet() {
  const v = useSyncExternalStore(subscribe, getSnapshot);
  return { ...v, ...petActions };
}
