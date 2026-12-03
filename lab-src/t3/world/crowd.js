/* Crowds: ambient townsfolk with light steering, idle emotes, chat pairs, benches, and a night crowd that gathers around the statue (and the Ferris wheel queue at the fair).
   Also gives the named NPCs and the wandering minions life: outfit variants, look-around / wave / scratch-head idles, chatting pairs, and personal-space separation.
   Hand-rolled on purpose (see THIRD_PARTY.md): no per-frame allocation, agent count capped by device tier, sheds agents if frames run long.
   Steering = seek + separation (with a right-hand bias so head-on pairs slide past) + 4-angle obstacle probe against blocked(); no pathfinding, goals are chosen with a clear line of sight. */
import { SCENE, state, Q } from '../core/config.js';
import { blocked } from './data.js';
import { makePerson, placePerson } from '../actors/people.js';
import { loadOutfits, dress } from '../actors/outfits.js';
import { castLook } from './cast.js';
import * as THREE from 'three';

const WALK = 0, LOOK = 1, GOCHAT = 2, WAITCHAT = 3, CHAT = 4, GOSEAT = 5, SIT = 6, STAND = 7, GOSLOT = 8, WATCH = 9;
const FACES = ['🙂', '😀', '😎', '🧐', '😄', '😊'];
const CLOTH = ['#c8553d', '#3d7ac8', '#58a05a', '#a85ac8', '#d8a33a', '#3aa8a0', '#c85a8a', '#7a8a3a', '#6a6ac8', '#c87a3a'];
const POOL = { // outfit pools per scene: [fits, heads, necks]; 'plain'/'none' repeated to keep most folk understated
  town: [['plain', 'cd_oat', 'cd_sage', 'cd_rose', 'cd_mustard', 'tee_chip', 'tee_ramen', 'tee_cola', 'tee_trail'], ['none', 'none', 'none', 'beanie', 'floppy', 'newsboy', 'boater'], ['none', 'none', 'none', 'kerchief', 'wool', 'bow']],
  fair: [['plain', 'tee_cherry', 'tee_sweet', 'tee_lucky', 'tee_daisy', 'tee_picnic', 'cd_lav'], ['none', 'none', 'boater', 'floppy', 'sweat', 'neonband', 'beanie'], ['none', 'none', 'kerchief', 'bow']],
  port: [['plain', 'dockhand', 'mudlark', 'tee_sailor', 'tee_tide', 'cd_prep'], ['none', 'none', 'beanie', 'newsboy', 'captain', 'rag'], ['none', 'none', 'kerchief', 'ragscarf']],
  sov: [['plain', 'sunday', 'highroller', 'cd_argyle', 'cd_prep'], ['none', 'fedora', 'tophat', 'gambler', 'bowler'], ['none', 'bow', 'cravat', 'silk']],
  bay: [['plain', 'tee_tide', 'tee_pelicans', 'cd_sage', 'tee_daisy'], ['none', 'none', 'floppy', 'boater', 'captain', 'sweat'], ['none', 'none', 'kerchief', 'wool']],
  shack: [['plain', 'mudlark', 'dustbowl', 'rolled'], ['none', 'none', 'floppy', 'rag', 'bowler', 'beanie'], ['none', 'kerchief', 'ragscarf']],
};
const NPC_LOOK = { // named residents keep a signature look (the custom cast brings its own, see world/cast.js)
  Wildman: { head: 'newsboy', neck: 'kerchief' }, Sady: { head: 'beanie' }, Dennis: { head: 'fedora', neck: 'bow', fit: 'sunday' }, Ronnie: { head: 'cowboy', neck: 'kerchief' },
  Rita: { head: 'floppy' }, 'Wild Bill': { head: 'cowboy' }, 'Old Man River': { head: 'floppy' }, 'Catfish Carl': { head: 'rag' }, 'Deacon Dupree': { head: 'bowler' },
  Purse: { head: 'none' }, 'Drunky B': { neck: 'kerchief' }, Louis: { head: 'newsboy' },
};
const KINDS = [ // [label, scale, speed, sit-liking]
  ['adult', 1.0, 1.0, .16], ['tall', 1.12, 1.1, .12], ['kid', .74, 1.55, .08], ['elder', .94, .62, .5],
];
const SIDE_C = [Math.cos(.6), Math.cos(.6), Math.cos(1.25), Math.cos(1.25)], SIDE_S = [Math.sin(.6), -Math.sin(.6), Math.sin(1.25), -Math.sin(1.25)];
const TAU = Math.PI * 2, wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);

/* emotes: pure writes onto an already-posed rig. p runs 0..1 over the emote. */
const E_WAVE = 1, E_SCRATCH = 2, E_STRETCH = 3, E_CLAP = 4, E_TALK = 5, E_CHEER = 6;
function emote(u, k, p, t, ph) {
  const a0 = u.arms[0], a1 = u.arms[1], env = Math.min(1, p * 6, (1 - p) * 6);
  if (k === E_WAVE) { a1.rotation.x = 0; a1.rotation.z = (.1 + (2.45 - .1) * env) + Math.sin(t * 10 + ph) * .3 * env; }
  else if (k === E_SCRATCH) { a1.rotation.x = -2.6 * env; a1.rotation.z = -.35 * env; a1.rotation.y = Math.sin(t * 16) * .25 * env; u.head.rotation.z = .12 * env; }
  else if (k === E_STRETCH) { a0.rotation.z = (.1 - 2.7 * env); a1.rotation.z = (-.1 + 2.7 * env); a0.rotation.x = a1.rotation.x = -.2 * env; u.body.rotation.x -= .1 * env; u.head.rotation.x = -.25 * env; }
  else if (k === E_CLAP) { const c = .5 + .5 * Math.sin(t * 11 + ph); a0.rotation.x = a1.rotation.x = -1.45; a0.rotation.z = .1 + c * .75 - .25; a1.rotation.z = -.1 - c * .75 + .25; }
  else if (k === E_TALK) { const s = Math.sin(t * 5 + ph); a1.rotation.x = -.9 - .5 * s; a1.rotation.z = -.25 - .25 * Math.max(0, s); a0.rotation.x = -.2 * (.5 + .5 * s); u.head.rotation.x = .08 * Math.sin(t * 7 + ph); }
  else if (k === E_CHEER) { const s = Math.sin(t * 9 + ph); a0.rotation.z = .1 - 2.5 - s * .25; a1.rotation.z = -.1 + 2.5 + s * .25; a0.rotation.x = a1.rotation.x = 0; }
}

/** @param opts { statue, npcs, minions, ext, IN, rig } */
export function createCrowd(scene, D, P, opts = {}) {
  const { statue, npcs = [], minions, IN } = opts, forced = Q.get('crowd');
  const q1 = state.quality === 1, night = !!state.night;
  const hasShrine = !!(statue && statue.x != null);
  const base = forced != null ? Math.max(0, Math.min(14, parseInt(forced, 10) || 0)) : Math.max(2, ({ town: 5, fair: 5, sov: 4, port: 4, bay: 4, shack: 3 }[SCENE] ?? 3) - (q1 ? 3 : 0));
  const extra = forced != null ? (night ? Math.min(8, Math.round(base * .7)) : 0) : (night && (hasShrine || SCENE === 'fair') ? (q1 ? 0 : 4) : 0);
  const N = base + extra;
  const ag = [], benches = (D.benches || []), seatOwner = new Int8Array(benches.length * 2).fill(-1);
  const stats = { n: N, base, extra, shed: 0, ms: 0 };
  if (!N && !npcs.length) return { update() {}, agents: ag, stats };

  const clear = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .4); for (let i = 1; i <= n; i++) { const k = i / n; if (blocked(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k)) return false; } return true; };
  /* ---- slots: where the night crowd stands. Statue arc (facing the plinth) and the fair's wheel queue. ---- */
  const SX = [], SZ = [], SF = [], SO = [];
  const addSlot = (x, z, f) => { if (blocked(x, z)) return; SX.push(x); SZ.push(z); SF.push(f); SO.push(-1); };
  if (hasShrine) {
    let maxD = 0; for (const f of statue.fans || []) maxD = Math.max(maxD, Math.hypot(f.px - statue.x, f.pz - statue.z));
    const R0 = (maxD || 5) + .9, cand = [];      // candidate ring spots outside the bowing minions, nearest first; keep those with open ground between them and the crowd
    for (let rr = R0; rr < R0 + 4.2; rr += .85) for (let a = 0; a < TAU; a += .3) { const x = statue.x + Math.sin(a) * rr, z = statue.z + 1.0 + Math.cos(a) * rr * .85; if (!blocked(x, z) && clear(x, z, statue.x + Math.sin(a) * (R0 - .5), statue.z + 1.0 + Math.cos(a) * (R0 - .5) * .85)) cand.push([rr + Math.abs(wrap(a)) * .6, x, z]); }
    cand.sort((p, q) => p[0] - q[0]); for (let k = 0, got = 0; k < cand.length && got < 16; k++) { const c = cand[k]; if (SX.every((x, j) => Math.hypot(x - c[1], SZ[j] - c[2]) > .75)) { addSlot(c[1], c[2], Math.atan2(statue.x - c[1], statue.z + 1.4 - c[2])); got++; } }
  }
  const wheel = SCENE === 'fair' && D.poi.find((p) => p.id === 'wheel');
  if (wheel) for (let k = 0; k < 4; k++) addSlot(wheel.x + wheel.w / 2 + (k % 2) * .5 - .25, wheel.y + wheel.h + .45 + k * .45, Math.PI);

  /* ---- agents ---- */
  const pool = POOL[SCENE] || POOL.town, spawn = () => { for (let k = 0; k < 80; k++) { const x = 1.5 + Math.random() * (D.w - 3), z = 1.5 + Math.random() * (D.h - 3); if (!blocked(x, z) && Math.hypot(x - P.x, z - P.z) > 3) return [x, z]; } return [D.w / 2, D.h / 2]; };
  for (let i = 0; i < N; i++) {
    const kind = i % 7 === 3 ? 2 : i % 5 === 4 ? 3 : i % 4 === 1 ? 1 : 0, K = KINDS[kind], isFan = i >= base;
    const o = makePerson(scene, FACES[i % FACES.length], 'Folk' + (SCENE.length * 31 + i * 17), new THREE.Color(CLOTH[(i * 3 + SCENE.length) % CLOTH.length]), K[1] * rnd(.95, 1.05));
    o.userData.tag.visible = false; const [x, z] = spawn();
    ag.push({ o, u: o.userData, kind, x, z, vx: 0, vz: 0, h: rnd(-3, 3), gx: x, gz: z, st: LOOK, tm: rnd(.5, 3), sp: K[2] * rnd(.85, 1.15), like: K[3], mate: -1, slot: -1, seat: -1, sy: 0, ax: 0, az: 0, hx: 0, look: 0, lookT: 0, em: 0, emT: 0, emD: 1, nextEm: rnd(3, 9), stuck: 0, side: i & 1 ? 1 : 0, fan: isFan, on: !isFan || night, ph: rnd(0, 6.28), cd: rnd(2, 8) });
    ag[i].o.visible = ag[i].on;
  }
  let outfitsDone = false;
  const pick = (a) => a[(Math.random() * a.length) | 0];
  loadOutfits().then(() => {
    outfitsDone = true;
    ag.forEach((a) => dress(a.o, { fit: pick(pool[0]), head: pick(pool[1]), neck: pick(pool[2]) }));
    npcs.forEach((n, i) => { if (castLook(n.n)) return; const l = NPC_LOOK[n.n]; if (l) dress(n.obj, l); else if (i % 3 === 1) dress(n.obj, { head: pick(pool[1]), neck: pick(pool[2]) }); });
  }).catch(() => {});

  /* ---- helpers (no allocation) ---- */
  const goal = (a, x, z) => { a.gx = x; a.gz = z; };
  const wanderGoal = (a) => { for (let k = 0; k < 8; k++) { const x = 1.2 + Math.random() * (D.w - 2.4), z = 1.2 + Math.random() * (D.h - 2.4), d = Math.hypot(x - a.x, z - a.z); if (d > 2.5 && d < 11 && !blocked(x, z) && clear(a.x, a.z, x, z)) { goal(a, x, z); return true; } } return false; };
  const freeSlot = () => { for (let i = 0; i < SO.length; i++) if (SO[i] < 0) return i; return -1; };
  const freeSeat = (a) => { if (!benches.length) return -1; for (let k = 0; k < 6; k++) { const s = (Math.random() * seatOwner.length) | 0, b = benches[s >> 1]; if (seatOwner[s] < 0 && Math.hypot(b[0] - a.x, b[1] - a.z) < 12 && clear(a.x, a.z, b[0], b[1] + .6)) return s; } return -1; };
  const seatXZ = (s, out) => { const b = benches[s >> 1]; out[0] = b[0] + ((s & 1) ? .27 : -.27); out[1] = b[1] - .02; };
  const tmp = [0, 0];
  const release = (i) => { const a = ag[i]; if (a.slot >= 0) { SO[a.slot] = -1; a.slot = -1; } if (a.seat >= 0) { seatOwner[a.seat] = -1; a.seat = -1; } if (a.mate >= 0) { const m = ag[a.mate]; if (m && m.mate === i) { m.mate = -1; if (m.st === WAITCHAT || m.st === CHAT || m.st === GOCHAT) { m.st = LOOK; m.tm = rnd(.3, 1.5); } } a.mate = -1; } };
  const decide = (i) => {
    const a = ag[i]; release(i);
    if (a.fan && night) { const s = freeSlot(); if (s >= 0 && Math.random() < .8) { a.slot = s; SO[s] = i; goal(a, SX[s], SZ[s]); a.st = GOSLOT; return; } }
    const r = Math.random();
    if (r < a.like) { const s = freeSeat(a); if (s >= 0) { a.seat = s; seatOwner[s] = i; seatXZ(s, tmp); goal(a, tmp[0], tmp[1] + .62); a.st = GOSEAT; return; } }
    if (r < .3 + a.like && a.cd <= 0) { let bi = -1, bd = 9; for (let j = 0; j < ag.length; j++) { const b = ag[j]; if (j === i || !b.on || b.mate >= 0 || (b.st !== WALK && b.st !== LOOK)) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < bd && clear(a.x, a.z, b.x, b.z)) { bd = d; bi = j; } }
      if (bi >= 0) { const b = ag[bi]; a.mate = bi; b.mate = i; a.st = GOCHAT; b.st = WAITCHAT; b.tm = 14; b.vx = b.vz = 0; a.cd = b.cd = rnd(14, 30); return; } }
    if (r < .62) { a.st = LOOK; a.tm = rnd(2, 6); return; }
    if (wanderGoal(a)) a.st = WALK; else { a.st = LOOK; a.tm = 2; }
  };
  for (let i = 0; i < ag.length; i++) if (ag[i].on) decide(i);

  /* ---- per-frame state ---- */
  let sepx = 0, sepz = 0, fr = 0, avg = .016, slow = 0, cap = N, gag = 0;
  const sep = (a, ox, oz, rad, w) => { const dx = a.x - ox, dz = a.z - oz, d2 = dx * dx + dz * dz; if (d2 > rad * rad || d2 < 1e-5) return; const d = Math.sqrt(d2), k = (rad - d) / rad * w; sepx += dx / d * k - dz / d * k * .35; sepz += dz / d * k + dx / d * k * .35; };
  const faceTo = (cur, tgt, dt, rate) => cur + wrap(tgt - cur) * Math.min(1, dt * rate);

  function stepAgent(a, i, t, dt) {
    const walking = a.st === WALK || a.st === GOCHAT || a.st === GOSEAT || a.st === GOSLOT;
    let mv = 0, headT = 0;
    if (a.st === GOCHAT) { const m = ag[a.mate]; if (!m || m.mate !== i) { a.st = LOOK; a.mate = -1; a.tm = .1; } else { const dx = a.x - m.x, dz = a.z - m.z, d = Math.hypot(dx, dz) || 1; goal(a, m.x + dx / d * .85, m.z + dz / d * .85); } }
    if (walking) {
      const dx = a.gx - a.x, dz = a.gz - a.z, d = Math.hypot(dx, dz), tol = a.st === GOCHAT ? .3 : a.st === GOSEAT ? .12 : a.st === GOSLOT ? .18 : .35;
      if (d < tol) {
        a.vx = a.vz = 0;
        if (a.st === GOCHAT) { const m = ag[a.mate]; a.st = m ? CHAT : WALK; if (m) { m.st = CHAT; a.tm = m.tm = rnd(6, 12); a.emT = 0; m.emT = 0; } }
        else if (a.st === GOSEAT) { a.st = SIT; a.tm = rnd(9, 22); a.ax = a.x; a.az = a.z; }
        else if (a.st === GOSLOT) { a.st = WATCH; a.tm = rnd(14, 34); }
        else decide(i);
      } else {
        sepx = sepz = 0; const tight = a.st === GOSEAT ? .4 : 1;
        for (let j = 0; j < ag.length; j++) { const b = ag[j]; if (j !== i && b.on && !(a.mate === j)) sep(a, b.x, b.z, .95, 2.4 * tight); }
        for (let j = 0; j < npcs.length; j++) sep(a, npcs[j].x, npcs[j].y, .9, 2.2 * tight);
        if (minions && minions.wanderers) for (let j = 0; j < minions.wanderers.length; j++) sep(a, minions.wanderers[j].x, minions.wanderers[j].z, .8, 1.6 * tight);
        sep(a, P.x, P.z, 1.25, 2.8 * tight);
        const slowK = Math.min(1, .35 + d / 1.2) * (a.st === GOCHAT ? .8 : 1);
        let wx = dx / d * a.sp * slowK + sepx * a.sp, wz = dz / d * a.sp * slowK + sepz * a.sp; const wl = Math.hypot(wx, wz) || 1, ux = wx / wl, uz = wz / wl, L = .45 + a.sp * .35;
        if (blocked(a.x + ux * L, a.z + uz * L)) {          // obstacle ahead: try a clear side, remembered side first
          let ok = 0; for (let s = 0; s < 4 && !ok; s++) { const ss = s ^ a.side, c = SIDE_C[ss], sn = SIDE_S[ss], rx = ux * c - uz * sn, rz = ux * sn + uz * c; if (!blocked(a.x + rx * L, a.z + rz * L)) { wx = rx * wl; wz = rz * wl; a.side = ss & 1; ok = 1; } }
          if (!ok) { wx *= .15; wz *= .15; a.stuck += dt * 2; }
        }
        const k = Math.min(1, dt * 7); a.vx += (wx - a.vx) * k; a.vz += (wz - a.vz) * k;
        const nx = a.x + a.vx * dt, nz = a.z + a.vz * dt, ox = a.x, oz = a.z;
        if (a.st === GOSEAT && d < 1.0 || !blocked(nx, nz)) { a.x = nx; a.z = nz; } else if (!blocked(nx, a.z)) { a.x = nx; a.vz = 0; } else if (!blocked(a.x, nz)) { a.z = nz; a.vx = 0; } else a.stuck += dt;
        const moved = Math.hypot(a.x - ox, a.z - oz) / dt; if (moved < a.sp * .2) a.stuck += dt; else a.stuck = Math.max(0, a.stuck - dt);
        if (a.stuck > 1.1) { a.stuck = 0; a.vx = a.vz = 0; decide(i); }
        if (a.vx * a.vx + a.vz * a.vz > .01) a.h = faceTo(a.h, Math.atan2(a.vx, a.vz), dt, 9); mv = 1;
      }
    }
    else if (a.st === LOOK || a.st === WAITCHAT) {
      a.tm -= dt; if (a.st === WAITCHAT && a.mate >= 0) { const m = ag[a.mate]; if (m) a.h = faceTo(a.h, Math.atan2(m.x - a.x, m.z - a.z), dt, 5); }
      if (a.tm <= 0) decide(i);
    }
    else if (a.st === CHAT) {
      const m = ag[a.mate]; a.tm -= dt; if (!m) decide(i); else { a.h = faceTo(a.h, Math.atan2(m.x - a.x, m.z - a.z), dt, 6); if (a.tm <= 0) { release(i); a.st = LOOK; a.tm = rnd(.2, 1); } }
    }
    else if (a.st === SIT) { a.sy = Math.min(1, a.sy + dt * 2.2); a.tm -= dt; seatXZ(a.seat, tmp); a.x = a.ax + (tmp[0] - a.ax) * a.sy; a.z = a.az + (tmp[1] - a.az) * a.sy; a.h = faceTo(a.h, 0, dt, 6); if (a.tm <= 0) a.st = STAND; }
    else if (a.st === STAND) { a.sy = Math.max(0, a.sy - dt * 2.2); seatXZ(a.seat, tmp); a.x = a.ax + (tmp[0] - a.ax) * a.sy; a.z = a.az + (tmp[1] - a.az) * a.sy; if (a.sy <= 0) { release(i); a.st = LOOK; a.tm = rnd(.4, 1.5); } }
    else if (a.st === WATCH) {
      a.tm -= dt; a.h = faceTo(a.h, SF[a.slot], dt, 5); if (a.tm <= 0) { if (state.night && Math.random() < .4 && wanderGoal(a)) { release(i); a.st = WALK; } else a.tm = rnd(10, 25); }
    }
    a.cd -= dt;
    /* ---- pose: base walk/idle, then idle look-around and emote overlays ---- */
    const u = a.u, o = a.o;
    placePerson(o, a.x, a.z, 0, t, mv, 0); o.rotation.y = a.h;
    if (a.sy > 0) { const s = a.sy; o.position.y += (.46 - u.r * 1.05 + .02) * s; u.legs[0].rotation.x = u.legs[1].rotation.x = -1.4 * s; u.arms[0].rotation.x = u.arms[1].rotation.x = -.55 * s; u.body.rotation.x = -.05 * s; }
    /* head: sweep around when idle, glance at the player when close */
    const pd = Math.hypot(P.x - a.x, P.z - a.z);
    if (a.st === LOOK || a.st === SIT || a.st === WATCH || a.st === WAITCHAT) { a.lookT -= dt; if (a.lookT <= 0) { a.lookT = rnd(1.2, 3.6); a.hx = Math.random() < .3 ? 0 : rnd(-1, 1); } headT = pd < 4.5 ? clamp(wrap(Math.atan2(P.x - a.x, P.z - a.z) - a.h), -1.1, 1.1) : a.hx; }
    else if (a.st === CHAT) headT = clamp(wrap(Math.atan2(ag[a.mate] ? ag[a.mate].x - a.x : 0, ag[a.mate] ? ag[a.mate].z - a.z : 0) - a.h), -.8, .8);
    a.look += (headT - a.look) * Math.min(1, dt * 5); u.head.rotation.y = a.look;
    u.head.rotation.x = u.head.rotation.z = 0; u.arms[1].rotation.y = 0;
    /* emotes */
    let ek = 0;
    if (a.st === CHAT) ek = (Math.sin(t * .9 + a.ph + i * 2.1) > .1) ? E_TALK : 0;
    else if (a.st === WATCH) ek = gag ? (a.kind === 2 ? E_CHEER : E_CLAP) : 0;
    else if (a.st === LOOK || a.st === SIT) { if (a.em) { a.emT += dt / a.emD; if (a.emT >= 1) a.em = 0; else ek = a.em; } else { a.nextEm -= dt; if (a.nextEm <= 0) { a.nextEm = rnd(5, 12); a.emT = 0; if (pd < 5.5 && a.cd < 20 && a.sy === 0) { a.em = E_WAVE; a.emD = 1.8; } else { a.em = Math.random() < .5 ? E_SCRATCH : E_STRETCH; a.emD = 1.6; } if (a.st === SIT && a.em === E_STRETCH) a.em = E_SCRATCH; } } }
    if (ek) emote(u, ek, ek === E_TALK || ek === E_CLAP || ek === E_CHEER ? .5 : a.emT, t, a.ph);
  }

  /* ---- named NPCs: idle overlays, chat pairs, separation from the player and each other ---- */
  const nd = npcs.map((n, i) => ({ h: 0, look: 0, hx: 0, lookT: rnd(0, 3), em: 0, emT: 0, emD: 1.6, nextEm: rnd(4, 14), wv: 0, appr: 0, chat: -1, ct: 0, cd: rnd(6, 18), ph: i * 1.7 }));
  const pairOf = npcs.map((n, i) => { let bj = -1, bd = 4.6; npcs.forEach((m, j) => { if (j === i) return; const d = Math.hypot(n.hx - m.hx, n.hz - m.hz); if (d < bd) { bd = d; bj = j; } }); return bj; });
  const nsep = (n, ox, oz, rad, w) => { const dx = n.x - ox, dz = n.y - oz, d2 = dx * dx + dz * dz; if (d2 > rad * rad || d2 < 1e-5) return; const d = Math.sqrt(d2), k = (rad - d) / rad * w; sepx += dx / d * k; sepz += dz / d * k; };
  function npcFrame(t, dt) {
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i], s = nd[i], u = n.obj.userData, o = n.obj, pd = Math.hypot(P.x - n.x, P.z - n.y); s.cd -= dt;
      sepx = sepz = 0; nsep(n, P.x, P.z, .85, 1.5); for (let j = 0; j < npcs.length; j++) if (j !== i) nsep(n, npcs[j].x, npcs[j].y, .7, 1.2); for (let j = 0; j < ag.length; j++) if (ag[j].on) nsep(n, ag[j].x, ag[j].z, .7, 1.0);
      if (sepx * sepx + sepz * sepz > 1e-4) { const nx = n.x + sepx * dt, nz = n.y + sepz * dt; if (!blocked(nx, nz) && Math.hypot(nx - n.hx, nz - n.hz) < 2.4) { n.x = nx; n.y = nz; } }
      /* chat with the nearest neighbour: walk over (main.js's wander code does the walking via tx/tz), then face each other and gesture */
      const pj = pairOf[i];
      if (s.chat < 0 && pj >= 0 && nd[pj].chat < 0 && pd > 2.2) {
        const m = npcs[pj], d = Math.hypot(m.x - n.x, m.y - n.y);
        if (s.appr > 0) { s.appr -= dt; if (d < 1.5) { s.chat = pj; nd[pj].chat = i; s.ct = nd[pj].ct = rnd(6, 12); s.appr = 0; n.tx = null; m.tx = null; } else if (s.appr <= 0) s.cd = rnd(18, 36); }
        else if (s.cd <= 0 && n.tx == null) { const k = .9 / (d || 1), tx = m.x + (n.x - m.x) * k, tz = m.y + (n.y - m.y) * k; if (d < 1.5) { s.chat = pj; nd[pj].chat = i; s.ct = nd[pj].ct = rnd(6, 12); } else if (!blocked(tx, tz)) { n.tx = tx; n.tz = tz; n.w = 6; s.appr = 8; } else s.cd = rnd(10, 20); }
      }
      if (s.chat >= 0) { const m = npcs[s.chat]; s.ct -= dt; n.tx = null; n.w = Math.max(n.w, 2); n.mv = 0; if (s.ct <= 0 || nd[s.chat].chat !== i) { nd[s.chat].chat = nd[s.chat].chat === i ? -1 : nd[s.chat].chat; s.chat = -1; s.cd = rnd(16, 34); } else s.h = faceTo(s.h, Math.atan2(m.x - n.x, m.y - n.y), dt, 6); }
      else if (n.mv) s.h = faceTo(s.h, n.face, dt, 8); else if (pd < 3.2) s.h = faceTo(s.h, Math.atan2(P.x - n.x, P.z - n.y), dt, 3);
      o.rotation.y = s.h;
      /* head */
      let headT = 0;
      if (s.chat >= 0) headT = 0; else if (pd < 4.5) headT = clamp(wrap(Math.atan2(P.x - n.x, P.z - n.y) - s.h), -1.1, 1.1); else if (!n.mv) { s.lookT -= dt; if (s.lookT <= 0) { s.lookT = rnd(1.5, 4); s.hx = Math.random() < .3 ? 0 : rnd(-1, 1); } headT = s.hx; }
      s.look += (headT - s.look) * Math.min(1, dt * 5); u.head.rotation.y = s.look;
      u.head.rotation.x = u.head.rotation.z = 0; u.arms[1].rotation.y = 0;
      /* emotes: wave when the player walks up, otherwise the occasional scratch or stretch while standing */
      let ek = 0;
      if (s.chat >= 0) ek = Math.sin(t * .9 + s.ph) > .1 ? E_TALK : 0;
      else if (s.em) { s.emT += dt / s.emD; if (s.emT >= 1) s.em = 0; else ek = s.em; }
      else if (!n.mv) { s.nextEm -= dt; if (pd < 4 && s.wv <= 0) { s.em = E_WAVE; s.emT = 0; s.emD = 1.9; s.wv = 40; } else if (s.nextEm <= 0) { s.nextEm = rnd(7, 16); s.emT = 0; s.emD = 1.6; s.em = Math.random() < .5 ? E_SCRATCH : E_STRETCH; } }
      if (s.wv > 0) s.wv -= dt;
      if (ek) emote(u, ek, ek === E_TALK ? .5 : s.emT, t, s.ph);
    }
  }
  const mpush = (w, ox, oz, rad, w8) => { const dx = w.x - ox, dz = w.z - oz, d2 = dx * dx + dz * dz; if (d2 > rad * rad || d2 < 1e-5) return; const d = Math.sqrt(d2), k = (rad - d) / rad * w8; sepx += dx / d * k; sepz += dz / d * k; };

  return {
    agents: ag, stats, slots: { x: SX, z: SZ, owner: SO },
    thin(f) { const keep = Math.max(1, Math.round(N * (1 - Math.max(0, Math.min(.9, f || 0))))); for (let i = ag.length - 1; i >= keep; i--) if (ag[i].on) { release(i); ag[i].on = false; ag[i].o.visible = false; } },   // story: the square empties (tempters.js)
    update(t, dt) {
      if (IN && IN.active) return;
      const t0 = performance.now(); fr++;
      /* shed load on phones that run long (never when ?crowd= forces a count) */
      avg += (dt - avg) * .05; if (forced == null && q1 && avg > .045) { slow += dt; if (slow > 4 && cap > 2) { slow = 0; cap--; for (let i = ag.length - 1; i >= 0; i--) if (ag[i].on && i >= cap) { release(i); ag[i].on = false; ag[i].o.visible = false; stats.shed++; break; } } } else slow = Math.max(0, slow - dt);
      gag = 0; const fans = statue && statue.fans; if (fans) for (let i = 0; i < fans.length; i++) if (fans[i].gag) { gag = 1; break; } if (statue && statue.special && Math.sin(t * .7) > .3) gag = 1;
      for (let i = 0; i < ag.length; i++) if (ag[i].on) stepAgent(ag[i], i, t, dt);
      npcFrame(t, dt);
      const wn = minions && minions.wanderers;
      if (wn) for (let i = 0; i < wn.length; i++) { const w = wn[i]; sepx = sepz = 0; mpush(w, P.x, P.z, .8, 1.3); for (let j = 0; j < ag.length; j++) if (ag[j].on) mpush(w, ag[j].x, ag[j].z, .7, 1.0); for (let j = 0; j < npcs.length; j++) mpush(w, npcs[j].x, npcs[j].y, .7, 1.0); for (let j = 0; j < wn.length; j++) if (j !== i) mpush(w, wn[j].x, wn[j].z, .6, 1.0);
        if (sepx * sepx + sepz * sepz > 1e-4) { const nx = w.x + sepx * dt, nz = w.z + sepz * dt; if (!blocked(nx, nz)) { w.x = nx; w.z = nz; w.o.position.x = nx; w.o.position.z = nz; } } }
      const ms = performance.now() - t0; stats.ms += (ms - stats.ms) * .05;
    },
  };
}
