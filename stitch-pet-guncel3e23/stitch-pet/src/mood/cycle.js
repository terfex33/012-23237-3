// Takvim hesapları (saf mantık). Tarihler yerel 'YYYY-MM-DD'.
import { localDateKey, dayDiff } from '../pet/dateUtils.js';

export const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return localDateKey(new Date(y, m - 1, d + n)); };
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;

export function analyse(days, todayKey) {
  const set = new Set(days);
  const sorted = [...set].sort();
  const runs = [];
  for (const k of sorted) {
    if (set.has(addDays(k, -1)) && runs.length) runs[runs.length - 1].len++;
    else runs.push({ start: k, len: 1 });
  }
  const starts = runs.map((r) => r.start);
  const gaps = starts.slice(1).map((s, i) => dayDiff(starts[i], s)).filter((g) => g >= 18 && g <= 60).slice(-3);
  const cycle = gaps.length ? Math.round(avg(gaps)) : 28;
  const lens = runs.map((r) => r.len).filter((l) => l <= 10).slice(-3);
  const plen = lens.length ? Math.round(avg(lens)) : 5;
  const last = starts.length ? starts[starts.length - 1] : null;
  const predicted = []; const predictedSet = new Set();
  if (last) {
    for (let n = 1; n <= 6 && predicted.length < 2; n++) {
      const start = addDays(last, cycle * n), end = addDays(start, plen - 1);
      if (dayDiff(todayKey, end) >= 0) { predicted.push({ start, end }); for (let i = 0; i < plen; i++) predictedSet.add(addDays(start, i)); }
    }
  }
  const next = predicted[0] ?? null;
  return { cycle, plen, last, predicted, predictedSet, next, until: next ? dayDiff(todayKey, next.start) : null, cycleDay: last ? dayDiff(last, todayKey) + 1 : null };
}
