/* Sovereign City (fifth town): red carpet, gold colonnade, grand fountain + spinning crown, domed Grand Casino with towers, skyscrapers, searchlights, beacon, fireworks. */
import * as THREE from 'three';
import { state } from '../../core/config.js';
import { world } from '../data.js';
import { glowTex, winTex, winEmit } from '../textures.js';
import { GOLD, glowMat } from './shared.js';

export function sovereign(scene, D, { fx }) {
  const cx = 9, blink = [], K = world.k, FC = world.W(cx, 15);
  /* red carpet with gold borders, from the city gate to the Grand Casino */
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 22 * K), new THREE.MeshLambertMaterial({ color: 0xa3141f })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(cx, .025, 18.2); scene.add(carpet);
  for (const sx of [-.95, .95]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(.12, 22 * K), new THREE.MeshBasicMaterial({ color: 0xffc83a })); t.rotation.x = -Math.PI / 2; t.position.set(cx + sx, .03, 18.2); scene.add(t); }
  /* gold colonnade down the avenue, with glowing orbs and banners */
  const cols = [], orb = new THREE.SphereGeometry(.2, 12, 10), pil = new THREE.CylinderGeometry(.16, .22, 2.4, 10);
  const orbM = new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), flagM = new THREE.MeshLambertMaterial({ color: 0xb3121f, side: THREE.DoubleSide });
  for (const z of [8.5, 10.5, 19.5, 21.5, 23.5, 25.5, 27.5]) for (const x of [6.7, 11.3]) {
    const p = new THREE.Mesh(pil, GOLD); p.position.set(x, 1.2, z); p.castShadow = true;
    const o = new THREE.Mesh(orb, orbM); o.position.set(x, 2.65, z);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.5, .95), flagM); f.position.set(x + (x < cx ? .3 : -.3), 1.7, z); f.rotation.y = Math.PI / 2;
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd070, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(1.8); gl.position.copy(o.position);
    scene.add(p, o, f, gl); cols.push(f);
  }
  /* grand fountain at the crossroads: three gold basins, water jets, a spinning crown on a pedestal */
  const F = new THREE.Group(); F.position.set(cx, 0, 15);
  [[1.35, .28, .14], [.85, .28, .55], [.42, .3, .98]].forEach(([r, h, y]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 28), GOLD); b.position.y = y; b.castShadow = true; F.add(b); const w = new THREE.Mesh(new THREE.CircleGeometry(r * .94, 28), new THREE.MeshBasicMaterial({ color: 0x66d6ff, transparent: true, opacity: .75, fog: false })); w.rotation.x = -Math.PI / 2; w.position.y = y + h / 2 + .01; F.add(w); });
  const crown = new THREE.Group(); crown.position.y = 2.4;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.45, .1, 8, 24), GOLD); ring.rotation.x = Math.PI / 2; crown.add(ring);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, sp = new THREE.Mesh(new THREE.ConeGeometry(.1, .5, 6), GOLD); sp.position.set(Math.cos(a) * .45, .3, Math.sin(a) * .45); crown.add(sp); const g = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff4d6d, 0x6fe0ff, 0x9bff7a][i % 3] })); g.position.set(Math.cos(a) * .45, .6, Math.sin(a) * .45); crown.add(g); }
  F.add(crown); scene.add(F);
  const spot = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.5, 7, 16, 1, true), glowMat(0xffe39a, .16)); spot.position.set(cx, 3.5, 15); scene.add(spot);
  world.solids.push([cx - 1.25, 13.75, 2.5, 2.5]);
  const J = 90, jg = new THREE.BufferGeometry(), jp = new Float32Array(J * 3), jv = []; jg.setAttribute('position', new THREE.BufferAttribute(jp, 3));
  for (let i = 0; i < J; i++) { const a = Math.random() * 6.283; jv.push({ a, s: .5 + Math.random() * .9, t: Math.random() * 2 }); }
  scene.add(new THREE.Points(jg, new THREE.PointsMaterial({ color: 0xbff0ff, map: glowTex(), size: 6, sizeAttenuation: false, transparent: true, opacity: .6, fog: false, depthWrite: false })));
  /* Grand Casino: gold dome, spire, four corner towers, sky beacon */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 24, 14, 0, 6.283, 0, 1.6), GOLD); dome.position.set(cx, 5.2, 4.3); dome.castShadow = true;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(.4, 9, 8), GOLD); spire.position.set(cx, 11.4, 4.3);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); tip.position.set(cx, 16.2, 4.3);
  const an = (...os) => os.forEach((o) => { o.userData.anchor = ['grand', o.position.x, o.position.z]; });   // the casino's crown follows the building, not the street grid
  an(dome, spire, tip); scene.add(dome, spire, tip);
  for (const [x, z] of [[4.4, 2.2], [13.6, 2.2], [4.4, 6.9], [13.6, 6.9]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.45, .7, 19, 12), new THREE.MeshLambertMaterial({ color: 0xe8d8b0 })); t.position.set(x, 9.5, z); t.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .25, 12), GOLD); band.position.set(x, 13, z); const band2 = band.clone(); band2.position.y = 7;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.8, 2.6, 12), GOLD); cap.position.set(x, 20.3, z); an(t, cap, band, band2); scene.add(t, cap, band, band2);
    const lit = new THREE.Mesh(new THREE.SphereGeometry(.26, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe9a0 })); lit.position.set(x, 21.9, z); an(lit); scene.add(lit);
    const lg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd070, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); lg.scale.setScalar(3.2); lg.position.copy(lit.position); an(lg); scene.add(lg);
  }
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.12, .5, 70, 10, 1, true), glowMat(0xffe39a, .35)); beacon.position.set(cx, 35 + 16, 4.3); an(beacon); scene.add(beacon);   // visible from anywhere on the map
  const beams = []; for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .7, 40, 8, 1, true), glowMat(i % 2 ? 0xff9ad0 : 0x9ad8ff, .24)); b.geometry.translate(0, 20, 0); b.position.set(cx + (i - 1.5) * 1.6, 16.5, 4.3); an(b); scene.add(b); beams.push(b); }
  /* gilded skyscrapers framing the city: tall silhouettes that read from across the map and from a jetpack */
  [[1.2, 11, 2.2, 15], [16.8, 11, 2.2, 13], [1.2, 16.4, 2.2, 18], [16.8, 16.4, 2.2, 16], [1.2, 28.4, 2.2, 12], [16.8, 28.4, 2.2, 14]].forEach(([x, z, w, h], i) => {
    const cols = 4, floors = Math.round(h / 1.1), wt = new THREE.MeshLambertMaterial({ map: winTex(cols, floors), emissive: 0xffd28a, emissiveMap: winEmit(cols, floors), emissiveIntensity: state.night ? 1.2 : .15, color: state.night ? 0x8088b8 : 0xffffff });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), wt); b.position.set(x, h / 2, z); b.castShadow = true;
    const top = new THREE.Mesh(new THREE.ConeGeometry(w * .75, 2.4, 4), GOLD); top.rotation.y = Math.PI / 4; top.position.set(x, h + 1.2, z);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, 3, 6), GOLD); ant.position.set(x, h + 3.5, z);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b3b })); bl.position.set(x, h + 5, z);
    scene.add(b, top, ant, bl); world.solids.push([x - w / 2, z - w / 2, w, w]); blink.push(bl);
  });
  /* floating gold sparkles over the plaza */
  const SP = 140, sg = new THREE.BufferGeometry(), sa = new Float32Array(SP * 3), ss = []; sg.setAttribute('position', new THREE.BufferAttribute(sa, 3));
  for (let i = 0; i < SP; i++) { const [sx2, sz2] = world.W(2 + Math.random() * 14, 6 + Math.random() * 22); ss.push({ x: sx2, y: Math.random() * 6, z: sz2, s: .2 + Math.random() * .5 }); }
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffe08a, map: glowTex(), size: 6, sizeAttenuation: false, transparent: true, opacity: .6, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })));
  let fw = 1.5;
  return {
    update(t, dt) {
      blink.forEach((b, i) => { b.visible = Math.sin(t * 3 + i) > -.2; }); crown.rotation.y = t * 1.2; crown.position.y = 2.4 + Math.sin(t * 2) * .06; beacon.material.opacity = .28 + .1 * Math.sin(t * 2.2);
      beams.forEach((b, i) => { b.rotation.z = Math.sin(t * .6 + i * 1.7) * .55; b.rotation.x = Math.cos(t * .5 + i * 2.1) * .55; });
      cols.forEach((f, i) => { f.rotation.z = Math.sin(t * 2 + i) * .08; });
      jv.forEach((j, i) => { j.t += dt * j.s; if (j.t > 2) j.t -= 2; const k = j.t, r = .15 + k * .5, y = 1.2 + (1.1 * k - .55 * k * k) * 1.3; jp.set([FC[0] + Math.cos(j.a) * r, y, FC[1] + Math.sin(j.a) * r], i * 3); }); jg.attributes.position.needsUpdate = true;
      ss.forEach((p, i) => { p.y += p.s * dt; if (p.y > 6.5) p.y = 0; sa.set([p.x + Math.sin(t + i) * .3, p.y, p.z], i * 3); }); sg.attributes.position.needsUpdate = true;
      fw -= dt; if (fw <= 0) { fw = 1.4 + Math.random() * 1.8; { const [bx, bz] = world.W(2 + Math.random() * 14, 2 + Math.random() * 10); fx.burst(bx, 9 + Math.random() * 5, bz, 3.2); }; }
    },
  };
}
