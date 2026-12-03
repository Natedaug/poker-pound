/* Pip and Pop's Postcard Tour: one stamp post per town (the POI id 'stamp' from world/pois.js).
   Walk up and tap Enter: the game page decides if the stamp is earned (it needs that town's Naite shrine first) and answers with a 'stamped' message.
   The post shows three states: locked (visit the shrine first), ready (gold, pulsing) and stamped (green). */
import * as THREE from 'three';
import { glowTex } from './textures.js';

const LOOK = { lock: ['#6a4a8a', 'STAMP POST'], ready: ['#c8902a', 'STAMP HERE!'], done: ['#2a8a4a', 'STAMPED'] };

export function buildStamps(scene, D) {
  const p = (D.poi || []).find((q) => q.id === 'stamp'); if (!p) return { update() {}, set() {}, poi: null };
  const g = new THREE.Group(), cx = p.x + p.w / 2, cz = p.y + p.h / 2, M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 1.7, 8), M(0x7a4a22)); post.position.y = .85; g.add(post);
  const box = new THREE.Mesh(new THREE.BoxGeometry(.56, .34, .34), M(0x2a6ad0)); box.position.set(0, 1.28, .12); g.add(box);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .56, 10, 1, false, 0, Math.PI), M(0x2a6ad0)); lid.rotation.z = Math.PI / 2; lid.rotation.y = Math.PI / 2; lid.position.set(0, 1.45, .12); g.add(lid);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(.05, .3, .18), M(0xe23b6a)); flag.position.set(.31, 1.4, .12); g.add(flag);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const c2 = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .79), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); sign.position.set(0, 2.25, .06); g.add(sign);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); glow.scale.setScalar(2.2); glow.position.set(0, 1.9, .2); g.add(glow);
  let mode = 'lock', k = 0;
  const paint = () => { const [col, label] = LOOK[mode]; c2.clearRect(0, 0, 256, 96); c2.fillStyle = col; c2.beginPath(); c2.roundRect ? c2.roundRect(4, 4, 248, 88, 16) : c2.rect(4, 4, 248, 88); c2.fill(); c2.strokeStyle = '#fff'; c2.lineWidth = 4; c2.stroke();
    c2.fillStyle = '#fff'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.font = '30px serif'; c2.fillText(mode === 'done' ? '✅' : '📮', 40, 50); c2.font = '700 26px system-ui,sans-serif'; c2.fillText(label, 150, 50); tex.needsUpdate = true; };
  paint(); g.position.set(cx, 0, cz); scene.add(g);
  return { poi: p, set(m) { if (m !== mode && LOOK[m]) { mode = m; paint(); } },
    update(t) { k = t; glow.material.opacity = mode === 'ready' ? .55 + .35 * Math.sin(t * 4) : 0; flag.rotation.z = mode === 'ready' ? Math.sin(t * 6) * .25 : 0; sign.position.y = 2.25 + Math.sin(t * 1.5) * .03; } };
}
