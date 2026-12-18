import { useSyncExternalStore } from 'react';
import { SYNC, COUPLE } from '../config.js';

const WHO_KEY = 'bg-who-v1';
const LOCAL_KEY = 'bg-couple-local-v1';
const blank = () => ({ asleep: false, at: 0, msg: '', seq: 0, status: '', statusAt: 0, evt: '' });
// "Şu an ne yapıyorum" durumları (Okul sayfasında seçilir, diğerine haber gider).
export const STATUS = [
  { id: 'school', label: 'Okuldayım', short: 'okulda' },
  { id: 'course', label: 'Kurstayım', short: 'kursta' },
  { id: 'way', label: 'Yoldayım', short: 'yolda' },
  { id: 'home', label: 'Evdeyim', short: 'evde' },
  { id: 'free', label: 'Boşum', short: 'boş' },
];
const read = (k, d) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch { return d; } };

let who = read(WHO_KEY, null);
let people = { her: blank(), him: blank() };
let mode = SYNC.firebase?.apiKey ? 'connecting' : 'local'; // local | connecting | cloud | error
let toast = null;
let ready = false; // ilk veri geldi mi (açılışta bildirim yağmasın)
let backend = null;
const listeners = new Set();
let snap = null;
const build = () => { snap = { who, people, mode, toast }; };
const emit = () => { build(); listeners.forEach((l) => l()); };
build();

const nameOf = (id) => COUPLE[id]?.name ?? id;

function apply(next) {
  const prev = people;
  people = { her: { ...blank(), ...next.her }, him: { ...blank(), ...next.him } };
  if (ready && who) {
    const other = who === 'her' ? 'him' : 'her';
    if (people[other].seq > prev[other].seq) {
      const o = people[other];
      const st = STATUS.find((x) => x.id === o.status);
      const text = o.evt === 'status' && st ? `${nameOf(other)} şu an ${st.short}.`
        : o.asleep ? `${nameOf(other)} uyudu. İyi geceler!${o.msg ? ` "${o.msg}"` : ''}` : `${nameOf(other)} uyandı. Günaydın!${o.msg ? ` "${o.msg}"` : ''}`;
      toast = { id: Date.now(), text, kind: o.evt === 'status' ? 'day' : o.asleep ? 'night' : 'day' };
      try { if ('Notification' in window && Notification.permission === 'granted') new Notification(o.asleep ? 'İyi geceler' : 'Günaydın', { body: text }); } catch { /* yok say */ }
      try { navigator.vibrate?.([120, 60, 120]); } catch { /* yok say */ }
    }
  }
  ready = true;
  emit();
}

function startLocal() {
  backend = { write: (id, patch) => { const cur = read(LOCAL_KEY, {}); localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...cur, [id]: { ...blank(), ...cur[id], ...patch } })); apply(read(LOCAL_KEY, {})); } };
  apply(read(LOCAL_KEY, {}));
  window.addEventListener('storage', (e) => { if (e.key === LOCAL_KEY) apply(read(LOCAL_KEY, {})); });
}

async function startCloud() {
  try {
    const [{ initializeApp }, fs] = await Promise.all([import('firebase/app'), import('firebase/firestore')]);
    const db = fs.getFirestore(initializeApp(SYNC.firebase));
    const ref = fs.doc(db, 'couple', 'status');
    backend = { write: (id, patch) => fs.setDoc(ref, { [id]: patch }, { merge: true }) };
    fs.onSnapshot(ref, (d) => { mode = 'cloud'; apply(d.data() ?? {}); }, () => { mode = 'error'; emit(); });
  } catch { mode = 'error'; emit(); }
}

let started = false;
export function startCouple() {
  if (started || typeof window === 'undefined') return; started = true;
  if (SYNC.firebase?.apiKey) startCloud(); else startLocal();
}

export const coupleActions = {
  choose(id) { who = id; try { localStorage.setItem(WHO_KEY, JSON.stringify(id)); } catch { /* yok say */ } ready = true; emit(); },
  // iyi geceler / günaydın
  setAsleep(asleep, msg = '') {
    if (!who || !backend) return false;
    const patch = { asleep, at: Date.now(), msg: msg.trim().slice(0, 80), seq: Date.now(), evt: asleep ? 'sleep' : 'wake' };
    people = { ...people, [who]: { ...people[who], ...patch } }; emit();
    backend.write(who, patch);
    return true;
  },
  setStatus(status) {
    if (!who || !backend) return false;
    const patch = { status, statusAt: Date.now(), seq: Date.now(), evt: 'status', msg: '' };
    people = { ...people, [who]: { ...people[who], ...patch } }; emit();
    backend.write(who, patch);
    return true;
  },
  dismissToast() { toast = null; emit(); },
  async askNotifications() { try { return await Notification.requestPermission(); } catch { return 'denied'; } },
};
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useCouple = () => ({ ...useSyncExternalStore(subscribe, () => snap), ...coupleActions });
