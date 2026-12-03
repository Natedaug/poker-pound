/* Neon Bay: edge-lit neon on every building, sweeping lighthouse, drifting boats, neon gate (rain comes from world/weather.js). */
import * as THREE from 'three';
import { state } from '../../core/config.js';
import { world } from '../data.js';
import { glowTex, winTex, winEmit } from '../textures.js';
import { GOLD, glowMat } from './shared.js';
import { riverboat } from './riverboat.js';

export function bay(scene, D) {
  const NEON = [0x00f0ff, 0xff2fb0, 0xffe14a, 0x9a6bff], lines = [];
  D.poi.forEach((p, i) => {
    if (!p.tex || p.sp || p.id === 'boat') return; const hh = 3, c = NEON[i % NEON.length], g = new THREE.EdgesGeometry(new THREE.BoxGeometry(p.w + .1, hh + 1.6, p.h + .1));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: c, fog: false })); l.userData.pw = 1; l.position.set(p.x + p.w / 2, (hh + 1.6) / 2, p.y + p.h / 2); scene.add(l);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.userData.pw = 1; gl.scale.set(p.w * 1.7, 2.6, 1); gl.position.set(p.x + p.w / 2, hh + .8, p.y + p.h + .2); scene.add(gl); lines.push(l);
  });
  const arch = new THREE.Group(); arch.position.set(9, 0, 25.2);
  for (const sx of [-2.1, 2.1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3.6, 8), new THREE.MeshBasicMaterial({ color: 0xff2fb0 })); m.position.set(sx, 1.8, 0); arch.add(m); }
  const tor = new THREE.Mesh(new THREE.TorusGeometry(2.1, .07, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: 0x00f0ff })); tor.position.y = 3.6; arch.add(tor); scene.add(arch);
  const lh = new THREE.Group(); lh.position.set(16.2, 0, 22);
  const lt = new THREE.Mesh(new THREE.CylinderGeometry(.5, .9, 11, 12), new THREE.MeshLambertMaterial({ color: 0xf2f0f8 })); lt.position.y = 5.5; lh.add(lt);
  for (const y of [3, 6.5, 9.5]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, .6, 12), new THREE.MeshLambertMaterial({ color: 0xe23b6a })); b.position.y = y; lh.add(b); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.6, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); lamp.position.y = 11.6; lh.add(lamp);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 26, 16, 1, true), glowMat(0xfff0b0, .22)); beam.geometry.translate(0, -13, 0); beam.rotation.z = Math.PI / 2; const bp = new THREE.Group(); bp.position.y = 11.6; bp.add(beam); lh.add(bp); scene.add(lh);
  world.solids.push([15.6, 21.4, 1.2, 1.2]);
  const rb = riverboat(scene, D);
  const boats = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(1.3, .3, .5), new THREE.MeshLambertMaterial({ color: [0xff5a8a, 0x40d0ff, 0xffd24a, 0x9a6bff][i] })); h.position.y = .15; const cab = new THREE.Mesh(new THREE.BoxGeometry(.4, .3, .35), new THREE.MeshLambertMaterial({ color: 0xffffff })); cab.position.set(-.2, .45, 0); const lamp2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff0b0, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); lamp2.scale.setScalar(.9); lamp2.position.set(.55, .6, 0); g.add(h, cab, lamp2); { const [bx, bz] = world.W(14 + (i % 2) * 2.2, 14 + i * 2.2); g.userData = { x: bx, z: bz, ph: i * 1.7 }; } scene.add(g); boats.push(g); }
  return { update(t, dt) { rb.update(t); bp.rotation.y = t * .9; lines.forEach((l, i) => { l.material.opacity = 1; l.visible = Math.sin(t * 6 + i * 3.1) > -.93; }); boats.forEach((b) => { const u = b.userData; b.position.set(u.x + Math.sin(t * .3 + u.ph) * .5, Math.sin(t * 1.6 + u.ph) * .05, u.z + Math.cos(t * .2 + u.ph) * .3); b.rotation.z = Math.sin(t * 1.3 + u.ph) * .05; b.rotation.y = Math.sin(t * .3 + u.ph) * .2; }); } };
}
