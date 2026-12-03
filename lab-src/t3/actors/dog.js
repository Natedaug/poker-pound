/* Ambient animals (round 15). Data-driven: SPECIES below. kind 'quad' = one skinned, vertex-coloured mesh (9 bones, 1 draw call) with a roam AI over the walkable grid;
   kind 'flock' = two InstancedMeshes (bodies + wings) with hop / scatter / settle behaviour. Everything is non-solid (never in blocked(), never blocks a tap), nothing is allocated per frame.
   Friendship lives in the game page (PROG.pets[id]); the lab keeps an optimistic copy in FR[id] fed by {t:'petstate'}. XP/cosmetics only. Add a species = add a row. */
import * as THREE from 'three';
import { SCENE, state } from '../core/config.js';
import { blocked } from '../world/data.js';
import { findPath } from '../world/nav.js';
import { bakeGeometry } from './bake.js';
import { synth } from '../game/audio.js';

const TAU = Math.PI * 2, wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; }, clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);

export const SPECIES = {
  lilly: { kind: 'quad', name: 'Lilly', scenes: null, k: 1, col: { body: '#d8b77c', belly: '#f4ead2', ear: '#8a5a2a', nose: '#1a1210', tip: '#cfa86a', eye: '#1a1210' }, ears: 'floppy', snout: .07, tufts: 1, tail: .2, walk: 1.5, run: 3.3, notice: 8, follow: 3, steps: [3, 9, 18], voice: 'dog', emo: '🐾', verb: 'Pet' },
  simone: { kind: 'quad', name: 'Simone', scenes: ['bay'], k: .78, col: { body: '#5a5a68', belly: '#e8e4da', ear: '#44444e', nose: '#e89aa0', tip: '#3a3a46', eye: '#8fe05a' }, ears: 'point', snout: .02, tufts: 0, tail: .34, walk: 1.1, run: 3, notice: 5, follow: 99, aloof: 1, perch: 1, steps: [4, 12, 26], voice: 'cat', emo: '😼', verb: 'Pet' },
  gulls: { kind: 'flock', name: 'the gulls', scenes: ['port'], n: 5, col: { body: '#f4f3ee', wing: '#9ea8b4', beak: '#f0b030', leg: '#e0906a', tint: 0 }, size: 1.3, r: 3.2, steps: [3, 8, 16], voice: 'gull', emo: '🕊️', verb: 'Befriend' },
  pigeons: { kind: 'flock', name: 'the pigeons', scenes: ['sov'], n: 7, col: { body: '#8d93a2', wing: '#667084', beak: '#c8a090', leg: '#c07a7a', tint: 1 }, size: 1, r: 3.6, steps: [3, 8, 16], voice: 'coo', emo: '🕊️', verb: 'Befriend' },
};
export const FR = {};   // id -> { lvl, pets, n, cap } as last reported by the game page
const lvlOf = (id) => (FR[id] && FR[id].lvl) || 1;

/* ---------- shared geometry / materials ---------- */
const G = {};
const geo = () => G.s ? G : Object.assign(G, { s: new THREE.SphereGeometry(1, 8, 6), c: new THREE.ConeGeometry(1, 1, 6), y: new THREE.CylinderGeometry(1, 1, 1, 6), t: new THREE.TorusGeometry(1, .2, 5, 12), b: new THREE.BoxGeometry(1, 1, 1), blob: new THREE.CircleGeometry(1, 14) });
const M = {};
const mats = () => M.vc ? M : Object.assign(M, { vc: new THREE.MeshLambertMaterial({ vertexColors: true }), blob: new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .22, depthWrite: false }) });
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _u = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
const part = (parts, geom, bone, x, y, z, sx, sy, sz, col, q) => { parts.push({ geo: geom, bone, color: new THREE.Color(col), matrix: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q || new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)) }); };
const dirQ = (dx, dy, dz) => new THREE.Quaternion().setFromUnitVectors(_u, _d.set(dx, dy, dz).normalize());

/* ---------- emote bubbles (speech-less) ---------- */
const ET = new Map();
const emoTex = (e) => { let t = ET.get(e); if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fffaf0f0'; x.beginPath(); x.arc(32, 32, 29, 0, TAU); x.fill(); x.font = '34px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 32, 35); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; ET.set(e, t); return t; };
const mkSprite = (scale) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex('🐾'), transparent: true, depthTest: false })); s.scale.set(scale, scale, 1); s.renderOrder = 22; s.visible = false; return s; };

/* ---------- the quadruped (dog / cat) ---------- */
const B = { root: 0, head: 1, tail: 2, fl: 3, fr: 4, bl: 5, br: 6, eL: 7, eR: 8 };
const ABS = [[0, .2, -.17], [0, .4, .2], [0, .4, -.28], [.085, .26, .15], [-.085, .26, .15], [.085, .26, -.18], [-.085, .26, -.18], [.07, .58, .27], [-.07, .58, .27]], PAR = [-1, 0, 0, 0, 0, 0, 0, 1, 1];
function buildQuad(sp) {
  const g = geo(), m = mats(), c = sp.col, parts = [], P = (...a) => part(parts, ...a);
  P(g.s, 0, 0, .33, 0, .15, .15, .28, c.body); P(g.s, 0, 0, .33, -.14, .14, .14, .14, c.body); P(g.s, 0, 0, .3, .14, .14, .13, .12, c.belly);
  P(g.s, 1, 0, .5, .29, .115, .115, .115, c.body); P(g.s, 1, 0, .47, .39 + sp.snout / 2, .06, .05, .04 + sp.snout, c.belly); P(g.s, 1, 0, .475, .43 + sp.snout, .028, .024, .024, c.nose);
  P(g.s, 1, .055, .535, .385, .02, .02, .02, c.eye); P(g.s, 1, -.055, .535, .385, .02, .02, .02, c.eye);
  if (sp.tufts) { P(g.c, 1, 0, .62, .3, .035, .06, .035, c.tip); P(g.c, 1, .05, .61, .28, .03, .05, .03, c.tip); P(g.c, 1, -.05, .61, .28, .03, .05, .03, c.tip); P(g.c, 1, 0, .41, .4, .05, .07, .03, c.belly, new THREE.Quaternion().setFromEuler(_e.set(Math.PI, 0, 0))); P(g.s, 1, .09, .48, .33, .035, .04, .03, c.tip); P(g.s, 1, -.09, .48, .33, .035, .04, .03, c.tip); }
  if (sp.ears === 'floppy') { P(g.s, 7, .1, .56, .27, .035, .075, .05, c.ear); P(g.s, 8, -.1, .56, .27, .035, .075, .05, c.ear); }
  else { P(g.c, 7, .07, .66, .27, .05, .1, .04, c.ear); P(g.c, 8, -.07, .66, .27, .05, .1, .04, c.ear); }
  const tl = sp.tail; P(g.y, 2, 0, .4 + tl * .5, -.28 - tl * .22, .03, tl * .55, .03, c.tip, dirQ(0, .85, -.4)); P(g.s, 2, 0, .4 + tl, -.28 - tl * .45, .034, .034, .034, c.belly);
  [[3, .085, .15], [4, -.085, .15], [5, .085, -.18], [6, -.085, -.18]].forEach(([b, x, z]) => { P(g.y, b, x, .13, z, .042, .13, .042, b > 4 ? c.body : c.body); P(g.s, b, x, .035, z + .02, .05, .04, .065, c.belly); });
  const geom = bakeGeometry(parts, { colors: true, skin: true }); geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .3, 0), .8); geom.boundingBox = new THREE.Box3(new THREE.Vector3(-.5, 0, -.6), new THREE.Vector3(.5, .9, .7));
  const grp = new THREE.Group(), inner = new THREE.Group(), bones = ABS.map((a, i) => { const b = new THREE.Bone(), p = PAR[i] >= 0 ? ABS[PAR[i]] : [0, 0, 0]; b.position.set(a[0] - p[0], a[1] - p[1], a[2] - p[2]); return b; });
  bones.forEach((b, i) => (PAR[i] >= 0 ? bones[PAR[i]] : inner).add(b)); inner.updateMatrixWorld(true); inner.add(new THREE.Group());
  const mesh = new THREE.SkinnedMesh(geom, m.vc); mesh.frustumCulled = false; mesh.castShadow = true; inner.add(mesh); mesh.bind(new THREE.Skeleton(bones));
  const blob = new THREE.Mesh(g.blob, m.blob); blob.rotation.x = -Math.PI / 2; blob.position.y = .012; blob.scale.set(.2 * sp.k, .36 * sp.k, 1); grp.add(blob);
  grp.add(inner); inner.scale.setScalar(sp.k);
  return { grp, inner, bones, mesh };
}
/* accessories hang off the head/neck bone; built lazily by level */
const ACC_COL = { lilly: ['#d63a3a', '#2a8a5a', '#f0c030'], simone: ['#d6a0d0', '#7a4ad0', '#f0c030'] };
function dressQuad(a) {
  const id = a.id, l = lvlOf(id), want = (l >= 2 ? 1 : 0) | (l >= 3 && id === 'lilly' ? 2 : 0) | (l >= 4 ? 4 : 0); if (a.dr === want) return; a.dr = want;
  a.accs.forEach((o) => o.removeFromParent()); a.accs.length = 0; const g = geo(), C = ACC_COL[id] || ACC_COL.lilly, hb = a.bones[B.head], hp = ABS[B.head];
  const add = (o, x, y, z) => { o.position.set(x - hp[0], y - hp[1], z - hp[2]); hb.add(o); a.accs.push(o); return o; };
  if (want & 1) { const o = new THREE.Mesh(g.t, new THREE.MeshLambertMaterial({ color: C[0] })); o.scale.set(.1, .1, .1); add(o, 0, .39, .2); }
  if (want & 2) { const o = new THREE.Mesh(g.c, new THREE.MeshLambertMaterial({ color: C[1], side: THREE.DoubleSide })); o.scale.set(.09, .12, .035); o.rotation.z = Math.PI; add(o, 0, .34, .26); }
  if (want & 4) { const o = new THREE.Mesh(g.s, new THREE.MeshLambertMaterial({ color: C[2] })); o.scale.setScalar(.024); add(o, 0, id === 'lilly' ? .29 : .31, .275); }
}

/* poses: [dy, pitch, headPitch, frontLeg, hindLeg, tailRaise, wagAmp, wagSpd, ear] */
const POSE = {
  stand: [0, 0, 0, 0, 0, 0, .12, 3, 0], sit: [-.09, -.85, .75, .85, .35, .2, .12, 3, 0], lie: [-.17, 0, -.05, -1.35, -1.2, .2, .08, 2.5, .15], sleep: [-.18, 0, .6, -1.4, -1.2, .35, 0, 0, .3],
  sniff: [0, .32, .55, 0, 0, 0, .2, 5, -.1], scratch: [-.09, -.85, .5, .85, .35, .2, 0, 0, 0], happy: [-.02, .08, -.1, 0, 0, -.2, .9, 14, .2], pet: [-.03, .12, .35, 0, 0, -.1, .8, 12, .35], alert: [0, -.05, -.2, 0, 0, -.1, .3, 6, -.2],
};
const PN = ['dy', 'pitch', 'hp', 'fl', 'hl', 'tr', 'wa', 'ws', 'ear'];

export function createAnimals(scene, D, P, o) {
  const { npcs = [], statue, send, say, route, active, hud, fx } = o, all = [], hearts = [], HC = 8;
  const NL = [];
  let hidden = false, shedOn = false, offOn = false, pend = null, last = null, lastOut = { x: P.x, z: P.z }, wasIn = false, tNow = 0, stillT = 0, lastPx = P.x, lastPz = P.z, introDone = false;
  try { offOn = localStorage.getItem('pp_lilly') === '0'; } catch (e) {}
  const free = (x, z) => !blocked(x, z) && x > .8 && z > .8 && x < D.w - .8 && z < D.h - .8;
  const spots = [];   // places worth visiting: door fronts, trees, the shrine, open ground
  D.poi.forEach((p) => { if (/^(exit|col:|g:|stamp|toTown|bikepark)/.test(p.id) || p.w < 1.5) return; const x = p.x + p.w / 2 + rnd(-.6, .6), z = p.y + p.h + .8; if (free(x, z)) spots.push({ x, z, k: 'poi', f: 0 }); });
  (D.trees || []).forEach((t) => { const x = t[0] + .5, z = t[1] + 1.1; if (free(x, z)) spots.push({ x, z, k: 'tree', f: 0 }); });
  if (statue && statue.x != null && free(statue.x, statue.z + 1.6)) spots.push({ x: statue.x, z: statue.z + 1.6, k: 'statue', f: 0 });
  for (let i = 0, n = 0; i < 80 && n < 10; i++) { const x = rnd(1.5, D.w - 1.5), z = rnd(1.5, D.h - 1.5); if (free(x, z)) { spots.push({ x, z, k: 'open', f: 0 }); n++; } }
  const spot = (a) => { for (let i = 0; i < 6; i++) { const s = spots[(Math.random() * spots.length) | 0]; if (s && Math.hypot(s.x - a.x, s.z - a.z) > 2) return s; } return spots[0]; };
  const near2 = (x, z, r) => { for (let q = 0; q < 24; q++) { const a = rnd(0, TAU), d = rnd(.6, r), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (free(px, pz)) return [px, pz]; } return free(x, z) ? [x, z] : [P.x, P.z]; };
  const fall = (x, z) => { if (free(x, z)) return [x, z]; return near2(x, z, 3); };

  /* hearts (pooled) */
  const hGeo = [emoTex('💛'), emoTex('💖'), emoTex('✨')];
  for (let i = 0; i < HC; i++) { const s = mkSprite(.22); s.material.map = hGeo[i % 3]; s.material.depthTest = false; scene.add(s); hearts.push({ s, t: 0, x: 0, y: 0, z: 0 }); }
  const hurt = (x, y, z, n) => { let k = 0; for (const h of hearts) { if (h.t > 0 || k >= n) continue; h.t = 1.1 + k * .12; h.x = x + rnd(-.18, .18); h.y = y; h.z = z + rnd(-.18, .18); h.s.visible = true; k++; } };
  const voice = (sp, vol) => {
    const v = vol; if (v < .03) return; const t = synth.tone;
    if (sp.voice === 'dog') { t(420, 0, .09, 'sawtooth', .07 * v, -220); t(380, .16, .1, 'square', .05 * v, -200); }
    else if (sp.voice === 'cat') { t(760, 0, .32, 'triangle', .05 * v, 380); }
    else if (sp.voice === 'gull') { t(1500, 0, .18, 'sawtooth', .035 * v, -500); t(1300, .2, .2, 'sawtooth', .03 * v, -400); }
    else { t(330, 0, .16, 'sine', .05 * v, -70); t(300, .18, .2, 'sine', .04 * v, -60); }
  };
  const happy = () => { try { synth.tone(700, 0, .08, 'sine', .07, 300); synth.tone(940, .08, .12, 'sine', .06, 200); } catch (e) {} };
  const vol = (x, z) => clamp(1 - Math.hypot(x - P.x, z - P.z) / 16, 0, 1);

  /* ================= quadrupeds ================= */
  function makeQuad(id) {
    const sp = SPECIES[id], q = buildQuad(sp); scene.add(q.grp);
    const em = mkSprite(.34); em.position.y = (.78 * sp.k); q.grp.add(em);
    const a = { id, sp, kind: 'quad', grp: q.grp, inner: q.inner, bones: q.bones, em, emT: 0, accs: [], dr: -1, x: 0, z: 0, face: rnd(0, TAU), y: 0, vy: 0, cur: Float32Array.from(POSE.stand), tg: POSE.stand, mode: 'idle', t: 2, path: null, pi: 0, goal: '', run: 0, ph: 0, cd: 0, pcd: 0, thinkT: 0, bark: 0, petT: 0, heartT: 0, perch: null, sleeping: 0, greeted: 0, interest: 0, look: 0, sleepEm: 0, intro: 0 };
    return a;
  }
  const setPose = (a, n) => { a.tg = POSE[n] || POSE.stand; a.pn = n; };
  const emote = (a, e, d) => { a.em.material.map = emoTex(e); a.em.visible = true; a.emT = d || 2; };
  const goTo = (a, x, z, run, goal) => {
    if (tNow < a.pcd) return false; a.pcd = tNow + .6; const p = findPath(a.x, a.z, x, z); if (!p || !p.length) return false;
    a.path = p; a.pi = 0; a.goal = goal || ''; a.run = run ? 1 : 0; a.mode = 'walk'; return true;
  };
  const lieOrSit = (a, n) => { a.mode = 'rest'; setPose(a, n); a.t = rnd(6, 14); };
  const playerNear = (a, r) => active() && !P.fly && Math.hypot(P.x - a.x, P.z - a.z) < r;
  const arrive = (a) => {
    a.path = null; const g = a.goal; a.goal = ''; a.mode = 'idle';
    if (g === 'sniff') { a.mode = 'sniff'; setPose(a, 'sniff'); a.t = rnd(2.5, 5); }
    else if (g === 'greet') { a.mode = 'greet'; setPose(a, 'sit'); a.t = 12; a.heartT = 0; emote(a, a.sp.aloof ? '❓' : '❤️', 3); a.cd = a.sp.aloof ? 160 : 55; a.face = Math.atan2(P.x - a.x, P.z - a.z); }
    else if (g === 'sit') lieOrSit(a, 'sit'); else if (g === 'lie') lieOrSit(a, 'lie');
    else if (g === 'sleep') { a.mode = 'sleep'; setPose(a, 'sleep'); a.t = rnd(40, 90); emote(a, '💤', 99); }
    else if (g === 'wait') { a.mode = 'wait'; setPose(a, 'sit'); a.t = 20; a.face = Math.atan2(P.x - a.x, P.z - a.z); }
    else if (g === 'npc') { a.mode = 'sniff'; setPose(a, 'sniff'); a.t = 3; emote(a, '❓', 2); }
    else if (g === 'perch') { a.y = a.perch ? a.perch.h : 0; lieOrSit(a, 'sit'); a.t = rnd(14, 30); }
    else { a.mode = 'idle'; a.t = rnd(1, 3); setPose(a, 'stand'); }
  };
  const think = (a) => {
    const sp = a.sp, home = a.home, l = lvlOf(a.id);
    if (a.perch && a.mode !== 'perched') a.y = 0;
    if (state.night && !a.sleepSpot && Math.random() < .65 && !(l >= sp.follow && playerNear(a, 6))) { const s = home || spot(a); a.sleepSpot = 1; const p = near2(s.x, s.z, 1.2); if (goTo(a, p[0], p[1], 0, 'sleep')) return; }
    if (sp.aloof) {   // cat: ledge sitting, ignores you until you are a friend
      const r = Math.random(); if (r < .5 && perches.length) { const pc = perches[(Math.random() * perches.length) | 0]; a.perch = pc; if (goTo(a, pc.x, pc.z, 0, 'perch')) return; }
    }
    const r = Math.random();
    if (r < .6) { const s = spot(a); if (goTo(a, s.x, s.z, 0, s.k === 'tree' || s.k === 'poi' ? 'sniff' : '')) return; }
    else if (r < .72) { setPose(a, 'sit'); lieOrSit(a, 'sit'); return; }
    else if (r < .78) { lieOrSit(a, 'lie'); return; }
    else if (r < .86) { a.mode = 'scratch'; setPose(a, 'scratch'); a.t = rnd(2, 3.5); return; }
    else if (r < .95 && npcs.length) { const n = npcs[(Math.random() * npcs.length) | 0]; if (Math.hypot(n.x - a.x, n.y - a.z) < 14) { const p = near2(n.x, n.y, 1.4); if (goTo(a, p[0], p[1], 0, 'npc')) return; } }
    a.mode = 'idle'; a.t = rnd(2, 5); setPose(a, 'stand'); if (Math.random() < .3) a.look = rnd(-.9, .9);
  };
  const perches = [];
  function makePerches(D) {
    if (!SPECIES.simone.scenes.includes(SCENE)) return;
    const g = geo(), mat = new THREE.MeshLambertMaterial({ color: 0x8c8678 }); let n = 0;
    for (const p of D.poi) { if (n >= 2) break; if (/^(exit|col:|g:|stamp|toTown|bikepark|cboard)/.test(p.id) || p.w < 3) continue; const x = p.x + p.w * .25, z = p.y + p.h + .1; if (!free(x, z + .3)) continue;
      const b = new THREE.Mesh(g.b, mat); b.scale.set(.9, .3, .3); b.position.set(x, .15, z - .02); scene.add(b); perches.push({ x, z: z + .3, h: .3, bz: z }); n++; }
  }
  const tail = (a, t, dt) => {
    const w = a.cur, bn = a.bones;
    bn[B.tail].rotation.set(-w[5], Math.sin(t * w[7] + a.x) * w[6], 0);
  };
  function updQuad(a, t, dt) {
    const sp = a.sp, l = lvlOf(a.id), dx = P.x - a.x, dz = P.z - a.z, d = Math.hypot(dx, dz), up = active() && !P.fly;
    dressQuad(a); a.cd -= dt; a.t -= dt;
    if (a.emT > 0) { a.emT -= dt; if (a.emT <= 0 && a.mode !== 'sleep') a.em.visible = false; }
    if (a.mode !== 'sleep' && a.emT > 90) a.emT = 1;
    /* reactions that override everything: a bike coming her way */
    if (up && P.ride && d < 3.2 && a.mode !== 'flee' && a.mode !== 'pet') {
      const base = Math.atan2(-dx, -dz); let done = 0;
      for (let k = 0; k < 7 && !done; k++) { const ang = base + [0, .6, -.6, 1.2, -1.2, 1.8, -1.8][k], tx = a.x + Math.sin(ang) * 3.6, tz = a.z + Math.cos(ang) * 3.6; if (free(tx, tz) && free((a.x + tx) / 2, (a.z + tz) / 2)) { a.path = [[tx, tz]]; a.pi = 0; a.run = 2; a.mode = 'flee'; a.vy = 2.4; a.goal = ''; emote(a, '❗', 1.2); done = 1; } }
    }
    if (a.mode === 'flee') { setPose(a, 'stand'); }
    /* noticing and following the player */
    else if (up && a.mode !== 'pet' && a.mode !== 'wait') {
      if (l >= sp.follow && !P.ride) {   // level 3+: she tags along, sits when you stop
        a.thinkT -= dt;
        if (a.thinkT <= 0) { a.thinkT = .5;
          if (d > 26) { const p = near2(P.x, P.z, 2.5); a.x = p[0]; a.z = p[1]; a.mode = 'idle'; a.path = null; }
          else if (d > 3.4) { const k = 1.7 / d, tx = P.x - dx * k, tz = P.z - dz * k, p = fall(tx, tz); const stale = a.fx != null && Math.hypot(a.fx - p[0], a.fz - p[1]) > 2.5; if (a.mode !== 'walk' || a.goal !== 'follow' || stale) { if (goTo(a, p[0], p[1], d > 6, 'follow')) { a.fx = p[0]; a.fz = p[1]; } } else if (a.path) { a.run = d > 6 ? 1 : 0; } }
          else if (d < 2.6 && stillT > 1.2 && a.mode !== 'rest' && a.mode !== 'sleep') { a.path = null; a.mode = 'rest'; setPose(a, 'sit'); a.t = 99; a.face = Math.atan2(dx, dz); }
          else if (a.mode === 'rest' && stillT < .3 && d > 1.5 && a.t > 50) { a.mode = 'idle'; a.t = 0; }
        }
      } else if (d < sp.notice && a.cd <= 0 && a.mode !== 'greet' && !state.night && (l >= 2 || !sp.aloof) && a.mode !== 'sleep') {
        const k = (sp.aloof ? 2.2 : 1.2) / Math.max(d, .1), p = fall(P.x - dx * k, P.z - dz * k); emote(a, '❗', 1.3); a.cd = 20;
        if (!goTo(a, p[0], p[1], d > 4 && !sp.aloof, 'greet')) a.cd = 8;
      }
      if (a.mode === 'greet' && d > 5) { a.mode = 'idle'; a.t = 1; }
    }
    if (pend === a && up && d < 1.8) { /* arrived to be petted: handled in tick() */ }
    /* walking */
    if (a.mode === 'walk' || a.mode === 'flee') {
      const tgt = a.path && a.path[a.pi]; if (!tgt) { a.mode === 'flee' ? (a.mode = 'idle', a.t = 1.5) : arrive(a); }
      else {
        const wx = tgt[0] - a.x, wz = tgt[1] - a.z, wd = Math.hypot(wx, wz), spd = a.run === 2 ? sp.run * 1.3 : a.run ? sp.run : sp.walk, st = Math.min(wd, spd * dt);
        if (wd < .12) { a.pi++; if (a.pi >= a.path.length) { a.mode === 'flee' ? (a.mode = 'idle', a.t = 2, a.path = null) : arrive(a); } }
        else {
          let nx = a.x + wx / wd * st, nz = a.z + wz / wd * st;
          if (blocked(nx, nz)) { if (!blocked(nx, a.z)) nz = a.z; else if (!blocked(a.x, nz)) nx = a.x; else { a.path = null; a.mode = 'idle'; a.t = .6; nx = a.x; nz = a.z; } }
          if (a.mode !== 'idle') { /* soft push-out when walking through the player */ const pdx = nx - P.x, pdz = nz - P.z, pd = Math.hypot(pdx, pdz); if (up && pd < .5 && pd > .01 && a.goal !== 'greet' && a.goal !== 'follow') { const sx = nx + pdx / pd * .05, sz = nz + pdz / pd * .05; if (!blocked(sx, sz)) { nx = sx; nz = sz; } } }
          a.x = nx; a.z = nz; a.face += wrap(Math.atan2(wx, wz) - a.face) * Math.min(1, dt * 10); a.ph += st * (a.run ? 9 : 7);
        }
      }
      const sp2 = a.run ? .85 : .5; a.gait = sp2; setPose(a, 'stand'); if (a.run) a.tg = POSE.stand;
    } else a.gait = 0;
    /* stationary states */
    if (a.mode === 'idle') { setPose(a, 'stand'); if (a.t <= 0) think(a); a.face += wrap(a.face + a.look * .0 - a.face) * 0; }
    else if (a.mode === 'sniff') { if (a.t <= 0) { a.mode = 'idle'; a.t = .5; } }
    else if (a.mode === 'scratch') { if (a.t <= 0) { a.mode = 'idle'; a.t = 1; } }
    else if (a.mode === 'rest' || a.mode === 'wait') { if (a.mode === 'wait') { a.face += wrap(Math.atan2(dx, dz) - a.face) * Math.min(1, dt * 4); } if (a.t <= 0) { a.mode = 'idle'; a.t = 1; if (a.perch) a.y = 0; a.perch = null; } }
    else if (a.mode === 'greet') { a.face += wrap(Math.atan2(dx, dz) - a.face) * Math.min(1, dt * 5); a.heartT -= dt; if (a.heartT <= 0) { a.heartT = 3.5; if (!sp.aloof) { setPose(a, 'happy'); } } if (a.t <= 0) { a.mode = 'idle'; a.t = 1; } }
    else if (a.mode === 'sleep') { if (up && d < 2.2) { a.mode = 'idle'; a.t = 1; a.sleepSpot = 0; emote(a, '❓', 1.5); setPose(a, 'alert'); } else if (a.t <= 0 || !state.night && Math.random() < dt * .02) { a.mode = 'idle'; a.t = 1; a.sleepSpot = 0; a.em.visible = false; } }
    else if (a.mode === 'pet') { a.face += wrap(Math.atan2(dx, dz) - a.face) * Math.min(1, dt * 6); a.petT -= dt; a.heartT -= dt; if (a.heartT <= 0) { a.heartT = .28; hurt(a.x, .55 * sp.k + .3, a.z, 1); } if (a.petT <= 0) { a.mode = 'greet'; a.t = 8; a.heartT = 2; setPose(a, 'sit'); } }
    if (a.mode === 'idle' && up && !sp.aloof && d < 6 && Math.random() < dt * .6) a.face += wrap(Math.atan2(dx, dz) - a.face) * .04;   // glances your way
    /* barks, now and then, as emote bubbles */
    if (a.mode !== 'sleep' && a.mode !== 'pet' && Math.random() < dt * (a.mode === 'greet' ? .08 : sp.aloof ? .004 : .012) && a.emT <= 0) { a.bark = .45; emote(a, sp.aloof ? '🐟' : ['🐾', '🎾', '🦴', '❓'][(Math.random() * 4) | 0], 1.6); if (!sp.aloof || Math.random() < .3) voice(sp, vol(a.x, a.z)); }
    /* pose blend + application */
    const w = a.cur, tg = a.tg, k = Math.min(1, dt * 7); for (let i = 0; i < 9; i++) w[i] += (tg[i] - w[i]) * k;
    const bn = a.bones, g = a.gait || 0, s = Math.sin(a.ph) * (a.run ? .85 : .5) * g * 1.6, bob = g ? Math.abs(Math.sin(a.ph)) * .02 : 0, breath = a.mode === 'sleep' || a.mode === 'rest' ? Math.sin(t * 2 + a.x) * .01 : 0;
    a.vy -= 9 * dt; a.hop = Math.max(0, (a.hop || 0) + a.vy * dt); if (a.hop === 0) a.vy = Math.max(a.vy, 0);
    let ex = 0, hp = w[2];
    if (a.mode === 'sniff') hp += Math.sin(t * 9) * .1; if (a.bark > 0) { a.bark -= dt; hp -= Math.sin(a.bark * 14) * .3; }
    if (a.mode === 'pet') ex = .1;
    bn[B.root].position.set(0, ABS[0][1] + w[0] + bob + a.hop + breath, ABS[0][2]); bn[B.root].rotation.x = w[1] + ex;
    bn[B.head].rotation.set(hp, a.mode === 'idle' ? Math.sin(t * .8 + a.x) * .25 : 0, a.mode === 'pet' ? .25 : 0);
    const sit = a.pn === 'sit' || a.pn === 'scratch' || a.pn === 'pet' && 0;
    bn[B.fl].rotation.x = w[3] + s; bn[B.fr].rotation.x = w[3] - s; bn[B.bl].rotation.x = w[4] - s; bn[B.br].rotation.x = w[4] + s + (a.mode === 'scratch' ? -.7 + Math.sin(t * 22) * .5 : 0);
    bn[B.eL].rotation.z = -w[8] - Math.sin(t * 3 + a.x) * .03 * (a.mode === 'idle' ? 1 : 0); bn[B.eR].rotation.z = w[8] + Math.sin(t * 3 + a.x) * .03 * (a.mode === 'idle' ? 1 : 0);
    tail(a, t, dt);
    a.grp.position.set(a.x, a.y + (a.perch && a.mode === 'rest' ? 0 : 0), a.z); a.grp.rotation.y = a.face;
  }

  /* ================= flocks ================= */
  function makeFlock(id) {
    const sp = SPECIES[id], g = geo(), c = sp.col, n = sp.n, parts = [], P2 = (...a) => part(parts, ...a);
    P2(g.s, 0, 0, .09, 0, .07, .06, .11, c.body); P2(g.s, 0, 0, .15, .095, .045, .045, .045, id === 'pigeons' ? '#4a5a8a' : c.body); P2(g.c, 0, 0, .155, .15, .016, .05, .016, c.beak, new THREE.Quaternion().setFromEuler(_e.set(Math.PI / 2, 0, 0)));
    P2(g.c, 0, 0, .1, -.14, .05, .02, .09, c.wing, new THREE.Quaternion().setFromEuler(_e.set(-Math.PI / 2, 0, 0))); P2(g.y, 0, .02, .03, 0, .008, .06, .008, c.leg); P2(g.y, 0, -.02, .03, 0, .008, .06, .008, c.leg);
    const body = new THREE.InstancedMesh(bakeGeometry(parts, { colors: true }), new THREE.MeshLambertMaterial({ vertexColors: true }), n);
    const wp = []; part(wp, g.s, 0, .07, 0, 0, .09, .012, .06, c.wing); const wg = bakeGeometry(wp, { colors: true }), wing = new THREE.InstancedMesh(wg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), n * 2);
    body.frustumCulled = wing.frustumCulled = false; body.castShadow = false; scene.add(body, wing);
    const col = new THREE.Color();
    // flock home: gulls hug the open ground near the waterside (low z side of the nearest door fronts), pigeons gather on the plaza by the shrine
    let hx = D.w / 2, hz = D.h * .55; if (statue && statue.x != null && id === 'pigeons') { hx = statue.x; hz = statue.z + 3; } else { const ds = spots.filter((s) => s.k === 'poi'); if (ds.length) { const s = ds[(Math.random() * ds.length) | 0]; hx = s.x; hz = s.z + 1; } }
    const h = fall(hx, hz); hx = h[0]; hz = h[1];
    const bs = []; for (let i = 0; i < n; i++) { const p = near2(hx, hz, sp.r); bs.push({ x: p[0], z: p[1], y: 0, face: rnd(0, TAU), mode: 0, t: rnd(.5, 3), vx: 0, vz: 0, tx: p[0], tz: p[1], fl: 0, ph: rnd(0, TAU), delay: 0, s: sp.size * rnd(.9, 1.1), hop: 0, vy: 0 }); body.setColorAt(i, col.setScalar(sp.col.tint ? rnd(.75, 1.1) : rnd(.95, 1)).clone()); }
    const em = mkSprite(.3); scene.add(em);
    return { id, sp, kind: 'flock', body, wing, bs, hx, hz, em, emT: 0, cd: 0, stillRdy: 0, near: null, nd: 99 };
  }
  const scare = (f, b, dist, delay) => {
    b.mode = 3; b.t = rnd(2.4, 4.2); b.fl = 0; b.delay = delay;
    let ang = Math.atan2(b.x - P.x, b.z - P.z) + rnd(-.9, .9), tx = b.x + Math.sin(ang) * rnd(3, 5.5), tz = b.z + Math.cos(ang) * rnd(3, 5.5); const q = near2(f.hx, f.hz, f.sp.r + 1.5); if (Math.hypot(P.x - q[0], P.z - q[1]) < 3.2) { const q2 = near2(f.hx, f.hz, f.sp.r + 2); tx = q2[0]; tz = q2[1]; } else { tx = q[0]; tz = q[1]; }
    b.tx = tx; b.tz = tz; b.face = Math.atan2(tx - b.x, tz - b.z); b.vy = 3;
  };
  const _w = new THREE.Matrix4(), _r = new THREE.Matrix4(), _o = new THREE.Quaternion();
  function updFlock(f, t, dt) {
    const sp = f.sp, l = lvlOf(f.id), up = active() && !P.fly; let nd = 99, nb = null; f.cd -= dt;
    const fast = P.ride || (P.moving && true), tol = (l >= 3 ? .8 : l >= 2 ? 1.2 : 1.7), scareR = P.ride ? 4.2 : fast ? 2.6 : tol * .8 + .2;
    const friendly = stillT > 1.4 && l >= 1;
    for (let i = 0; i < f.bs.length; i++) {
      const b = f.bs[i], d = Math.hypot(P.x - b.x, P.z - b.z); if (up && d < nd) { nd = d; nb = b; }
      if (b.mode < 3 && up && d < scareR && f.cd <= 0) { f.bs.forEach((o, j) => { if (o.mode < 3 && Math.hypot(o.x - b.x, o.z - b.z) < 4) scare(f, o, d, j * .06 + rnd(0, .25)); }); f.cd = 1.5; if (Math.random() < .5) voice(sp, vol(b.x, b.z)); }
      b.t -= dt;
      if (b.mode === 0) { if (b.t <= 0) { const r = Math.random(); if (r < .45) { b.mode = 1; b.t = rnd(.8, 2); } else if (r < .8) { const p = near2(f.hx, f.hz, sp.r); b.tx = p[0]; b.tz = p[1]; b.mode = 2; b.t = 3; } else { b.t = rnd(1, 3); b.face += rnd(-1, 1); } if (up && friendly && d < 3.8 && d > .9 && Math.random() < .35) { const p = near2(P.x, P.z, .9); b.tx = p[0]; b.tz = p[1]; b.mode = 2; b.t = 3; } } }
      else if (b.mode === 1) { if (b.t <= 0) { b.mode = 0; b.t = rnd(1, 3); } }
      else if (b.mode === 2) { const dx = b.tx - b.x, dz = b.tz - b.z, dd = Math.hypot(dx, dz); if (dd < .08 || b.t <= 0) { b.mode = 0; b.t = rnd(1.5, 4); } else { const st = Math.min(dd, (sp.id === 'x' ? 1 : .55) * dt); const nx = b.x + dx / dd * st, nz = b.z + dz / dd * st; if (!blocked(nx, nz)) { b.x = nx; b.z = nz; } else { b.mode = 0; } b.face += wrap(Math.atan2(dx, dz) - b.face) * Math.min(1, dt * 8); b.hop = Math.abs(Math.sin(t * 9 + b.ph)) * .03; } }
      else if (b.mode === 3) {   // flight: climb, glide to a landing spot, drop
        if (b.delay > 0) { b.delay -= dt; } else { b.fl += dt; const dx = b.tx - b.x, dz = b.tz - b.z, dd = Math.hypot(dx, dz), st = Math.min(dd, 3.4 * dt); if (dd > .05) { b.x += dx / dd * st; b.z += dz / dd * st; } b.face += wrap(Math.atan2(dx, dz) - b.face) * Math.min(1, dt * 6);
          const peak = Math.min(1, b.fl * 1.6), land = dd < 1.2 ? dd / 1.2 : 1; b.y = Math.max(0, (.4 + 1.6 * peak * Math.sin(Math.min(1, b.fl / 1.2) * 1.4)) * land * land); if (dd < .06 && b.y < .05 || b.fl > 6) { b.mode = 0; b.y = 0; b.t = rnd(1, 3); } } }
      /* instance matrices */
      const y = b.mode === 3 ? b.y : b.hop, sc = b.s, pitch = b.mode === 1 ? .6 : b.mode === 3 ? -.25 : 0;
      _e.set(pitch, b.face, 0); _o.setFromEuler(_e); _p.set(b.x, y, b.z); _s.set(sc, sc * (b.mode === 1 ? .9 : 1), sc); _w.compose(_p, _o, _s); f.body.setMatrixAt(i, _w);
      const flap = b.mode === 3 && b.delay <= 0 ? Math.sin(t * 22 + b.ph) * .9 + .25 : b.mode === 2 ? Math.sin(t * 9 + b.ph) * .08 : 0;
      for (let sd = 0; sd < 2; sd++) { const sg = sd ? -1 : 1; _r.makeTranslation(sg * .06, .075, 0); _e.set(0, 0, sg * (flap + (b.mode === 3 ? .15 : -.1))); _q_.setFromEuler(_e); _r.compose(_p.set(sg * .06, .075, .0), _q_, _s.set(sg * 1.05, 1, 1)); _m.multiplyMatrices(_w, _r); f.wing.setMatrixAt(i * 2 + sd, _m); }
    }
    f.body.instanceMatrix.needsUpdate = true; f.wing.instanceMatrix.needsUpdate = true;
    f.nd = nd; f.near = nb;
    if (f.emT > 0) { f.emT -= dt; if (f.emT <= 0) f.em.visible = false; }
  }
  const _q_ = new THREE.Quaternion();

  /* ================= setup ================= */
  makePerches(D);
  Object.keys(SPECIES).forEach((id) => {
    const sp = SPECIES[id]; if (sp.scenes && !sp.scenes.includes(SCENE)) return;
    if (sp.kind === 'quad') {
      const a = makeQuad(id); let p;
      if (id === 'lilly' && SCENE === 'shack') { p = fall(3.6, 9.2); a.home = { x: p[0], z: p[1] }; a.sleepSpot = 0; a.mode = 'rest'; a.t = 1e9; a.goal = ''; a.pn = 'lie'; a.tg = POSE.lie; a.cur = Float32Array.from(POSE.lie); a.fire = 1; }
      else { const s = id === 'simone' && perches.length ? perches[0] : spot({ x: P.x, z: P.z }); p = s && s.k !== undefined || s ? fall(s.x, s.z) : [P.x + 3, P.z]; if (Math.hypot(p[0] - P.x, p[1] - P.z) < 3) p = near2(P.x, P.z, 7); if (id === 'simone' && perches[0]) { a.perch = perches[0]; a.y = a.perch.h; a.mode = 'rest'; a.t = 20; a.tg = POSE.sit; a.pn = 'sit'; a.cur = Float32Array.from(POSE.sit); p = [perches[0].x, perches[0].z]; } }
      a.x = p[0]; a.z = p[1]; a.face = Math.atan2(P.x - a.x, P.z - a.z); all.push(a);
    } else all.push(makeFlock(id));
  });
  const setVis = () => { const v = !hidden && !shedOn && !offOn; all.forEach((a) => { if (a.kind === 'quad') a.grp.visible = v && !(offOn); else { a.body.visible = a.wing.visible = v; a.em.visible = v && a.emT > 0; } }); hearts.forEach((h) => { if (!v) h.s.visible = false; }); };
  setVis();

  /* ================= public API ================= */
  function tick(t, dt, ctx) {
    tNow = t; const ind = !!ctx.indoors;
    NL.length = 0;   // prompts: every animal in reach this frame (ui/prompts.js shows the nearest as primary and the rest as chips)
    if (ind !== wasIn) {
      wasIn = ind;
      if (ind) { all.forEach((a) => { if (a.kind === 'quad' && lvlOf(a.id) >= 4 && a.id === 'lilly' && Math.hypot(a.x - lastOut.x, a.z - lastOut.z) < 12) { const p = near2(lastOut.x, lastOut.z, 1.4); a.x = p[0]; a.z = p[1]; a.mode = 'wait'; a.goal = ''; a.path = null; a.t = 600; a.pn = 'sit'; a.tg = POSE.sit; a.cur = Float32Array.from(POSE.sit); a.waitDoor = 1; } }); }
      else { all.forEach((a) => { if (a.kind === 'quad' && a.waitDoor) { a.waitDoor = 0; a.mode = 'greet'; a.t = 6; a.heartT = 0; setPose(a, 'happy'); emote(a, '❗', 2.2); a.bark = .5; voice(a.sp, 1); a.face = Math.atan2(P.x - a.x, P.z - a.z); hurt(a.x, .7, a.z, 3); } }); }
      hidden = ind; setVis();
    }
    if (ind) return; if (!ind) { lastOut.x = P.x; lastOut.z = P.z; }
    if (offOn || shedOn) return;
    const mv = Math.hypot(P.x - lastPx, P.z - lastPz); lastPx = P.x; lastPz = P.z; stillT = (mv < .002 * (dt * 60) && !P.ride && !P.fly) ? stillT + dt : 0;
    last = null; let bd = 99;
    all.forEach((a) => {
      if (a.kind === 'quad') { if (!a.grp.visible) return; updQuad(a, t, dt); const d = Math.hypot(P.x - a.x, P.z - a.z); if (d < 2.3) NL.push({ a, d }); if (d < bd && d < 2.3) { bd = d; last = a; } if (!introDone && a.id === 'lilly' && d < 6.5) { introDone = true; try { if (!localStorage.getItem('pp3d_lilly_intro')) { localStorage.setItem('pp3d_lilly_intro', '1'); o.intro && o.intro(); } } catch (e) {} } }
      else { updFlock(a, t, dt); if (a.nd < 3.4) NL.push({ a, d: a.nd }); if (a.nd < 3.4 && a.nd < bd) { bd = a.nd; last = a; } }
    });
    /* walk-up taps: pet as soon as you arrive */
    if (pend && last === pend && (pend.kind === 'quad' ? 1 : stillT > 2)) { const p = pend; pend = null; doPet(p); }
    else if (pend && (!active() || P.ride)) pend = null;
    hearts.forEach((h) => { if (h.t <= 0) return; h.t -= dt; h.y += dt * .55; h.s.position.set(h.x, h.y, h.z); h.s.material.opacity = Math.min(1, h.t * 2.5); if (h.t <= 0) h.s.visible = false; });
    all.forEach((a) => { if (a.kind === 'flock') { a.em.position.set(a.near ? a.near.x : a.hx, .6, a.near ? a.near.z : a.hz); } });
  }
  function doPet(a) {
    if (!a) return false; const sp = a.sp;
    if (a.kind === 'flock') {
      if (stillT < 2) { say && say('Stand still a moment and ' + sp.name + ' will come closer.'); return false; }
      const b = a.near; if (!b) return false; b.mode = 1; b.t = 2; hurt(b.x, .35, b.z, 3); a.em.material.map = emoTex('❤️'); a.em.visible = true; a.emT = 1.8; voice(sp, 1); happy(); send({ t: 'pet', id: a.id }); return true;
    }
    if (a.mode === 'sleep') { a.sleepSpot = 0; a.em.visible = false; }
    a.mode = 'pet'; a.petT = 2.2; a.heartT = 0; a.path = null; setPose(a, 'pet'); emote(a, '❤️', 2.2); hurt(a.x, .5 * sp.k + .25, a.z, 3); happy(); if (a.sp.voice === 'cat') voice(sp, .8); send({ t: 'pet', id: a.id }); return true;
  }
  return {
    update: tick,
    list: all,
    tap(ray) {   // true when the tap landed on an animal; walks you over and pets on arrival
      if (hidden || offOn || shedOn || !active()) return false;
      let best = null, bd = 1e9;
      for (const a of all) {
        if (a.kind === 'quad') { if (!a.grp.visible) continue; _p.set(a.x, a.y + .3 * a.sp.k, a.z); const d = ray.distanceToPoint(_p); if (d < .75 * Math.max(.9, a.sp.k) && d < bd) { bd = d; best = a; } }
        else { for (const b of a.bs) { _p.set(b.x, .15, b.z); const d = ray.distanceToPoint(_p); if (d < .55 && d < bd) { bd = d; best = a; } } }
      }
      if (!best) return false;
      if (best.kind === 'quad' && Math.hypot(P.x - best.x, P.z - best.z) < 2) { pend = null; doPet(best); return true; }
      pend = best; if (best.kind === 'quad') { best.mode = best.mode === 'sleep' ? 'sleep' : 'idle'; const k = 1.2 / Math.max(.1, Math.hypot(P.x - best.x, P.z - best.z)); route(best.x + (P.x - best.x) * k, best.z + (P.z - best.z) * k); if (best.mode !== 'sleep') { best.mode = 'wait'; best.path = null; best.t = 12; setPose(best, 'sit'); } }
      else { const nb = best.near || best.bs[0]; route(nb.x + (P.x - nb.x) * 3 / Math.max(3.1, Math.hypot(P.x - nb.x, P.z - nb.z)), nb.z + (P.z - nb.z) * 3 / Math.max(3.1, Math.hypot(P.x - nb.x, P.z - nb.z))); say && say('Stand still near ' + best.sp.name + ' for a moment.'); }
      return true;
    },
    near() { return last && active() && !P.ride ? { id: last.id, label: (last.sp.emo === '🕊️' ? '🕊️ ' : '🐾 ') + last.sp.verb + ' ' + (last.kind === 'flock' ? last.sp.name : last.sp.name) } : null; },
    nearAll() { return active() && !P.ride ? NL.map((q) => ({ id: q.a.id, d: q.d, label: (q.a.sp.emo === '\u{1F54A}\uFE0F' ? '\u{1F54A}\uFE0F ' : '\u{1F43E} ') + q.a.sp.verb + ' ' + q.a.sp.name, run: () => doPet(q.a) })) : []; },
    pet() { if (last) return doPet(last); return false; },
    petId(id) { const a = all.find((q) => q.id === id); return a ? doPet(a) : false; },
    state(d) {   // {t:'petstate'} from the game page
      if (!d || !SPECIES[d.id]) return; FR[d.id] = { lvl: d.lvl || 1, pets: d.pets || 0, n: d.n || 0, cap: d.cap || 3, mood: d.mood || 'calm' };
      const a = all.find((q) => q.id === d.id); if (a && a.kind === 'quad') a.dr = -1;
      if (d.up && a) { emote(a, '🎉', 2.4); hurt(a.x || (a.hx || P.x), .8, a.z || (a.hz || P.z), 5); }
    },
    emoteAt(id, e) { const a = all.find((q) => q.id === id); if (a && a.kind === 'quad') emote(a, e, 2); },
    shed(on) { shedOn = !!on; setVis(); }, setOff(on) { offOn = !!on; setVis(); },
    ids() { return all.map((a) => a.id); },
  };
}
