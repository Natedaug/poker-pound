/* Player + neighbours: capsule body, emoji face, name tag, speech bubbles. Geometry/materials are shared. */
import * as THREE from 'three';
import { hueOf } from '../core/util.js';
import { state } from '../core/config.js';
import { tickFx, loadOutfits, dress } from './outfits.js';
import { castLook } from '../world/cast.js';
import { addAcc } from './castacc.js';
import { buildRig, rigSeed, pose } from './rig.js';

const geo = { body: null, head: null };
const faceCache = new Map(), labelCache = new Map();
function faceTex(em, col) {
  const hi = state.quality >= 2, key = em + col.getHexString() + (hi ? 'h' : 'l'); if (faceCache.has(key)) return faceCache.get(key);
  const k = hi ? 1 : .5;                                  // perf: phones/low tier draw the face at half size (a quarter of the GPU memory and upload cost; heads are ~40 px on screen)
  const c = document.createElement('canvas'); c.width = 512 * k; c.height = 256 * k; const x = c.getContext('2d'); x.scale(k, k);
  x.fillStyle = '#' + col.getHexString(); x.fillRect(0, 0, 512, 256);
  const g = x.createRadialGradient(128, 110, 10, 128, 128, 150); g.addColorStop(0, '#ffffff30'); g.addColorStop(1, '#00000030'); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  x.font = '120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(em, 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = hi ? 4 : 2; faceCache.set(key, t); return t;
}
function labelTex(s) {
  if (labelCache.has(s)) return labelCache.get(s);
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.font = '700 30px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = Math.min(240, x.measureText(s).width + 26); x.fillStyle = '#0b1410cc'; x.beginPath(); x.roundRect(128 - w / 2, 8, w, 48, 24); x.fill(); x.fillStyle = '#f5ebd0'; x.fillText(s, 128, 33);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; labelCache.set(s, t); return t;
}
const BUILD = { kid: .8, tiny: .84, normal: 1, tall: 1.1, big: 1.12 };
export function makePerson(scene, emoji, name, color, scale = 1) {
  const lk = castLook(name);   // r17: a custom person (story/cast.json) brings their own hair, skin, build, outfit and props
  const r = .2 * scale * (lk && BUILD[lk.build] || 1), g = new THREE.Group(), seed = rigSeed(name), R = buildRig(g, r, color, seed, lk || undefined);
  R.head.material = new THREE.MeshLambertMaterial({ map: faceTex(emoji, new THREE.Color(R.skin)) });
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(name), transparent: true, depthWrite: false })); tag.scale.set(1.1, .275, 1); tag.position.y = r * 5.5;
  g.add(tag); scene.add(g); g.userData = { body: R.body, head: R.head, hair: R.hair, legs: R.legs, arms: R.arms, limbs: R.limbs, setSleeve: R.setSleeve, r, tag, acc: [], walk: 0, ph: (seed % 7) * .9 };
  if (lk) { addAcc(g.userData, lk.acc); if (lk.fit || lk.head || lk.neck) loadOutfits().then(() => dress(g, { fit: lk.fit, head: lk.head, neck: lk.neck, dry: 1 })); }
  return g;
}
export const npcColor = (name) => new THREE.Color().setHSL(hueOf(name), .55, .42);
export function placePerson(o, x, z, face, t, moving, yaw) {
  const u = o.userData, bob = Math.sin(t * (moving ? 12 : 2.2) + x) * (moving ? .04 : 0);
  o.position.set(x, Math.abs(bob), z); o.rotation.y = face * .6 + Math.sin(t * 1.3 + x) * .03; u.head.rotation.y = yaw - o.rotation.y;
  pose(u, t, moving, u.ph); if (u.fx || u.sway) tickFx(o, t);
}
let SAY = null;
export function say(o, text) {
  if (!o) return; if (SAY) SAY.s.removeFromParent();
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.font = '600 30px system-ui,sans-serif';
  const lines = []; let line = ''; String(text).split(' ').forEach((w) => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > 440 && line) { lines.push(line); line = w; } else line = t; }); lines.push(line);
  const h = 24 + lines.length * 38; x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(8, 8, 496, h, 22); x.fill(); x.fillStyle = '#1a1408'; lines.forEach((l, i) => x.fillText(l, 28, 50 + i * 38));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.center.set(.5, 0); s.scale.set(2.4, .75, 1); s.position.y = o.userData.r * 5.9; s.renderOrder = 20; o.add(s);
  SAY = { s, until: performance.now() + Math.min(6500, 2200 + text.length * 55) };
}
export const tickSay = (now) => { if (SAY && now > SAY.until) { SAY.s.removeFromParent(); SAY = null; } };
