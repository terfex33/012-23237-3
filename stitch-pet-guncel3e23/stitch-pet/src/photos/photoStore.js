import { useEffect, useState } from 'react';

// Fotoğraflar bu cihazın tarayıcısında IndexedDB'de kalıcı saklanır (localStorage'dan çok daha büyük).
// IndexedDB yoksa (özel mod vb.) oturum boyunca bellekte tutulur.
const DB = 'bg-photos-v1', STORE = 'kv';
let dbp = null;
const mem = new Map();
const subs = new Set();
const notify = () => subs.forEach((f) => f());

function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') { rej(new Error('IndexedDB yok')); return; }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  dbp.catch(() => {});
  return dbp;
}
const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(STORE, mode); const out = fn(t.objectStore(STORE)); t.oncomplete = () => res(out.result); t.onerror = () => rej(t.error); }); };

export async function getPhoto(key) { try { return (await tx('readonly', (s) => s.get(key))) ?? null; } catch { return mem.get(key) ?? null; } }
export async function putPhoto(key, val) { mem.set(key, val); try { await tx('readwrite', (s) => s.put(val, key)); } catch { /* bellekte kaldı */ } notify(); }
export async function delPhoto(key) { mem.delete(key); try { await tx('readwrite', (s) => s.delete(key)); } catch { /* yok say */ } notify(); }
export async function listPhotos(prefix) {
  try {
    const d = await db();
    return await new Promise((res, rej) => {
      const out = []; const r = d.transaction(STORE).objectStore(STORE).openCursor(IDBKeyRange.bound(prefix, `${prefix}\uffff`));
      r.onsuccess = () => { const c = r.result; if (c) { out.push({ key: c.key, ...c.value }); c.continue(); } else res(out); };
      r.onerror = () => rej(r.error);
    });
  } catch { return [...mem.entries()].filter(([k]) => k.startsWith(prefix)).map(([key, v]) => ({ key, ...v })); }
}
export const addGalleryPhoto = (item) => putPhoto(`gal:${item.at}-${Math.random().toString(36).slice(2, 7)}`, item);
export const updateGalleryPhoto = async (key, patch) => { const cur = await getPhoto(key); if (cur) await putPhoto(key, { ...cur, ...patch }); };
export const askPersist = () => { try { navigator.storage?.persist?.(); } catch { /* yok say */ } };

// Dosyayı küçült (en çok 1600px, JPEG) ki telefonda yer kaplamasın. Başaramazsa orijinali kullan.
export async function fileToDataUrl(file, max = 1600) {
  const raw = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
  try {
    const img = await Promise.race([
      new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = raw; }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), 2500)),
    ]);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const ctx = c.getContext('2d'); if (!ctx) return raw;
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  } catch { return raw; }
}

export function usePhoto(key) {
  const [src, setSrc] = useState(null);
  useEffect(() => { let on = true; const load = () => getPhoto(key).then((v) => on && setSrc(v)); load(); subs.add(load); return () => { on = false; subs.delete(load); }; }, [key]);
  return src;
}
export function useGallery() {
  const [items, setItems] = useState([]);
  useEffect(() => { let on = true; const load = () => listPhotos('gal:').then((v) => on && setItems(v.sort((a, b) => b.at - a.at))); load(); subs.add(load); return () => { on = false; subs.delete(load); }; }, []);
  return items;
}
