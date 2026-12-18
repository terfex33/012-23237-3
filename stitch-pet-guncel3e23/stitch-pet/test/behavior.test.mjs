import assert from 'node:assert/strict';
import { pickNext, pickTarget, limits, durationFor } from '../src/pet/behavior.js';
const all = ['idle','walk','look','sit','sleep','wave','react','eat','happy','yawn','scratch','dance','jump','flower'];
for (let i = 0; i < 2000; i++) {
  const from = all[i % all.length];
  assert.ok(all.includes(pickNext(from)));
  assert.notEqual(pickNext(from, Math.random, false), 'walk');
}
for (let i = 0; i < 500; i++) assert.notEqual(pickNext('idle', Math.random, true) , 'sleep'); // uyku sadece oturmadan
assert.equal(pickNext('sleep'), 'sit');
const b = { w: 1280, h: 720 }, l = limits(b, 84);
for (let i = 0; i < 1000; i++) {
  const t = pickTarget(b, 84, Math.random() * 1000, Math.random() * 600);
  assert.ok(t.x >= l.minX && t.x <= l.maxX && t.y >= l.minY && t.y <= l.maxY);
}
const tiny = limits({ w: 100, h: 100 }, 84); assert.ok(tiny.maxX >= tiny.minX && tiny.maxY >= tiny.minY);
assert.ok(durationFor('walk') >= 4000);
// yorgun / kirli Stitch
let yawns = 0, scratches = 0, dances = 0;
for (let i = 0; i < 3000; i++) {
  const t = pickNext('idle', Math.random, { tired: 3 }); if (t === 'yawn') yawns++; assert.ok(t !== 'dance' && t !== 'jump');
  if (pickNext('idle', Math.random, { dirt: 3 }) === 'scratch') scratches++;
  if (pickNext('idle', Math.random, { tired: 0 }) === 'dance') dances++;
}
assert.ok(yawns > 300 && scratches > 300 && dances > 50);
assert.notEqual(pickNext('idle', Math.random, { canWalk: false, tired: 2 }), 'walk');
// hedefler sıkışmasın: geçmişten uzak, tüm alana yayılmış
const hist = []; const xs = new Set();
for (let i = 0; i < 60; i++) { const t = pickTarget(b, 84, 600, 500, Math.random, {}, hist); hist.push(t); if (hist.length > 4) hist.shift(); xs.add(Math.round(t.x / 200)); assert.ok(t.x >= l.minX && t.x <= l.maxX && t.y >= l.minY && t.y <= l.maxY); }
assert.ok(xs.size >= 4, 'hedefler çok az bölgeye yığılmış');
const ys = []; for (let i = 0; i < 400; i++) ys.push(pickTarget(b, 84, 600, 500).y);
assert.ok(Math.min(...ys) < l.minY + (l.maxY - l.minY) * 0.4, 'üst bölgeye hiç gitmiyor');
console.log('Davranış testleri geçti ✔');
