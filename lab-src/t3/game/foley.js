/* Foley: footsteps that match the ground, door sounds, a soft tap on every button, and the Ferris wheel's creak and calliope swelling as you
   walk up to it. All procedural (see audio.js); everything honours the Sound switch and is silent until the first gesture. One update() per
   frame, a few comparisons when nothing is happening. */
import { sfx, muted, ac } from './audio.js';
import { ambience } from './ambience.js';
import { SCENE } from '../core/config.js';

const GROUND = { town: 'stone', fair: 'sand', port: 'wood', bay: 'wood', shack: 'grass', sov: 'stone', riverboat: 'wood' };

export function createFoley() {
  let dist = 0, wasIn = false, nextCreak = 0, nearQ = -1, tapT = 0, side = 0, lx = 0, lz = 0;
  const FAIR = SCENE === 'fair';
  /* a tap on any button or chip in the HUD (the game's own panels keep their own sounds) */
  addEventListener('pointerdown', (e) => {
    if (muted()) return; const el = e.target && e.target.closest && e.target.closest('button,.btn,[role=button]'); if (!el || el.disabled) return;
    const n = performance.now(); if (n - tapT < 90) return; tapT = n; const c = ac(); if (c && c.state === 'running') sfx.tap();
  }, { capture: true, passive: true });
  return {
    /** P: the player state; env: { wheel, indoors } */
    update(dt, P, env) {
      const indoors = !!env.indoors;
      if (indoors !== wasIn) { sfx.door(indoors ? 1 : 0); wasIn = indoors; }
      /* footsteps: one step per stride walked, left and right slightly different */
      if (P.moving && !P.ride && !P.fly && !(P.alt > .3)) {
        dist += Math.min(1, Math.hypot(P.x - lx, P.z - lz));
        if (dist >= 1.15) { dist = 0; side ^= 1; sfx.step(indoors ? 'wood' : (GROUND[SCENE] || 'stone'), side ? 1 : .85); }
      } else if (dist > 0) dist = Math.min(dist, .6);
      lx = P.x; lz = P.z;
      /* Ferris wheel: creak every few seconds while near; the calliope bed swells as you approach */
      if (FAIR && env.wheel && !indoors) {
        const w = env.wheel, d = Math.hypot(P.x - w.cx, P.z - w.cz), k = Math.max(0, Math.min(1, (16 - d) / 12)), q = Math.round(k * 4);
        if (q !== nearQ) { nearQ = q; ambience.set({ nearFair: q / 4 }); }
        const now = performance.now();
        if (k > .05 && now > nextCreak) { nextCreak = now + 2600 + Math.random() * 2600; sfx.creak(k); if (Math.random() < .5) setTimeout(() => sfx.clunk(k * .6), 700); }
      }
    },
  };
}
