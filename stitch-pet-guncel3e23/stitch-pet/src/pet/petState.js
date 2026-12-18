import { localDateKey, dayDiff } from './dateUtils.js';

export const MAX_FEEDS_PER_DAY = 3;
// ÖLÜM EŞİKLERİ: bunlardan biri aşılırsa Stitch ölür. İstersen buradan kolaylaştır / zorlaştır.
export const LIMITS = { foodDays: 4, washHours: 96, sleepHours: 96 }; // sınırsız besleme = sınırsız ödül olmasın

export const FOODS = [
  { id: 'cookie', label: 'Kurabiye' },
  { id: 'pancake', label: 'Pankek' },
  { id: 'icecream', label: 'Dondurma' },
  { id: 'pizza', label: 'Pizza' },
];

export const initialState = () => ({
  version: 1,
  name: '',
  lastFedDate: null, // 'YYYY-MM-DD' (yerel)
  lastWashedAt: null, // ms; kirlenme buna göre hesaplanır
  lastSleptAt: null,
  bornAt: null,
  diedAt: null,
  deathReason: '',
  deaths: 0,
  streak: 0,
  feedsToday: 0,
  feedsDate: null, // feedsToday hangi güne ait
  bestStreak: 0,
  prefs: { speechBubbles: true },
});

export function setName(state, name, nowMs = Date.now()) {
  const clean = String(name ?? '').trim().replace(/\s+/g, ' ').slice(0, 20);
  if (!clean) return { state, ok: false };
  return { state: { ...state, name: clean, lastWashedAt: state.lastWashedAt ?? nowMs, lastSleptAt: state.lastSleptAt ?? nowMs, bornAt: state.bornAt ?? nowMs }, ok: true };
}

const hoursSince = (t, now) => (t == null ? 0 : Math.max(0, (now.getTime() - t) / 36e5));
// Her ihtiyaç için 0..1+ risk. 1'e ulaşan ölür.
export function risksOf(state, now = new Date()) {
  const today = localDateKey(now);
  const fedKey = state.lastFedDate ?? (state.bornAt ? localDateKey(new Date(state.bornAt)) : null);
  const foodGap = fedKey ? Math.max(0, dayDiff(fedKey, today)) : 0;
  return { food: foodGap / LIMITS.foodDays, wash: hoursSince(state.lastWashedAt, now) / LIMITS.washHours, sleep: hoursSince(state.lastSleptAt, now) / LIMITS.sleepHours };
}
export const REASONS = { food: 'Çok uzun süre aç kaldı.', wash: 'Çok uzun süre yıkanmadı.', sleep: 'Çok uzun süre uyutulmadı.' };

// Süre dolduysa öldür (saf fonksiyon: aynı state'i ya da yenisini döner).
export function checkDeath(state, now = new Date()) {
  if (state.diedAt != null || !state.bornAt) return state;
  const r = risksOf(state, now);
  const kind = ['food', 'wash', 'sleep'].find((k) => r[k] >= 1);
  if (!kind) return state;
  return { ...state, diedAt: now.getTime(), deathReason: REASONS[kind], deaths: state.deaths + 1 };
}
export function sleep(state, now = new Date()) {
  return state.diedAt != null ? state : { ...state, lastSleptAt: now.getTime() };
}
export function revive(state, now = new Date()) {
  const ms = now.getTime();
  return { ...state, diedAt: null, deathReason: '', bornAt: ms, lastWashedAt: ms, lastSleptAt: ms, lastFedDate: null, streak: 0, feedsToday: 0, feedsDate: null };
}

// Ekranda gösterilecek türetilmiş değerler (kayıtlı state'ten hesaplanır).
export function getView(state, now = new Date()) {
  const today = localDateKey(now);
  const gap = state.lastFedDate ? dayDiff(state.lastFedDate, today) : null;
  const fedToday = gap !== null && gap <= 0;
  // Dün beslendiyse seri hâlâ yaşıyor; daha eskiyse kırılmış sayılır.
  const alive = gap !== null && gap <= 1;
  const feedsToday = state.feedsDate === today ? state.feedsToday : 0;
  // Kirlenme: son yıkamadan geçen saate göre 0 (temiz) .. 3 (çok kirli)
  const hours = state.lastWashedAt == null ? 0 : Math.max(0, (now.getTime() - state.lastWashedAt) / 36e5);
  const dirt = hours < 6 ? 0 : hours < 14 ? 1 : hours < 24 ? 2 : 3;
  const risks = risksOf(state, now);
  const sleepH = hoursSince(state.lastSleptAt, now);
  const tired = sleepH < 10 ? 0 : sleepH < 18 ? 1 : sleepH < 30 ? 2 : 3;
  const dead = state.diedAt != null;
  const worst = Math.max(risks.food, risks.wash, risks.sleep);
  return {
    dead, deathReason: state.deathReason, deaths: state.deaths,
    risks, danger: !dead && worst >= 0.6, tired, energyPct: Math.round(((3 - tired) / 3) * 100),
    hungerPct: Math.round(Math.max(0, 1 - risks.food) * 100),
    dirt,
    cleanPct: Math.round(((3 - dirt) / 3) * 100),
    named: state.name.length > 0,
    name: state.name,
    today,
    fedToday,
    streak: alive ? state.streak : 0,
    streakBroken: gap !== null && gap > 1 && state.streak > 0,
    lastFedDate: state.lastFedDate,
    feedsToday,
    canFeed: feedsToday < MAX_FEEDS_PER_DAY,
    bestStreak: state.bestStreak,
  };
}

export function wash(state, now = new Date()) {
  return { ...state, lastWashedAt: now.getTime() };
}

export function feed(state, foodId, now = new Date()) {
  if (!FOODS.some((f) => f.id === foodId)) return { state, result: { fed: false, reason: 'unknown-food' } };
  const today = localDateKey(now);
  const view = getView(state, now);
  if (view.dead) return { state, result: { fed: false, reason: 'dead' } };
  if (!view.canFeed) return { state, result: { fed: false, reason: 'full', streak: view.streak } };

  const gap = state.lastFedDate ? dayDiff(state.lastFedDate, today) : null;
  let streak = state.streak;
  let dailyReward = false;

  if (gap === null) { streak = 1; dailyReward = true; }       // ilk besleme
  else if (gap === 1) { streak += 1; dailyReward = true; }    // ardışık gün
  else if (gap > 1) { streak = 1; dailyReward = true; }       // gün atlandı: sıfırla, yeniden başla
  // gap <= 0: aynı gün (ya da saat geri alınmış) -> seri/ödül değişmez

  const next = {
    ...state,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    lastFedDate: dailyReward ? today : state.lastFedDate,
    feedsToday: view.feedsToday + 1,
    feedsDate: today,
  };
  return { state: next, result: { fed: true, dailyReward, streak, streakReset: dailyReward && gap > 1 } };
}

// localStorage'dan gelen veriye güvenme: bozuksa temiz başla.
export function sanitize(raw) {
  const base = initialState();
  if (!raw || typeof raw !== 'object') return base;
  const dateOk = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const int = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
  return {
    ...base,
    name: typeof raw.name === 'string' ? raw.name.slice(0, 20) : '',
    lastFedDate: dateOk(raw.lastFedDate) ? raw.lastFedDate : null,
    lastWashedAt: Number.isFinite(raw.lastWashedAt) && raw.lastWashedAt > 0 ? raw.lastWashedAt : null,
    lastSleptAt: Number.isFinite(raw.lastSleptAt) && raw.lastSleptAt > 0 ? raw.lastSleptAt : null,
    bornAt: Number.isFinite(raw.bornAt) && raw.bornAt > 0 ? raw.bornAt : null,
    diedAt: Number.isFinite(raw.diedAt) && raw.diedAt > 0 ? raw.diedAt : null,
    deathReason: typeof raw.deathReason === 'string' ? raw.deathReason.slice(0, 60) : '',
    deaths: int(raw.deaths),
    streak: int(raw.streak),
    bestStreak: int(raw.bestStreak),
    feedsToday: int(raw.feedsToday),
    feedsDate: dateOk(raw.feedsDate) ? raw.feedsDate : null,
    prefs: { ...base.prefs, ...(raw.prefs && typeof raw.prefs === 'object' ? raw.prefs : {}) },
  };
}
