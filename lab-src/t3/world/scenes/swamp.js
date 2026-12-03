/* The swamp: drifting mist, blinking fireflies, glowing eyes, hanging lanterns, giant cypress ring. */
import * as THREE from 'three';
import { state } from '../../core/config.js';
import { world } from '../data.js';
import { glowTex, winTex, winEmit } from '../textures.js';
import { GOLD, glowMat } from './shared.js';

export function swamp(scene, D) {
  const N = 70, g = new THREE.BufferGeometry(), pa = new Float32Array(N * 3), fl = []; g.setAttribute('position', new THREE.BufferAttribute(pa, 3));
  for (let i = 0; i < N; i++) fl.push({ x: Math.random() * D.w, y: .3 + Math.random() * 2, z: Math.random() * D.h, ph: Math.random() * 6 });
  const ff = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xd8ff6a, map: glowTex(), size: 9, sizeAttenuation: false, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); ff.frustumCulled = false; scene.add(ff);
  const E = 7, eg = new THREE.BufferGeometry(), ea = new Float32Array(E * 6), eyes = []; eg.setAttribute('position', new THREE.BufferAttribute(ea, 3));
  for (let i = 0; i < E; i++) eyes.push({ x: -2 + Math.random() * (D.w + 4), z: -3 + Math.random() * 3 + (i % 2 ? D.h : 0), t: Math.random() * 6 });
  const ep = new THREE.Points(eg, new THREE.PointsMaterial({ color: 0xffe14a, map: glowTex(), size: 7, sizeAttenuation: false, transparent: true, opacity: .7, depthWrite: false, fog: false })); ep.frustumCulled = false; scene.add(ep);
  const mist = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xb8d8c0, transparent: true, opacity: .22, depthWrite: false, fog: false })); m.userData.pw = 1; m.rotation.x = -Math.PI / 2; m.position.set(Math.random() * D.w, .35 + Math.random() * .3, Math.random() * D.h); m.userData = { pw: 1, s: .12 + Math.random() * .2 }; scene.add(m); mist.push(m); }
  for (const [x, z] of [[3.1, 8.6], [10.1, 8.6], [4.4, 3.4]]) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffc860, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.setScalar(2.2); gl.position.set(x, 1.7, z); gl.userData.anchor = ['shack', x, z]; scene.add(gl); const rope = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, 1.2, 4), new THREE.MeshBasicMaterial({ color: 0x222222 })); rope.position.set(x, 2.3, z); rope.userData.anchor = ['shack', x, z]; scene.add(rope); }
  const T = 28, tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.35, .6, 9, 8).translate(0, 4.5, 0), new THREE.MeshLambertMaterial({ color: 0x3a2e22 }), T), cr = new THREE.InstancedMesh(new THREE.SphereGeometry(2.2, 8, 6).translate(0, 9, 0), new THREE.MeshLambertMaterial({ color: 0x2a5a3a, flatShading: true }), T), m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  for (let i = 0; i < T; i++) { const a = i / T * 6.283 + Math.random() * .2; if (Math.sin(a) > .35) { m4.compose(v.set(0, -50, 0), q, s.setScalar(.01)); tr.setMatrixAt(i, m4); cr.setMatrixAt(i, m4); continue; } const k = 4.2 + Math.random() * 3, x = D.w / 2 + Math.cos(a) * (D.w / 2 + k) * 1.12, z = D.h / 2 + Math.sin(a) * (D.h / 2 + k) * 1.12, sc = .7 + Math.random() * .6; m4.compose(v.set(x, 0, z), q, s.setScalar(sc)); tr.setMatrixAt(i, m4); cr.setMatrixAt(i, m4); }
  scene.add(tr, cr);
  { const sp = D.poi.find((q) => q.id === 'shack'); if (sp) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffc860, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.set(6.5, 4.2, 1); gl.position.set(sp.x + sp.w / 2, 1.6, sp.y + sp.h + .4); scene.add(gl); } }   // a warm light at the shack door: a visible destination in the haze
  return { update(t, dt) { fl.forEach((f, i) => { pa.set([f.x + Math.sin(t * .5 + f.ph) * .8, f.y + Math.sin(t * 1.3 + f.ph) * .25, f.z + Math.cos(t * .4 + f.ph) * .8], i * 3); }); g.attributes.position.needsUpdate = true; ff.material.opacity = .55 + .4 * Math.abs(Math.sin(t * 1.7));
    eyes.forEach((e, i) => { const on = Math.sin(t * .7 + e.t) > .2; const y = on ? .8 : -9; ea.set([e.x - .18, y, e.z, e.x + .18, y, e.z], i * 6); }); eg.attributes.position.needsUpdate = true;
    mist.forEach((m) => { m.position.x += m.userData.s * dt; if (m.position.x > D.w + 5) m.position.x = -5; }); } };
}
