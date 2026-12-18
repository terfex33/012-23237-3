import { useState } from 'react';
import { useCompanion } from './useCompanion.js';
import StitchSprite from './StitchSprite.jsx';

export default function StitchCompanion({ name, hidden = false, getInset, dirt = 0, tired = 0 }) {
  const [size] = useState(() => (window.innerWidth < 640 ? 64 : 84));
  const { elRef, mode, facing, bubble, poke } = useCompanion({ size, getInset, dirt, tired });
  return (
    <div ref={elRef} className={`companion${hidden ? ' companion--hidden' : ''}`} style={{ width: size, height: size }}>
      {bubble && <div className="companion__bubble" role="status">{bubble}</div>}
      <div className="companion__name">{name}</div>
      <button type="button" className="companion__hit" onClick={poke} aria-label={`${name} ile etkileşime geç`}>
        <StitchSprite mode={mode} facing={facing} dirt={dirt} tired={tired} />
      </button>
    </div>
  );
}
