/* Bike fun: everything that makes riding feel good. One module, one factory, wired into main.js with a handful of calls.
   - Controls: hold a thumb anywhere to steer toward it (auto-accelerates), BOOST button (meter), HOP (tap again in the air for a trick), drift is automatic in sharp turns.
   - Feel: drift with sparks and a mini-boost, wheelie on boost, FOV kick, speed lines, camera lean and look-ahead, dust / spray / sparks by surface, tire and skid trails.
   - Play: boost pads, ramps, grind rails, collectible streams, a combo meter, and a Ribbon Run time trial per town with medals and a ghost of your best lap.
   - Rewards: XP and bike cosmetics only (bells, trails). The game page applies XP (ct94.js); nothing here touches the bankroll.
   Per-frame work allocates nothing: particles, ribbons and instance matrices are pooled; DOM text is written only when it changes. */
import * as THREE from 'three';
import { blocked, world } from '../world/data.js';
import { SCENE, state, COARSE, EMB } from '../core/config.js';
import { clamp, wrap } from '../core/util.js';
import { weather } from '../world/weather.js';
import { buildRoute } from './bikeroute.js';
import { bsfx } from './bikesfx.js';

const LS = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const LSS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const TOP = 6.2, BOOSTV = 9.8, GRAV = 15;

/* ---- cosmetics (XP / cosmetic rewards only); need = [stat, goal] ---- */
export const BELLS = [{ id: 'classic', n: 'Classic bell' }, { id: 'chirp', n: 'Chirp', need: ['rides', 3] }, { id: 'dingdong', n: 'Ding-dong', need: ['drifts', 8] }, { id: 'duck', n: 'Duck honk', need: ['tricks', 12] }, { id: 'horn', n: 'Air horn', need: ['silvers', 1] }, { id: 'chime', n: 'Wind chime', need: ['golds', 1] }];
export const TRAILS = [{ id: 'chalk', n: 'Chalk dust' }, { id: 'sparkle', n: 'Sparkle', need: ['drifts', 5] }, { id: 'ember', n: 'Ember', need: ['grinds', 10] }, { id: 'neon', n: 'Neon', need: ['best', 1500] }, { id: 'rainbow', n: 'Rainbow', need: ['streams', 8] }, { id: 'gold', n: 'Gold dust', need: ['golds', 3] }];
const NEEDTXT = { rides: 'rides', drifts: 'drift boosts', tricks: 'tricks landed', grinds: 'rail grinds', streams: 'streams cleared', best: 'best combo', silvers: 'silver medals', golds: 'gold medals' };
const MEDALS = ['', 'Bronze', 'Silver', 'Gold'], MEDI = ['', '🥉', '🥈', '🥇'];

const loadStats = () => { let s = {}; try { s = JSON.parse(LS('pp3d_bike2', '{}')) || {}; } catch (e) {} return Object.assign({ rides: 0, dist: 0, drifts: 0, tricks: 0, grinds: 0, streams: 0, best: 0, medals: {}, eq: { bell: 'classic', trail: 'chalk' }, hap: 1, un: [] }, s); };
const medalsOf = (S, m) => { let n = 0; for (const k in S.medals) if (S.medals[k] >= m) n++; return n; };
const statOf = (S, k) => k === 'silvers' ? medalsOf(S, 2) : k === 'golds' ? medalsOf(S, 3) : (S[k] || 0);

export function createBikeFun({ scene, P, rig, hud, fx, send, D, gfx, wx, getRide }) {
  const ST = loadStats(), cam = rig.cam, q1 = state.quality < 2;
  const route = (() => { try { return buildRoute(D, SCENE, P.x, P.z); } catch (e) { console.warn('bike route', e); return null; } })();
  const S = {                                                    // live ride state (read by the tests through __T3.bf.S)
    on: 0, vh: 0, drift: 0, dT: 0, charge: 0, tier: 0, boostT: 0, hold: 0, meter: .5, air: 0, airT: 0, ramp: null, grind: null, gT: 0, gA: 0,
    wheelie: 0, pitch: 0, spin: 0, lean: 0, roll: 0, tr: { k: 0, p: 0 }, trN: 0, hopBuf: 0, shake: 0, kick: 0, fov: 30, fov0: 0, fovMod: 0, padCd: 0, bumpCd: 0, bellCd: 0, ped: 0, aim: { on: 0, x: 0, z: 0 },
    cmb: { pts: 0, mult: 1, mask: 0, t: 9, n: 0, label: '', acc: 0 }, surf: 'stone', day: dayKey(),
    tr_: { on: 0, gi: 1, t0: 0, ms: 0, cool: 0, split: 0, rec: [], recN: 0, nextRec: 0 },
  };
  const wet = () => wx && (wx.W === 'rain' || wx.W === 'storm');
  const hap = (ms) => { if (ST.hap && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) { try { navigator.vibrate(ms); } catch (e) {} } };
  const save = () => LSS('pp3d_bike2', JSON.stringify(ST));
  const bell = () => bsfx.bell(ST.eq.bell);

  /* ================= particles: dust, spray, sparks, flames in one pooled Points ================= */
  const NP = q1 ? 120 : 200, pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3), pS = new Float32Array(NP), pA = new Float32Array(NP), pVel = new Float32Array(NP * 3), pAge = new Float32Array(NP), pLife = new Float32Array(NP), pS0 = new Float32Array(NP), pA0 = new Float32Array(NP), pG = new Float32Array(NP);
  let pHead = 0, pAlive = 0;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pg.setAttribute('aC', new THREE.BufferAttribute(pCol, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(pS, 1)); pg.setAttribute('aA', new THREE.BufferAttribute(pA, 1));
  const pmat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uS: { value: 1000 } },
    vertexShader: 'uniform float uS;attribute vec3 aC;attribute float aS;attribute float aA;varying vec3 vC;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uS/max(.5,-mv.z);vC=aC;vA=aA;}',
    fragmentShader: 'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC,vA*smoothstep(.5,.12,d));}',
  });
  const pts = new THREE.Points(pg, pmat); pts.frustumCulled = false; pts.renderOrder = 8; scene.add(pts);
  function emit(x, y, z, vx, vy, vz, life, size, r, g, b, a = .8, grav = -5) {
    const i = pHead, k = i * 3; pHead = (pHead + 1) % NP;
    pPos[k] = x; pPos[k + 1] = y; pPos[k + 2] = z; pVel[k] = vx; pVel[k + 1] = vy; pVel[k + 2] = vz; pCol[k] = r; pCol[k + 1] = g; pCol[k + 2] = b;
    pAge[i] = 0; pLife[i] = life; pS0[i] = size; pA0[i] = a; pG[i] = grav; pS[i] = size; pA[i] = a; pAlive++;
  }
  function stepParticles(dt) {
    if (!pAlive) return; let alive = 0;
    for (let i = 0; i < NP; i++) {
      if (pLife[i] <= 0) continue; const age = pAge[i] += dt;
      if (age >= pLife[i]) { pLife[i] = 0; pA[i] = 0; continue; }
      const k = i * 3, f = age / pLife[i]; pVel[k + 1] += pG[i] * dt; pPos[k] += pVel[k] * dt; pPos[k + 1] = Math.max(.03, pPos[k + 1] + pVel[k + 1] * dt); pPos[k + 2] += pVel[k + 2] * dt;
      pA[i] = pA0[i] * (1 - f); pS[i] = pS0[i] * (1 + f * .7); alive++;
    }
    pAlive = alive; pg.attributes.position.needsUpdate = pg.attributes.aA.needsUpdate = pg.attributes.aS.needsUpdate = true; if (alive) pg.attributes.aC.needsUpdate = true;
  }
  const SURF = { stone: [.78, .74, .66], sand: [.92, .8, .52], wood: [.62, .5, .38], grass: [.45, .6, .32], wet: [.72, .86, 1] };
  const surfAt = (x, z) => { if (wet()) return 'wet'; const i = Math.floor(x), j = Math.floor(z); if (D.path[j * D.w + i] !== 1) return SCENE === 'fair' ? 'sand' : 'grass'; return SCENE === 'fair' ? 'sand' : (SCENE === 'port' || SCENE === 'bay') ? 'wood' : 'stone'; };
  const rn = Math.random;
  function dust(x, z, n, spd, up, surf, vx0, vz0) { const c = SURF[surf] || SURF.stone; for (let i = 0; i < n; i++) emit(x + (rn() - .5) * .3, .08, z + (rn() - .5) * .3, vx0 + (rn() - .5) * spd, up * (.4 + rn() * .8), vz0 + (rn() - .5) * spd, .45 + rn() * .35, surf === 'wet' ? .16 : .3, c[0], c[1], c[2], surf === 'wet' ? .75 : .55, surf === 'wet' ? -9 : -2); }
  function sparks(x, y, z, n, tier, vx0, vz0) { const c = tier > 1 ? [1, .5, .2] : tier > 0 ? [.4, .9, 1] : [1, .9, .5]; for (let i = 0; i < n; i++) emit(x, y, z, vx0 + (rn() - .5) * 3, 1 + rn() * 2.2, vz0 + (rn() - .5) * 3, .28 + rn() * .2, .11, c[0], c[1], c[2], 1, -9); }
  function flame(x, y, z, vx, vz) { emit(x, y, z, vx + (rn() - .5) * .6, .4 + rn() * .7, vz + (rn() - .5) * .6, .3, .26, 1, .6 + rn() * .3, .15, .9, 1); }

  /* ================= ribbons: skid marks on the ground, cosmetic trail behind the bike ================= */
  function mkRibbon(N, hw, y, life) {
    const pos = new Float32Array(N * 6), col = new Float32Array(N * 8), idx = new Uint16Array((N - 1) * 6), sx = new Float32Array(N), sz = new Float32Array(N), sa = new Float32Array(N).fill(99), sg = new Uint8Array(N), sc = new Float32Array(N * 3);
    for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
    let head = 0, count = 0, lx = 1e9, lz = 1e9, live = 0;
    return {
      m,
      push(x, z, gap, r, g2, b, minD = .3) { if (!gap && Math.hypot(x - lx, z - lz) < minD) return; head = (head + 1) % N; sx[head] = x; sz[head] = z; sa[head] = 0; sg[head] = gap ? 1 : 0; sc[head * 3] = r; sc[head * 3 + 1] = g2; sc[head * 3 + 2] = b; count = Math.min(N, count + 1); lx = x; lz = z; live = 1; },
      update(dt, a0) {
        if (!live) return; let any = 0;
        for (let i = 0; i < N; i++) sa[i] += dt;
        let px = 0, pz = 0, pa = 0;
        for (let i = 0; i < N; i++) {
          const s = (head - i + N) % N, k = i * 2, al = i < count && !sg[s] ? Math.max(0, 1 - sa[s] / life) * a0 : 0;
          if (i >= count || al <= 0.002) { const o = k * 3, c = k * 4; for (let j = 0; j < 2; j++) { pos[o + j * 3] = px; pos[o + j * 3 + 1] = y; pos[o + j * 3 + 2] = pz; col[c + j * 4 + 3] = 0; } continue; }
          any = 1; const n1 = i > 0 ? (head - i + 1 + N) % N : s, n2 = i < count - 1 ? (head - i - 1 + N) % N : s;
          let dx = sx[n1] - sx[n2], dz = sz[n1] - sz[n2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const w = hw * (1 - i / N * .6);
          const o = k * 3, c = k * 4; pos[o] = sx[s] - dz * w; pos[o + 1] = y; pos[o + 2] = sz[s] + dx * w; pos[o + 3] = sx[s] + dz * w; pos[o + 4] = y; pos[o + 5] = sz[s] - dx * w;
          for (let j = 0; j < 2; j++) { col[c + j * 4] = sc[s * 3]; col[c + j * 4 + 1] = sc[s * 3 + 1]; col[c + j * 4 + 2] = sc[s * 3 + 2]; col[c + j * 4 + 3] = al; }
          px = sx[s]; pz = sz[s]; pa = al;
        }
        g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; if (!any) live = 0;
      },
    };
  }
  const skid = mkRibbon(q1 ? 40 : 64, .13, .035, 6), trail = mkRibbon(q1 ? 26 : 40, .09, .3, 1.1);
  const hsv = (h, o) => { const i = Math.floor(h * 6), f = h * 6 - i, q = 1 - f; const m = [[1, f, 0], [q, 1, 0], [0, 1, f], [0, q, 1], [f, 0, 1], [1, 0, q]][i % 6]; o[0] = m[0]; o[1] = m[1]; o[2] = m[2]; return o; };
  const tc = [1, 1, 1]; let trailK = 0;
  function trailColor(id, t) {
    switch (id) {
      case 'sparkle': tc[0] = .6 + .4 * Math.sin(t * 17); tc[1] = .95; tc[2] = 1; break; case 'ember': tc[0] = 1; tc[1] = .35 + .3 * Math.sin(t * 9); tc[2] = .1; break;
      case 'neon': { const k = Math.sin(t * 5) * .5 + .5; tc[0] = .2 + .8 * k; tc[1] = .9 - .6 * k; tc[2] = 1; break; } case 'rainbow': hsv((t * .8) % 1, tc); break;
      case 'gold': tc[0] = 1; tc[1] = .82; tc[2] = .25; break; default: tc[0] = tc[1] = tc[2] = .95;
    }
    return tc;
  }

  /* ================= track furniture: pads, ramps, rails, orbs, gates ================= */
  const R = route, mM = new THREE.Matrix4(), mQ = new THREE.Quaternion(), mE = new THREE.Euler(), mV = new THREE.Vector3(), mS = new THREE.Vector3(1, 1, 1), mC = new THREE.Color();
  const place = (mesh, i, x, y, z, ry, sx = 1, sy = 1, sz = 1) => { mE.set(0, ry, 0); mQ.setFromEuler(mE); mV.set(x, y, z); mS.set(sx, sy, sz); mM.compose(mV, mQ, mS); mesh.setMatrixAt(i, mM); };
  let padMesh = null, padTex = null, rampMesh = null, railMesh = null, postMesh = null, orbMesh = null, gatePost = null, gateRib = null, beam = null, banner = null, bannerTex = null, bctx = null;
  const orbs = []; const streams = R ? R.streams.map((s, i) => ({ air: s.air, n: s.orbs.length, left: s.orbs.length, back: 0, i })) : [];
  if (R) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#0b2a3a'; g.fillRect(0, 0, 64, 128); g.strokeStyle = '#ffd24a'; g.lineWidth = 9; g.lineJoin = 'miter';
    for (let i = 0; i < 2; i++) { const y = 20 + i * 62; g.beginPath(); g.moveTo(8, y + 28); g.lineTo(32, y); g.lineTo(56, y + 28); g.stroke(); }
    padTex = new THREE.CanvasTexture(cv); padTex.wrapS = padTex.wrapT = THREE.RepeatWrapping; padTex.colorSpace = THREE.SRGBColorSpace;
    if (R.pads.length) { padMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: padTex, transparent: true, opacity: .95, depthWrite: false }), R.pads.length); padMesh.frustumCulled = false; padMesh.renderOrder = 2; R.pads.forEach((p, i) => place(padMesh, i, p.x, .04, p.z, p.a + Math.PI)); scene.add(padMesh); }
    if (R.ramps.length) {
      const w = .65, l = .9, h = .5, V = [[-w, 0, -l], [w, 0, -l], [w, h, l], [-w, 0, -l], [w, h, l], [-w, h, l], [-w, 0, l], [-w, h, l], [w, h, l], [-w, 0, l], [w, h, l], [w, 0, l], [-w, 0, -l], [-w, h, l], [-w, 0, l], [w, 0, -l], [w, 0, l], [w, h, l]];
      const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V.flat()), 3)); rg.computeVertexNormals();
      rampMesh = new THREE.InstancedMesh(rg, new THREE.MeshLambertMaterial({ color: 0xf2b326, side: THREE.DoubleSide }), R.ramps.length); rampMesh.castShadow = true; rampMesh.frustumCulled = false; R.ramps.forEach((r, i) => place(rampMesh, i, r.x, .02, r.z, r.a)); scene.add(rampMesh);
    }
    if (R.rails.length) {
      railMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .08, 1), new THREE.MeshLambertMaterial({ color: 0xcfd6e6 }), R.rails.length); railMesh.frustumCulled = false; railMesh.castShadow = true;
      postMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.04, .04, .3, 6), new THREE.MeshLambertMaterial({ color: 0x555a70 }), R.rails.length * 4); postMesh.frustumCulled = false;
      R.rails.forEach((r, i) => { place(railMesh, i, r.x, .32, r.z, r.a, 1, 1, r.len); for (let j = 0; j < 4; j++) { const u = (j / 3 - .5) * (r.len - .2); place(postMesh, i * 4 + j, r.x + Math.sin(r.a) * u, .15, r.z + Math.cos(r.a) * u, 0); } }); scene.add(railMesh, postMesh);
    }
    R.streams.forEach((s, si) => s.orbs.forEach((o) => orbs.push({ x: o.x, z: o.z, y: o.y, on: 1, s: si, air: s.air })));
    if (orbs.length) { orbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), orbs.length); orbMesh.frustumCulled = false; orbs.forEach((o, i) => orbMesh.setColorAt(i, mC.setHex(o.air ? 0xffa6e0 : 0x7ae6ff))); scene.add(orbMesh); }
    const G = R.gates, nG = G.length; gatePost = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .07, 1.7, 8), new THREE.MeshLambertMaterial({ color: 0xf4f0e6 }), nG * 2); gateRib = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.9, .34), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: .92 }), nG);
    gatePost.frustumCulled = gateRib.frustumCulled = false; gatePost.castShadow = true;
    G.forEach((g, i) => { const pi = g.pi || 0, a = i === 0 ? Math.atan2(R.poly[1][0] - R.poly[0][0], R.poly[1][1] - R.poly[0][1]) : Math.atan2(R.poly[Math.min(R.poly.length - 1, pi + 1)][0] - R.poly[pi - 1][0], R.poly[Math.min(R.poly.length - 1, pi + 1)][1] - R.poly[pi - 1][1]); g.a = a;
      const ox = Math.cos(a) * .95, oz = -Math.sin(a) * .95; place(gatePost, i * 2, g.x + ox, .85, g.z + oz, 0); place(gatePost, i * 2 + 1, g.x - ox, .85, g.z - oz, 0); place(gateRib, i, g.x, 1.45, g.z, a + Math.PI / 2); });
    scene.add(gatePost, gateRib);
    beam = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 7, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x7ae6ff, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(G[0].x, 3.5, G[0].z); scene.add(beam);
    const bc = document.createElement('canvas'); bc.width = 512; bc.height = 160; bctx = bc.getContext('2d'); bannerTex = new THREE.CanvasTexture(bc); bannerTex.colorSpace = THREE.SRGBColorSpace;
    banner = new THREE.Sprite(new THREE.SpriteMaterial({ map: bannerTex, transparent: true, depthWrite: false })); banner.scale.set(3, .94, 1); banner.position.set(G[0].x, 2.7, G[0].z); scene.add(banner);
  }
  const T = (ms) => { const s = ms / 1000; return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60).toFixed(1); };
  const BEST = () => ST.tb && ST.tb[SCENE];
  const par = R ? R.len / 5.2 * 1000 : 1e5, MED = [0, par * 1.35, par * 1.02, par * .85];
  function paintBanner() {
    if (!bctx) return; const b = BEST(); bctx.clearRect(0, 0, 512, 160); bctx.fillStyle = '#0b1026e8'; bctx.beginPath(); bctx.roundRect(6, 6, 500, 148, 28); bctx.fill(); bctx.strokeStyle = '#ffd24a'; bctx.lineWidth = 6; bctx.stroke();
    bctx.textAlign = 'center'; bctx.fillStyle = '#ffd978'; bctx.font = '800 54px system-ui,sans-serif'; bctx.fillText('RIBBON RUN', 256, 70); bctx.fillStyle = '#fff'; bctx.font = '600 34px system-ui,sans-serif';
    bctx.fillText(b ? 'Best ' + T(b.ms) + ' ' + MEDI[b.m || 0] : 'Ride through to start', 256, 120); bannerTex.needsUpdate = true;
  }
  paintBanner();

  /* ================= combo meter ================= */
  const C = S.cmb, BITS = { drift: 1, trick: 2, spin: 4, flip: 8, table: 16, grind: 32, wheelie: 64, orb: 128, pad: 256, ramp: 512, bunny: 1024 };
  const pop = (n) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
  function add(kind, p, label) { const b = BITS[kind] || 0; if (b && !(C.mask & b)) { C.mask |= b; C.mult = Math.min(4, 1 + (pop(C.mask) - 1) * .5); } C.pts += p * C.mult; C.t = 0; C.n++; if (label) C.label = label; }
  function acc(kind, per, dt, label) { const b = BITS[kind]; if (!(C.mask & b)) { C.mask |= b; C.mult = Math.min(4, 1 + (pop(C.mask) - 1) * .5); } C.pts += per * dt * C.mult; C.t = 0; C.label = label; }
  function bank(why) {
    const pts = Math.round(C.pts); if (pts >= 100) { ST.best = Math.max(ST.best, pts); bsfx.bank(C.mult); hud.pop(why === 'crash' ? 'Crash! ' + pts : '🚲 ' + pts + ' pts'); if (pts >= 300) send({ t: 'bike', k: 'combo', pts, mult: C.mult }); save(); checkUnlocks(); }
    C.pts = 0; C.mult = 1; C.mask = 0; C.n = 0; C.t = 9; C.label = '';
  }

  /* ================= unlocks ================= */
  function checkUnlocks() {
    for (const [kind, list] of [['bell', BELLS], ['trail', TRAILS]]) for (const it of list) {
      if (!it.need || ST.un.includes(it.id)) continue; if (statOf(ST, it.need[0]) >= it.need[1]) { ST.un.push(it.id); save(); hud.toast('🎁 New bike ' + kind + ': ' + it.n + ' · open 🎨 Style to equip'); send({ t: 'bike', k: 'unlock', id: it.id, kind }); }
    }
  }
  const has = (it) => !it.need || ST.un.includes(it.id);

  /* ================= DOM: boost, style, combo pill, speed lines, style sheet ================= */
  const css = document.createElement('style');
  css.textContent = [
    '#bbst,#bsty{position:fixed;display:none;z-index:6;border:0;color:#10131f;font-weight:900;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    '#bbst{left:12px;bottom:calc(158px + env(safe-area-inset-bottom));width:68px;height:68px;border-radius:50%;font-size:12px;line-height:1.05;box-shadow:0 6px 20px #0009;background:conic-gradient(#ffd24a calc(var(--m,0)*1%),#39415f 0);padding:0}',
    '#bbst i{position:absolute;inset:6px;border-radius:50%;background:#ff8a3a;display:flex;align-items:center;justify-content:center;flex-direction:column;font-style:normal;pointer-events:none}#bbst i b{font-size:20px}',
    '#bbst.hot i{background:#ffe04a}#bbst.dry i{background:#6a6f86;color:#ddd}#bbst:active{transform:scale(.94)}',
    '#bsty{left:18px;bottom:calc(236px + env(safe-area-inset-bottom));width:48px;height:48px;border-radius:50%;background:#2b3350;color:#fff;font-size:22px;box-shadow:0 4px 14px #0009}',
    'body.emb #bbst{bottom:calc(224px + env(safe-area-inset-bottom))}body.emb #bsty{bottom:calc(302px + env(safe-area-inset-bottom))}',
    'body.bkr #bbst,body.bkr #bsty{display:block}',
    '#bfx{position:fixed;left:50%;top:calc(50px + env(safe-area-inset-top));transform:translateX(-50%);z-index:5;pointer-events:none;display:none;flex-direction:column;align-items:center;gap:4px;width:max-content;max-width:94vw}body.emb #bfx{top:calc(148px + env(safe-area-inset-top))}',
    '#bfx>div{background:#0b1026e6;border:1px solid #ffd24a99;border-radius:999px;padding:5px 14px;font-size:14px;font-weight:800;color:#fff;display:none;white-space:nowrap;min-height:28px;align-items:center;gap:7px}#bfx>div.on{display:flex}',
    '#bfx b{color:#ffd978}#bfx .d{color:#7aff9a}#bfx .u{color:#ff8a8a}#bft i{display:inline-block;color:#ffc83a;font-style:normal;font-size:18px;line-height:1}',
    '#bfc{transform-origin:center;animation:bfp .25s ease-out}@keyframes bfp{0%{transform:scale(1.25)}100%{transform:scale(1)}}',
    'body.bfx #disc,body.bfx #rk,body.bfx #tour,body.bfx #cmp{opacity:0!important;pointer-events:none!important}body.bfx #toast{margin-top:62px}',
    '#bspd{position:fixed;inset:-10%;z-index:4;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 3deg at 50% 52%,#0000 0 5.2deg,#ffffff55 5.2deg 5.8deg,#0000 5.8deg 11deg);-webkit-mask-image:radial-gradient(circle at 50% 52%,#0000 26%,#000 78%);mask-image:radial-gradient(circle at 50% 52%,#0000 26%,#000 78%);will-change:opacity}',
    '#bshe{position:fixed;left:0;right:0;bottom:0;z-index:9;display:none;background:#12162cf5;border-top:2px solid #ffd24a;border-radius:20px 20px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom));max-height:70vh;overflow:auto;color:#fff;box-shadow:0 -10px 30px #000a}#bshe.on{display:block}',
    '#bshe h3{margin:0 0 4px;font-size:18px;color:#ffd978}#bshe .sh{font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.7;margin:10px 0 6px}#bshe .rw{display:flex;flex-wrap:wrap;gap:8px}',
    '#bshe button.op{min-height:44px;min-width:44px;border-radius:12px;border:1.5px solid #ffffff33;background:#ffffff14;color:#fff;padding:6px 12px;font-size:14px;font-weight:700;text-align:left}#bshe button.op small{display:block;font-size:10.5px;font-weight:500;opacity:.8}',
    '#bshe button.op.sel{border-color:#ffd24a;background:#ffd24a26}#bshe button.op.lock{opacity:.55}#bshe .x{width:100%;min-height:48px;margin-top:12px;border-radius:14px;border:0;background:#ffd24a;color:#1a1408;font-weight:900;font-size:15px}',
    '#bshe .md{font-size:13px;opacity:.9;line-height:1.5}',
  ].join('');
  document.head.appendChild(css);
  const mk = (tag, id, parent = document.body) => { const e = document.createElement(tag); e.id = id; parent.appendChild(e); return e; };
  const bBoost = mk('button', 'bbst'); bBoost.setAttribute('aria-label', 'Boost'); bBoost.innerHTML = '<i><b>⚡</b>BOOST</i>';
  const bSty = mk('button', 'bsty'); bSty.setAttribute('aria-label', 'Bike style'); bSty.textContent = '🎨';
  const bfx = mk('div', 'bfx'), bft = mk('div', 'bft', bfx), bfc = mk('div', 'bfc', bfx), spd = mk('div', 'bspd'), she = mk('div', 'bshe');
  bft.innerHTML = '<i id="bga">➤</i><span id="bgt"></span>'; const bga = bft.querySelector('#bga'), bgt = bft.querySelector('#bgt');
  she.setAttribute('role', 'dialog'); she.setAttribute('aria-label', 'Bike style');
  const dom = { m: -1, hot: 0, dry: 0, ft: '', fc: '', sp: -1, rk: 0, tg: -9 };
  const setTxt = (el, key, html) => { if (dom[key] !== html) { dom[key] = html; el.innerHTML = html; } };
  /* style sheet */
  let sheetOpen = 0;
  const closeSheet = () => { if (!sheetOpen) return; sheetOpen = 0; she.classList.remove('on'); state.paused = false; };
  function openSheet() {
    sheetOpen = 1; state.paused = true; checkUnlocks();
    const row = (list, kind) => '<div class="rw">' + list.map((it) => { const ok = has(it), sel = ST.eq[kind] === it.id, need = it.need ? statOf(ST, it.need[0]) + '/' + it.need[1] + ' ' + NEEDTXT[it.need[0]] : 'Starter';
      return '<button class="op' + (sel ? ' sel' : '') + (ok ? '' : ' lock') + '" data-k="' + kind + '" data-id="' + it.id + '">' + (ok ? '' : '🔒 ') + it.n + '<small>' + (ok ? (sel ? 'Equipped' : 'Tap to equip') : need) + '</small></button>'; }).join('') + '</div>';
    const b = BEST(), mc = [1, 2, 3].map((m) => MEDI[m] + ' ' + (R ? T(MED[m]) : '')).join(' · ');
    she.innerHTML = '<h3>🚲 Bike style</h3><div class="md">Cosmetics only. Earn them by riding: drift, land tricks, grind rails and win medals.</div><div class="sh">Bell</div>' + row(BELLS, 'bell') + '<div class="sh">Trail</div>' + row(TRAILS, 'trail') +
      '<div class="sh">Ribbon Run</div><div class="md">' + (R ? 'Ride through the glowing gate by the start. Medal times: ' + mc + (b ? '<br>Your best: ' + T(b.ms) + ' ' + MEDI[b.m || 0] : '') : 'No route in this town yet.') + '</div>' +
      '<div class="sh">Haptics</div><div class="rw"><button class="op' + (ST.hap ? ' sel' : '') + '" data-k="hap">📳 Vibration<small>' + (ST.hap ? 'On' : 'Off') + '</small></button></div><button class="x">Done</button>';
    she.classList.add('on');
  }
  she.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return; if (t.classList.contains('x')) { closeSheet(); return; }
    const k = t.dataset.k; if (k === 'hap') { ST.hap = ST.hap ? 0 : 1; if (ST.hap) hap(20); save(); openSheet(); return; }
    const list = k === 'bell' ? BELLS : TRAILS, it = list.find((x) => x.id === t.dataset.id); if (!it) return; if (!has(it)) { hud.toast('🔒 ' + it.n + ': ' + statOf(ST, it.need[0]) + '/' + it.need[1] + ' ' + NEEDTXT[it.need[0]]); return; }
    ST.eq[k] = it.id; save(); if (k === 'bell') bell(); openSheet();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  bSty.onclick = () => { if (sheetOpen) closeSheet(); else openSheet(); };
  /* boost button: hold = boost while the meter lasts; a tap gives a short burst */
  const boostDown = (e) => { if (e) e.preventDefault(); if (!P.ride) return; S.hold = 1; if (S.meter > .12 && S.boostT < .35) { S.meter -= .1; startBoost(.5, 1); } else if (S.meter <= .05 && S.boostT <= 0) { hud.pop('Drift, hop and grab streams to charge'); } };
  const boostUp = () => { S.hold = 0; };
  bBoost.addEventListener('pointerdown', boostDown); bBoost.addEventListener('pointerup', boostUp); bBoost.addEventListener('pointercancel', boostUp); bBoost.addEventListener('pointerleave', boostUp); bBoost.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyB') boostDown(); }); addEventListener('keyup', (e) => { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyB') boostUp(); });

  function startBoost(t, flash) {
    const fresh = S.boostT <= 0; S.boostT = Math.max(S.boostT, t); if (fresh || flash) { S.kick = 1; bsfx.boost(); hap(18); if (!S.drift && P.hy < .1 && Math.abs(S.cmbTurn || 0) < .6) S.wheelie = 1; }
  }

  /* ================= actions ================= */
  const hy0 = () => P.hy < .06 && !S.ramp;
  function hop() {
    if (!P.ride || P.fly || S.sheetBlock) return;
    if (S.grind) { S.grind = null; P.vy = 5.2; P.hy = .35; bsfx.hop(); S.hopBuf = 0; return; }
    if (hy0()) { P.vy = 6.2 + Math.min(2, P.rs * .22); bsfx.hop(); hap(10); dust(P.x, P.z, 4, 1.4, .8, S.surf, 0, 0); S.hopBuf = 0; S.air = 1; S.airT = 0; return; }
    if (S.air && !S.tr.k && P.hy > .3) {                         // second tap in the air: a trick
      const k = 1 + S.trN++ % 3; S.tr.k = k; S.tr.p = 0; bsfx.flip(); hap(8); return;
    }
    S.hopBuf = .2;                                              // tap just before landing: bunny hop
  }
  function land() {
    S.air = 0; const v = Math.min(1, S.airT / .7);
    if (S.tr.k) {
      if (S.tr.p >= 1) { const nm = ['', 'Spin', 'Flip', 'Tabletop'][S.tr.k], kind = ['', 'spin', 'flip', 'table'][S.tr.k]; add(kind, 150 + Math.min(100, Math.round(S.airT * 100)), nm + '!'); add('trick', 0); ST.tricks++; bsfx.trick(C.n); hap(22); sparks(P.x, .2, P.z, 8, 0, 0, 0); checkUnlocks(); }
      else { P.rs *= .82; C.label = 'Sloppy landing'; bsfx.bump(); }
      S.tr.k = 0; S.tr.p = 0; S.spin = 0; S.pitch = 0;
    } else if (S.airT > .55) add('trick', Math.round(S.airT * 80), 'Big air!');
    bsfx.land(v); dust(P.x, P.z, 8, 2.2, 1.2, S.surf, 0, 0); S.shake = Math.max(S.shake, .08 + .1 * v);
    if (S.hopBuf > 0) { S.hopBuf = 0; P.vy = 7.2; P.hy = .01; add('bunny', 70, 'Bunny hop!'); bsfx.hop(); S.air = 1; S.airT = 0; }
  }
  function bump() {
    if (S.bumpCd > 0) return; S.bumpCd = .45; S.shake = .3; bsfx.bump(); hap(30); sparks(P.x + Math.sin(P.face) * .3, .3, P.z + Math.cos(P.face) * .3, 8, 0, 0, 0); S.drift = 0; S.boostT = 0;
    if (C.pts > 0) { C.pts *= .5; C.mult = 1; C.mask = 0; C.label = 'Crash!'; C.t = 1.6; }
  }

  /* ================= the ride step (replaces the old inline bike block in main.js) ================= */
  const aim = S.aim;
  function drive(dt, mx, mz, kb) {
    if (S.air && hy0() && P.vy <= 0 && P.hy <= .001) land();
    S.air = P.hy > .03 || P.vy > 0 ? 1 : 0; if (S.air) S.airT += dt; else S.airT = 0;
    S.bumpCd -= dt; S.padCd -= dt; S.hopBuf -= dt;
    let want = false, ix = 0, iz = 0, viaRoute = false;
    if (aim.on) { const dx = aim.x - P.x, dz = aim.z - P.z, d = Math.hypot(dx, dz); want = true; P.tx = null; P.wp = null; if (d > 1.1) { ix = dx / d; iz = dz / d; } else { ix = Math.sin(P.face); iz = Math.cos(P.face); } }
    else if (mx || mz) { const l = Math.hypot(mx, mz); ix = mx / l; iz = mz / l; want = true; viaRoute = !kb; }
    const boosting = S.boostT > 0 || (S.hold && S.meter > .02);
    if (!want && boosting) { want = true; ix = Math.sin(P.face); iz = Math.cos(P.face); viaRoute = false; }
    const df = want ? wrap(Math.atan2(ix, iz) - P.face) : 0, adf = Math.abs(df), grounded = !S.air && !S.grind;
    S.cmbTurn = df;
    /* boost bookkeeping */
    if (S.boostT > 0) S.boostT -= dt; if (S.hold && S.boostT <= 0 && S.meter > .02) S.meter -= .32 * dt; else if (!boosting) S.meter = Math.min(1, S.meter + .035 * dt);
    S.meter = clamp(S.meter, 0, 1);
    /* drift: sharp turn at speed on the ground charges a mini-boost that fires when you straighten out */
    if (!S.drift && grounded && want && P.rs > 4.3 && adf > .85) { S.drift = df > 0 ? 1 : -1; S.dT = 0; S.charge = 0; S.tier = 0; hap(8); }
    if (S.drift) {
      S.dT += dt; S.charge += dt * (.8 + Math.min(1, adf) * .6); const tier = S.charge > 1.5 ? 2 : S.charge > .7 ? 1 : 0; if (tier !== S.tier) { S.tier = tier; bsfx.driftTier(tier); hap(10); }
      acc('drift', 55, dt, 'Drift');
      if (!want || P.rs < 3.1 || !grounded || (adf < .22 && S.dT > .35)) {
        if (S.tier) { startBoost(S.tier > 1 ? 1.15 : .6, 0); S.meter = Math.min(1, S.meter + .1 * S.tier); ST.drifts++; add('drift', 80 * S.tier, S.tier > 1 ? 'Super drift!' : 'Drift boost!'); sparks(P.x, .3, P.z, 10, S.tier, 0, 0); checkUnlocks(); }
        S.drift = 0; skid.push(P.x, P.z, 1, 0, 0, 0);
      }
    }
    const tr = (S.drift ? 3.4 : P.rs > 3 ? 4.4 : 8) * (boosting ? .85 : 1) * (S.air ? .6 : 1);
    if (!S.grind) P.face += clamp(df, -tr * dt, tr * dt);
    /* speed */
    const surf = surfAt(P.x, P.z); S.surf = surf; const topv = (surf === 'grass' ? TOP * .92 : TOP);
    let tgt = 0;
    if (want) { tgt = topv * Math.max(.3, Math.cos(Math.min(1.45, adf))); if (S.drift) tgt = topv * .95; if (viaRoute && P.tx != null && !(P.wp && P.wp.length)) tgt = Math.min(tgt, Math.max(1.1, Math.hypot(P.tx - P.x, P.tz - P.z) * 3.4)); }
    if (boosting) tgt = Math.max(tgt, BOOSTV);
    if (S.grind) tgt = Math.max(P.rs, 5.2);
    const ac = tgt > P.rs ? (boosting ? 9 : 4.5) : (want ? 7 : 3.6); P.rs += (tgt - P.rs) * Math.min(1, dt * ac); if (!want && P.rs < .25) P.rs = 0;
    /* heading of travel lags the facing: a natural slide in turns, a big one in a drift */
    if (S.grind) S.vh = P.face; else S.vh += wrap(P.face - S.vh) * Math.min(1, dt * (S.drift ? 2.1 : 10));
    /* grind rail and ramp / pad / orb triggers */
    if (R) world_triggers(dt);
    /* movement */
    if (S.grind) grindStep(dt);
    else { const sp = P.rs * dt; if (sp > 0) { const sx = Math.sin(S.vh), sz = Math.cos(S.vh), nx = P.x + sx * sp, nz = P.z + sz * sp; let ok = 0; if (!blocked(nx, P.z)) { P.x = nx; ok = 1; } if (!blocked(P.x, nz)) { P.z = nz; ok = 1; } P.moving = ok && P.rs > .3 ? 1 : 0;
        if (!ok) { if (P.rs > 3.5) bump(); P.rs *= .4; if (!kb) { P.tx = null; P.wp = null; } } } }
    /* look and feel state */
    S.wheelie = S.boostT > 0 && !S.drift && grounded && adf < .6 ? 1 : 0;
    const pitchT = (S.wheelie ? -.55 : 0) + (S.tr.k === 2 ? -Math.PI * 2 * S.tr.p : 0); S.pitch += (pitchT - S.pitch) * Math.min(1, dt * (S.tr.k === 2 ? 30 : 9));
    if (S.wheelie) acc('wheelie', 70, dt, 'Wheelie');
    if (S.tr.k) { S.tr.p = Math.min(1, S.tr.p + dt / .5); const e = S.tr.p; S.spin = S.tr.k === 1 ? Math.PI * 2 * e : 0; if (S.tr.k === 2) S.pitch = -Math.PI * 2 * e; }
    const leanT = S.drift ? -S.drift * .5 : clamp(-df * .22, -.3, .3) * Math.min(1, P.rs / 5); S.lean += (leanT + (S.tr.k === 3 ? Math.sin(Math.PI * S.tr.p) * 1.2 : 0) - S.lean) * Math.min(1, dt * 9); P.skid = S.lean;
    /* pedal / skid foley and surface particles */
    if (grounded && P.rs > 1.5) { S.ped += P.rs * dt; if (S.ped > .85) { S.ped = 0; if (!boosting) bsfx.pedal(.5 + P.rs / 14); } }
    emitFx(dt, grounded, boosting);
  }
  let fxAcc = 0;
  function emitFx(dt, grounded, boosting) {
    const bx = P.x - Math.sin(S.vh) * .42, bz = P.z - Math.cos(S.vh) * .42, vx = -Math.sin(S.vh) * P.rs * .25, vz = -Math.cos(S.vh) * P.rs * .25;
    fxAcc += dt * (P.rs > 3 ? (q1 ? 22 : 34) : 0) * (S.drift ? 1.6 : 1);
    while (fxAcc >= 1 && grounded) { fxAcc -= 1; dust(bx, bz, 1, .8, .5, S.surf, vx, vz); }
    if (fxAcc > 3) fxAcc = 0;
    if (S.drift && grounded) { if (rn() < .65) sparks(bx, .12, bz, 1, S.tier, vx * .6, vz * .6); skid.push(bx, bz, 0, .13, .1, .08, .22); }
    if (S.boostT > 0 && !S.grind) { flame(bx, .3 + (S.wheelie ? .1 : 0), bz, vx * 1.5, vz * 1.5); if (!q1) flame(bx, .34, bz, vx * 1.5, vz * 1.5); }
    if (S.grind) { if (rn() < .8) sparks(P.x, .3, P.z, 2, 0, -Math.sin(S.vh) * 1.5, -Math.cos(S.vh) * 1.5); }
  }
  /* ---- world triggers ---- */
  let gUp = 0;
  function world_triggers(dt) {
    const sx = Math.sin(S.vh), sz = Math.cos(S.vh);
    for (let i = 0; i < R.pads.length; i++) { const p = R.pads[i], dx = P.x - p.x, dz = P.z - p.z; if (dx * dx + dz * dz > 1.4) continue; const u = dx * Math.sin(p.a) + dz * Math.cos(p.a), v = dx * Math.cos(p.a) - dz * Math.sin(p.a);
      if (Math.abs(u) < .8 && Math.abs(v) < .65 && S.padCd <= 0 && P.hy < .5) { S.padCd = .7; startBoost(1.15, 1); P.rs = Math.max(P.rs, 8.4); bsfx.pad(); add('pad', 40, 'Boost pad!'); S.meter = Math.min(1, S.meter + .12); sparks(p.x, .2, p.z, 6, 1, sx * 2, sz * 2); } }
    /* ramps: ride up, launch off the high end */
    let onR = null, ru = 0;
    if (!S.grind) for (let i = 0; i < R.ramps.length; i++) { const r = R.ramps[i], dx = P.x - r.x, dz = P.z - r.z; if (dx * dx + dz * dz > 2.6) continue; const u = dx * Math.sin(r.a) + dz * Math.cos(r.a), v = dx * Math.cos(r.a) - dz * Math.sin(r.a);
      if (Math.abs(v) < .72 && u > -.95 && u < .95 && (sx * Math.sin(r.a) + sz * Math.cos(r.a)) > .4 && P.hy < .62 && P.vy <= 3) { onR = r; ru = u; break; } }
    if (onR) { S.ramp = onR; S.rampU = ru; P.hy = (ru + .9) / 1.8 * .5; P.vy = 0; S.air = 0; if (!S.rampIn) { S.rampIn = 1; bsfx.whoosh(.5); } }
    else if (S.ramp) { const r = S.ramp; S.ramp = null; S.rampIn = 0; if (S.rampU > .45) { P.vy = 3.3 + .32 * P.rs + (S.boostT > 0 ? .8 : 0); P.hy = .5; S.air = 1; S.airT = 0; bsfx.whoosh(1); add('ramp', 60, 'Launch!'); hap(14); S.kick = Math.max(S.kick, .6); } else { P.hy = 0; } }
    /* rails: auto-latch when you roll onto one lined up */
    if (!S.grind && P.hy < .7 && P.rs > 3.2 && !S.ramp) for (let i = 0; i < R.rails.length; i++) { const r = R.rails[i], dx = P.x - r.x, dz = P.z - r.z; if (dx * dx + dz * dz > 5) continue;
      const u = dx * Math.sin(r.a) + dz * Math.cos(r.a), v = dx * Math.cos(r.a) - dz * Math.sin(r.a), dir = (sx * Math.sin(r.a) + sz * Math.cos(r.a)) >= 0 ? 1 : -1, al = (sx * Math.sin(r.a) + sz * Math.cos(r.a)) * dir;
      if (Math.abs(v) < .6 && al > .72 && u * dir > -r.len / 2 - .1 && u * dir < -r.len / 2 + 1.3) { S.grind = r; S.gDir = dir; S.gT = 0; S.drift = 0; bsfx.latch(); hap(16); P.vy = 0; break; } }
    /* streams */
    for (let i = 0; i < orbs.length; i++) { const o = orbs[i]; if (!o.on) continue; const dx = P.x - o.x, dz = P.z - o.z; if (dx * dx + dz * dz > 1.1) continue; if (Math.abs((P.hy + .4) - o.y) > (o.air ? 1.0 : 1.1)) continue;
      o.on = 0; const s = streams[o.s]; s.left--; bsfx.orb(s.n - s.left); S.meter = Math.min(1, S.meter + .035); add('orb', 12, null); hap(5); emit(o.x, o.y, o.z, 0, 1.2, 0, .35, .2, .6, .95, 1, .9, 0);
      if (!s.left) { s.back = 6; ST.streams++; add('orb', 120, 'Stream cleared!'); S.meter = Math.min(1, S.meter + .2); bsfx.chime && 0; bsfx.bank(2); hud.pop(s.air ? '✨ Air stream! ' : '✨ Stream! '); hap(24); checkUnlocks(); } }
  }
  function grindStep(dt) {
    const r = S.grind, a = r.a + (S.gDir < 0 ? Math.PI : 0), sx = Math.sin(a), sz = Math.cos(a);
    const rx = P.x - r.x, rz = P.z - r.z; let u = rx * Math.sin(r.a) + rz * Math.cos(r.a), v = rx * Math.cos(r.a) - rz * Math.sin(r.a); v *= Math.max(0, 1 - dt * 12); u += S.gDir * P.rs * dt;
    P.x = r.x + Math.sin(r.a) * u + Math.cos(r.a) * v; P.z = r.z + Math.cos(r.a) * u - Math.sin(r.a) * v; P.face += wrap(a - P.face) * Math.min(1, dt * 12); S.vh = P.face; P.hy = .3; P.vy = 0; P.moving = 1; S.gT += dt; acc('grind', 200, dt, 'Rail grind');
    if (u * S.gDir > r.len / 2) { S.grind = null; P.vy = 3.4; P.hy = .32; S.air = 1; S.airT = 0; ST.grinds++; add('grind', 100, 'Grind!'); bsfx.hop(); hap(18); S.meter = Math.min(1, S.meter + .15); checkUnlocks(); }
  }

  /* ================= per-frame update: visuals, HUD, trial ================= */
  const scr = { x: 0, z: 0 }; let lastRide = 0, distAcc = 0, sheetT = 0;
  function update(t, dt, now) {
    const riding = !!P.ride && !P.fly;
    if (riding && !lastRide) mount(); else if (!riding && lastRide) dismount();
    lastRide = riding ? 1 : 0;
    stepParticles(dt);
    if (padTex) padTex.offset.y = -(t * 1.1 % 1);
    if (R) {
      let moved = false;                                          // respawn cleared streams once you are away
      streams.forEach((s) => { if (s.back > 0 && (s.back -= dt) <= 0 && !s.left) { s.left = s.n; moved = true; orbs.forEach((o) => { if (o.s === s.i) o.on = 1; }); } });
      for (let i = 0; i < orbs.length; i++) { const o = orbs[i]; if (o.on) place(orbMesh, i, o.x, o.y + Math.sin(t * 3 + i) * .06, o.z, t * 2, 1, 1, 1); else place(orbMesh, i, 0, -9, 0, 0, .001, .001, .001); }
      orbMesh && (orbMesh.instanceMatrix.needsUpdate = true);
      if (beam) { const gi = S.tr_.on ? S.tr_.gi : 0, g = R.gates[gi >= R.gates.length ? 0 : gi]; beam.position.set(g.x, 3.5, g.z); const hot = S.tr_.on; beam.material.color.setHex(hot ? 0xffd24a : 0x7ae6ff); beam.material.opacity = (hot ? .3 : .16) + .05 * Math.sin(t * 4); beam.scale.x = beam.scale.z = hot ? 1 + .12 * Math.sin(t * 6) : 1; }
    }
    skid.update(dt, .5); trail.update(dt, .75);
    if (riding) {
      /* camera/HUD numbers */
      ST.dist += P.rs * dt; distAcc += P.rs * dt;
      if (S.boostT > 0 || P.rs > 2) { const tcol = trailColor(ST.eq.trail, t); if (P.rs > 3 && !S.air) trail.push(P.x - Math.sin(S.vh) * .5, P.z - Math.cos(S.vh) * .5, 0, tcol[0], tcol[1], tcol[2], .28); }
      if (C.pts > 0) { const active = S.drift || S.grind || S.wheelie || S.air || S.tr.k; if (active) C.t = 0; else C.t += dt; if (C.t > 1.8) bank('time'); }
      /* other riders' ears: ring the bell when passing close to townsfolk */
      S.bellCd -= dt; if (S.bellCd <= 0 && P.rs > 3 && npcNear()) { S.bellCd = 6; bell(); }
      if (R) trialStep(t, dt, now);
      bsfx.loops(clamp(P.rs / 10, 0, 1), S.drift && !S.air ? .9 : S.grind ? .85 : 0, S.grind ? 4200 : 2300, 1);
    } else bsfx.loops(0, 0, 0, 0);
    hudUpdate(riding, dt);
  }
  let npcs = null; const npcNear = () => { if (!npcs) return false; for (let i = 0; i < npcs.length; i++) { const n = npcs[i]; if (Math.abs(n.x - P.x) < 1.6 && Math.abs(n.y - P.z) < 1.6) return true; } return false; };
  function mount() {
    S.on = 1; S.vh = P.face; S.drift = 0; S.boostT = 0; S.hold = 0; S.grind = null; S.ramp = null; S.tr.k = 0; S.spin = S.pitch = 0; S.air = 0; ST.rides++; S.meter = Math.max(S.meter, .5); bell(); hap(12); document.body.classList.add('bkr'); checkUnlocks();
    send({ t: 'bike', k: 'hello' });
  }
  function dismount() {
    S.on = 0; S.hold = 0; S.drift = 0; S.grind = null; S.ramp = null; S.boostT = 0; S.aim.on = 0; S.tr.k = 0; S.spin = S.pitch = 0; S.lean = 0; P.skid = 0; document.body.classList.remove('bkr');
    if (C.pts > 0) bank('off'); if (S.tr_.on) cancelRun('Run cancelled'); save(); skid.push(P.x, P.z, 1, 0, 0, 0);
  }

  /* ---- Ribbon Run time trial ---- */
  function trialStep(t, dt, now) {
    const Tr = S.tr_, G = R.gates; Tr.cool -= dt;
    if (!Tr.on) { const g = G[0]; if (Tr.cool <= 0 && Math.hypot(P.x - g.x, P.z - g.z) < 1.25 && P.hy < 1.2) startRun(now); return; }
    Tr.ms = now - Tr.t0; if (Tr.ms > 150000) { cancelRun('Out of time'); return; }
    if (Tr.ms >= Tr.nextRec) { Tr.nextRec += 100; if (Tr.recN < 1500) { Tr.rec[Tr.recN++] = Math.round(P.x * 20); Tr.rec[Tr.recN++] = Math.round(P.z * 20); Tr.rec[Tr.recN++] = Math.round(P.face * 100); } }
    const gi = Tr.gi >= G.length ? 0 : Tr.gi, g = G[gi];
    if (Math.hypot(P.x - g.x, P.z - g.z) < 1.5 && P.hy < 1.6) {
      let delta = ''; const b = BEST(); if (b && b.sp && b.sp[Tr.gi - 1] != null) { const d = Tr.ms - b.sp[Tr.gi - 1]; delta = (d <= 0 ? '<span class="d">' : '<span class="u">+') + (d / 1000).toFixed(1) + '</span>'; Tr.dl = delta; }
      Tr.sp[Tr.gi - 1] = Math.round(Tr.ms); bsfx.gate(Tr.gi); hap(14); fx.burst(g.x, 1.3, g.z, 1.1); gateColor(Tr.gi, 1);
      if (Tr.gi >= G.length) finishRun(); else { Tr.gi++; S.meter = Math.min(1, S.meter + .08); }
    }
  }
  const gateCol = (i, c) => { gateRib.setColorAt(i, mC.setHex(c)); gateRib.instanceColor.needsUpdate = true; };
  function gateColor(i, passed) { if (i >= R.gates.length) i = 0; gateCol(i, passed ? 0x6dff9a : 0xffd24a); if (!passed) return; }
  function paintGates() { R.gates.forEach((g, i) => gateCol(i, i === 0 ? 0xffffff : 0xdddddd)); }
  if (R) paintGates();
  function startRun(now) {
    const Tr = S.tr_; Tr.on = 1; Tr.gi = 1; Tr.t0 = now; Tr.ms = 0; Tr.rec = []; Tr.recN = 0; Tr.nextRec = 0; Tr.sp = []; Tr.dl = ''; paintGates(); gateCol(1, 0xffd24a); gateCol(0, 0xffffff);
    bell(); hud.pop('🏁 GO!'); hap(20); S.meter = Math.min(1, S.meter + .1); ghostOn();
  }
  function cancelRun(msg) { const Tr = S.tr_; Tr.on = 0; Tr.cool = 3; paintGates(); ghost.visible = false; if (msg) hud.toast('🏁 ' + msg); }
  function finishRun() {
    const Tr = S.tr_, ms = Math.round(Tr.ms); Tr.on = 0; Tr.cool = 4; paintGates(); ghost.visible = false;
    const m = ms <= MED[3] ? 3 : ms <= MED[2] ? 2 : ms <= MED[1] ? 1 : 0, b = BEST(), pb = !b || ms < b.ms;
    ST.tb = ST.tb || {};
    if (pb) { ST.tb[SCENE] = { ms, m: Math.max(m, (b && b.m) || 0), sp: Tr.sp.slice(), g: Tr.rec.slice() }; } else if (m > (b.m || 0)) b.m = m;
    const prev = ST.medals[SCENE] || 0; if (m > prev) ST.medals[SCENE] = m;
    bsfx.medal(m || 1); fx.burst(R.gates[0].x, 1.6, R.gates[0].z, 2); hap([30, 40, 30]);
    hud.pop(m ? MEDI[m] + ' ' + MEDALS[m] + ' · ' + T(ms) : '🏁 ' + T(ms)); hud.toast('🏁 Ribbon Run ' + T(ms) + (pb ? ' · new best!' : '') + (m > prev ? ' · ' + MEDALS[m] + ' medal!' : ''));
    send({ t: 'bike', k: 'trial', sc: SCENE, ms, medal: m, pb }); save(); paintBanner(); checkUnlocks();
  }
  /* ghost of your best run */
  const gGeo = new THREE.TorusGeometry(.22, .05, 6, 14).rotateY(Math.PI / 2), gMat = new THREE.MeshBasicMaterial({ color: 0x7ae6ff, transparent: true, opacity: .42, depthWrite: false });
  const ghost = new THREE.Group(); { const w1 = new THREE.Mesh(gGeo, gMat), w2 = new THREE.Mesh(gGeo, gMat), fr = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .8), gMat), rd = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), gMat); w1.position.set(0, .22, -.34); w2.position.set(0, .22, .34); fr.position.y = .4; rd.position.y = .9; ghost.add(w1, w2, fr, rd); }
  ghost.visible = false; scene.add(ghost);
  const ghostOn = () => { const b = BEST(); ghost.visible = !!(b && b.g && b.g.length > 6); };
  function ghostStep() {
    const b = BEST(), Tr = S.tr_; if (!Tr.on || !b || !b.g) return; const f = Tr.ms / 100, i = Math.floor(f), n = b.g.length / 3 | 0; if (i + 1 >= n) { ghost.visible = false; return; } ghost.visible = true;
    const k = f - i, a = i * 3, c = (i + 1) * 3; ghost.position.set((b.g[a] + (b.g[c] - b.g[a]) * k) / 20, 0, (b.g[a + 1] + (b.g[c + 1] - b.g[a + 1]) * k) / 20); ghost.rotation.y = (b.g[a + 2] + wrap((b.g[c + 2] - b.g[a + 2]) / 100) * 100 * k) / 100;
  }

  /* ---- HUD ---- */
  function hudUpdate(riding, dt) {
    bBoost.style.pointerEvents = riding ? 'auto' : 'none'; bSty.style.pointerEvents = riding ? 'auto' : 'none';
    const m = Math.round(S.meter * 100); if (m !== dom.m) { dom.m = m; bBoost.style.setProperty('--m', m); } const hot = (S.boostT > 0 || S.hold) ? 1 : 0, dry = S.meter < .1 && !hot ? 1 : 0;
    if (hot !== dom.hot) { dom.hot = hot; bBoost.classList.toggle('hot', !!hot); } if (dry !== dom.dry) { dom.dry = dry; bBoost.classList.toggle('dry', !!dry); }
    const Tr = S.tr_, showT = riding && Tr.on, showC = riding && C.pts >= 1;
    if (showT) { const gi = Tr.gi >= R.gates.length ? 0 : Tr.gi, g = R.gates[gi]; setTxt(bgt, 'ft', '⏱ <b>' + T(Tr.ms) + '</b> · ' + Math.min(Tr.gi, R.K) + '/' + R.K + (Tr.dl ? ' ' + Tr.dl : '')); const yaw = rig.yaw, dx = g.x - P.x, dz = g.z - P.z, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx_ = -Math.sin(yaw), fz = -Math.cos(yaw), ang = Math.atan2(dx * rx + dz * rz, dx * fx_ + dz * fz); const a = Math.round(ang * 20); if (a !== dom.tg) { dom.tg = a; bga.style.transform = 'rotate(' + ang + 'rad)'; } }
    if (showC) { const txt = '×' + C.mult.toFixed(1).replace('.0', '') + ' <b>' + Math.round(C.pts) + '</b> ' + (C.label || ''); if (dom.fc !== txt) { if (!dom.fcOn || C.label !== dom.lab) { bfc.style.animation = 'none'; void bfc.offsetWidth; bfc.style.animation = ''; } dom.lab = C.label; dom.fc = txt; bfc.innerHTML = txt; } }
    if (showT !== !!dom.ftOn) { dom.ftOn = showT; bft.classList.toggle('on', showT); } if (showC !== !!dom.fcOn) { dom.fcOn = showC; bfc.classList.toggle('on', showC); }
    const bf = showT || showC ? 1 : 0; if (bf !== dom.bf) { dom.bf = bf; bfx.style.display = bf ? 'flex' : 'none'; document.body.classList.toggle('bfx', !!bf); }
    const sk = riding && !REDUCED ? clamp((P.rs - 6.6) / 3.4, 0, 1) * .5 : 0, s2 = Math.round(sk * 50) / 50; if (s2 !== dom.sp) { dom.sp = s2; spd.style.opacity = s2; }
    ghostStep();
  }

  /* ================= camera ================= */
  function camera(dt) {
    const riding = S.on && !REDUCED; const k = riding ? clamp((P.rs - 4.6) / 5.2, 0, 1) + S.kick * .35 : 0; S.kick *= Math.exp(-dt * 3);
    const want = riding ? 7.5 * k + (S.drift ? 2 : 0) : 0;
    if (want > .04 || S.fovMod) { if (!S.fovMod) { S.fov0 = cam.fov; S.fovMod = 1; } S.fov += (want - S.fov) * Math.min(1, dt * 5); if (S.fov < .03 && want <= .04) { cam.fov = S.fov0; S.fovMod = 0; S.fov = 0; cam.updateProjectionMatrix(); } else { cam.fov = S.fov0 + S.fov; cam.updateProjectionMatrix(); } }
    else S.fov = 0;
    if (S.on && !REDUCED) {
      const lean = S.drift ? -S.drift * .08 : clamp(-(S.cmbTurn || 0) * .02, -.04, .04) * (P.rs / 6); S.roll += (lean - S.roll) * Math.min(1, dt * 6); cam.rotateZ(S.roll);
      if (S.shake > .004) { cam.position.x += (rn() - .5) * S.shake; cam.position.y += (rn() - .5) * S.shake; S.shake *= Math.exp(-dt * 9); }
    } else S.roll = 0;
  }
  /** called before rig.update: nudge the camera target ahead of a fast bike */
  function lookAhead(dt) { if (!S.on || REDUCED) return; const a = clamp((P.rs - 3) / 6, 0, 1) * 1.5; rig.panX += (Math.sin(S.vh) * a - rig.panX) * Math.min(1, dt * 3); rig.panZ += (Math.cos(S.vh) * a - rig.panZ) * Math.min(1, dt * 3); }

  /* resize: point-size scale for the pooled particles */
  const updScale = () => { const h = (gfx && gfx.el ? gfx.el.height : innerHeight) || 700; pmat.uniforms.uS.value = h * .5 / Math.tan(THREE.MathUtils.degToRad((S.fovMod ? S.fov0 : cam.fov) / 2)); }; updScale(); addEventListener('resize', () => setTimeout(updScale, 60));
  /* hydrate from the game page (profile unlocks / medals earned on another device) */
  function hydrate(d) { try { (d.un || []).forEach((id) => { if (!ST.un.includes(id)) ST.un.push(id); }); for (const k in (d.medals || {})) if ((d.medals[k] || 0) > (ST.medals[k] || 0)) ST.medals[k] = d.medals[k]; if (d.best > ST.best) ST.best = d.best; save(); } catch (e) {} }

  return {
    S, ST, route: R, drive, update, camera, lookAhead, hop, hydrate, bell, hap, closeSheet, openSheet, boost: () => boostDown(), unboost: boostUp, emit, dust, sparks, add, bank, orbs, streams, MED, par,
    setNpcs(n) { npcs = n; },
    aimAt(x, z) { aim.on = 1; aim.x = x; aim.z = z; }, aimEnd() { aim.on = 0; },
    sheetOpen: () => sheetOpen,
    get pitch() { return S.pitch; }, get spin() { return S.spin; },
  };
}
