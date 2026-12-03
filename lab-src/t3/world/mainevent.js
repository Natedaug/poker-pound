/* The Main Event (round 22, labfinale): Sovereign City's arena filled from the world, as STORY_SCRIPT.md section 2 and the game page's 2D rail (ct115) do.
   Data: story/skeet.json `final` (fetched once, here only), the world state (ws.W from the game's {t:'world'}), the side you backed and Skeet's errand count (ME, kept by main.js from the game's messages).
   - An ALIVE town sends its two people to the rail (the arena's side walls) and they have a line: walk up or tap them. A ROTTING town leaves an empty chair with one small prop on it.
   - If Skeet's errands are done (n > 0) his church bus pulls up on the plaza once the Main Event is open, and three more faces per errand fill the pews by the door (the bus windows show them too).
   Cheap: the people are the usual makePerson figures (at most 10, built the first time the arena is entered); the congregation is ONE instanced mesh plus pooled emoji sprites that share three textures;
   the bus is one merged-free little group of boxes. Nothing runs per frame outside the arena except a bus tween that lasts three seconds and a one-second poll. */
import * as THREE from 'three';
import { makePerson, npcColor, placePerson, say } from '../actors/people.js';
import { world, blocked } from './data.js';
import { GATE } from './venues.js';
import { glowTex } from './textures.js';

const TOWNS = ['town', 'bay', 'port', 'fair', 'sov'];
const FACES = ['\u{1F642}', '\u{1F600}', '\u{1F60E}', '\u{1F9D0}', '\u{1F604}', '\u{1F64B}', '\u{1F9D3}', '\u{1F920}', '\u{1F607}', '\u{1F601}', '\u{1F914}', '\u{1F60A}'];
const texCache = new Map();
const emojiTex = (e) => { let t = texCache.get(e); if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 32, 36);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texCache.set(e, t); return t; };
const sprite = (e, s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(e), transparent: true, depthWrite: false })); m.scale.set(s, s, 1); return m; };
const box = (w, h, d, c) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c }));

export async function createMainEvent({ scene, SCENE, D, P, ws, ME, hud }) {
  if (SCENE !== 'sov') return null;
  let J = null; try { J = await (await fetch('../story/skeet.json')).json(); } catch (e) { return null; }
  const F = J && J.final; if (!F) return null;
  const world5 = (k) => (ws && ws.W && ws.W[k] === 'rot') ? 'rot' : 'alive';

  /* ---------- who is at the rail, from the data ---------- */
  function cast() {
    const a = [], g = [];
    TOWNS.forEach((k) => { if (world5(k) === 'rot') { g.push({ k, prop: F.rot[k].prop, line: F.rot[k].line }); return; } let e = F.alive[k]; if (k === 'bay') e = e[ME.side === 'wildman' ? 'wildman' : 'dennis'] || e.dennis; a.push({ k, who: e.who, line: e.line }); });
    return { a, g };
  }
  const sig = () => TOWNS.map(world5).join('') + (ME.side || '') + (ME.n | 0);

  /* ---------- the arena room (built on first entry; rebuilt only if the world changed) ---------- */
  let room = null;
  function fill(R) {
    const X = R.x0, Z = R.z0, W = R.w, w = cast(), n = Math.max(0, Math.min(4, ME.n | 0)), g = new THREE.Group(), ppl = [];
    /* the audience sits in the hall's own chairs (rows z+3.9, 5.2, 6.5; columns x+1.6, 4.0, 6.4, 8.8): two neighbouring seats per town, in town order, so the middle of a portrait phone view is always people */
    const seat = (i, j) => { const r = i >> 1, c = (i & 1) * 2 + j; return [X + 1.6 + c * (W - 3.2) / 3, Z + 3.9 + r * 1.3]; };
    w.a.forEach((t) => { const i = TOWNS.indexOf(t.k); t.who.slice(0, 2).forEach((p, j) => { const [x, z] = seat(i, j), o = makePerson(scene, p[1], p[0], npcColor(p[0]), 1.3); o.visible = true; o.userData.tag.position.y += .4; o.userData.tag.scale.multiplyScalar(1.1); g.add(o); ppl.push({ o, x, z: z - .08, face: 5.24, line: t.line, said: 0 }); }); });
    w.g.forEach((t) => { const i = TOWNS.indexOf(t.k), [x, z] = seat(i, 0), c = new THREE.Group(); c.position.set(x, 0, z); c.userData.r = .2; g.add(c); const pr = sprite(t.prop, .66); pr.position.set(x, .95, z); g.add(pr); ppl.push({ o: c, x, z, face: 0, line: t.line, said: 0, seat: 1 }); });
    /* Skeet's congregation: one instanced body per face, an emoji head on each */
    const N = n * 3, cong = [];
    if (N) {
      const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(.15, .19, .55, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), N); body.frustumCulled = false; const dm = new THREE.Object3D(), col = new THREE.Color();
      for (let i = 0; i < N; i++) {
        const left = i % 2 === 0, k = i >> 1, cx = left ? X + 2.0 + (k % 3) * .7 : X + W - 2.0 - (k % 3) * .7, cz = Z + 7.5 + (k / 3 | 0) * .7;
        dm.position.set(cx, .3, cz); dm.rotation.y = 0; dm.updateMatrix(); body.setMatrixAt(i, dm.matrix); body.setColorAt(i, col.setHSL((i * .137) % 1, .45, .45));
        const h = sprite(FACES[i % FACES.length], .58); h.position.set(cx, .82, cz); g.add(h); cong.push({ x: cx, z: cz, h, ph: i * .9 });
      }
      g.add(body); R.solids.push([X + 1.6, Z + 7.15, 2.3, 1.4], [X + W - 3.9, Z + 7.15, 2.3, 1.4]);
    }
    /* warm light: two additive pools on the carpet (the stage with the trophy, the rail in front of it) so the table and the people sit in light, not in the dark red; no shadows, no extra lights */
    const gt = glowTex(), pool = (x, z, w, d, c, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: gt, color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .05, z); m.renderOrder = 2; g.add(m); };
    pool(X + W / 2, Z + 1.7, W * 1.05, 4.2, 0xffc060, .85); pool(X + W / 2, Z + 5.2, W * 1.1, 6.2, 0xff9a50, .5);
    const bus = n ? F.bus : null;
    return { g, ppl, cong, line: bus ? [bus.line].concat(bus.more || []) : null, N, key: sig(), R, cl: 0 };
  }
  function unfill(r) { if (!r) return; r.g.removeFromParent(); r.g.traverse((o) => { if (o.isInstancedMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
  const api = {
    enter(R) { if (!room || room.key !== sig() || room.R !== R) { if (room) unfill(room); if (R.solids0 == null) R.solids0 = R.solids.length; R.solids.length = R.solids0; room = fill(R); R.g.add(room.g); } room.g.visible = true; room.R.g.visible = true;
      /* one line on the way in, from the data: who came */
      const w = cast(), names = w.a.map((x) => x.who.map((p) => p[0]).join(' & ')).join(', '); setTimeout(() => { try { hud.toast('\u{1F3C6} ' + (names ? F.head + ': ' + names : F.head + ': empty seats')); } catch (e) {} }, 700); },
    exit() { if (room) room.g.visible = false; },
    frame(t, yaw) {
      if (!room || !room.g.visible) return; const px = P.x, pz = P.z;
      for (const q of room.ppl) { if (!q.seat) { placePerson(q.o, q.x, q.z, q.face, t, 0, yaw); q.o.position.y = -.3; /* seated: the legs sink behind the chair */ } if (!q.said && Math.hypot(px - q.x, pz - q.z) < 1.7) { q.said = 1; say(q.o, q.line); } }
      for (const c of room.cong) c.h.position.y = .82 + Math.sin(t * 2.2 + c.ph) * .025;   // a little sway
      if (room.line && !room.cl && Math.hypot(px - (room.R.x0 + 2.2), pz - (room.R.z0 + 7.9)) < 2.2) { room.cl = 1; hud.toast('\u{1F68C} ' + room.line[0]); }
    },
    tap(x, z) {
      if (!room || !room.g.visible) return false;
      for (const q of room.ppl) if (Math.hypot(q.x - x, q.z - z) < .8) { say(q.o, q.line); q.said = 1; return true; }
      if (room.line && z > room.R.z0 + 6.8 && (x < room.R.x0 + 4 || x > room.R.x0 + room.R.w - 4)) { hud.toast('\u{1F68C} ' + room.line[(room.cl++ % room.line.length)]); return true; }
      return false;
    },
  };

  /* ---------- Skeet's church bus on the plaza (once the Main Event is open and at least one errand is done) ---------- */
  const poi = (D.poi || []).find((q) => q.id === 'arena');
  let bus = null, T = -1, ready = 0;
  function makeBus(n) {
    const g = new THREE.Group(), body = box(1.1, .75, 2.9, 0xf0e4b8); body.position.y = .72; const stripe = box(1.12, .14, 2.92, 0x2f5fa8); stripe.position.y = .62; const roof = box(1.0, .08, 2.7, 0x2f5fa8); roof.position.y = 1.13; const rc = box(.14, .03, 1.1, 0xffffff), rb = box(.62, .03, .14, 0xffffff); rc.position.set(0, 1.19, .1); rb.position.set(0, 1.19, .35); g.add(body, stripe, roof, rc, rb);   // a blue roof with a white cross reads as a church bus from the top-down camera
    const wm = new THREE.MeshLambertMaterial({ color: 0x28323f }); for (const sx of [-.56, .56]) { const win = new THREE.Mesh(new THREE.BoxGeometry(.02, .3, 2.5), wm); win.position.set(sx, .95, 0); g.add(win); }
    const wh = new THREE.CylinderGeometry(.2, .2, .14, 10), wmat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a }); for (const sx of [-.52, .52]) for (const sz of [-.95, .95]) { const w = new THREE.Mesh(wh, wmat); w.rotation.z = Math.PI / 2; w.position.set(sx, .2, sz); g.add(w); }
    const cross = box(.07, .38, .04, 0xffffff), cb = box(.24, .07, .04, 0xffffff); cross.position.set(0, .8, 1.47); cb.position.set(0, .86, 1.47); g.add(cross, cb);
    const N = Math.min(12, n * 3); for (let i = 0; i < N; i++) { const s = sprite(FACES[i % FACES.length], .34), side = i % 2 ? .6 : -.6; s.position.set(side, .98, -1.05 + (i >> 1) * .42); g.add(s); }
    return g;
  }
  function spot() {
    if (!poi) return null; const dx = poi.dx != null ? poi.dx : poi.x + poi.w / 2, dy = poi.dy != null ? poi.dy : poi.y + poi.h + .5;
    for (const [ox, oz] of [[3.4, 2.2], [3.4, 3.2], [-2.8, 2.6], [4.4, 1.2], [0, 4.2]]) { const x = dx + ox, z = dy + oz; let ok = 1; for (let i = -1; i <= 1; i++) if (blocked(x, z + i * 1.35) || blocked(x - .7, z + i * 1.35) || blocked(x + .7, z + i * 1.35)) ok = 0; if (ok) return { x, z }; }
    return { x: dx + 3.4, z: dy + 2.2 };
  }
  let last = '';
  function checkBus() {
    const n = ME.n | 0, open = GATE.open.has(35) || GATE.won.has(35), want = n > 0 && open; if (!want) { if (bus) { bus.visible = false; } return; }
    const k = String(n); if (!bus || last !== k) { const first = !bus; if (bus) bus.removeFromParent(); const at = spot(); if (!at) return; bus = makeBus(n); bus.scale.setScalar(1.25); bus.userData.at = at; scene.add(bus); last = k;
      if (first && performance.now() - bootT > 4000) { bus.position.set(at.x, 0, at.z + 7); T = 0; } else { bus.position.set(at.x, 0, at.z); T = -1; world.solids.push([at.x - .6, at.z - 1.5, 1.2, 3]); } }
    bus.visible = true;
  }
  const bootT = performance.now();
  api.update = (dt) => {
    if (T >= 0 && bus) { T += dt; const k = Math.min(1, T / 3.2), e = 1 - Math.pow(1 - k, 3), at = bus.userData.at; bus.position.z = at.z + 7 * (1 - e); bus.rotation.z = Math.sin(k * 20) * .012 * (1 - k); if (k >= 1) { T = -1; bus.rotation.z = 0; world.solids.push([at.x - .6, at.z - 1.5, 1.2, 3]); try { hud.toast('\u{1F68C} ' + F.bus.line); } catch (e) {} } }
    const now = performance.now(); if (now - ready > 1000) { ready = now; checkBus(); }   // wall clock: a slow phone frame rate must not stretch the poll
  };
  api.sig = sig;
  return api;
}
