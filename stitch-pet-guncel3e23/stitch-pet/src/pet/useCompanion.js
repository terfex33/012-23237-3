import { useEffect, useRef, useState } from 'react';
import { pickNext, pickTarget, durationFor, limits, clamp, pick, LINES, WALK_SPEED } from './behavior.js';

const POS_KEY = 'stitch-pos-v1';

export function useCompanion({ size = 84, bubbles = true, getInset, dirt = 0, tired = 0 } = {}) {
  const ctx = useRef({ dirt, tired }); ctx.current = { dirt, tired };
  const elRef = useRef(null);
  const insetRef = useRef(getInset); insetRef.current = getInset;
  const api = useRef({});
  const [mode, setMode] = useState('idle');
  const [facing, setFacing] = useState(1);
  const [bubble, setBubble] = useState(null);

  useEffect(() => {
    const st = { x: 0, y: 0, tx: 0, ty: 0, speed: WALK_SPEED, hist: [], mode: 'idle', timer: 0, bTimer: 0, iTimer: 0, raf: 0, last: 0 };
    const opts = () => ({ canWalk: !reduce.matches, ...ctx.current });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lim = () => limits({ w: window.innerWidth, h: window.innerHeight }, size, insetRef.current?.());
    const apply = () => { if (elRef.current) elRef.current.style.transform = `translate3d(${st.x}px,${st.y}px,0)`; };
    const clampPos = () => { const l = lim(); st.x = clamp(st.x, l.minX, l.maxX); st.y = clamp(st.y, l.minY, l.maxY); apply(); };

    const say = (text, ms = 2800) => {
      if (!bubbles) return;
      clearTimeout(st.bTimer); setBubble(text);
      st.bTimer = setTimeout(() => setBubble(null), ms);
    };
    const enter = (m) => {
      clearTimeout(st.timer); st.mode = m; setMode(m);
      if (m === 'walk') {
        const t = pickTarget({ w: window.innerWidth, h: window.innerHeight }, size, st.x, st.y, Math.random, insetRef.current?.(), st.hist);
        st.tx = t.x; st.ty = t.y; setFacing(t.x >= st.x ? 1 : -1);
        st.hist.push({ x: t.x, y: t.y }); if (st.hist.length > 4) st.hist.shift();
        st.speed = (22 + Math.random() * 40) * (ctx.current.tired >= 2 ? 0.6 : 1);
      }
      if (m === 'wave' && Math.random() < 0.6) say(pick(LINES.wave), 2200);
      if (m === 'flower') say(pick(LINES.flower), 2800);
      if (m === 'scratch' && Math.random() < 0.5) say(pick(LINES.dirty), 2200);
      if (m === 'yawn' && Math.random() < 0.5) say(pick(LINES.tired), 2200);
      st.timer = setTimeout(() => enter(pickNext(m, Math.random, opts())), durationFor(m));
    };
    api.current = { enter, say, getMode: () => st.mode };

    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(POS_KEY)); } catch { /* yok say */ }
    const l = lim();
    st.x = saved?.x ?? l.maxX - 40; st.y = saved?.y ?? l.maxY;
    clampPos(); enter('idle');

    const tick = (t) => {
      const dt = Math.min(64, t - (st.last || t)) / 1000; st.last = t;
      if (st.mode === 'walk') {
        const dx = st.tx - st.x, dy = st.ty - st.y, dist = Math.hypot(dx, dy);
        if (dist < 2) enter(pickNext('walk', Math.random, opts()));
        else { const k = Math.min(1, (st.speed * dt) / dist); st.x += dx * k; st.y += dy * k; apply(); }
      }
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);

    const scheduleIdleTalk = () => {
      st.iTimer = setTimeout(() => {
        if (['idle', 'look', 'sit'].includes(st.mode)) {
          const c = ctx.current; const pool = c.tired >= 2 ? LINES.tired : c.dirt >= 2 ? LINES.dirty : LINES.idle;
          say(pick(pool));
        }
        scheduleIdleTalk();
      }, 25000 + Math.random() * 35000);
    };
    scheduleIdleTalk();

    const save = () => { try { sessionStorage.setItem(POS_KEY, JSON.stringify({ x: st.x, y: st.y })); } catch { /* yok say */ } };
    const saveTimer = setInterval(save, 2000);
    const onResize = () => { clampPos(); st.tx = clamp(st.tx, lim().minX, lim().maxX); st.ty = clamp(st.ty, lim().minY, lim().maxY); };
    const onFed = (e) => {
      if (e.detail?.fed) { enter('eat'); say(pick(LINES.fed), 2200); }
      else say(pick(LINES.full), 2200);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pagehide', save);
    window.addEventListener('stitch:fed', onFed);
    return () => {
      cancelAnimationFrame(st.raf); clearTimeout(st.timer); clearTimeout(st.bTimer); clearTimeout(st.iTimer); clearInterval(saveTimer);
      window.removeEventListener('resize', onResize); window.removeEventListener('pagehide', save); window.removeEventListener('stitch:fed', onFed);
    };
  }, [size, bubbles]);

  const poke = () => {
    const wasAsleep = api.current.getMode?.() === 'sleep';
    api.current.enter?.('react');
    api.current.say?.(pick(wasAsleep ? LINES.wake : LINES.poke), 2200);
  };
  return { elRef, mode, facing, bubble, poke };
}
