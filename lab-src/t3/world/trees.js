/* Trees / palms / cacti as InstancedMesh: 4 draw calls for the whole forest. */
import * as THREE from 'three';
import { rnd } from '../core/util.js';

export function buildTrees(scene, D, { autumn = false } = {}) {
  const conifers = [], palms = [], cacti = [], rounds = [];
  D.trees.forEach((t, i) => { const o = { x: t[0] + .5, z: t[1] + .5, i }; (t[2] === 'p' ? palms : t[2] === 'c' ? cacti : (i % 3 === 1 ? rounds : conifers)).push(o); });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  const palette = autumn ? [0xb5651d, 0xd08a2a, 0x9a4a1a] : [0x2f7a46, 0x3f9150, 0x2a6b3d];
  const inst = (geo, mat, list, place, color) => {
    if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((o, k) => { place(o, k, im); if (color) { c.setHex(color(o)); im.setColorAt(k, c); } });
    im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; scene.add(im);
  };
  const put = (im, k, x, y, z, ry, sx, sy, sz) => { e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); s.set(sx, sy, sz); m4.compose(v, q, s); im.setMatrixAt(k, m4); };
  const trunkM = new THREE.MeshLambertMaterial({ color: 0x4d3220 }), leafM = new THREE.MeshLambertMaterial({ flatShading: true });
  /* wind: leaves lean and flutter in the vertex shader, phase taken from each instance's position (no per-frame JS) */
  const wind = { value: 0 }; scene.userData.treeWind = wind;
  const sway = (m, amp) => { m.onBeforeCompile = (sh) => { sh.uniforms.uWind = wind; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .5; float h = max(position.y + .3, 0.);\ntransformed.x += sin(uWind * 1.6 + ph) * ${amp.toFixed(3)} * h; transformed.z += cos(uWind * 1.2 + ph * 1.3) * ${amp.toFixed(3)} * .6 * h;\n#endif`); }; };
  sway(leafM, .05);
  inst(new THREE.CylinderGeometry(.05, .09, .5, 6), trunkM, conifers, (o, k, im) => { const sc = 1 + rnd(o.i, 3) * .35; put(im, k, o.x, .25 * sc, o.z, 0, sc, sc, sc); });
  [[.4, .62, .9], [.9, .5, .74], [1.35, .38, .55]].forEach(([y, r, h], layer) => {
    inst(new THREE.ConeGeometry(1, 1, 8), leafM, conifers, (o, k, im) => { const sc = 1 + rnd(o.i, 3) * .35, sw = .9 + rnd(o.i, 1) * .35; put(im, k, o.x, (y + h * .5 - .02) * sc, o.z, rnd(o.i, 2) * 6, r * sw * sc, h * sc, r * sw * sc); }, (o) => palette[(o.i + layer) % 3]);
  });
  /* round broadleaf trees: trunk + three overlapping blobs, each tinted per tree */
  const roundM = new THREE.MeshLambertMaterial({ flatShading: true }); sway(roundM, .04);
  inst(new THREE.CylinderGeometry(.06, .1, .8, 6), trunkM, rounds, (o, k, im) => { const sc = 1 + rnd(o.i, 3) * .3; put(im, k, o.x, .4 * sc, o.z, 0, sc, sc, sc); });
  [[0, .95, 0, .52], [.26, .75, .12, .38], [-.22, .8, -.14, .36]].forEach(([dx, y, dz, r]) => inst(new THREE.IcosahedronGeometry(1, 1), roundM, rounds, (o, k, im) => { const sc = 1 + rnd(o.i, 3) * .3; put(im, k, o.x + dx * sc, y * sc, o.z + dz * sc, rnd(o.i, 2) * 6, r * sc, r * sc * .9, r * sc); }, (o) => (autumn ? [0xd8932a, 0xc2562a, 0xe0b040] : [0x5aa65a, 0x7cbc5a, 0x4a9a5a])[(o.i >> 1) % 3]));
  inst(new THREE.CylinderGeometry(.05, .09, 1.3, 6), new THREE.MeshLambertMaterial({ color: 0x8a6a44 }), palms, (o, k, im) => put(im, k, o.x, .65, o.z, 0, 1, 1, 1));
  inst(new THREE.ConeGeometry(.5, 1.4, 5), (() => { const m = new THREE.MeshLambertMaterial({ color: 0x2f9a4a, flatShading: true }); sway(m, .06); return m; })(), palms, (o, k, im) => put(im, k, o.x, 1.5, o.z, rnd(o.i, 2) * 6, 1.2, .8, 1.2));
  inst(new THREE.CapsuleGeometry(.1, .6, 4, 8), new THREE.MeshLambertMaterial({ color: 0x3a8a4a }), cacti, (o, k, im) => put(im, k, o.x, .45, o.z, 0, 1, 1 + rnd(o.i, 4) * .5, 1));
}
