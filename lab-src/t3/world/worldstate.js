/* World state (round 21, `worldstate`): each town is ALIVE (lit, busy, loud) or ROTTING (dim, boarded, littered, still, vacant people).
   The game page owns the truth (PROG.story.world) and posts { pp3d:1, t:'world', w:{town,bay,port,fair,sov} } on open and on every change; this scene reads only its own key.
   Cheap by design: no new assets. One grey overlay div, the existing sun/hemi lights and fog, the existing emissive/additive glow materials (collected once), ONE instanced mesh of litter and door boards
   (built the first time a town rots, never in an alive town), a time freeze for rides/cranes/flags (ext.update gets a stopped clock) and a slump + slow shuffle for the people.
   Round 22: the glow materials now fade IN or OUT one after another (a stagger by position: sign by sign along the boardwalk, window by window in Poker Town, the row left to right at the fair, the skyline from the street up), a Share decision adds a small bloom (and, at the port, a bit of laughter at shift change), and rides/cranes ease to a stop or up to speed instead of snapping.
   Nothing here runs per frame while the state is steady except the zombie pose of the few people near you. Dev: ?world=rot|alive forces this scene. */
import * as THREE from 'three';
import { SCENE, state, Q } from '../core/config.js';
import { on } from '../core/bridge.js';
import { blocked } from './data.js';
import { doorOf, kindOf } from './doors.js';

const KEYS = ['town', 'bay', 'port', 'fair', 'sov'], KEY = KEYS.indexOf(SCENE) >= 0 ? SCENE : null;
const TOAST = {
  alive: { town: 'The diner’s lights come back on, one window at a time.', bay: 'Neon crackles back to life along the boardwalk.', port: 'The cranes groan, then start to move.', fair: 'The big wheel shudders and starts to turn.', sov: 'The skyline wakes up, a window at a time.' },
  rot: { town: 'The diner goes dark. Somebody turns the sign face down.', bay: 'The neon dies, one letter at a time.', port: 'The cranes stop mid-swing.', fair: 'The wheel stops. So does the music.', sov: 'The skyline goes out like a bad bluff.' },
};
const SHARE = { town: 'The diner’s lights come back on, one window at a time.', bay: 'Neon flares up along the boardwalk, sign by sign.', port: 'The cranes pick up. Somebody laughs. Shift change.', fair: 'The wheel turns and the lights wrap the whole row.', sov: 'The skyline lights up from the street, floor by floor.' };   // a Share on a town that was never rotting
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const rng = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function createWorldState({ scene, D, sky, npcs, fx, hud, P, statue }) {
  const api = { rot: 0, k: 0, key: KEY, W: {}, tOff: 0 };
  let LA = null, thrive = 0, litTo = 1, litS = 1, litDur = 2.4, boot = performance.now(), fogC = null, fk = 0, kk = 0, target = 0, first = 1, dim = null, ov = null, litter = null, built = 0, emis = null, ag = new Map();
  const base = { litK: state.litK, hemi: 0, sun: 0 };
  const hemiC = sky.hemi.color.clone(), hemiG = sky.hemi.groundColor.clone(), sunC = sky.sun.color.clone(), grey = new THREE.Color(0x8d939b), fogD = new THREE.Color(0x4b524d), t0 = new THREE.Color();

  function overlay() {
    if (ov) return ov; ov = document.createElement('div'); ov.id = 'wsrot';
    ov.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(125% 100% at 50% 45%,#4a504a52 0%,#3a403b66 55%,#0a0c0ad0 100%);transition:none';
    const cv = document.getElementById('cv'); if (cv && cv.parentNode) cv.insertAdjacentElement('afterend', ov); else document.body.appendChild(ov); return ov;
  }
  function collect() {            // the glow materials that make a town look lit: emissive facades/signs and static additive glows (collected once, only for a rotting town)
    emis = [];
    scene.traverse((o) => {
      if (o.userData && o.userData.endFx) return;
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) {
        if (o.isSprite && m.blending === THREE.AdditiveBlending) emis.push({ m, k: 1, v: m.opacity });
        else if (o.isMesh && m.blending === THREE.AdditiveBlending && m.transparent && o.material.map) emis.push({ m, k: 1, v: m.opacity });
        else if (m.emissive && m.emissiveIntensity > 0 && m.emissive.getHex() > 0) emis.push({ m, k: 2, v: m.emissiveIntensity });
      }
    });
    const seen = new Set(); emis = emis.filter((e) => !seen.has(e.m) && seen.add(e.m));
  }
  function order() {              // (round 22) a stagger key 0..1 per glow material: by position, so a town lights up (or goes out) sign by sign instead of all at once
    const v = new THREE.Vector3(), pos = new Map(); scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (!pos.has(m)) { o.getWorldPosition(v); pos.set(m, [v.x, v.y, v.z]); } });
    const r = rng(hash('lit' + SCENE)); let lo = 1e9, hi = -1e9;
    for (const e of emis) { const q = pos.get(e.m) || [0, 0, 0]; e.d = (KEY === 'bay' || KEY === 'fair') ? q[0] : KEY === 'sov' ? q[1] + q[2] * .02 : r(); if (e.d < lo) lo = e.d; if (e.d > hi) hi = e.d; e.f = e.c = 1; }
    for (const e of emis) e.d = hi > lo ? (e.d - lo) / (hi - lo) : 0;
  }
  function build() {              // litter + door boards: one instanced mesh, built the first time this town rots
    if (built) return; built = 1; const r = rng(hash(SCENE)), poi = D.poi || [], list = [], tmp = new THREE.Object3D(), col = new THREE.Color();
    const N = state.low ? 40 : state.quality >= 2 ? 110 : 70;
    for (let i = 0, g = 0; i < N && g < N * 8; g++) {
      const x = 2 + r() * (D.w - 4), z = 2 + r() * (D.h - 4); if (blocked(x, z)) continue; i++;
      const big = r() < .12; list.push({ x, y: big ? .16 : .012, z, sx: big ? .6 : .26 + r() * .2, sy: big ? .4 : .025, sz: big ? .5 : .2 + r() * .14, ry: r() * 6.28, rz: 0, c: big ? 0x3a3128 : [0x9a958a, 0x6c6a63, 0xb8aa84, 0x514a40][(r() * 4) | 0] });
    }
    for (const p of poi) {
      const k = kindOf(p); if ((k !== 'enter' && k !== 'play') || !p.n) continue; const [ax, az] = doorOf(p), zz = az - .26;
      for (const pl of [{ y: .55, rz: .5 }, { y: 1.05, rz: -.45 }, { y: .8, rz: .05 }]) list.push({ x: ax, y: pl.y, z: zz, sx: 1.25, sy: .11, sz: .04, ry: 0, rz: pl.rz, c: 0x5a4632 });
    }
    litter = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), list.length); litter.frustumCulled = false;
    list.forEach((q, i) => { tmp.position.set(q.x, q.y, q.z); tmp.rotation.set(0, q.ry, q.rz); tmp.scale.set(q.sx, q.sy, q.sz); tmp.updateMatrix(); litter.setMatrixAt(i, tmp.matrix); litter.setColorAt(i, col.setHex(q.c)); });
    litter.visible = false; litter.userData.endFx = 1; scene.add(litter);
  }
  function people(rotting) {
    for (const n of npcs || []) { const h = n.obj && n.obj.userData && n.obj.userData.head; if (h && h.material && h.material.color) h.material.color.setHex(rotting ? 0xa7b4a0 : 0xffffff); }
    const c = window.__T3 && window.__T3.crowd, a = c && c.agents ? c.agents : [];
    a.forEach((q, i) => { if (!ag.has(q)) ag.set(q, q.on); const was = ag.get(q), off = rotting && (i % 2 === 1); q.on = was && !off; if (q.o) q.o.visible = q.on; });
  }
  function apply(v) {             // v: 0 alive .. 1 rotting; called while it moves and once when it settles
    kk = v; api.k = v; api.rot = v > .5 ? 1 : 0; if (v === 0 && !built) return;   // an alive town that never rotted is left completely alone
    if (v > 0 && !built) build();
    const o = overlay(); o.style.opacity = String(Math.min(1, v * 1.05));
    if (litter) litter.visible = v > .02;
    sky.hemi.intensity = (base.hemi || (base.hemi = sky.hemi.intensity)) * (1 - .25 * v); sky.sun.intensity = (base.sun || (base.sun = sky.sun.intensity)) * (1 - .35 * v);
    sky.hemi.color.copy(hemiC).lerp(grey, .55 * v); sky.hemi.groundColor.copy(hemiG).lerp(grey, .5 * v); sky.sun.color.copy(sunC).lerp(grey, .45 * v);
    state.litK = base.litK * (1 - .8 * v);
    if (scene.fog) { scene.fog.density *= (1 + .12 * v) / (1 + .12 * fk); fk = v; if (!fogC) fogC = scene.fog.color.clone(); scene.fog.color.copy(fogC).lerp(fogD, .62 * v); }   // the haze goes grey-green and dark   // epic.js adopts an outside change to the fog as its new base
  }
  const A = .65, clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  const litFor = (rotting) => rotting ? .08 : thrive ? 1.18 : (KEY === 'town' ? .62 : 1);   // Poker Town starts with its lights low (the diner is dark at lunchtime); Share brings them up
  function paintLit(s) { if (!emis) return; for (const e of emis) { const c = e.f + (litTo - e.f) * clamp01((s - A * e.d) / (1 - A)); e.c = c; if (e.k === 1) e.m.opacity = e.v * c; else e.m.emissiveIntensity = e.v * c; } }
  function retarget(rotting, quiet) {
    const to = litFor(rotting); if (to === litTo && emis) return; if (!emis) { if (to === 1) { litTo = 1; return; } collect(); order(); }
    for (const e of emis) e.f = e.c; litDur = to > litTo ? 2.6 : 1.5; litTo = to; litS = quiet ? 1 : 0; paintLit(litS);
  }
  function laughter() {          // (port, Share) a few laughing faces drift up over the quay at shift change: three pooled sprites, one tiny texture, idle between bursts
    if (LA || KEY !== 'port') return; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '48px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('\u{1F604}', 32, 36);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const pj = (D.poi || []).find((q) => q.id === 'wharf') || (D.poi || [])[0] || { x: D.w / 2, y: D.h / 2, w: 0, h: 0 }, bx = pj.x + pj.w / 2, bz = pj.y + pj.h / 2;
    const sp = [0, 1, 2].map((i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); m.scale.set(.5, .5, 1); m.visible = false; m.userData.o = [(i - 1) * .9, (i % 2) * .4]; scene.add(m); return m; });
    let wait = 6, run = -1; LA = { tick(dt) {
      if (run < 0) { if (!thrive || api.rot || IN_ROOM()) return; wait -= dt; if (wait > 0) return; wait = 24 + Math.random() * 10; run = 0; sp.forEach((m) => { m.visible = true; }); return; }
      run += dt; sp.forEach((m, i) => { const k = Math.max(0, run - i * .25) / 2.2; m.position.set(bx + m.userData.o[0], 1.1 + k * 1.6 + m.userData.o[1], bz + Math.sin(run * 3 + i) * .15); m.material.opacity = k > 1 ? 0 : Math.min(1, k * 6) * (1 - k * k); });
      if (run > 3.2) { run = -1; sp.forEach((m) => { m.visible = false; }); } } };
  }
  const IN_ROOM = () => !!(window.__T3 && window.__T3.IN && window.__T3.IN.active);
  const burst = () => { try { const x = statue && statue.x != null ? statue.x : P.x, z = statue && statue.x != null ? statue.z : P.z; fx.burst(x, 2.2, z, 1.2); fx.burst(P.x, 1.6, P.z, .8); } catch (e) {} };
  const early = () => performance.now() - boot < 3500;   // the game page's first messages on open are state, not news: no toast, no animation
  function set(W, quiet) {
    api.W = Object.assign({}, W || {}); if (!KEY) return; const rotting = (Q.get('world') ? Q.get('world') === 'rot' : (api.W[KEY] === 'rot')) ? 1 : 0;
    if (Q.get('world') === 'thrive') thrive = 1; if (thrive) laughter();
    const changed = rotting !== target || first, was = target; target = rotting; if (changed) people(!!rotting);
    const q = first || quiet || early(); retarget(rotting, q); if (!changed) return;
    if (first || quiet) { kk = target; apply(target); first = 0; return; }
    try { if (hud && hud.toast) hud.toast((rotting ? TOAST.rot : TOAST.alive)[KEY]); } catch (e) {}
    if (!rotting && was) burst();
  }
  function setThrive(dec) {       // a Share decision for this town's chapter adds the bloom; Shortcut or nothing leaves it plain (rot is the world state)
    const n = KEYS.indexOf(KEY) + 1; if (!KEY) return; const t = dec && dec['c' + n] === 'share' ? 1 : 0; if (t === thrive) return; thrive = t;
    if (t) laughter(); const q = early(); retarget(target, q); if (!q && t && !target) { try { hud.toast(SHARE[KEY]); } catch (e) {} burst(); }
  }
  window.addEventListener('message', (e) => { const d = e.data; if (d && d.pp3d && d.t === 'campaign') { try { setThrive(d.decisions); } catch (x) {} } });
  on('world', (d) => { try { set(d.w); } catch (e) { console.error(e); } });
  if (Q.get('world')) setTimeout(() => { if (first) set({}); }, 900);   // dev override with no game page behind it

  /* the clock rides and cranes see: it stops while the town is rotting and carries on from where it stopped */
  let sp = 1, lastD = 0; api.t = (t) => t - api.tOff;
  api.dt = (dt) => {              // rides and cranes ease up to speed (about 2 s) and stop quickly; on the wall clock, so a slow frame rate does not stretch it
    const goal = api.rot ? 0 : 1; if (sp === goal) { lastD = 0; if (goal) return dt; api.tOff += dt; return 0; }
    const now = performance.now(), r = lastD ? Math.min(.5, (now - lastD) / 1000) : .016; lastD = now; sp = goal > sp ? Math.min(1, sp + r * .55) : Math.max(0, sp - r * 2.2); const e = dt * sp; api.tOff += dt - e; return e;
  };
  let lastMs = 0;
  api.update = () => {            // wall-clock fade (about a second), so a slow phone frame rate does not stretch it
    const now = performance.now(), dt = Math.min(.5, (now - lastMs) / 1000); lastMs = now;
    if (litS < 1) { litS = Math.min(1, litS + dt / litDur); paintLit(litS); }
    if (LA) LA.tick(dt);
    if (kk === target) return;
    const s = dt * 1.1; apply(kk < target ? Math.min(target, kk + s) : Math.max(target, kk - s));
  };
  /* people: a slump, hanging head and arms out, slowly swaying (called after placePerson for each person; a handful of mutations, no allocation) */
  api.zed = (o, t) => {
    const u = o.userData; o.rotation.x = .17; u.head.rotation.x = .36; const w = Math.sin(t * .7 + u.ph) * .08;
    if (u.arms) { u.arms[0].rotation.x = -1.25 + w; u.arms[1].rotation.x = -1.35 - w; }
  };
  return api;
}
