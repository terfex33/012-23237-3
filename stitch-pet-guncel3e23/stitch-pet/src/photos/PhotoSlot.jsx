import { useRef } from 'react';
import { usePhoto, putPhoto, delPhoto, fileToDataUrl, askPersist } from './photoStore.js';

const asset = (p) => `${import.meta.env.BASE_URL}${p}`;

// Dokununca telefonun galerisini açar; seçilen fotoğraf bu cihazda kalıcı saklanır.
export default function PhotoSlot({ id, fallback = null, label = 'Fotoğraf ekle' }) {
  const saved = usePhoto(id);
  const input = useRef(null);
  const url = saved ?? (fallback ? asset(fallback) : null);
  const onFile = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    await putPhoto(id, await fileToDataUrl(f)); askPersist();
  };
  return (
    <div className={`slot${url ? ' slot--full' : ''}`}>
      {url ? <img src={url} alt="" draggable="false" /> : <span className="slot__ph">＋<small>{label}</small></span>}
      <button type="button" className="slot__pick" onClick={() => input.current?.click()} aria-label={url ? 'Fotoğrafı değiştir' : label}>{url ? '✎' : ''}</button>
      {saved && <button type="button" className="slot__x" onClick={() => delPhoto(id)} aria-label="Fotoğrafı kaldır">×</button>}
      <input ref={input} type="file" accept="image/*" hidden onChange={onFile} />
    </div>
  );
}
