import assert from 'node:assert/strict';
import { initialState, setName, feed, wash, sleep, revive, checkDeath, getView, sanitize, MAX_FEEDS_PER_DAY } from '../src/pet/petState.js';

const d = (y, m, day, h = 12) => new Date(y, m - 1, day, h);
let s = setName(initialState(), '  Little   Mochi ').state;
assert.equal(s.name, 'Little Mochi');
assert.equal(setName(s, '   ').ok, false);

// 1. ilk besleme
let r = feed(s, 'cookie', d(2026, 12, 1)); s = r.state;
assert.equal(r.result.streak, 1); assert.ok(r.result.dailyReward);

// 2. aynı gün tekrar: seri artmaz, ödül yok
r = feed(s, 'pizza', d(2026, 12, 1, 23)); s = r.state;
assert.equal(r.result.streak, 1); assert.equal(r.result.dailyReward, false);

// 3. günlük limit
r = feed(s, 'pizza', d(2026, 12, 1, 23)); s = r.state;
r = feed(s, 'pizza', d(2026, 12, 1, 23));
assert.equal(r.result.fed, false); assert.equal(r.result.reason, 'full');

// 4. gece yarısından hemen sonra = yeni gün, seri 2
r = feed(s, 'cookie', new Date(2026, 11, 2, 0, 5)); s = r.state;
assert.equal(r.result.streak, 2);

// 5. seri 2 gün sonra hâlâ "yaşıyor" görünür ama bugün beslenmedi
let v = getView(s, d(2026, 12, 3));
assert.equal(v.streak, 2); assert.equal(v.fedToday, false);

// 6. gün atlanınca görünümde 0, bir sonraki beslemede 1'den başlar
v = getView(s, d(2026, 12, 5));
assert.equal(v.streak, 0); assert.ok(v.streakBroken);
r = feed(s, 'cookie', d(2026, 12, 5)); s = r.state;
assert.equal(r.result.streak, 1); assert.ok(r.result.streakReset);
assert.equal(s.bestStreak, 2);

// 7. ay / yıl geçişi + yaz saati
s = feed(setName(initialState(), 'A').state, 'cookie', d(2026, 12, 31)).state;
assert.equal(feed(s, 'cookie', d(2027, 1, 1)).result.streak, 2);
s = feed(setName(initialState(), 'A').state, 'cookie', d(2026, 3, 28)).state;
assert.equal(feed(s, 'cookie', d(2026, 3, 29)).result.streak, 2);

// 8. saat geri alınırsa seri bozulmaz
s = feed(setName(initialState(), 'A').state, 'cookie', d(2026, 12, 10)).state;
r = feed(s, 'cookie', d(2026, 12, 8));
assert.equal(r.result.dailyReward, false); assert.equal(r.result.streak, 1);

// 9. bozuk localStorage verisi
assert.deepEqual(sanitize('çöp'), initialState());
assert.equal(sanitize({ name: 5, streak: -3, lastFedDate: 'x' }).streak, 0);

assert.equal(MAX_FEEDS_PER_DAY, 3);

// 10. kirlenme + yıkama
const t0 = Date.UTC(2026, 11, 1, 10); const H = 36e5;
let w = setName(initialState(), 'A', t0).state;
assert.equal(w.lastWashedAt, t0);
assert.equal(getView(w, new Date(t0 + 1 * H)).dirt, 0);
assert.equal(getView(w, new Date(t0 + 7 * H)).dirt, 1);
assert.equal(getView(w, new Date(t0 + 15 * H)).dirt, 2);
assert.equal(getView(w, new Date(t0 + 30 * H)).dirt, 3);
assert.equal(getView(w, new Date(t0 + 30 * H)).cleanPct, 0);
w = wash(w, new Date(t0 + 30 * H));
assert.equal(getView(w, new Date(t0 + 31 * H)).dirt, 0);
assert.equal(setName(w, 'B', 5).state.lastWashedAt, w.lastWashedAt); // ad değişince yıkama sıfırlanmaz
assert.equal(sanitize({ lastWashedAt: 'x' }).lastWashedAt, null);
// 12. uyku, ölüm, diriliş
{
  const born = new Date(2026, 11, 1, 10).getTime();
  let p = setName(initialState(), 'Mochi', born).state;
  assert.equal(checkDeath(p, new Date(2026, 11, 2, 10)), p);                 // erken: yaşıyor
  assert.equal(getView(p, new Date(2026, 11, 1, 11)).danger, false);
  p = feed(p, 'cookie', new Date(2026, 11, 4, 9)).state;                      // yemek riski sıfırlansın
  p = sleep(p, new Date(2026, 11, 3, 10));
  const late = new Date(2026, 11, 5, 12);                                     // 98 saat sonra
  assert.equal(getView(p, late).danger, true);
  const dead = checkDeath(p, late);
  assert.ok(dead.diedAt); assert.equal(dead.deathReason, 'Çok uzun süre yıkanmadı.'); assert.equal(dead.deaths, 1);
  assert.equal(getView(dead, late).dead, true);
  assert.equal(feed(dead, 'cookie', late).result.reason, 'dead');
  assert.equal(sleep(dead, late), dead);
  assert.equal(checkDeath(dead, late), dead);                                 // iki kez ölmez
  const back = revive(dead, late);
  assert.equal(getView(back, late).dead, false); assert.equal(back.deaths, 1); assert.equal(back.streak, 0);
  assert.equal(checkDeath(back, new Date(2026, 11, 6, 12)), back);
  // yemek açlığı: 4 gün yemeyen ölür
  const f = checkDeath(sleep(wash(setName(initialState(), 'A', born).state, new Date(2026, 11, 4, 20)), new Date(2026, 11, 4, 20)), new Date(2026, 11, 5, 9));
  assert.equal(f.deathReason, 'Çok uzun süre aç kaldı.');
  assert.equal(getView(setName(initialState(), 'A', born).state, new Date(2026, 11, 1, 12)).energyPct, 100);
}
console.log('Tüm streak testleri geçti ✔');

// 11. takvim analizi
import { analyse, addDays } from '../src/mood/cycle.js';
assert.equal(addDays('2026-12-31', 1), '2027-01-01');
const mk = (start, n) => Array.from({ length: n }, (_, i) => addDays(start, i));
const days = [...mk('2026-09-01', 5), ...mk('2026-09-29', 5), ...mk('2026-10-27', 4)];
const a = analyse(days, '2026-11-05');
assert.equal(a.cycle, 28); assert.equal(a.plen, 5); assert.equal(a.last, '2026-10-27');
assert.equal(a.next.start, '2026-11-24'); assert.equal(a.until, 19);
assert.equal(analyse([], '2026-11-05').next, null);
console.log('Takvim testleri geçti ✔');
