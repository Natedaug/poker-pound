/* Character rig v2: a jointed chibi figure (legs with shoes, torso, arms with hands, head with hair) that keeps the original contract
   (userData.body / userData.head / userData.r) so outfits, hats and speech bubbles still attach. Geometry and materials are shared.
   Proportions in units of r: feet 0, hip 1.0, torso centre 1.95, head centre 3.75 (radius .95). */
import * as THREE from 'three';
import { hueOf } from '../core/util.js';
import { bakeGeometry, bakeObject } from './bake.js';

const SKIN = ['#f6d5b5', '#ecc196', '#d19a6c', '#a8744a', '#7a4f31', '#f3c9a5'];
const HAIR = ['#1c1410', '#3b2414', '#6a4423', '#a8742e', '#d8b45a', '#8a2b1e', '#c9c9d4', '#2c2c3c'];
const PANTS = ['#2c3345', '#4a3b2a', '#3a4a3a', '#5a4a7a', '#2a2a2a', '#6b5a3a'];
const STYLES = ['short', 'bun', 'spiky', 'long', 'curly', 'bald', 'short', 'parted'];

const G = {};
const geo = () => G.body ? G : Object.assign(G, {
  body: new THREE.CapsuleGeometry(.85, .9, 6, 14), head: new THREE.SphereGeometry(.95, 22, 16),
  leg: new THREE.CapsuleGeometry(.3, .45, 4, 8), arm: new THREE.CapsuleGeometry(.23, .5, 4, 8), hand: new THREE.SphereGeometry(.27, 10, 8),
  shoe: new THREE.SphereGeometry(.4, 10, 8), cap: new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * .47),
  ball: new THREE.SphereGeometry(1, 10, 8), cone: new THREE.ConeGeometry(.22, .6, 6), box: new THREE.BoxGeometry(1, 1, 1),
});
const MC = new Map();
const LIMB_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshLambertMaterial({ color: c, ...o })); return MC.get(k); };
const mesh = (g, m, x = 0, y = 0, z = 0, s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = true; return o; };

const HG = new Map();       // style -> merged hair geometry (shared by every head with that style; the colour comes from the shared material)
function hair(style, col) {
  const g = geo(), m = mat(col);
  if (style === 'bald') return new THREE.Group();
  let geom = HG.get(style);
  if (!geom) {
    const grp = new THREE.Group(), M0 = m;                // temporary pieces, merged once per style; their transforms are baked into the geometry
    const cap = mesh(g.cap, M0, 0, .06, -.04, [1.03, 1.03, 1.03]); cap.rotation.x = -.5; grp.add(cap);        // tilted back so the forehead and face stay clear
    if (style === 'bun') grp.add(mesh(g.ball, M0, 0, 1.05, -.5, [.34, .34, .34]));
    if (style === 'spiky') for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = mesh(g.cone, M0, Math.sin(a) * .55, .98 - Math.abs(Math.cos(a)) * .1, Math.cos(a) * .55 - .25); c.rotation.set(Math.cos(a) * .6, 0, -Math.sin(a) * .6); c.scale.setScalar(1.15); grp.add(c); }
    if (style === 'long') { grp.add(mesh(g.box, M0, 0, -.35, -.78, [1.5, 1.6, .38])); }
    if (style === 'curly') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; grp.add(mesh(g.ball, M0, Math.sin(a) * .78, .62 + (i % 2) * .22, Math.cos(a) * .78 - .2, [.3, .3, .3])); }
    if (style === 'parted') grp.add(mesh(g.box, M0, .38, .78, .55, [.7, .12, .55]));
    HG.set(style, geom = bakeObject(grp));
  }
  const h = new THREE.Mesh(geom, m); h.castShadow = true; return h;
}

/** build the rig inside group `g` (already at origin); returns the parts used by animation */
export function buildRig(g, r, color, seed, ov = {}) {   // ov (cast look): { skin: index|hex, hair: hex, hairStyle }
  const k = geo(), skin = ov.skin != null ? (typeof ov.skin === 'number' ? SKIN[ov.skin] || SKIN[0] : ov.skin) : SKIN[seed % SKIN.length], hc = ov.hair || HAIR[(seed >> 3) % HAIR.length], pc = PANTS[(seed >> 5) % PANTS.length], st = ov.hairStyle || STYLES[(seed >> 2) % STYLES.length];
  const body = new THREE.Mesh(k.body, new THREE.MeshLambertMaterial({ color })); body.scale.set(r, r * .8, r); body.position.y = r * 1.95; body.castShadow = true;
  /* legs and arms: four bones driving ONE skinned mesh (was 8 meshes). The bones keep the old contract (u.legs[i] / u.arms[i] with .rotation), geometry and colours are baked at the rest pose. */
  const bones = [], parts = [], mk = (pos, s, rot) => { const b = new THREE.Bone(); b.position.set(...pos); if (rot) b.rotation.z = rot; g.add(b); bones.push(b); return b; };
  const legs = [-1, 1].map((s) => mk([s * .36 * r, r * 1.05, 0]));
  const arms = [-1, 1].map((s) => mk([s * 1.0 * r, r * 2.75, 0], s, -s * .1));
  g.updateMatrixWorld(true);
  const part = (geo, bi, x, y, z, sx, sy, sz, col) => parts.push({ geo, bone: bi, color: new THREE.Color(col), matrix: new THREE.Matrix4().multiplyMatrices(bones[bi].matrix, new THREE.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z)) });
  legs.forEach((_, i) => { part(k.leg, i, 0, -.55 * r, 0, r, r, r, pc); part(k.shoe, i, 0, -.98 * r, .12 * r, r, r * .5, r * 1.25, '#2a1d14'); });
  const sleeve = [];
  arms.forEach((_, i) => { part(k.arm, 2 + i, 0, -.5 * r, 0, r, r, r, color); sleeve.push(parts[parts.length - 1]); part(k.hand, 2 + i, 0, -1.0 * r, 0, r, r, r, skin); });
  const lg = bakeGeometry(parts, { colors: true, skin: true });
  lg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, r * 2.2, 0), r * 3.4); lg.boundingBox = new THREE.Box3(new THREE.Vector3(-r * 2.4, -r * .2, -r * 2.4), new THREE.Vector3(r * 2.4, r * 4.2, r * 2.4));
  const limbs = new THREE.SkinnedMesh(lg, LIMB_MAT); limbs.castShadow = true; limbs.boundingSphere = lg.boundingSphere.clone(); limbs.boundingBox = lg.boundingBox.clone(); g.add(limbs); limbs.bind(new THREE.Skeleton(bones));
  const setSleeve = (c) => { const ca = lg.attributes.color; for (const p of sleeve) for (let i = p.start; i < p.start + p.count; i++) ca.setXYZ(i, c.r, c.g, c.b); ca.needsUpdate = true; };
  const head = new THREE.Mesh(k.head, null); head.scale.setScalar(r); head.position.y = r * 3.75; head.castShadow = true;
  const hr = hair(st, hc); head.add(hr);
  g.add(body, head);
  return { body, head, legs, arms, hair: hr, skin, style: st, limbs, setSleeve };
}
export const rigSeed = (name) => Math.floor(hueOf(String(name)) * 360 * 7 + String(name).length * 13);

/** drive limbs: walk cycle when moving, gentle breathing and arm sway when idle */
export function pose(u, t, moving, ph) {
  u.walk += ((moving ? 1 : 0) - u.walk) * .22; const w = u.walk, s = Math.sin(t * 12 + ph) * .85 * w;
  u.legs[0].rotation.x = s; u.legs[1].rotation.x = -s; u.arms[0].rotation.x = -s * .8; u.arms[1].rotation.x = s * .8;
  const idle = 1 - w, sw = Math.sin(t * 1.5 + ph) * .06 * idle; u.arms[0].rotation.z = .1 + sw; u.arms[1].rotation.z = -.1 - sw;
  u.body.rotation.x = .12 * w; u.body.scale.y = u.r * (.8 + Math.sin(t * 2 + ph) * .012 * idle);
}
