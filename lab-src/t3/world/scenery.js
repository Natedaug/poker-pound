/* Scenery: hand-placed procedural props and small points of interest per scene (market stalls, fences, flower beds, signposts, lanterns,
   boats, buoys, reeds, bunting...). Everything is merged: one lit mesh, one unlit "glow" mesh (lantern bulbs, mushrooms), one signage mesh
   (a single canvas atlas) and one instanced additive glow-pool mesh at night = at most 4 draw calls per scene. Placements are validated against
   walkable ground (water props opt out with w:1) and add small solids so the player walks around them. */
import * as THREE from 'three';
import { Merge } from './arch.js';
import { world, blocked } from './data.js';
import { glowTex } from './textures.js';
import { SCENE, state } from '../core/config.js';
import { rnd } from '../core/util.js';

const WOOD = ['#8a5a2a', '#6b4a2a', '#a0703a'], IRON = '#2a2a30';
const FLW = ['#e8527a', '#f2c23a', '#f4efe6', '#a06ad8', '#ff8a3a'], LEAF = ['#3f8a45', '#5fae52', '#4a9a4a'];

/* rotate a piece about its own origin by ry so authors can think in local coordinates */
const L = (M, x, z, ry) => {
  const c = Math.cos(ry), s = Math.sin(ry), wx = (a, b) => x + a * c + b * s, wz = (a, b) => z - a * s + b * c;
  return {
    box: (w, h, d, a, y, b, col, rx = 0, r2 = 0, rz = 0) => M.box(w, h, d, wx(a, b), y, wz(a, b), col, rx, ry + r2, rz),
    cyl: (rt, rb, h, a, y, b, col, seg) => M.cyl(rt, rb, h, wx(a, b), y, wz(a, b), col, seg),
    geo: (g, a, y, b, col, rx = 0, r2 = 0, rz = 0) => M.geo(g, wx(a, b), y, wz(a, b), col, rx, ry + r2, rz),
  };
};
const blob = (M, x, y, z, r, col) => M.geo(new THREE.IcosahedronGeometry(r, 0), x, y, z, col);

const PIECES = {
  lantern: (M, G, x, z, ry, i) => { M.cyl(.035, .05, 1.0, x, .5, z, IRON, 6); M.box(.22, .04, .22, x, 1.02, z, IRON); M.box(.2, .04, .2, x, 1.26, z, IRON); for (const a of [-1, 1]) for (const b of [-1, 1]) M.box(.02, .22, .02, x + a * .09, 1.14, z + b * .09, IRON); G.geo(new THREE.SphereGeometry(.11, 8, 6), x, 1.14, z, '#ffd890'); M.geo(new THREE.ConeGeometry(.15, .08, 4), x, 1.31, z, IRON, 0, Math.PI / 4, 0); pools.push([x, z, .8]); halos.push([x, 1.14, z, 1.5, 0xffc878]); return [.3, .3]; },
  stall: (M, G, x, z, ry, i) => {
    const m = L(M, x, z, ry), A = ['#d8433a', '#2f78c8', '#e8a62a', '#3f9a5a'][i % 4];
    m.box(1.5, .34, .6, 0, .3, 0, WOOD[i % 3]); m.box(1.56, .05, .66, 0, .5, 0, '#c8a070');
    for (const s of [-.72, .72]) { m.box(.05, 1.15, .05, s, .78, -.26, WOOD[1]); m.box(.05, .95, .05, s, .7, .26, WOOD[1]); }
    for (let k = 0; k < 6; k++) m.box(.27, .04, .78, -.65 + k * .26, 1.3 - .0, -.02 + 0, k % 2 ? '#f4efe6' : A, .22, 0, 0);
    for (let k = 0; k < 5; k++) m.geo(new THREE.IcosahedronGeometry(.1, 0), -.55 + k * .27, .6, .02 + (k % 2) * .1, ['#d8433a', '#e8a62a', '#7ab84a', '#d8433a', '#f2c23a'][(k + i) % 5]);
    return [1.6, .8];
  },
  signpost: (M, G, x, z, ry, i, o) => {
    M.box(.07, 1.05, .07, x, .52, z, WOOD[1]); const m = L(M, x, z, ry); m.box(.74, .3, .06, 0, .98, 0, WOOD[0]);
    signs.push({ x, z, ry, y: .98, w: .66, h: .22, t: o.t }); return [.3, .3];
  },
  menhir: (M, G, x, z, ry, i, o) => { const n = o.n || 5; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + .4, r = 1.15, h = .7 + rnd(i * 5 + k, 4) * .6, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; M.geo(new THREE.DodecahedronGeometry(.3, 0).scale(.75, h * 1.7, .6), X, h * .5, Z, k % 2 ? '#8f8a84' : '#a39d94', 0, a, 0); } M.geo(new THREE.CylinderGeometry(.45, .5, .1, 8), x, .05, z, '#7d786f'); return [2.6, 2.6]; },
  fence: (M, G, x, z, ry, i, o) => {
    const n = o.n || 4, m = L(M, x, z, ry);
    for (let k = 0; k <= n; k++) { m.box(.07, .55, .07, k * .6, .28, 0, WOOD[i % 3]); if (k < n) { m.box(.6, .05, .04, k * .6 + .3, .45, 0, WOOD[(i + 1) % 3]); m.box(.6, .05, .04, k * .6 + .3, .27, 0, WOOD[(i + 1) % 3]); } }
    const l = n * .6, c = Math.cos(ry), s = Math.sin(ry); return [Math.abs(c) * l + .15, Math.abs(s) * l + .15, x + c * l / 2, z - s * l / 2];
  },
  flowers: (M, G, x, z, ry, i) => {
    M.box(1.1, .12, .5, x, .06, z, '#7a5a3a'); M.box(1.0, .05, .4, x, .13, z, '#3a2a1a');
    for (let k = 0; k < 7; k++) { const a = rnd(i * 9 + k, 3), b = rnd(i * 9 + k, 5); blob(M, x - .45 + a * .9, .2, z - .15 + b * .3, .09 + (k % 2) * .03, k % 3 === 2 ? LEAF[k % 3] : FLW[(k + i) % 5]); }
    return [1.15, .55];
  },
  bunting: (M, G, x, z, ry, i, o) => {      // two poles and a string of flags; flags are high enough to walk under
    const len = o.len || 3, m = L(M, x, z, ry);
    for (const s of [0, len]) m.box(.06, 1.7, .06, s, .85, 0, WOOD[1]);
    for (let k = 0; k < Math.round(len * 3); k++) { const t = (k + .5) / (len * 3), sag = Math.sin(t * Math.PI) * .22; m.geo(new THREE.ConeGeometry(.09, .2, 3), t * len, 1.52 - sag, 0, ['#e8527a', '#f2c23a', '#3a8ad8', '#5fae52', '#f4efe6'][k % 5], Math.PI, 0, 0); }
    const c = Math.cos(ry), s = Math.sin(ry); return [.2, .2, x, z, x + c * len, z - s * len];
  },
  bollard: (M, G, x, z, ry, i) => { M.cyl(.1, .13, .38, x, .19, z, IRON, 8); M.cyl(.14, .1, .07, x, .4, z, '#c8202d', 8); return [.3, .3]; },
  crates: (M, G, x, z, ry, i) => { const m = L(M, x, z, ry); m.box(.5, .5, .5, 0, .25, 0, WOOD[i % 3], 0, .1, 0); m.box(.4, .4, .4, .46, .2, .06, WOOD[(i + 2) % 3], 0, -.25, 0); m.box(.34, .34, .34, .1, .67, 0, WOOD[(i + 1) % 3], 0, .4, 0); return [1.0, .7]; },
  sacks: (M, G, x, z, ry, i) => { for (let k = 0; k < 3; k++) M.geo(new THREE.SphereGeometry(.2, 7, 5), x + (k % 2) * .3 - .15, .18 + (k > 1 ? .22 : 0), z + (k > 1 ? .08 : (k * .12)), ['#c8b48a', '#b8a47a', '#d4c49a'][k]); return [.7, .5]; },
  barrelStack: (M, G, x, z, ry, i) => { for (const s of [-.28, .28]) { M.cyl(.24, .24, .6, x + s, .3, z, '#6b4a2a', 10); for (const y of [.12, .48]) M.cyl(.255, .255, .04, x + s, y, z, IRON, 10); } M.cyl(.24, .24, .6, x, .9, z + .02, '#7a5532', 10); return [1.0, .6]; },
  pier: (M, G, x, z, ry, i, o) => { const n = Math.round((o.len || 3) / .3); for (let k = 0; k < n; k++) M.box(2.2, .06, .27, x + 1.0, .05, z + k * .3, WOOD[k % 3]); for (const s of [0, 2.2]) M.box(.08, .1, o.len || 3, x + s, .02, z + (o.len || 3) / 2, '#4a3626'); return [0, 0]; },
  boat: (M, G, x, z, ry, i, o) => {
    const m = L(M, x, z, ry), hull = o.c || ['#c8453a', '#2f78c8', '#e8a62a', '#3f9a8a'][i % 4], sc = o.s || 1;
    m.box(1.7 * sc, .1, .7 * sc, 0, .04, 0, '#4a3220'); m.box(1.7 * sc, .3, .06, 0, .22, -.34 * sc, hull); m.box(1.7 * sc, .3, .06, 0, .22, .34 * sc, hull);
    m.box(.06, .3, .64 * sc, -.82 * sc, .22, 0, hull); m.geo(new THREE.ConeGeometry(.36 * sc, .62 * sc, 4), 1.05 * sc, .18, 0, hull, 0, Math.PI / 4, Math.PI / 2 * 0); m.box(1.6 * sc, .02, .62 * sc, 0, .12, 0, '#a07840');
    m.box(.5 * sc, .04, .6 * sc, -.1 * sc, .3, 0, '#c8a070');
    if (o.mast) { m.cyl(.03, .03, 1.7, .2, 1.0, 0, '#d8d0c0', 6); m.geo(new THREE.ConeGeometry(.5, 1.3, 3), .2 - .35, 1.0, 0, '#f4efe6', 0, 0, 0); }
    return [2, 1];
  },
  buoy: (M, G, x, z) => { M.geo(new THREE.SphereGeometry(.17, 8, 6), x, .08, z, '#d8302d'); M.cyl(.17, .17, .1, x, .12, z, '#f4efe6', 8); M.cyl(.02, .02, .35, x, .38, z, IRON, 5); G.geo(new THREE.SphereGeometry(.05, 6, 4), x, .58, z, '#ffd890'); return [0, 0]; },
  piling: (M, G, x, z) => { M.cyl(.09, .1, 1.1, x, .1, z, '#4a3626', 7); M.cyl(.1, .1, .04, x, .66, z, '#2a2218', 7); return [0, 0]; },
  lifebuoy: (M, G, x, z, ry) => { M.box(.06, .8, .06, x, .4, z, WOOD[1]); const m = L(M, x, z, ry); m.geo(new THREE.TorusGeometry(.2, .06, 6, 12), 0, .72, .06, '#f4efe6'); m.geo(new THREE.TorusGeometry(.2, .062, 6, 12), 0, .72, .06, '#d8302d', 0, 0, 0); return [.3, .3]; },
  rope: (M, G, x, z) => { M.geo(new THREE.TorusGeometry(.15, .045, 5, 10), x, .06, z, '#c8b080', Math.PI / 2, 0, 0); M.geo(new THREE.TorusGeometry(.1, .04, 5, 10), x, .12, z, '#b8a070', Math.PI / 2, 0, 0); return [0, 0]; },
  rod: (M, G, x, z, ry) => { const m = L(M, x, z, ry); m.box(.04, 1.4, .04, 0, .65, 0, '#6b4a2a', 0, 0, .55); m.box(.03, .5, .03, -.45, .85, 0, '#e8e0c8', 0, 0, .05); return [.5, .5]; },
  reeds: (M, G, x, z, ry, i) => { for (let k = 0; k < 7; k++) { const a = rnd(i * 5 + k, 1), b = rnd(i * 5 + k, 2), h = .5 + rnd(i + k, 3) * .5; M.geo(new THREE.ConeGeometry(.035, h, 4), x + (a - .5) * .5, h / 2, z + (b - .5) * .4, LEAF[k % 3], (b - .5) * .3, 0, (a - .5) * .3); if (k % 3 === 0) M.cyl(.04, .04, .18, x + (a - .5) * .5, h + .02, z + (b - .5) * .4, '#6a4a2a', 5); } return [0, 0]; },
  lily: (M, G, x, z, ry, i) => { for (let k = 0; k < 4; k++) { const a = rnd(i * 3 + k, 7), b = rnd(i * 3 + k, 8); M.cyl(.17, .17, .015, x + (a - .5) * .9, .03, z + (b - .5) * .7, k % 3 ? '#4a9a4a' : '#5fb35a', 8); } M.geo(new THREE.SphereGeometry(.06, 5, 4), x, .08, z, '#f08ab0'); return [0, 0]; },
  mushroom: (M, G, x, z, ry, i) => { for (let k = 0; k < 3; k++) { const dx = (k - 1) * .16, h = .1 + k % 2 * .07; M.cyl(.02, .025, h, x + dx, h / 2, z + (k % 2) * .06, '#d8d0b8', 5); G.geo(new THREE.SphereGeometry(.07 + k % 2 * .02, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), x + dx, h, z + (k % 2) * .06, ['#5fe0c8', '#7aa8ff', '#5fe0c8'][k]); } pools.push([x, z, .45]); halos.push([x, .2, z, .9, 0x6ae8d0]); return [0, 0]; },
  hangLantern: (M, G, x, z, ry, i) => { M.box(.05, 1.6, .05, x, .8, z, WOOD[1]); const m = L(M, x, z, ry); m.box(.5, .04, .04, .22, 1.58, 0, WOOD[1]); m.box(.015, .18, .015, .44, 1.48, 0, IRON); G.geo(new THREE.SphereGeometry(.08, 7, 5), x + Math.cos(ry) * .44, 1.36, z - Math.sin(ry) * .44, '#ffc070'); pools.push([x + Math.cos(ry) * .44, z - Math.sin(ry) * .44, .8]); halos.push([x + Math.cos(ry) * .44, 1.36, z - Math.sin(ry) * .44, 1.4, 0xffc070]); return [.3, .3]; },
  log: (M, G, x, z, ry) => { const m = L(M, x, z, ry); m.geo(new THREE.CylinderGeometry(.14, .16, 1.1, 7), 0, .14, 0, '#5a3e2a', 0, 0, Math.PI / 2); m.geo(new THREE.CylinderGeometry(.14, .14, .02, 7), .55, .14, 0, '#c8a070', 0, 0, Math.PI / 2); return [1.1, .4]; },
  tent: (M, G, x, z, ry, i) => { const m = L(M, x, z, ry), c = ['#d8433a', '#2f78c8', '#e8a62a'][i % 3]; m.geo(new THREE.ConeGeometry(.9, 1.0, 4), 0, .55, 0, c, 0, Math.PI / 4, 0); m.geo(new THREE.ConeGeometry(.55, .7, 4), 0, .35, .6, '#f4efe6', 0, Math.PI / 4, 0); M.cyl(.02, .02, .3, x, 1.2, z, IRON, 4); return [1.5, 1.5]; },
  balloons: (M, G, x, z, ry, i) => { M.cyl(.03, .04, .5, x, .25, z, IRON, 5); for (let k = 0; k < 5; k++) { const a = k * 1.3 + i; M.geo(new THREE.SphereGeometry(.2, 8, 6), x + Math.cos(a) * .32, 1.2 + (k % 3) * .22, z + Math.sin(a) * .3, FLW[(k + i) % 5]); M.box(.008, .5, .008, x + Math.cos(a) * .16, .8 + (k % 3) * .1, z + Math.sin(a) * .15, '#d8d0c0'); } return [.3, .3]; },
  hay: (M, G, x, z, ry, i) => { M.geo(new THREE.CylinderGeometry(.3, .3, .5, 10), x, .3, z, '#d8b84a', Math.PI / 2, 0, 0); M.geo(new THREE.CylinderGeometry(.25, .25, .5, 10), x + .55, .26, z + .1, '#c8a83a', Math.PI / 2, 0, 0); return [1.1, .6]; },
  fountainLite: (M, G, x, z, ry, i) => { M.cyl(.6, .66, .22, x, .11, z, '#a8a298', 12); M.cyl(.5, .5, .06, x, .22, z, '#4a9ad0', 12); M.cyl(.09, .12, .5, x, .45, z, '#c4beb2', 8); M.geo(new THREE.SphereGeometry(.14, 8, 6), x, .72, z, '#c4beb2'); return [1.3, 1.3]; },
  anchor: (M, G, x, z, ry) => { const m = L(M, x, z, ry); m.box(.07, .6, .07, 0, .32, 0, '#2a3038'); m.box(.4, .06, .06, 0, .5, 0, '#2a3038'); m.geo(new THREE.TorusGeometry(.2, .035, 5, 10, Math.PI), 0, .14, 0, '#2a3038', Math.PI, 0, 0); return [.5, .3]; },
  cannon: (M, G, x, z, ry) => { const m = L(M, x, z, ry); m.geo(new THREE.CylinderGeometry(.12, .15, .8, 8), 0, .3, 0, '#2a2e34', 0, 0, Math.PI / 2 - .15); for (const s of [-.13, .13]) m.geo(new THREE.CylinderGeometry(.16, .16, .05, 8), -.1, .17, s, '#6b4a2a', Math.PI / 2, 0, 0); return [.9, .5]; },
};

/* signage labels (one atlas, 4 columns x 4 rows of 128x40 cells) */
const SIGNS = ['FISH MARKET', 'PIER 3', 'HARBOUR', 'DOCK 7', 'MIND THE WATER', 'FERRY', 'MIDWAY', 'TICKETS', 'LOST PRIZES', 'THIS WAY', 'GRAND HOTEL', 'VIP', 'MAIN ST', 'MARKET', 'BAYOU', 'GATOR XING'];
const signs = [], pools = [], halos = [];
const signTex = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#e8d8b0'; x.fillRect(0, 0, 512, 160); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a2616'; SIGNS.forEach((s, k) => { const cx = (k % 4) * 128 + 64, cy = Math.floor(k / 4) * 40 + 20; let f = 20; x.font = 'bold ' + f + 'px system-ui,sans-serif'; while (x.measureText(s).width > 116 && f > 9) { f--; x.font = 'bold ' + f + 'px system-ui,sans-serif'; } x.fillText(s, cx, cy + 1); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/* [kind, x, z, ry(rad), opts]; w:1 = on water or scenery ground, skip the walkable test and the collision solid */
const R = Math.PI / 2;
const SPEC = {
  port: [
    ['pier', 8.0, 29.6, 0, { w: 1, len: 3 }], ['boat', 5.0, 30.2, .25, { w: 1 }], ['boat', 12.8, 30.6, -.2, { w: 1, mast: 1 }], ['boat', 6.0, 32.6, 0, { w: 1, s: .8 }], ['boat', 11.2, 33, .15, { w: 1, s: .9 }], ['boat', 2.4, 31.4, .5, { w: 1, s: .7 }], ['boat', 15.8, 32, 0, { w: 1, s: .7 }],
    ['piling', 7.7, 30.2, 0, { w: 1 }], ['piling', 7.7, 31.6, 0, { w: 1 }], ['piling', 10.3, 30.2, 0, { w: 1 }], ['piling', 10.3, 31.6, 0, { w: 1 }], ['piling', 7.1, 29.0, 0, { w: 1 }], ['piling', 10.9, 29.0, 0, { w: 1 }],
    ['buoy', 3.6, 28.6, 0, { w: 1 }], ['buoy', 14.2, 28.8, 0, { w: 1 }], ['buoy', 8.6, 33.6, 0, { w: 1 }], ['buoy', 16.8, 30, 0, { w: 1 }], ['buoy', 1.2, 33, 0, { w: 1 }],
    ['signpost', 6.5, 24.4, 0, { t: 5 }], ['signpost', 10.9, 12.6, 0, { t: 0 }], ['signpost', 6.6, 6.4, 0, { t: 1 }],
    ['stall', 4.3, 16.0, 0, {}], ['stall', 13.4, 16.0, 0, {}], ['crates', 6.6, 14.9, 0, {}], ['crates', 11.4, 22.3, 0, {}], ['barrelStack', 11.5, 11.2, 0, {}],
    ['bollard', 6.4, 25.6, 0, {}], ['bollard', 11.6, 25.6, 0, {}], ['bollard', 6.4, 27.3, 0, {}], ['bollard', 11.6, 27.3, 0, {}], ['rope', 6.9, 25.3, 0, {}], ['lifebuoy', 11.5, 24.4, 0, {}],
    ['anchor', 7.0, 13.5, 0, {}], ['sacks', 6.5, 21.4, 0, {}], ['rod', 12.6, 25.4, 2, {}], ['fence', 1.2, 24.7, 0, { n: 4 }], ['fence', 14.8, 24.7, 0, { n: 4 }], ['flowers', 2.8, 22.6, 0, {}], ['flowers', 15, 22.6, 0, {}],
  ],
  shack: [
    ['@', 'lantern', 12, 'edge', 3.2], ['@', 'mushroom', 8, 'wedge', 2.6], ['@', 'reeds', 12, 'wedge', 1.6], ['@', 'lily', 7, 'water', 1.8], ['@', 'log', 2, 'edge', 6], ['@', 'crates', 1, 'edge', 9], ['@', 'barrelStack', 1, 'edge', 9], ['@', 'signpost', 2, 'edge', 9, { t: 15 }],
    ['hangLantern', 4.3, 8.1, 0, {}], ['hangLantern', 9.6, 8.1, Math.PI, {}],
  ],
  fair: [
    ['bunting', 4.0, 7.4, 0, { len: 4 }], ['bunting', 10.4, 7.4, 0, { len: 4 }], ['bunting', 6.6, 11.4, 0, { len: 5 }], ['bunting', 6.5, 24.4, 0, { len: 5 }],
    ['balloons', 7.4, 15.2, 0, {}], ['balloons', 11.0, 17.0, 1, {}], ['balloons', 6.8, 27.6, 0, {}], ['balloons', 11.2, 22.4, 2, {}],
    ['stall', 11.0, 14.6, 0, {}], ['stall', 3.4, 7.1, 0, {}], ['stall', 14.2, 22.8, 0, {}], ['stall', 2.4, 26.6, 0, {}],
    ['flowers', 7.0, 6.8, 0, {}], ['flowers', 10.4, 28.6, 0, {}], ['flowers', 6.6, 28.8, 0, {}], ['flowers', 14.6, 11.4, 0, {}],
    ['hay', 15.2, 13.6, 0, {}], ['hay', 15.6, 18.6, 0, {}], ['hay', 2.6, 16.6, 0, {}], ['crates', 13.6, 25.8, 0, {}], ['tent', 15.2, 3.4, R, {}], ['tent', 15.4, 9.2, R, {}],
    ['signpost', 6.4, 17.1, 0, { t: 6 }], ['signpost', 6.3, 24.6, 0, { t: 7 }], ['signpost', 10.6, 6.8, 0, { t: 9 }], ['signpost', 6.4, 8.6, 0, { t: 8 }],
    ['bollard', 7.0, 1.6, 0, {}], ['bollard', 10.8, 1.6, 0, {}], ['fence', 1.2, 12.4, 0, { n: 4 }],
    ['@', 'lantern', 8, 'edge', 4], ['@', 'flowers', 5, 'edge', 4.5], ['@', 'balloons', 3, 'edge', 6], ['@', 'hay', 2, 'edge', 9],
  ],
  bay: [
    ['boat', 15.4, 23.5, .3, { s: .9 }], ['piling', 9.0, 21.6, 0, { w: 1 }],
    ['signpost', 7.0, 24.0, 0, { t: 2 }], ['signpost', 10.8, 9.6, 0, { t: 3 }], ['signpost', 6.8, 14.8, 0, { t: 1 }],
    ['crates', 2.6, 17.3, 0, {}], ['barrelStack', 15.6, 17.6, 0, {}], ['rope', 13.2, 10.6, 0, {}], ['lifebuoy', 3.4, 10.4, 0, {}], ['anchor', 16.4, 10.2, 0, {}],
    ['flowers', 6.6, 10.6, 0, {}], ['flowers', 11.4, 15.8, 0, {}], ['flowers', 2.4, 22.8, 0, {}], ['bollard', 5.2, 26.3, 0, {}], ['bollard', 12.8, 26.3, 0, {}], ['sacks', 14.8, 24.6, 0, {}],
    ['fence', 2.4, 24.8, 0, { n: 5 }], ['fence', 11.4, 22.4, 0, { n: 4 }], ['stall', 2.4, 15.6, 0, {}], ['lantern', 9.0, 15.2, 0, {}],
    ['@', 'flowers', 4, 'edge', 5], ['@', 'crates', 2, 'edge', 7], ['@', 'bollard', 4, 'edge', 4], ['@', 'barrelStack', 2, 'edge', 7],
  ],
  sov: [
    ['fountainLite', 9.0, 15.6, 0, {}], ['flowers', 4.8, 12.8, 0, {}], ['flowers', 13.4, 12.8, 0, {}], ['flowers', 4.8, 16.6, 0, {}], ['flowers', 13.4, 16.6, 0, {}], ['flowers', 8.4, 27.2, 0, {}], ['flowers', 3.0, 23.4, 0, {}], ['flowers', 15.2, 23.4, 0, {}],
    ['signpost', 6.4, 12.4, 0, { t: 10 }], ['signpost', 11.4, 12.4, 0, { t: 11 }], ['signpost', 6.6, 22.6, 0, { t: 10 }],
    ['bollard', 2.2, 10.8, 0, {}], ['bollard', 4.6, 10.8, 0, {}], ['bollard', 13.4, 10.8, 0, {}], ['bollard', 15.2, 10.8, 0, {}], ['bollard', 7.4, 1.8, 0, {}], ['bollard', 10.6, 1.8, 0, {}],
    ['lantern', 7.0, 12.8, 0, {}], ['lantern', 11.2, 12.8, 0, {}], ['lantern', 7.0, 23, 0, {}], ['lantern', 11.2, 23, 0, {}], ['fence', 1.2, 16.4, 0, { n: 3 }], ['fence', 14.2, 16.4, 0, { n: 3 }], ['barrelStack', 16.4, 8.4, 0, {}],
    ['@', 'flowers', 5, 'edge', 4.5], ['@', 'bollard', 4, 'edge', 4],
  ],
  town: [
    ['stall', 11.4, 5.8, 0, {}], ['stall', 14.2, 5.8, 0, {}], ['stall', 17.8, 9.4, 0, {}], ['stall', 16.0, 18.4, 0, {}], ['stall', 20.8, 12.2, 0, {}],
    ['flowers', 6.0, 5.6, 0, {}], ['flowers', 7.8, 5.6, 0, {}], ['flowers', 6.0, 19.6, 0, {}], ['flowers', 12.2, 11.4, 0, {}], ['flowers', 4.2, 18.4, 0, {}], ['flowers', 22, 6.8, 0, {}], ['flowers', 20.2, 20.0, 0, {}],
    ['bunting', 10.4, 3.4, 0, { len: 4 }], ['bunting', 14.8, 15.4, 0, { len: 5 }], ['bunting', 6.2, 10.4, 0, { len: 3 }],
    ['signpost', 6.2, 5.4, 0, { t: 12 }], ['signpost', 7.4, 10.6, 0, { t: 13 }], ['signpost', 11.4, 7.6, 0, { t: 13 }],
    ['crates', 12.4, 12.4, 0, {}], ['sacks', 15.0, 9.0, 0, {}], ['fence', 21.2, 3.4, 0, { n: 6 }], ['fence', 20.4, 15.0, 0, { n: 5 }], ['fence', 21.2, 21.8, 0, { n: 5 }], ['hay', 22.8, 16.6, 0, {}],
    ['bollard', 5.0, 22.8, 0, {}], ['bollard', 7.0, 22.8, 0, {}], ['barrelStack', 14.2, 14.2, 0, {}], ['lantern', 12.6, 6.6, 0, {}], ['lantern', 12.4, 12.2, 0, {}],
    ['@', 'flowers', 6, 'edge', 4.5], ['@', 'bollard', 4, 'edge', 4], ['@', 'crates', 2, 'edge', 7], ['@', 'barrelStack', 2, 'edge', 7], ['@', 'fence', 3, 'edge', 7, { n: 3 }],
  ],
};

export function buildScenery(scene, D) {
  const spec = (SPEC[SCENE] || []).map((e) => { if (e[0] === '@') return e; const [x, z] = world.W(e[1], e[2]); return [e[0], x, z, ...e.slice(3)]; }); if (!spec.length) return null;   // r13: design-space coordinates follow the spread layout
  (D.landmarks || []).forEach((l, i) => {              // r13: discoverable landmarks in the open (world/spread.js picks the spots)
    const { x, z, kind: k } = l;
    if (k === 'fountain') { spec.push(['fountainLite', x, z, 0, {}], ['flowers', x - 1.9, z + 1.2, 0, {}], ['flowers', x + 1.9, z + 1.2, 0, {}], ['lantern', x - 1.7, z - 1.3, 0, {}], ['lantern', x + 1.7, z - 1.3, 0, {}], ['signpost', x + .2, z + 2.3, 0, { t: 9 }]); }
    else if (k === 'stones') { spec.push(['menhir', x, z, 0, { n: 5 }], ['flowers', x, z + 1.6, 0, {}], ['lantern', x + 1.5, z + 1.2, 0, {}]); }
    else { spec.push(['log', x - .6, z + .2, .3, {}], ['log', x + .9, z - .1, 2.6, {}], ['lantern', x, z - .9, 0, {}], ['flowers', x - .2, z + 1.2, 0, {}]); }
  });
  signs.length = 0; pools.length = 0; halos.length = 0;
  const M = Merge(), G = Merge();
  const solidHit = (x, z, w, d) => world.solids.some((s) => x + w / 2 > s[0] && x - w / 2 < s[0] + s[2] && z + d / 2 > s[1] && z - d / 2 < s[1] + s[3]);
  const clear = (x, z, w, d) => !blocked(x - w / 2, z - d / 2) && !blocked(x + w / 2, z - d / 2) && !blocked(x - w / 2, z + d / 2) && !blocked(x + w / 2, z + d / 2) && !solidHit(x, z, w, d);
  const placed = [], out0 = {}; let skipped = 0;
  const pr = D.poi.filter((p) => !p.sp).map((p) => [p.x - 1.3, p.y - 1.3, p.x + p.w + 1.3, p.y + p.h + 1.3]), inPoi = (x, z, m = 0) => pr.some((r) => x > r[0] + 1.3 - m && x < r[2] - 1.3 + m && z > r[1] + 1.3 - m && z < r[3] - 1.3 + m), nearDoor = (x, z) => pr.some((r) => x > r[0] && x < r[2] && z > r[1] && z < r[3]);
  const cells = []; for (let z = .75; z < D.h - .6; z += .5) for (let x = .75; x < D.w - .6; x += .5) { const b = blocked(x, z), nb = blocked(x + .6, z) || blocked(x - .6, z) || blocked(x, z + .6) || blocked(x, z - .6); cells.push({ x, z, b, nb, ob: !inPoi(x, z, .15) }); }
  const SMALL = /^(lantern|bollard|buoy|piling|rope|signpost|mushroom|reeds|lily|balloons)$/, fits = (k, x, z) => { const f = SMALL.test(k) ? .4 : k === 'stall' || k === 'tent' ? 1.1 : k === 'fence' || k === 'flowers' ? .7 : .9; return clear(x, z, f, f); };
  const taken = [];
  const scat = (k, n, mode, gap, o) => {
    const c = cells.filter((q) => q.ob && !nearDoor(q.x, q.z) && (mode === 'edge' ? !q.b && q.nb : mode === 'wedge' ? q.b && q.nb : q.b && !q.nb && !inPoi(q.x, q.z, .6))).map((q, j) => [rnd(j * 3 + n, 11 + k.length), q]).sort((a, b) => a[0] - b[0]);
    let m = 0; for (const [, q] of c) { if (m >= n) break; if (mode === 'edge' && !fits(k, q.x, q.z)) continue; if (taken.some((t) => Math.hypot(t[0] - q.x, t[1] - q.z) < (t[2] === k ? gap : 1.2))) continue; const ry = mode === 'edge' ? rnd(q.x, q.z) * 6.28 : rnd(q.z, q.x) * 6.28; taken.push([q.x, q.z, k]); spec.push([k, q.x, q.z, ry, Object.assign({ w: mode === 'edge' ? 0 : 1 }, o || {})]); m++; }
  };
  spec.slice().forEach((e) => { if (e[0] === '@') scat(e[1], e[2], e[3], e[4], e[5]); });
  spec.forEach(([k, x, z, ry, o], i) => {
    if (k === '@') return;
    const walk = !o.w;
    if (walk) {
      const fw = SMALL.test(k) ? .4 : (k === 'fence' || k === 'flowers' ? .7 : .9);
      if (k === 'bunting') { const len = o.len || 3, ex = x + Math.cos(ry) * len; if (!clear(x, z, .3, .3) || !clear(ex, z - Math.sin(ry) * len, .3, .3)) { skipped++; (out0.s = out0.s || []).push(k + "@" + x + "," + z); return; } }
      else if (k === 'fence') { const n = (o.n || 4) * .6; if (!clear(x, z, .3, .3) || !clear(x + Math.cos(ry) * n, z - Math.sin(ry) * n, .3, .3) || !clear(x + Math.cos(ry) * n / 2, z - Math.sin(ry) * n / 2, .3, .3)) { skipped++; (out0.s = out0.s || []).push(k + "@" + x + "," + z); return; } }
      else if (!clear(x, z, fw, k === 'stall' || k === 'tent' ? 1.1 : fw)) { skipped++; (out0.s = out0.s || []).push(k + "@" + x + "," + z); return; }
    }
    const sz = PIECES[k](M, G, x, z, ry, i, o || {});
    if (walk && sz && sz[0]) {
      if (k === 'bunting') { world.solids.push([x - .1, z - .1, .2, .2], [sz[4] - .1, sz[5] - .1, .2, .2]); }
      else if (sz.length === 4) world.solids.push([sz[2] - sz[0] / 2, sz[3] - sz[1] / 2, sz[0], sz[1]]);
      else world.solids.push([x - sz[0] / 2, z - sz[1] / 2, sz[0], sz[1]]);
    }
    placed.push(k);
  });
  const out = { n: placed.length, skipped, s: out0.s };
  const mesh = M.mesh(); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
  if (G) { const gm = G.mesh(); gm.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, color: new THREE.Color(state.lit ? 2.4 : 1) }); gm.castShadow = false; scene.add(gm); }
  if (signs.length) {
    const pos = [], uv = [], nor = [], idx = []; let v = 0;
    signs.forEach((s) => { const c = Math.cos(s.ry), sn = Math.sin(s.ry), col = s.t % 4, row = Math.floor(s.t / 4), u0 = col / 4 + .004, u1 = (col + 1) / 4 - .004, v1 = 1 - row / 4 - .01, v0 = 1 - (row + 1) / 4 + .01;
      for (const side of [1, -1]) { const nz = side * .045; for (const [a, b, y, u, vv] of [[-1, 1, 0, u0, v0], [1, 1, 0, u1, v0], [1, 1, 1, u1, v1], [-1, 1, 1, u0, v1]]) { const lx = a * s.w / 2 * side, lz = nz, ly = s.y - s.h / 2 + y * s.h; pos.push(s.x + lx * c + lz * sn, ly, s.z - lx * sn + lz * c); uv.push(u, vv); nor.push(sn * side, 0, c * side); } idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const sm = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: signTex(), side: THREE.FrontSide })); scene.add(sm);
  }
  if (state.lit && pools.length) {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), vv = new THREE.Vector3(), sc = new THREE.Vector3();
    const im = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xffc060, transparent: true, opacity: .8 * state.litK, depthWrite: false, blending: THREE.AdditiveBlending }), pools.length);
    pools.forEach((p, i) => { m4.compose(vv.set(p[0], .035, p[1]), q, sc.set(p[2] * 3.4, p[2] * 3.4, 1)); im.setMatrixAt(i, m4); }); scene.add(im);
  }
  if (state.lit && halos.length) {
    const g = new THREE.BufferGeometry(), c = new THREE.Color(), col = [], pp = [];
    halos.forEach((h) => { pp.push(h[0], h[1], h[2]); c.set(h[4]); col.push(c.r, c.g, c.b); });
    g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex(), size: 2.3, sizeAttenuation: true, fog: false, vertexColors: true, transparent: true, opacity: state.litK, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; scene.add(pts);
  }
  scene.userData.scenery = out; return out;
}
