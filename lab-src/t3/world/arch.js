/* Architecture generator for building exteriors: textured walls (brick / clapboard / plaster, UVs scaled to world size), plinth, corner pilasters,
   cornice, door awning, lanterns, side windows, and three roof types (hip / gable / flat parapet with rooftop gear).
   All trim is merged into ONE vertex-coloured mesh per building (a single draw call). Style is picked from the POI id so every town stays varied. */
import * as THREE from 'three';
import { state } from '../core/config.js';
import { winTex, winEmit, glowTex } from './textures.js';

const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const TEX = {};
function wallTex(kind) {
  if (TEX[kind]) return TEX[kind];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, 128, 128);
  let s = 12345; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  if (kind === 'brick') { for (let r = 0; r < 8; r++) for (let q = 0; q < 4; q++) { const g = 170 + rnd() * 70 | 0; x.fillStyle = `rgb(${g},${g * .92 | 0},${g * .86 | 0})`; x.fillRect(q * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } x.fillStyle = '#6a6a6a'; for (let r = 0; r <= 8; r++) x.fillRect(0, r * 16 - 1, 128, 2); }
  else if (kind === 'clap') { for (let r = 0; r < 8; r++) { const g = 200 + rnd() * 30 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(0, r * 16, 128, 14); x.fillStyle = '#8a8a8a'; x.fillRect(0, r * 16 + 14, 128, 2); } }
  else { for (let i = 0; i < 500; i++) { const g = 190 + rnd() * 50 | 0; x.fillStyle = `rgba(${g},${g},${g},.5)`; x.fillRect(rnd() * 128, rnd() * 128, 2 + rnd() * 5, 2 + rnd() * 5); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (TEX[kind] = t);
}
/* r13 variety: roof type, extra massing (corner turret, tower, stepped top, dome, chimney) and a height offset are all drawn from the poi id hash, so every building keeps its look between visits.
   Everything stays inside the footprint (collision and doors are unchanged) and merges into the building's single trim mesh. */
export const styleOf = (p) => { const h = hash(String(p.id)), h2 = hash('v' + p.id); return { wall: ['brick', 'clap', 'plaster'][h % 3], roof: ['hip', 'gable', 'flat', 'dome', 'shed', 'stepped', 'gable', 'hip'][(h >>> 3) % 8], awn: (h >>> 5) % 2, h,
  turret: h2 % 4 === 0, tower: (h2 >>> 3) % 4 === 0, chim: (h2 >>> 6) % 2 === 0, dh: ((h2 >>> 8) % 5 - 2) * .14, fl: [-1, 0, 0, 1, 0, 1][(h2 >>> 11) % 6] }; };

/** world-scaled walls: one texture tile = 2 x 2 world units */
export function wallParts(p, w, hh, d) {
  const g = new THREE.BoxGeometry(w, hh, d), uv = g.attributes.uv, dims = [[d, hh], [d, hh], [w, d], [w, d], [w, hh], [w, hh]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / 2, uv.getY(i) * dims[f][1] / 2); }
  return { geo: g, tex: wallTex(styleOf(p).wall) };
}

/* ---- tiny box/prism merger with vertex colours ---- */
export function Merge() {
  const pos = [], nor = [], col = [], tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), nm = new THREE.Matrix3();
  const add = (g, x, y, z, color, rx = 0, ry = 0, rz = 0) => {
    const ng = g.index ? g.toNonIndexed() : g.clone(); e.set(rx, ry, rz); q.setFromEuler(e); tmp.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); ng.applyMatrix4(tmp);
    const P = ng.attributes.position.array, N = ng.attributes.normal.array, c = new THREE.Color(color);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); } for (let i = 0; i < P.length / 3; i++) col.push(c.r, c.g, c.b);
  };
  return {
    box: (w, h, d, x, y, z, color, rx, ry, rz) => add(new THREE.BoxGeometry(w, h, d), x, y, z, color, rx, ry, rz),
    cyl: (rt, rb, h, x, y, z, color, seg = 10) => add(new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z, color),
    geo: add,
    mesh: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; return m; },
  };
}
const shade = (c, k) => new THREE.Color(c).multiplyScalar(k);
const stripeTex = (a, b) => { const c = document.createElement('canvas'); c.width = 64; c.height = 16; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 8, 0, 8, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** everything except the walls, facade and roof slab; returns objects to add, fade materials, and which roof was built */
export function dressBuilding(p, o) {
  const { w, d, hh, floors, cx, cz, z0 } = o, S = styleOf(p), area = w * d, M = Merge(), objs = [], mats = [], light = shade(p.c, 1.25), dark = shade(p.c, .62), roofC = new THREE.Color(p.r), x0 = cx - w / 2, zf = z0 + d;
  M.box(w + .16, .2, d + .16, cx, .1, cz, dark);                                                   // plinth
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box(.22, hh, .22, cx + sx * (w / 2 + .01), hh / 2, cz + sz * (d / 2 + .01), light);   // corner pilasters
  M.box(w + .34, .14, d + .34, cx, hh - .07, cz, light); M.box(w + .22, .08, d + .22, cx, hh - .2, cz, dark);   // cornice
  /* door lanterns + step */
  const dxw = p.dx != null ? p.dx : cx; M.box(1.3, .08, .5, dxw, .04, zf + .27, shade(p.c, .8));
  for (const s of [-1, 1]) { M.box(.07, .3, .07, dxw + s * .62, 1.0, zf + .06, '#2a2a30'); M.box(.16, .2, .16, dxw + s * .62, 1.2, zf + .1, '#ffd88a'); }
  if (S.awn) { const aw = Math.min(2.3, w * .62), a = new THREE.Mesh(new THREE.BoxGeometry(aw, .06, .75), new THREE.MeshLambertMaterial({ map: stripeTex(new THREE.Color(p.r).getStyle(), '#f4efe6') })); a.position.set(dxw, 1.62, zf + .38); a.rotation.x = .38; a.castShadow = true; objs.push(a);
    M.box(aw, .16, .04, dxw, 1.46, zf + .72, p.r); for (const s of [-1, 1]) M.box(.05, 1.4, .05, dxw + s * (aw / 2 - .05), .72, zf + .7, '#3a3a3a'); }
  /* roof */
  const rh = .3 + d * .07; if (S.roof === 'dome' && area < 12) S.roof = 'gable';
  const brick = '#7a4638', stackAt = (x, z, y0) => { M.box(.3, .7, .3, x, y0 + .35, z, brick); M.box(.38, .08, .38, x, y0 + .72, z, '#3a2a24'); };
  if (S.roof === 'gable') { const sh = new THREE.Shape(); sh.moveTo(-(d + .4) / 2, 0); sh.lineTo(0, rh * 1.5); sh.lineTo((d + .4) / 2, 0); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: w + .4, bevelEnabled: false }); g.translate(0, 0, -(w + .4) / 2); g.rotateY(Math.PI / 2); M.geo(g, cx, hh + .14, cz, roofC); M.box(.2, .2, d + .5, cx - w / 2 - .1, hh + .14 + .1, cz, shade(roofC, .7)); }
  else if (S.roof === 'flat') { const pc = shade(p.c, .9); M.box(w + .1, .5, .16, cx, hh + .3, z0 + .05, pc); M.box(w + .1, .5, .16, cx, hh + .3, zf - .05, pc); M.box(.16, .5, d, x0 + .05, hh + .3, cz, pc); M.box(.16, .5, d, x0 + w - .05, hh + .3, cz, pc);
    M.box(w - .3, .06, d - .3, cx, hh + .1, cz, '#4a4a52');
    const tx = cx - w * .22, tz = cz - d * .1; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.box(.07, .9, .07, tx + sx * .32, hh + .55, tz + sz * .32, '#5a4a3a'); M.cyl(.45, .45, .75, tx, hh + 1.25, tz, '#8a5a3a', 12); M.cyl(.02, .5, .3, tx, hh + 1.77, tz, '#6a4a2a', 12);
    M.box(.7, .4, .5, cx + w * .2, hh + .35, cz + d * .12, '#8a8f98'); M.box(.05, 1.1, .05, cx + w * .3, hh + .7, cz - d * .2, '#333'); }
  else if (S.roof === 'dome') { const r = Math.min(w, d) * .4; M.box(w - .3, .3, d - .3, cx, hh + .15, cz, shade(p.c, .9)); M.geo(new THREE.CylinderGeometry(r * 1.05, r * 1.05, .4, state.tier ? 16 : 10), cx, hh + .5, cz, shade(p.c, 1.1)); M.geo(new THREE.SphereGeometry(r, state.tier ? 18 : 10, state.tier ? 10 : 6, 0, 6.283, 0, 1.57), cx, hh + .7, cz, roofC); M.cyl(.05, .07, .6, cx, hh + .7 + r + .25, cz, '#e8c060', 6); M.geo(new THREE.SphereGeometry(.12, 8, 6), cx, hh + .7 + r + .6, cz, '#e8c060'); }
  else if (S.roof === 'shed') { const up = .55 + d * .06, ang = Math.atan2(up, d + .3); M.box(w + .3, .12, Math.hypot(d + .3, up), cx, hh + .14 + up / 2, cz, roofC, ang, 0, 0); M.box(w, up, .12, cx, hh + .14 + up / 2, z0 + .1, shade(p.c, .85)); M.box(w + .34, .1, .1, cx, hh + .22 + up, z0 + .02, shade(roofC, .7)); }
  else if (S.roof === 'stepped') { const pc = shade(p.c, .9); M.box(w + .1, .4, .16, cx, hh + .25, z0 + .05, pc); M.box(w + .1, .4, .16, cx, hh + .25, zf - .05, pc); M.box(.16, .4, d, x0 + .05, hh + .25, cz, pc); M.box(.16, .4, d, x0 + w - .05, hh + .25, cz, pc); M.box(w - .3, .06, d - .3, cx, hh + .1, cz, '#4a4a52');
    const sw = w * .58, sd = d * .5, sh = .9 + (S.h % 3) * .25; M.box(sw, sh, sd, cx - w * .12, hh + .1 + sh / 2, cz - d * .1, shade(p.c, 1.08)); M.box(sw + .22, .12, sd + .22, cx - w * .12, hh + .1 + sh + .06, cz - d * .1, shade(roofC, .85)); M.box(.45, .6, .45, cx + w * .26, hh + .4, cz + d * .1, '#8a8f98'); }
  /* extra massing (r13): a chimney on roofs that lack one, a round corner turret with a cone cap, a square tower at the back */
  if (S.roof !== 'hip' && S.roof !== 'flat' && S.chim) stackAt(cx + w * .3, cz - d * .2, hh + .3);
  if (S.turret && state.tier >= 1) { const sx = S.h & 1 ? 1 : -1, tx = cx + sx * (w / 2 - .42), tz = cz - d / 2 + .5, th = hh + 1.0 + (S.h % 3) * .3; M.cyl(.42, .46, th, tx, th / 2, tz, shade(p.c, 1.12), 10); M.geo(new THREE.ConeGeometry(.62, .9, 10), tx, th + .45, tz, roofC); M.box(.12, .3, .05, tx, th * .7, tz + .45, '#3b4a6a'); }
  if (S.tower && area >= 9 && state.tier >= 1) { const sx = S.h & 2 ? 1 : -1, tx = cx + sx * (w / 2 - .75), tz = cz - d / 2 + .8, th = hh + 1.8 + (S.h % 4) * .3; M.box(1.15, th, 1.15, tx, th / 2, tz, shade(p.c, 1.05)); M.box(1.35, .12, 1.35, tx, th + .06, tz, shade(p.c, .7)); M.geo(new THREE.ConeGeometry(.95, 1.2, 4), tx, th + .72, tz, shade(roofC, .9), 0, Math.PI / 4, 0); for (const y of [th * .55]) M.box(.5, .4, .06, tx, y, tz + .6, '#3b4a6a'); }
  /* side windows */
  if (floors) for (const s of [-1, 1]) { const cols = Math.max(2, Math.round(d * 1.4)), wm = new THREE.MeshLambertMaterial({ map: winTex(cols, floors), transparent: true, emissive: 0xffd28a, emissiveMap: winEmit(cols, floors), emissiveIntensity: state.lit ? .1 + .8 * state.litK : .1, color: state.night ? 0x7b82b0 : 0xffffff });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(d - .2, floors * 1.1), wm); m.position.set(cx + s * (w / 2 + .013), hh - floors * .55 - .22, cz); m.rotation.y = s * Math.PI / 2; objs.push(m); mats.push(wm); }
  const trim = M.mesh(); objs.push(trim); mats.push(trim.material);
  if (state.lit) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffc070, transparent: true, opacity: .7 * state.litK, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(2.2, 1.2, 1); gl.position.set(dxw, 1.3, zf + .3); objs.push(gl); }
  return { objs, mats, roof: S.roof === 'hip' ? 'hip' : 'custom' };
}
