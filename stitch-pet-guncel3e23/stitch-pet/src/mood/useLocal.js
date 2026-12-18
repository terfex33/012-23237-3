import { useEffect, useState } from 'react';
// Tarayıcıda (sadece bu cihazda) saklanan basit state.
export function useLocal(key, initial) {
  const [v, setV] = useState(() => { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : initial; } catch { return initial; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* dolu / gizli mod */ } }, [key, v]);
  return [v, setV];
}
export const MOODS = [
  { id: 'happy', label: 'Mutlu', e: '😊', line: 'Harika! Bu enerjiyi biraz da bana ver.', tip: 'Güzel bir şey paylaş: bir fotoğraf, bir şarkı, bir kahkaha.' },
  { id: 'love', label: 'Aşık', e: '🥰', line: 'Kalbim de seninle birlikte çarpıyor.', tip: 'Aklındakini söyle. Küçük bir mesaj bile günü güzelleştirir.' },
  { id: 'calm', label: 'Sakin', e: '😌', line: 'Güzel. Bugün yavaş yavaş, nazikçe.', tip: 'Bir çay, hafif bir müzik, belki kısa bir yürüyüş.' },
  { id: 'tired', label: 'Yorgun', e: '😴', line: 'Dinlenmeyi hak ediyorsun. Bugün kendine iyi davran.', tip: 'Erken yat. İyi geceler sekmesinden haber bırakabilirsin.' },
  { id: 'sad', label: 'Üzgün', e: '😢', line: 'Yanındayım. Stitch de sarılmak istiyor.', tip: 'Konuşmak istersen bir mesaj at. İstemezsen sadece nefes al.' },
  { id: 'angry', label: 'Sinirli', e: '😤', line: 'Derin bir nefes al. Geçecek, ben buradayım.', tip: 'Dört say, nefes al; dört say, ver. Üç kez tekrarla.' },
];
export const applyMood = (id) => { if (typeof document !== 'undefined') document.body.dataset.mood = id || ''; };
export const readTodayMood = (today) => { try { return (JSON.parse(localStorage.getItem('bg-mood-v1')) || {})[today] || ''; } catch { return ''; } };
