import assert from 'node:assert/strict';
import { nowState, fmtLeft, toMin, sorted } from '../src/school/schedule.js';
const at = (h, m) => new Date(2026, 11, 7, h, m);
const day = [
  { id: 1, kind: 'ders', name: 'Matematik', start: '09:00', end: '09:40' },
  { id: 2, kind: 'ders', name: 'Fizik', start: '09:50', end: '10:30' },
  { id: 3, kind: 'kurs', name: 'İngilizce kursu', start: '17:00', end: '18:30' },
];
assert.equal(nowState([], at(9, 0)).kind, 'none');
assert.equal(nowState(day, at(8, 30)).kind, 'before');
let s = nowState(day, at(9, 10)); assert.equal(s.kind, 'in'); assert.equal(s.cur.name, 'Matematik'); assert.equal(s.curLeft, 30); assert.equal(s.schoolLeft, 80); assert.equal(s.next.name, 'Fizik');
s = nowState(day, at(9, 45)); assert.equal(s.kind, 'break'); assert.equal(s.nextIn, 5);
s = nowState(day, at(10, 30)); assert.equal(s.kind, 'break'); assert.equal(s.next.name, 'İngilizce kursu'); assert.equal(s.schoolLeft, null); // okul bitti, kurs sırada
s = nowState(day, at(17, 30)); assert.equal(s.kind, 'in'); assert.equal(s.cur.kind, 'kurs'); assert.equal(s.curLeft, 60);
assert.equal(nowState(day, at(19, 0)).kind, 'done');
assert.equal(fmtLeft(80), '1 sa 20 dk'); assert.equal(fmtLeft(45), '45 dk'); assert.equal(fmtLeft(0), '0 dk');
assert.deepEqual(sorted([day[2], day[0]]).map((l) => l.id), [1, 3]); assert.equal(toMin('08:05'), 485);
console.log('Okul testleri geçti ✔');
