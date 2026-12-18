// Saf davranış mantığı (React yok) -> test edilebilir.
export const WALK_SPEED = 34; // px/sn ortalama; her yürüyüşte biraz değişir

// Durumdan duruma geçiş ağırlıkları.
const BASE = {
  idle:  { walk: 4, look: 3, sit: 2, wave: 1, dance: 0.6, flower: 0.8, jump: 0.6 },
  walk:  { idle: 3, look: 2, sit: 1, jump: 0.5, dance: 0.3 },
  look:  { idle: 3, walk: 2, sit: 2, wave: 1, flower: 0.5 },
  sit:   { idle: 3, sleep: 2, look: 2 },
  sleep: { sit: 1 },
  wave:  { idle: 3, look: 1 },
  react: { idle: 1 }, eat: { happy: 1 }, happy: { idle: 1 },
  yawn:  { sit: 2, sleep: 1.5, idle: 1 },
  scratch: { idle: 2, look: 1 },
  dance: { idle: 2, happy: 0.5 },
  jump:  { idle: 2, walk: 1 },
  flower: { idle: 3, happy: 1 },
};
const DURATION = {
  idle: [2000, 5000], walk: [4000, 9000], look: [2000, 4000], sit: [4000, 9000],
  sleep: [12000, 25000], wave: [1800, 2400], react: [1400, 1400], eat: [2200, 2200], happy: [2200, 2200],
  yawn: [2200, 2200], scratch: [2600, 3400], dance: [3000, 4200], jump: [1200, 1200], flower: [3400, 3800],
};

export function durationFor(state, rng = Math.random) {
  const [a, b] = DURATION[state] ?? DURATION.idle;
  return a + rng() * (b - a);
}

// opts: boolean (canWalk) ya da { canWalk, tired 0-3, dirt 0-3 }. Yorgun/kirli Stitch farklı davranır.
export function pickNext(current, rng = Math.random, opts = true) {
  const { canWalk = true, tired = 0, dirt = 0 } = typeof opts === 'object' ? opts : { canWalk: opts };
  const w = { ...(BASE[current] ?? BASE.idle) };
  if (!canWalk) delete w.walk;
  if (tired >= 1) {
    if (['idle', 'look', 'walk'].includes(current)) w.yawn = tired * 1.2;
    if (w.sit) w.sit *= 1 + tired;
    if (w.sleep) w.sleep *= 1 + tired * 1.5;
    if (w.walk) w.walk *= tired >= 2 ? 0.35 : 0.7;
  }
  if (tired >= 2) { delete w.dance; delete w.jump; }
  if (dirt >= 1 && ['idle', 'look', 'walk'].includes(current)) w.scratch = dirt * 1.1;
  const entries = Object.entries(w);
  if (!entries.length) return 'idle';
  const total = entries.reduce((n, [, x]) => n + x, 0);
  let r = rng() * total;
  for (const [s, x] of entries) { if ((r -= x) < 0) return s; }
  return entries[0][0];
}

const MARGIN_X = 48, MARGIN_TOP = 84, MARGIN_BOTTOM = 14;
export function limits(b, size, inset = {}) {
  const minX = inset.left ?? MARGIN_X, minY = MARGIN_TOP;
  return { minX, minY, maxX: Math.max(minX, b.w - size - (inset.right ?? MARGIN_X)), maxY: Math.max(minY, b.h - size - (inset.bottom ?? MARGIN_BOTTOM)) };
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Hedef nokta: tüm alana yayılır, son gidilen yerlerden uzak durur (hist), aynı köşede sıkışmaz.
export function pickTarget(b, size, x, y, rng = Math.random, inset, hist = []) {
  const l = limits(b, size, inset);
  const minDist = Math.min(220, (l.maxX - l.minX + l.maxY - l.minY) / 5);
  let best = null, bestScore = -1;
  for (let i = 0; i < 12; i++) {
    const tx = l.minX + rng() * (l.maxX - l.minX);
    // Alanın alt yarısını biraz tercih et ama her yere gitsin.
    const ty = rng() < 0.6 ? l.minY + (0.4 + rng() * 0.6) * (l.maxY - l.minY) : l.minY + rng() * (l.maxY - l.minY);
    const near = Math.min(Math.hypot(tx - x, ty - y), ...hist.map((h) => Math.hypot(tx - h.x, ty - h.y)));
    if (near > bestScore) { bestScore = near; best = { x: tx, y: ty }; }
    if (near >= minDist) break;
  }
  return best;
}

export const LINES = {
  poke: ['Hihi!', 'Gıdıklanıyorum!', 'Hey, buradayım!', 'Bana mı dokundun?'],
  wake: ['Uyandım, uyandım!', 'Hmm? Ne oldu?'],
  idle: ['Bugün nasılsın?', 'Biraz yürüyeyim...', 'Seninle olmak güzel.', 'Karnım acıktı mı ne?'],
  wave: ['Selam!', 'Merhaba!', 'Seni gördüm!'],
  dirty: ['Biraz kirlendim...', 'Yıkanmam lazım galiba.', 'Üstüm başım toz içinde!'],
  tired: ['Çok uykum var...', 'Gözlerim kapanıyor...', 'Biraz uyusam mı?'],
  flower: ['Bu çiçek senin için!', 'Sana bir çiçek buldum!', 'Al, sana!'],
  fed: ['Çok lezzetliydi!', 'Teşekkür ederim!', 'Mmm, harika!'],
  full: ['Karnım tok!', 'Şimdilik yeterli, sağ ol.'],
};
export const pick = (arr, rng = Math.random) => arr[Math.floor(rng() * arr.length)];
