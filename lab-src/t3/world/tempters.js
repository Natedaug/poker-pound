/* Tempter and Rival figures. The game page decides who is here ({t:'tempt',k:'sync',actors,thin,gone}); this module only stages them:
   a figure with a glowing marker you can tap, a crowd that thins, a named regular who is no longer around, and one who is turned away at the gate.
   Own message type 'tempt' on purpose, so it cannot collide with other story handlers. */
import * as THREE from 'three';
import { on, send } from '../core/bridge.js';
import { SCENE } from '../core/config.js';
import { blocked } from './data.js';
import { glowTex } from './textures.js';
import { makePerson, placePerson, npcColor } from '../actors/people.js';

export function createTempters(scene, D, P, { npcs, crowd }) {
  const acts = new Map(), walkers = [];
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const free = (x, z) => !blocked(x, z) && !blocked(x + .5, z) && !blocked(x - .5, z) && !blocked(x, z + .5) && !blocked(x, z - .5) && x > 1.5 && z > 1.5 && x < D.w - 1.5 && z < D.h - 1.5 && !npcs.some((n) => Math.hypot(n.x - x, n.y - z) < 1.6);
  const spot = (id) => {                         /* a clear patch 3.6 to 10 tiles from the arrival point, spread by id so two figures do not share one */
    const h = hash(id), a0 = (h % 628) / 100;
    for (let r = 3.6; r <= 10; r += .8) for (let k = 0; k < 24; k++) { const a = a0 + k * .2618, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (free(x, z) && ![...acts.values()].some((q) => Math.hypot(q.x - x, q.z - z) < 2.6)) return [x, z]; }
    for (let k = 0; k < 200; k++) { const x = 2 + ((h + k * 7919) % 1000) / 1000 * (D.w - 4), z = 2 + ((h + k * 104729) % 1000) / 1000 * (D.h - 4); if (free(x, z)) return [x, z]; }
    return [P.x + 3, P.z];
  };
  const col = { gilded: 0xe3b23c, iron: 0x7d8ea3, rival: 0xd04a7a };
  const ring = (c) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(1.8, 1.8, 1); s.position.y = .06; return s; };
  const bang = (c) => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'); g.fillStyle = '#' + c.toString(16).padStart(6, '0'); g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill(); g.fillStyle = '#10151c'; g.font = '800 44px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 32, 35); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(.42, .42, 1); s.position.y = 1.75; return s; };

  const add = (a) => {
    if (acts.has(a.id)) return;
    const [x, z] = spot(a.id), c = col[a.kind] || col.rival, o = makePerson(scene, a.e || '🙂', a.n || 'Stranger', new THREE.Color(c), 1.1);
    const r = ring(c), b = bang(c); o.add(r); o.add(b);
    acts.set(a.id, { id: a.id, kind: a.kind, x, z, o, r, b, face: Math.atan2(P.x - x, P.z - z), ph: Math.random() * 6 });
  };
  const drop = (id, walk) => {
    const q = acts.get(id); if (!q) return; acts.delete(id); q.o.remove(q.r); q.o.remove(q.b);
    if (walk) walkers.push({ o: q.o, x: q.x, z: q.z, ...exitPt(q.x, q.z), face: q.face, t: 0, life: 9 }); else { scene.remove(q.o); }
  };
  const exitPt = (x, z) => {                     /* straight to the nearest map edge (the gate, the road out) */
    const d = [[x, 'l'], [D.w - x, 'r'], [z, 't'], [D.h - z, 'b']].sort((p, q) => p[0] - q[0])[0][1];
    return d === 'l' ? { tx: -2, tz: z } : d === 'r' ? { tx: D.w + 2, tz: z } : d === 't' ? { tx: x, tz: -2 } : { tx: x, tz: D.h + 2 };
  };
  const hideNamed = (name) => { const n = npcs.find((q) => q.n === name); if (n) { n.hide = 1; n.x = n.hx = n.y = n.hz = -80; n.tx = null; n.obj.visible = false; } return n; };
  const showNamed = (name) => { const n = npcs.find((q) => q.n === name); if (n && n.hide) { n.hide = 0; n.obj.visible = true; n.x = n.hx = n.homeX ?? n.x; } };
  npcs.forEach((n) => { n.homeX = n.x; n.homeZ = n.y; });

  on('tempt', (d) => {
    if (d.k === 'sync') {
      const want = new Set((d.actors || []).map((a) => a.id));
      [...acts.keys()].forEach((id) => { if (!want.has(id)) drop(id, false); });
      (d.actors || []).forEach(add);
      if (crowd && crowd.thin) crowd.thin(d.thin || 0);
      (d.gone || []).forEach(hideNamed);
      (d.back || []).forEach((nm) => { const n = npcs.find((q) => q.n === nm); if (n && n.hide) { n.hide = 0; n.obj.visible = true; n.x = n.hx = n.homeX; n.y = n.hz = n.homeZ; } });
    } else if (d.k === 'thin') { if (crowd && crowd.thin) crowd.thin(d.v || 0); }
    else if (d.k === 'away') {                    /* someone you met is turned away: they walk to the gate, look back once, and do not return */
      const n = npcs.find((q) => q.n === d.n), q = d.from && acts.get(d.from);
      const sx = n && !n.hide ? n.x : q ? q.x + 1.2 : P.x + 3, sz = n && !n.hide ? n.y : q ? q.z + .8 : P.z + 2;
      if (n) hideNamed(d.n);
      const o = makePerson(scene, d.e || '🙂', d.n || 'A regular', npcColor(d.n || 'x'), 1);
      walkers.push({ o, x: sx, z: sz, ...exitPt(sx, sz), face: 0, t: 0, life: 14, slow: 1, look: 1 });
    } else if (d.k === 'done') { drop(d.id, !!d.walk); }
  });

  const tap = (tx, tz) => { let best = null, bd = 1.25; acts.forEach((q) => { const dd = Math.hypot(q.x - tx, q.z - tz + .15); if (dd < bd) { bd = dd; best = q; } }); return best; };
  const near = () => { let best = null, bd = 2.4; acts.forEach((q) => { const dd = Math.hypot(q.x - P.x, q.z - P.z); if (dd < bd) { bd = dd; best = q; } }); return best; };
  return {
    acts, tap, near,
    update(t, dt, yaw) {
      acts.forEach((q) => { q.ph += dt; q.r.material.opacity = .55 + Math.sin(q.ph * 2.4) * .25; q.b.position.y = 1.75 + Math.sin(q.ph * 3) * .06; const f = Math.atan2(P.x - q.x, P.z - q.z); q.face += (f - q.face) * Math.min(1, dt * 3); placePerson(q.o, q.x, q.z, q.face, t, 0, yaw); });
      for (let i = walkers.length - 1; i >= 0; i--) {
        const w = walkers[i]; w.t += dt; const dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz), sp = (w.slow ? .8 : 1.5) * dt;
        if (d > .2) { w.x += dx / d * sp; w.z += dz / d * sp; w.face = Math.atan2(dx, dz); }
        placePerson(w.o, w.x, w.z, w.face, t, d > .2 ? 1 : 0, yaw);
        if (w.look && w.t > 4 && w.t < 6) w.o.userData.head.rotation.y = Math.PI * .7;                /* one look back over the shoulder */
        if (d <= .2 || w.t > w.life) { scene.remove(w.o); walkers.splice(i, 1); }
      }
    },
    gone: () => npcs.filter((n) => n.hide).map((n) => n.n),
  };
}
