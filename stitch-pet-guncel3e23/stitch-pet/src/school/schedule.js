// Ders programı hesapları (saf mantık). Saatler "HH:MM".
export const DAYS = [
  { n: 1, s: 'Pzt', l: 'Pazartesi' }, { n: 2, s: 'Sal', l: 'Salı' }, { n: 3, s: 'Çar', l: 'Çarşamba' },
  { n: 4, s: 'Per', l: 'Perşembe' }, { n: 5, s: 'Cum', l: 'Cuma' }, { n: 6, s: 'Cmt', l: 'Cumartesi' }, { n: 0, s: 'Paz', l: 'Pazar' },
];
export const toMin = (hhmm) => { const [h, m] = String(hhmm).split(':').map(Number); return h * 60 + m; };
export const validTime = (t) => /^\d{1,2}:\d{2}$/.test(t || '');
export const sorted = (list = []) => [...list].sort((a, b) => toMin(a.start) - toMin(b.start));
export function fmtLeft(m) { if (m <= 0) return '0 dk'; const h = Math.floor(m / 60); return h ? `${h} sa ${m % 60} dk` : `${m} dk`; }

// Şu anki durum: derste mi, teneffüste mi, okul bitti mi; okul çıkışına ve sonraki derse kalan süre.
export function nowState(lessons, now = new Date()) {
  const list = sorted(lessons);
  if (!list.length) return { kind: 'none' };
  const mins = now.getHours() * 60 + now.getMinutes();
  const cur = list.find((l) => mins >= toMin(l.start) && mins < toMin(l.end));
  const next = list.find((l) => toMin(l.start) > mins);
  const classes = list.filter((l) => l.kind !== 'kurs');
  const lastClass = classes.length ? classes.reduce((a, l) => (toMin(l.end) > toMin(a.end) ? l : a)) : null;
  const schoolLeft = lastClass && mins < toMin(lastClass.end) ? toMin(lastClass.end) - mins : null; // okul çıkışına kalan
  const base = { cur, next, schoolLeft, lastClass, nextIn: next ? toMin(next.start) - mins : null, curLeft: cur ? toMin(cur.end) - mins : null };
  if (cur) return { kind: 'in', ...base };
  if (next) return { kind: mins < toMin(list[0].start) ? 'before' : 'break', ...base };
  return { kind: 'done', ...base };
}
