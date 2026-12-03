/* Chip Hunt: the town's core loop. Collect 12 poker chips (3 are big stashes worth more) before the combo drops.
   Each town hides ONE set of chips (same spots every visit, progress saved). Collect them all and the town is cleared for good: XP once, no respawn.
   Clearing chips in JET_AT towns earns the jetpack. Compass points at the nearest chip. Bikes make it faster. */
import * as THREE from 'three';
import { blocked, world } from '../world/data.js';
import { state, SCENE } from '../core/config.js';
import { sfx } from './audio.js';

const COMBO_MS = 4500, PAR_PER_CHIP = 6500;
const dayKey = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
/** consecutive days with a finished lap; returns the streak including today */
function streakFor(first) {
  let st = {}; try { st = JSON.parse(lsGet('pp3d_streak', '{}')); } catch (e) {}
  if (!first) return st.n || 1;
  const y = new Date(); y.setDate(y.getDate() - 1); const n = st.day === dayKey(y) ? (st.n || 0) + 1 : 1;
  lsSet('pp3d_streak', JSON.stringify({ day: dayKey(), n })); return n;
}

export const JET_AT = 3;                                   // towns whose chips must be cleared to earn the jetpack
const jget = (k, d) => { try { return JSON.parse(lsGet(k, '')) || d; } catch (e) { return d; } };
const clearedList = () => { const a = jget('pp3d_cleared', []); return Array.isArray(a) ? a : []; };
export const lapsDone = () => Math.max(clearedList().length, +lsGet('pp3d_laps', 0) > 0 ? Math.min(+lsGet('pp3d_laps', 0), JET_AT) : 0);   // = towns cleared (older saves keep what they earned)
const setKey = () => 'pp3d_chipset_' + SCENE;
const rng32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hashS = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
export function createQuest(scene, { hud, fx, send, onUnlock }) {
  const chips = [];
  const coinG = new THREE.CylinderGeometry(.22, .22, .05, 20), beamG = new THREE.CylinderGeometry(.09, .13, 7, 8, 1, true);
  const coins = new THREE.InstancedMesh(coinG, new THREE.MeshBasicMaterial({ color: 0xffffff }), 16);
  const rims = new THREE.InstancedMesh(new THREE.TorusGeometry(.22, .03, 6, 20), new THREE.MeshBasicMaterial({ color: 0xf4f0e6 }), 16);
  const beams = new THREE.InstancedMesh(beamG, new THREE.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: state.night ? .22 : .12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true }), 16);
  coins.frustumCulled = rims.frustumCulled = beams.frustumCulled = false; scene.add(coins, rims, beams);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const CHIPCOL = [0xe03a3a, 0x3a72e8, 0x2fb36a, 0x2a2a36, 0xe08a2a], GOLD = 0xffc83a, cc = new THREE.Color();
  const S = { got: 0, combo: 0, comboAt: 0, started: 0, t0: 0, lap: 1, cleared: false, best: +lsGet('pp3d_best', 0), done: 0, doneAt: 0 };

  function spawn() {
    chips.length = 0; const D = world.D, cand = [], saved = jget(setKey(), { got: [], done: 0, air: 0 }), R = rng32(hashS('chips:' + SCENE));
    S.cleared = !!saved.done;
    if (S.cleared) { S.need = S.got = 0; paint(); render(); return; }          // cleared for good: nothing respawns
    for (let z = 1; z < D.h - 1; z++) for (let x = 1; x < D.w - 1; x++) if (D.path[z * D.w + x] === 1 && !blocked(x + .5, z + .5)) cand.push({ x: x + .5, z: z + .5 });
    const px = D.px, pz = D.py, n = 10, bigN = 2, picked = [];
    while (picked.length < n && cand.length) {                         // farthest-point sampling with seeded jitter: chips spread over the whole town, the same spots every visit
      let bi = 0, bd = -1; cand.forEach((c, i) => { const d = picked.reduce((m, p) => Math.min(m, Math.hypot(p.x - c.x, p.z - c.z)), Math.hypot(px - c.x, pz - c.z)) + R() * 3.2; if (d > bd) { bd = d; bi = i; } });
      picked.push(cand.splice(bi, 1)[0]);
    }
    picked.forEach((c, i) => chips.push({ i, x: c.x, z: c.z, big: i >= n - bigN, air: 0, on: saved.got.indexOf(i) < 0 ? 1 : 0, ph: R() * 6, col: i >= n - bigN ? GOLD : CHIPCOL[i % CHIPCOL.length] }));
    const ac = cand.length ? cand[(R() * cand.length) | 0] : null;      // a bonus chip floating in mid-air: hop for it on a bike
    if (ac) chips.push({ i: 99, x: ac.x, z: ac.z, big: 0, air: 1, on: saved.air ? 0 : 1, ph: 0, col: 0x7ae6ff });
    S.need = n; S.got = saved.got.length; S.combo = 0; S.started = 0; S.done = 0; S.airGot = 0; S.par = n * PAR_PER_CHIP; paint(); render();
  }
  const saveSet = (done) => { const got = chips.filter((c) => !c.air && !c.on).map((c) => c.i), air = chips.some((c) => c.air && !c.on) ? 1 : 0; lsSet(setKey(), JSON.stringify({ got, air, done: done ? 1 : 0 })); };
  const left = () => chips.filter((c) => c.on && !c.air).length;
  function paint() {
    hud.quest(S.cleared ? '✔ Chips cleared' : `Chip Hunt ✦ ${S.got}/${S.need}`, S.combo > 1 ? `×${S.combo}` : '', '');
  }
  const fmt = (ms) => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  function render(t = 0) {
    let k = 0;
    chips.forEach((c) => {
      if (!c.on) return;
      const sc = c.big ? 1.7 : c.air ? 1.25 : 1, y = (c.air ? 1.9 : .62) + Math.sin(t * 2.2 + c.ph) * .08;
      e.set(Math.PI / 2, t * 2.4 + c.ph, 0); q.setFromEuler(e); v.set(c.x, y, c.z); s.setScalar(sc); m4.compose(v, q, s); coins.setMatrixAt(k, m4); rims.setMatrixAt(k, m4); coins.setColorAt(k, cc.setHex(c.col)); beams.setColorAt(k, cc.setHex(c.col));
      e.set(0, 0, 0); q.setFromEuler(e); v.set(c.x, 3.5, c.z); s.set(sc, 1, sc); m4.compose(v, q, s); beams.setMatrixAt(k, m4); k++;
    });
    coins.count = rims.count = beams.count = k; coins.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = beams.instanceMatrix.needsUpdate = true; if (coins.instanceColor) coins.instanceColor.needsUpdate = true; if (beams.instanceColor) beams.instanceColor.needsUpdate = true;
  }

  function finish(now) {
    S.done = 1; S.doneAt = now; S.cleared = true; const ms = now - S.t0, first = lsGet('pp3d_day', '') !== dayKey();
    const best = !S.best || ms < S.best; if (best) { S.best = ms; lsSet('pp3d_best', ms); }
    const fast = ms < S.par, streak = streakFor(first); if (first) lsSet('pp3d_day', dayKey());
    const xp = 60 + (first ? 10 * Math.min(streak, 5) : 0) + (fast ? 25 : 0) + S.airGot * 10;
    const list = clearedList(); if (list.indexOf(SCENE) < 0) list.push(SCENE); lsSet('pp3d_cleared', JSON.stringify(list)); saveSet(true);
    const laps = lapsDone(); if (laps === JET_AT && onUnlock) { setTimeout(() => { hud.pop('🚀 JETPACK UNLOCKED!'); onUnlock(); }, 1400); }
    sfx.win(); fx.burst(world.px, 1, world.pz, 2.2);
    hud.toast(`🏆 Town cleared in ${fmt(ms)}${fast ? ' · fast ⚡' : ''} · +${xp} XP · ${Math.min(laps, JET_AT)}/${JET_AT} towns toward the jetpack`);
    send({ t: 'chips', xp, ms, lap: laps, cleared: laps, sc: SCENE, best: S.best, first, streak, fast, air: S.airGot });
    paint();
  }

  return {
    state: S, chips, spawn, left, cleared: () => !!S.cleared, townsCleared: lapsDone,
    update(dt, now, px, pz, riding, yaw, py = 0) {
      world.px = px; world.pz = pz;
      if (S.combo && now - S.comboAt > COMBO_MS) { S.combo = 0; paint(); }
      const r = riding ? 1.35 : .8, pull = riding ? 2.6 : 1.7;
      for (const c of chips) {
        if (!c.on) continue; if (c.air && py < .7) { continue; } if (!c.air && py > 1.8) { continue; } const d = Math.hypot(c.x - px, c.z - pz);
        if (!c.air && d < pull) { const k = Math.min(1, dt * (3.5 + (pull - d) * 3)); c.x += (px - c.x) * k; c.z += (pz - c.z) * k; }
        if (d < (c.air ? 1.2 : r)) {
          c.on = 0; const val = c.big ? 3 : 1; if (c.air) { S.airGot++; hud.pop('✨ Air chip! +10 XP'); } if (!S.started) { S.started = 1; S.t0 = now; }
          S.combo = (now - S.comboAt < COMBO_MS && S.combo) ? S.combo + 1 : 1; S.comboAt = now; if (!c.air) S.got += 1;
          sfx.pickup(S.combo); fx.burst(c.x, .7, c.z, c.big ? 1.8 : 1); paint();
          if (S.combo >= 3 && !c.air) hud.pop(`+${val} ×${S.combo}`);
          saveSet(false); if (!left() && !S.done) finish(now);
        }
      }
            render(now / 1000);
      // compass: nearest uncollected chip, relative to where the camera looks
      let bd = 1e9, bc = null; for (const c of chips) if (c.on && !c.air) { const d = Math.hypot(c.x - px, c.z - pz); if (d < bd) { bd = d; bc = c; } }
      if (bc) { const dx = bc.x - px, dz = bc.z - pz, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw); hud.compass(Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz), bd); } else hud.compass(null, 0);
    },
  };
}
