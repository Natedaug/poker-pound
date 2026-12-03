/* Carnival Row: a spinning Ferris wheel, striped tent tops, string lights, drifting balloons. */
import * as THREE from 'three';
import { glowTex } from '../textures.js';
import { state } from '../../core/config.js';
import { world } from '../data.js';

export function fair(scene, D) {
  const wheel = new THREE.Group(); wheel.position.set(3.7, 5.2, 20.2); wheel.userData.anchor = ['ferris', 3.7, 20.2];
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.4, .08, 8, 48), new THREE.MeshLambertMaterial({ color: 0xffe08a })); wheel.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .5, 12), new THREE.MeshLambertMaterial({ color: 0xe23b6a })); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  const cars = [], bulbs = [], CC = [0xff5a8a, 0x40d0ff, 0xffd24a, 0x9a6bff, 0x7aff9a, 0xff9a40];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, sp = new THREE.Mesh(new THREE.BoxGeometry(.05, 3.4, .05), new THREE.MeshLambertMaterial({ color: 0xffe08a })); sp.position.set(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0); sp.rotation.z = a + Math.PI / 2; wheel.add(sp);
    const car = new THREE.Mesh(new THREE.BoxGeometry(.7, .55, .6), new THREE.MeshLambertMaterial({ color: CC[i % 6] })); car.userData.a = a; wheel.add(car); cars.push(car);
    const bulb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd27a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); bulb.scale.setScalar(.9); bulb.position.set(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0); wheel.add(bulb); bulbs.push(bulb); }
  const legs = [-1, 1].map((s) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.18, 6, .18), new THREE.MeshLambertMaterial({ color: 0xc23b6a })); l.position.set(3.7 + s * 1.2, 2.6, 20.2); l.userData.anchor = ['ferris', 3.7 + s * 1.2, 20.2]; l.rotation.z = -s * .22; scene.add(l); return l; });
  scene.add(wheel);
  /* balloons */
  const B = 24, bal = new THREE.InstancedMesh(new THREE.SphereGeometry(.3, 10, 8).scale(1, 1.25, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), B), m4 = new THREE.Matrix4(), c = new THREE.Color(), seed = [];
  for (let i = 0; i < B; i++) { seed.push({ x: Math.random() * D.w, z: Math.random() * D.h, y: Math.random() * 6, s: .35 + Math.random() * .5 }); bal.setColorAt(i, c.setHex(CC[i % 6])); }
  scene.add(bal);
  /* midway booths: striped awning, counter, back wall and a floating sign */
  const sign = (txt, col) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(3, 3, 250, 58); g.fillStyle = '#fff'; g.font = '700 30px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (g.measureText(txt).width > 228) g.font = '700 ' + Math.floor(30 * 228 / g.measureText(txt).width) + 'px system-ui,sans-serif'; g.fillText(txt, 128, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  (D.poi || []).filter((p) => /^c:/.test(p.id)).forEach((p, k) => {
    const g = new THREE.Group(), cx = p.x + p.w / 2, cz = p.y + p.h / 2, col = [0xe23b6a, 0x2a9ad0, 0xe8a13c, 0x7a4ad0][k % 4];
    const M = (c) => new THREE.MeshLambertMaterial({ color: c });
    const back = new THREE.Mesh(new THREE.BoxGeometry(p.w, 2.2, .12), M(0x5a3a22)); back.position.set(0, 1.1, -p.h / 2 + .06); g.add(back);
    const ctr = new THREE.Mesh(new THREE.BoxGeometry(p.w, .8, .4), M(col)); ctr.position.set(0, .4, p.h / 2 - .1); g.add(ctr);
    for (let i = 0; i < 8; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(p.w / 8, .08, 1.3), M(i % 2 ? 0xffffff : col)); st.position.set(-p.w / 2 + p.w / 16 + i * p.w / 8, 2.15 - .1, 0); st.rotation.x = .28; g.add(st); }
    for (const s of [-1, 1]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.2, 6), M(0xd8c8a8)); po.position.set(s * (p.w / 2 - .06), 1.1, p.h / 2 - .1); g.add(po); }
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .5), new THREE.MeshBasicMaterial({ map: sign(p.n, '#' + col.toString(16).padStart(6, '0')) })); sp.position.set(0, 2.62, p.h / 2 - .05); g.add(sp);
    g.userData.pw = 1; g.position.set(cx, 0, cz); scene.add(g);
  });
  /* ride API: main.js seats the player in a car and asks where it is */
  const bottomCar = () => { let bi = 0, bd = 9; cars.forEach((c, i) => { const ang = ((c.userData.a + wheel.rotation.z) % 6.283 + 6.283) % 6.283, d = Math.abs(ang - 4.712); if (d < bd) { bd = d; bi = i; } }); return bi; };
  const carPos = (i) => { const a = cars[i].userData.a + wheel.rotation.z; return { x: wheel.position.x + Math.cos(a) * 3.4, y: wheel.position.y + Math.sin(a) * 3.4 - .9, z: wheel.position.z + .25 }; };
  return { wheel: { bottomCar, carPos, get cx() { return wheel.position.x; }, get cy() { return wheel.position.y; }, get cz() { return wheel.position.z; } }, update(t, dt) {
    if (state.night) bulbs.forEach((b, i) => { const k = (t * 1.4 + i / bulbs.length) % 1; b.material.color.setHSL(k, .9, .62); b.scale.setScalar(1.0 + .6 * Math.max(0, Math.sin(t * 5 - i * .9))); });    // night light show: a rainbow chase round the rim
    wheel.rotation.z = t * .25; cars.forEach((car) => { car.rotation.z = -wheel.rotation.z; car.position.set(Math.cos(car.userData.a) * 3.4, Math.sin(car.userData.a) * 3.4 - .45, 0); });
    seed.forEach((b, i) => { b.y += b.s * dt; if (b.y > 9) b.y = 0; m4.makeTranslation(b.x + Math.sin(t * .6 + i) * .6, b.y + .5, b.z); bal.setMatrixAt(i, m4); }); bal.instanceMatrix.needsUpdate = true;
  } };
}
