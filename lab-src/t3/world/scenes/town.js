/* Poker Town extras: the Mini Golf course in the east plaza (green mat, windmill, flag, bunting, sign). The game itself lives in game/minigolf/. */
import * as THREE from 'three';
import { glowTex } from '../textures.js';

function sign(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#1f6b3a'; g.beginPath(); g.roundRect(4, 4, 504, 120, 24); g.fill(); g.strokeStyle = '#ffd978'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#fff3c4'; g.font = '800 64px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function townExtras(scene, D) {
  const w = 6, d = 3.6, mp = (D && D.poi || []).find((q) => q.id === 'minigolf'), cx = mp ? mp.x + mp.w / 2 + .5 : 22.3, cz = mp ? mp.y + mp.h - 2.9 : 10.9;   // r13: built relative to its entry post so it follows the spread layout
  const mat = new THREE.Mesh(new THREE.BoxGeometry(w, .08, d), new THREE.MeshLambertMaterial({ color: 0x3aa35a })); mat.position.set(cx, .05, cz); mat.receiveShadow = true; scene.add(mat);
  const wood = new THREE.MeshLambertMaterial({ color: 0x9a5f34 });
  [[0, -d / 2, w + .3, .22], [0, d / 2, w + .3, .22]].forEach(([x, z, ww, dd]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(ww, .3, dd), wood); b.position.set(cx + x, .15, cz + z); b.castShadow = true; scene.add(b); });
  [[-w / 2, 0], [w / 2, 0]].forEach(([x]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.22, .3, d), wood); b.position.set(cx + x, .15, cz); scene.add(b); });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.22, 16), new THREE.MeshBasicMaterial({ color: 0x05080a })); hole.rotation.x = -Math.PI / 2; hole.position.set(cx + 2.2, .1, cz); scene.add(hole);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.5, 6), new THREE.MeshLambertMaterial({ color: 0xffffff })); pole.position.set(cx + 2.2, .8, cz); scene.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(.6, .4), new THREE.MeshBasicMaterial({ color: 0xff3b5c, side: THREE.DoubleSide })); flag.position.set(cx + 2.5, 1.35, cz); scene.add(flag);
  const mill = new THREE.Group(); mill.position.set(cx - .4, 0, cz - .3);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, 1.6, 8), new THREE.MeshLambertMaterial({ color: 0xf5ebd0 })); tower.position.y = .85; tower.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(.5, .5, 8), new THREE.MeshLambertMaterial({ color: 0xc23b3b })); roof.position.y = 1.9;
  const blades = new THREE.Group(); blades.position.set(0, 1.5, .5);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.14, 1.3, .04), new THREE.MeshLambertMaterial({ color: 0xffffff })); b.rotation.z = i * Math.PI / 2; b.position.set(0, 0, 0); const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2; b.rotation.z = 0; b.position.y = .65; arm.add(b); blades.add(arm); }
  mill.add(tower, roof, blades); scene.add(mill);
  const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: sign('⛳ MINI GOLF'), transparent: true })); sg.scale.set(2.6, .65, 1); sg.position.set(cx, 2.3, cz + d / 2 + .1); scene.add(sg);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x9bff9b, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(8, 5, 1); gl.position.set(cx, .5, cz); scene.add(gl);
  return { update(t) { blades.rotation.z = t * 1.2; flag.rotation.y = Math.sin(t * 3) * .25; } };
}
