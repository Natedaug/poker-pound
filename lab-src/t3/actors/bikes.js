/* Bikes: loose bikes lie around town; grab one to ride. 6 InstancedMeshes draw every bike (parked and ridden). */
import * as THREE from 'three';
import { blocked, world } from '../world/data.js';

const COLS = [0x3490e6, 0xf2b326, 0x33b366, 0xcc4dcc, 0xed4073, 0xf27320, 0x4dd9d9, 0x99e640];
export function createBikes(scene) {
  const MAX = 24, bikes = [];
  const wheelG = new THREE.TorusGeometry(.22, .05, 8, 20).rotateY(Math.PI / 2), tubeG = new THREE.BoxGeometry(.07, .07, .72), barG = new THREE.BoxGeometry(.08, .55, .08), seatG = new THREE.BoxGeometry(.16, .06, .28), hbG = new THREE.BoxGeometry(.42, .06, .06);
  const dark = new THREE.MeshLambertMaterial({ color: 0x20202a }), body = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const parts = {
    wheel: new THREE.InstancedMesh(wheelG, dark, MAX * 2), frame: new THREE.InstancedMesh(barG, body, MAX * 2),
    seat: new THREE.InstancedMesh(seatG, dark, MAX), tube: new THREE.InstancedMesh(tubeG, body, MAX), bar: new THREE.InstancedMesh(hbG, dark, MAX),
  };
  Object.values(parts).forEach((p) => { p.frustumCulled = false; p.castShadow = true; scene.add(p); });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(.8, 20), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.rotation.x = -Math.PI / 2; glow.visible = false; scene.add(glow);
  const base = new THREE.Matrix4(), loc = new THREE.Matrix4(), out = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color();

  const make = (x, z, up) => ({ x, z, a: Math.random() * 6.283, col: COLS[(Math.random() * COLS.length) | 0], roll: up ? .12 : (Math.random() < .5 ? -1 : 1) * (1.3 + Math.random() * .25), y: 0, vx: 0, vz: 0, vy: 0, fly: 0, rest: 1, ride: 0 });
  function scatter(px, pz) {
    bikes.length = 0; const D = world.D, want = D.w * D.h > 300 ? 11 : 8; let tries = 0;
    while (bikes.length < want && tries++ < 400) { const x = 1 + Math.random() * (D.w - 2), z = 1 + Math.random() * (D.h - 2); if (blocked(x, z)) continue; if (bikes.some((b) => Math.hypot(b.x - x, b.z - z) < 2.2)) continue; bikes.push(make(x, z, Math.random() < .4)); }
    for (let k = 0, n = 0; n < 2 && k < 60; k++) { const x = px + (Math.random() - .5) * 4, z = pz - 1 - Math.random() * 3; if (!blocked(x, z) && Math.hypot(x - px, z - pz) > 1.2) { bikes.push(make(x, z, true)); n++; } }
  }
  const nearest = (x, z, r) => { let j = null, bd = r; for (const b of bikes) { if (!b.rest || b.ride) continue; const d = Math.hypot(b.x - x, b.z - z); if (d < bd) { bd = d; j = b; } } return j; };
  function toss(px, pz, face, speed) {                      // dismount: the bike flies off
    const fx = Math.sin(face), fz = Math.cos(face), b = make(px + fx * .2, pz + fz * .2, false);
    b.y = .35; b.vx = fx * (speed * .9 + 2.4) + (Math.random() - .5) * 1.6; b.vz = fz * (speed * .9 + 2.4) + (Math.random() - .5) * 1.6; b.vy = 3.2 + Math.random() * 1.6; b.fly = 1; b.rest = 0; b.roll = 0;
    bikes.push(b); if (bikes.length > 16) { const i = bikes.findIndex((q) => q.rest && !q.ride); if (i >= 0) bikes.splice(i, 1); } return b;
  }
  function step(dt) {
    for (const b of bikes) {
      if (b.rest || b.ride) continue;
      b.vy -= 16 * dt; b.y += b.vy * dt; b.roll += 5 * dt; const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
      if (!blocked(nx, b.z)) b.x = nx; else b.vx *= -.4; if (!blocked(b.x, nz)) b.z = nz; else b.vz *= -.4;
      if (b.y <= 0) { b.y = 0; if (Math.abs(b.vy) > 1.2) { b.vy *= -.35; b.vx *= .6; b.vz *= .6; } else { b.rest = 1; b.roll = Math.random() < .5 ? 1.35 : -1.35; } }
    }
  }
  /** write instance matrices; ridden bike follows the player pose given in `ridePose` */
  function draw(ridePose, glowAt, t) {
    let w = 0, f = 0, s = 0, h = 0, tb = 0;
    const list = bikes.slice(); if (ridePose) list.push({ x: ridePose.x, z: ridePose.z, a: ridePose.face, pitch: ridePose.pitch || 0, roll: ridePose.lean || 0, y: ridePose.y || 0, col: ridePose.col, rest: 0, ridden: 1, wheel: ridePose.wheel || 0 });
    for (const b of list) {
      const lie = b.rest && Math.abs(b.roll) > 1, pt = b.pitch || 0; e.set(pt, b.a, lie ? b.roll : (b.roll || 0), 'YXZ'); q.setFromEuler(e); v.set(b.x, .17 + (lie ? .0 : b.y || 0), b.z); base.compose(v, q, one);
      if (pt) { e.set(0, b.a, 0, 'YXZ'); q.setFromEuler(e); v.set(0, 0, -.34 * (1 - Math.cos(pt))).applyQuaternion(q); base.elements[12] += v.x; base.elements[14] += v.z; base.elements[13] -= .34 * Math.sin(pt); }   // wheelie / flip: pivot about the rear axle, not the middle of the frame
      const put = (mesh, idx, lx, ly, lz, rx = 0, sp = 0) => { e.set(rx, 0, sp); q.setFromEuler(e); loc.compose(v.set(lx, ly, lz), q, one); out.multiplyMatrices(base, loc); mesh.setMatrixAt(idx, out); };
      put(parts.wheel, w++, 0, .05, -.34, 0, 0); put(parts.wheel, w++, 0, .05, .34, 0, 0);
      parts.wheel.children; e.set(0, Math.PI / 2, 0);
      put(parts.frame, f++, 0, .15, -.04, .55); put(parts.frame, f++, 0, .1, .14, -.15);
      put(parts.tube, tb++, 0, .3, .0); put(parts.seat, s++, 0, .42, -.2); put(parts.bar, h++, 0, .4, .3);
      if (b.col != null) { c.setHex(b.col); parts.frame.setColorAt(f - 1, c); parts.frame.setColorAt(f - 2, c); parts.tube.setColorAt(tb - 1, c); }
    }
    parts.wheel.count = w; parts.frame.count = f; parts.seat.count = s; parts.tube.count = tb; parts.bar.count = h;
    for (const p of Object.values(parts)) { p.instanceMatrix.needsUpdate = true; if (p.instanceColor) p.instanceColor.needsUpdate = true; }
    if (glowAt) { glow.visible = true; glow.position.set(glowAt.x, .04, glowAt.z); glow.material.opacity = .28 + .12 * Math.sin(t * 5); } else glow.visible = false;
  }
  return { bikes, scatter, nearest, toss, step, draw, make };
}
