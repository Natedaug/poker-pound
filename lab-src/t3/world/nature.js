/* Organic touches: wind-swaying grass tufts, wildflowers, bushes, rocks and a ragged forest edge. Instanced, seeded per scene. */
import * as THREE from 'three';
import { state, SCENE } from '../core/config.js';
import { blocked, world } from './data.js';
import { season } from './weather.js';

let seed = 1337; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function buildNature(scene, D) {
  const w = D.w, h = D.h, mg = D.mg || 6, solid = (x, z) => world.solids.some((s) => x > s[0] - .5 && x < s[0] + s[2] + .5 && z > s[1] - .5 && z < s[1] + s[3] + .9);
  const onPath = (x, z) => D.path[Math.floor(z) * w + Math.floor(x)] === 1;
  const SE = season(), ac = SE === 'autumn', win = SE === 'winter';
  const grassC = win ? [0xcfd8dc, 0xe6eef2] : ac ? [0x9a8a3a, 0xb5732a, 0x7d8a3a] : [0x4f9d4a, 0x6bb85a, 0x3f8a46];
  const uT = { value: 0 };
  const sway = (mat, amp) => { mat.onBeforeCompile = (sh) => { sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ph = instanceMatrix[3].x * .9 + instanceMatrix[3].z * .7;\n transformed.x += sin(uT * 1.8 + ph) * ' + amp + ' * max(position.y, 0.);\n transformed.z += cos(uT * 1.4 + ph) * ' + amp * .6 + ' * max(position.y, 0.);\n#endif'); }; return mat; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  const put = (im, i, x, y, z, sc, ry = 0, tilt = 0) => { e.set(tilt, ry, 0); q.setFromEuler(e); m4.compose(v.set(x, y, z), q, s.setScalar(sc)); im.setMatrixAt(i, m4); };

  /* candidate green spots on the map: not path, not under a building, not water */
  const spots = [];
  for (let z = .3; z < h - .3; z += .55) for (let x = .3; x < w - .3; x += .55) { const px = x + (rnd() - .5) * .5, pz = z + (rnd() - .5) * .5; if (!onPath(px, pz) && !blocked(px, pz) && !solid(px, pz)) spots.push([px, pz]); }

  /* grass tufts */
  const G = Math.min(spots.length, 900), grass = new THREE.InstancedMesh(new THREE.ConeGeometry(.07, .42, 4).translate(0, .21, 0), sway(new THREE.MeshLambertMaterial({ color: 0xffffff }), .22), G * 2);
  let gi = 0;
  for (let i = 0; i < G; i++) { const [x, z] = spots[(rnd() * spots.length) | 0]; for (let k = 0; k < 2; k++) { put(grass, gi, x + (rnd() - .5) * .25, 0, z + (rnd() - .5) * .25, .7 + rnd() * .9, rnd() * 6); grass.setColorAt(gi++, c.setHex(grassC[(rnd() * grassC.length) | 0])); } }
  grass.count = gi; grass.frustumCulled = false; scene.add(grass);

  /* wildflowers (not in winter) */
  if (!win) {
    const FC = [0xff6f91, 0xffd166, 0xffffff, 0xb38cff, 0xff9f43], F = Math.min(spots.length, 260), stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(.012, .012, .3, 4).translate(0, .15, 0), sway(new THREE.MeshLambertMaterial({ color: 0x3f8a46 }), .18), F);
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 6, 5).translate(0, .32, 0), sway(new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x222222 }), .18), F);
    for (let i = 0; i < F; i++) { const [x, z] = spots[(rnd() * spots.length) | 0], sc = .8 + rnd() * .7; put(stems, i, x, 0, z, sc); put(heads, i, x, 0, z, sc); heads.setColorAt(i, c.setHex(FC[(rnd() * FC.length) | 0])); }
    scene.add(stems, heads); stems.frustumCulled = heads.frustumCulled = false;
  }

  /* bushes + rocks */
  const B = Math.min(spots.length >> 3, 90), bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.34, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), B), rock = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.22, 0), new THREE.MeshLambertMaterial({ color: 0x8b8f99, flatShading: true }), 40);
  for (let i = 0; i < B; i++) { const [x, z] = spots[(rnd() * spots.length) | 0], sc = .7 + rnd() * 1.1; s.set(sc * 1.2, sc * .8, sc); e.set(0, rnd() * 6, 0); q.setFromEuler(e); m4.compose(v.set(x, .22 * sc, z), q, s); bush.setMatrixAt(i, m4); bush.setColorAt(i, c.setHex(grassC[(rnd() * grassC.length) | 0]).multiplyScalar(.7)); }
  for (let i = 0; i < 40; i++) { const [x, z] = spots[(rnd() * spots.length) | 0], sc = .5 + rnd() * 1.1; s.set(sc * 1.3, sc * .7, sc); e.set(rnd(), rnd() * 6, rnd()); q.setFromEuler(e); m4.compose(v.set(x, .08, z), q, s); rock.setMatrixAt(i, m4); }
  bush.castShadow = rock.castShadow = true; scene.add(bush, rock);

  /* ragged forest edge: conifers + round trees in the margin, denser toward the outside, so the town sits in woods */
  const T = 150, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.09, .13, .8, 5).translate(0, .4, 0), new THREE.MeshLambertMaterial({ color: 0x5a3b26 }), T), crown = new THREE.InstancedMesh(new THREE.ConeGeometry(.6, 1.7, 6).translate(0, 1.5, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), T);
  const FOR = win ? [0xdfe9ee, 0xc5d6dd] : ac ? [0xb5651d, 0x6b8a3a, 0xd08a2a] : [0x2a6b3d, 0x347a47, 0x225c35];
  let ti = SCENE === 'port' ? T : 0;                   // port: sea all around, no forest
  while (ti < T) { const x = -mg + rnd() * (w + 2 * mg), z = -mg + rnd() * (h + 2 * mg), edge = Math.min(x, z, w - x, h - z); if (edge > -1.4 || edge < -mg + .4 || rnd() > Math.min(1, (-edge - 1) / 3)) continue; const sc = .7 + rnd() * .9; put(trunk, ti, x, 0, z, sc); put(crown, ti, x, 0, z, sc, rnd() * 6, (rnd() - .5) * .14); crown.setColorAt(ti, c.setHex(FOR[(rnd() * FOR.length) | 0])); ti++; }
  trunk.castShadow = crown.castShadow = true; scene.add(trunk, crown);
  return { update(t) { uT.value = t; } };
}
