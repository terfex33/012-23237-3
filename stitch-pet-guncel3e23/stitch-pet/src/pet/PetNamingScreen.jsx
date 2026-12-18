import { useState } from 'react';
import { usePet } from './petStore.js';
import StitchSprite from './StitchSprite.jsx';

export default function PetNamingScreen({ onNamed }) {
  const pet = usePet();
  const [draft, setDraft] = useState('');
  const submit = (e) => { e.preventDefault(); if (pet.rename(draft)) onNamed(); };
  return (
    <div className="naming">
      <div className="naming__stitch"><StitchSprite mode="wave" facing={1} /></div>
      <h2 className="script">Küçüğümüze ne ad verelim?</h2>
      <p className="lead">Her küçük dostun özel bir adı olmalı.</p>
      <form onSubmit={submit}>
        <label htmlFor="pet-name" className="sr">Stitch'in adı</label>
        <input id="pet-name" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={20} placeholder="Örn. Mochi" autoFocus />
        <button className="btn btn--pink" type="submit" disabled={!draft.trim()}>Adını koy</button>
      </form>
    </div>
  );
}
