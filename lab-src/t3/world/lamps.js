import { glowTex } from './textures.js';
/* Street lamps: instanced poles, glowing bulbs and ground light pools; a few real point lights near the player (high quality, night). */
import * as THREE from 'three';
import { state } from '../core/config.js';

export function buildLamps(scene, D) {
  const L = D.lamps, n = L.length, night = state.lit;
  if (!n) return { update() {} };
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .05, 1.05, 6), new THREE.MeshLambertMaterial({ color: 0x2a2a30 }), n);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 10, 8), new THREE.MeshBasicMaterial({ color: night ? 0xffe6a8 : 0xd9cba0 }), n);
  L.forEach((l, i) => { m4.compose(v.set(l[0], .52, l[1]), q0, one); poles.setMatrixAt(i, m4); m4.compose(v.set(l[0], 1.08, l[1]), q0, one); bulbs.setMatrixAt(i, m4); });
  poles.castShadow = true; scene.add(poles, bulbs);
  if (night) {
    const pools = new THREE.InstancedMesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xffc060, transparent: true, opacity: .75 * state.litK, depthWrite: false, blending: THREE.AdditiveBlending }), n);
    L.forEach((l, i) => { m4.compose(v.set(l[0], .03, l[1]), q1, one); pools.setMatrixAt(i, m4); }); scene.add(pools);
  }
  const lights = [];
  if (night) for (let i = 0; i < 3; i++) { const pl = new THREE.PointLight(0xffc878, 0, 6.5, 1.6); scene.add(pl); lights.push(pl); }
  return {
    update(px, pz) {
      if (!lights.length) return;
      if (state.quality < 2) { lights.forEach((l) => { l.intensity = 0; }); return; }
      const near = L.map((l) => ({ l, d: Math.hypot(l[0] - px, l[1] - pz) })).sort((a, b) => a.d - b.d);
      lights.forEach((pl, i) => { const q = near[i]; if (q) { pl.position.set(q.l[0], 1.1, q.l[1]); pl.intensity = 2.6 * state.litK; } else pl.intensity = 0; });
    },
  };
}
