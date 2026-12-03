/* Ambient life: birds wheeling overhead by day, fireflies at night, drifting dust motes in sun. Cheap by design: a handful of meshes plus one Points cloud. */
import * as THREE from 'three';
import { state, SCENE } from '../core/config.js';
import { glowTex } from './textures.js';

export function createLife(scene, D) {
  const W = D.w, H = D.h, birds = [], night = !!state.night, q = state.quality;
  const gull = SCENE === 'port' || SCENE === 'bay', wm = new THREE.MeshBasicMaterial({ color: gull ? (night ? 0x8a90b0 : 0xf4f2ee) : night ? 0x202040 : 0x2a2a30, side: THREE.DoubleSide });
  const wing = new THREE.PlaneGeometry(.5, .16); wing.translate(.25, 0, 0);
  if (!night || gull) for (let i = 0; i < (gull ? (q > 1 ? 9 : 5) : q > 1 ? 7 : 4); i++) {
    const g = new THREE.Group(), l = new THREE.Mesh(wing, wm), r = new THREE.Mesh(wing, wm); r.scale.x = -1; g.add(l, r); scene.add(g);
    birds.push({ g, l, r, cx: W * (.2 + Math.random() * .6), cz: H * (.2 + Math.random() * .6), R: 4 + Math.random() * 9, sp: .25 + Math.random() * .25, ph: Math.random() * 6.28, y: gull ? 6 + Math.random() * 5 : 9 + Math.random() * 5 });
    if (gull) g.scale.setScalar(1.25);
  }
  /* fireflies (night) / pollen motes (day) */
  const N = night ? 70 : (state.tier >= 2 ? 36 : 14), pos = new Float32Array(N * 3), seed = []; for (let i = 0; i < N; i++) { seed.push([Math.random() * W, Math.random() * H, Math.random() * 6.28, .5 + Math.random()]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex(), color: night ? 0xd8ff7a : 0xfff4c0, size: night ? .42 : .22, transparent: true, opacity: night ? .95 : .5, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  pts.frustumCulled = false; scene.add(pts);
  return {
    update(t) {
      for (const b of birds) { const a = t * b.sp + b.ph; b.g.position.set(b.cx + Math.cos(a) * b.R, b.y + Math.sin(a * 2) * .6, b.cz + Math.sin(a) * b.R); b.g.rotation.y = -a; const f = Math.sin(t * 9 + b.ph) * .7; b.l.rotation.z = f; b.r.rotation.z = -f; }
      const p = geo.attributes.position.array; for (let i = 0; i < N; i++) { const s = seed[i], a = t * .3 * s[3] + s[2]; p[i * 3] = s[0] + Math.sin(a * 1.3) * 1.4; p[i * 3 + 1] = (night ? .5 : 1.2) + Math.abs(Math.sin(a)) * (night ? 1.6 : 2.4); p[i * 3 + 2] = s[1] + Math.cos(a) * 1.4; }
      geo.attributes.position.needsUpdate = true; pts.material.opacity = night ? .55 + Math.sin(t * 2.3) * .35 : .4;
    },
  };
}
