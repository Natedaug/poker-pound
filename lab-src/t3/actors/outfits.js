/* Outfits for the player: three independent slots (fit = body clothes + grime, head = hats/headbands, neck = scarves/ties).
   Data lives in data/outfits.json (shared with the game page); builders here are keyed by the part names used in that file.
   Head parts attach to the head (radius .95, face toward +z), torso parts to the body capsule (radius .85). */
import * as THREE from 'three';
import { weather } from '../world/weather.js';
import { bakeGroup } from './bake.js';

let DATA = { fit: [], head: [], neck: [] };
let LOADING = null;   // r17: one fetch however many people dress themselves
export function loadOutfits() { return LOADING || (LOADING = (async () => { try { DATA = await (await fetch('outfits.json')).json(); } catch (e) { /* keep empty: default look */ } return DATA; })()); }

const M = (c) => new THREE.MeshLambertMaterial({ color: c });
const mesh = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, M(c)); m.position.set(x, y, z); m.castShadow = true; return m; };
const cyl = (rt, rb, h, c, y, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, 0, y, 0);
const ring = (R, t, c, y, rx = Math.PI / 2) => { const m = mesh(new THREE.TorusGeometry(R, t, 8, 28), c, 0, y, 0); m.rotation.x = rx; return m; };
const dome = (R, c, y, sy = 1) => { const m = mesh(new THREE.SphereGeometry(R, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, y, 0); m.scale.y = sy; return m; };
const arc = (rad, h, t0, len, c, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 18, 1, true, t0, len), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); m.position.y = y; return m; };
const grp = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };

/* hats and headbands: (c, c2) -> Object3D in head units */
const HEAD = {
  tophat: (c, c2) => grp(cyl(1.22, 1.22, .07, c, .84), cyl(.66, .7, 1.05, c, 1.38), cyl(.71, .71, .2, c2, .98)),
  fedora: (c, c2) => { const g = grp(cyl(1.26, 1.26, .06, c, .84), cyl(.58, .72, .62, c, 1.14), cyl(.73, .73, .16, c2, .97)); g.rotation.z = .06; return g; },
  widebrim: (c, c2) => grp(cyl(1.62, 1.62, .05, c, .84), cyl(.6, .66, .5, c, 1.08), cyl(.67, .67, .14, c2, .95)),
  cowboy: (c, c2) => { const g = grp(cyl(1.55, 1.55, .05, c, .82), cyl(.6, .76, .7, c, 1.17), cyl(.77, .77, .14, c2, .95)); g.rotation.z = -.05; return g; },
  bowler: (c, c2) => grp(dome(.92, c, .72, .95), cyl(1.1, 1.1, .05, c, .8), cyl(.93, .93, .1, c2, .86)),
  boater: (c, c2) => grp(cyl(1.3, 1.3, .05, c, .8), cyl(.72, .72, .42, c, 1.03), cyl(.73, .73, .14, c2, .9)),
  floppy: (c, c2) => { const g = grp(cyl(1.5, 1.3, .04, c, .78), cyl(.52, .82, .52, c, 1.02), cyl(.83, .83, .1, c2, .88)); g.rotation.x = .07; return g; },
  newsboy: (c, c2) => { const v = mesh(new THREE.BoxGeometry(.95, .06, .55), c2, 0, .66, .98); v.rotation.x = .25; return grp(dome(1.0, c, .55, .55), v, mesh(new THREE.SphereGeometry(.09, 8, 6), c2, 0, 1.08, 0)); },
  beanie: (c, c2) => grp(dome(1.01, c, .34, .95), cyl(1.03, 1.03, .24, c2, .4), mesh(new THREE.SphereGeometry(.2, 10, 8), c2, 0, 1.35, 0)),
  captain: (c, c2) => { const v = mesh(new THREE.BoxGeometry(1.1, .05, .6), '#1b1b22', 0, .68, 1.0); v.rotation.x = .2; return grp(cyl(1.0, 1.08, .42, c, .98), cyl(1.03, 1.03, .07, '#1b1b22', .79), v, mesh(new THREE.SphereGeometry(.14, 8, 6), c2, 0, .98, 1.04)); },
  crown: (c, c2) => { const g = grp(cyl(.82, .86, .3, c, 1.05)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, s = mesh(new THREE.ConeGeometry(.17, .5, 6), c, Math.sin(a) * .76, 1.45, Math.cos(a) * .76); g.add(s, mesh(new THREE.SphereGeometry(.07, 6, 5), c2, Math.sin(a) * .76, 1.72, Math.cos(a) * .76)); } return g; },
  headband: (c, c2) => grp(ring(.985, .09, c, .42), ring(.99, .035, c2, .42)),
  bandana: (c, c2) => { const g = grp(ring(.99, .15, c, .46), mesh(new THREE.SphereGeometry(.2, 8, 6), c, 0, .46, -1.0), mesh(new THREE.BoxGeometry(.16, .62, .04), c, -.12, .1, -1.05), mesh(new THREE.BoxGeometry(.16, .5, .04), c, .12, .14, -1.05)); for (let i = -2; i <= 2; i++) g.add(mesh(new THREE.SphereGeometry(.045, 5, 4), c2, i * .22, .52, .96 - Math.abs(i) * .12)); return g; },
};
/* scarves and ties: in body units; `tails` get a gentle sway */
const NECK = {
  neckerchief: (c, c2) => { const t = mesh(new THREE.ConeGeometry(.3, .58, 3), c, 0, .66, .8); t.rotation.z = Math.PI; return grp(ring(.84, .1, c, 1.02), t, mesh(new THREE.SphereGeometry(.05, 5, 4), c2, 0, .7, .88)); },
  scarf: (c, c2) => { const tail = grp(mesh(new THREE.BoxGeometry(.3, .95, .09), c, 0, -.45, 0), mesh(new THREE.BoxGeometry(.3, .1, .1), c2, 0, -.3, 0), mesh(new THREE.BoxGeometry(.3, .1, .1), c2, 0, -.6, 0)); tail.position.set(.38, 1.0, .86); tail.userData.sway = 1; return grp(ring(.86, .17, c, 1.02), ring(.86, .05, c2, .99), tail); },
  bowtie: (c, c2) => { const a = mesh(new THREE.ConeGeometry(.22, .4, 10), c, -.23, .98, .8), b = mesh(new THREE.ConeGeometry(.22, .4, 10), c, .23, .98, .8); a.rotation.z = Math.PI / 2; b.rotation.z = -Math.PI / 2; return grp(a, b, mesh(new THREE.SphereGeometry(.09, 8, 6), c2, 0, .98, .84)); },
  stringtie: (c, c2) => grp(mesh(new THREE.CylinderGeometry(.025, .025, .8, 5), c, 0, .6, .86), mesh(new THREE.SphereGeometry(.07, 8, 6), c2, 0, .95, .88), mesh(new THREE.ConeGeometry(.06, .16, 5), c2, 0, .15, .86)),
  cravat: (c, c2) => { const p = mesh(new THREE.SphereGeometry(.28, 10, 8), c, 0, .86, .76); p.scale.set(1.1, 1.15, .6); return grp(ring(.84, .1, c, 1.02), p, mesh(new THREE.SphereGeometry(.05, 6, 5), c2, 0, .78, .9)); },
  longsilk: (c, c2) => { const t1 = grp(mesh(new THREE.BoxGeometry(.26, 1.5, .05), c, 0, -.75, 0), mesh(new THREE.BoxGeometry(.26, .1, .06), c2, 0, -1.45, 0)), t2 = t1.clone(); t1.position.set(-.3, 1.0, -.86); t2.position.set(.3, 1.0, -.88); t1.userData.sway = 1.3; t2.userData.sway = 1; return grp(ring(.86, .13, c, 1.02), t1, t2); },
};
/* torso pieces */
const TORSO = {
  shirtfront: () => grp(arc(.872, 1.25, -.42, .84, '#f4efe6', .42), arc(.874, .12, -.42, .84, '#d8d2c2', 1.0)),
  vest: (c2) => grp(arc(.88, 1.0, -.95, 1.9, c2, .28), ...[0, 1, 2].map((i) => mesh(new THREE.SphereGeometry(.05, 6, 5), '#e8b53a', 0, .55 - i * .32, .89))),
  suspenders: (c2) => grp(arc(.885, 1.6, -.62, .14, c2, .5), arc(.885, 1.6, .48, .14, c2, .5)),
  stripe: (c2) => arc(.88, .26, 0, Math.PI * 2, c2, .55),
  lapels: () => { const a = mesh(new THREE.BoxGeometry(.2, .75, .05), '#08080c', -.3, .62, .84), b = mesh(new THREE.BoxGeometry(.2, .75, .05), '#08080c', .3, .62, .84); a.rotation.z = .35; b.rotation.z = -.35; return grp(a, b); },
  coattails: (_, c) => { const a = mesh(new THREE.BoxGeometry(.5, 1.0, .1), c, -.34, -.85, -.72), b = mesh(new THREE.BoxGeometry(.5, 1.0, .1), c, .34, -.85, -.72); a.rotation.x = b.rotation.x = -.18; return grp(a, b); },
  carnation: (c2) => grp(mesh(new THREE.SphereGeometry(.12, 8, 6), c2, .42, .62, .82), mesh(new THREE.SphereGeometry(.05, 6, 5), '#2f8f4a', .42, .5, .84)),
  cardi: (c2, c) => { const g = grp(arc(.874, 1.3, -.3, .6, c2, .42), arc(.884, 1.32, -.34, .06, c, .42), arc(.884, 1.32, .28, .06, c, .42), arc(.886, .12, -.34, .68, c, 1.04), arc(.886, .1, -.34, .68, c, -.2)); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.SphereGeometry(.05, 6, 5), '#f4efe6', -.27, .78 - i * .3, .84)); return g; },
  patches: () => grp(mesh(new THREE.BoxGeometry(.3, .26, .04), '#7a3b2e', -.38, .1, .8), mesh(new THREE.BoxGeometry(.24, .24, .04), '#47607a', .3, -.3, .82)),
};
const HEADPART = { monocle: () => { const r = ring(.2, .035, '#e8b53a', 0, 0); r.position.set(.38, .12, .93); return r; } };

/* grime: soft brown streaks, spatter and a dark hem baked into the body texture; cheek smudges as a thin overlay on the head */
const texCache = new Map();
function svgImg(svg, done) { const im = new Image(); im.onload = () => done(im); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
function bodyTex(fit, seed) {
  const c = fit.c, g = fit.g || 0, key = fit.id; if (texCache.has(key)) return texCache.get(key);
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const x = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; texCache.set(key, t);
  const paint = (im) => {
    x.clearRect(0, 0, 128, 128); x.fillStyle = c; x.fillRect(0, 0, 128, 128);
    if (im) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.drawImage(im, i * 32, j * 32, 32, 32);
    if (g > 0) {
      let s = seed * 9301 + 49297; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const hem = x.createLinearGradient(0, 128, 0, 40); hem.addColorStop(0, `rgba(40,25,10,${.75 * g})`); hem.addColorStop(1, 'rgba(40,25,10,0)'); x.fillStyle = hem; x.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 40 * g; i++) { x.fillStyle = `rgba(${50 + rnd() * 30},${30 + rnd() * 20},10,${.12 + rnd() * .3 * g})`; x.beginPath(); x.ellipse(rnd() * 128, 20 + rnd() * 108, 2 + rnd() * 9, 2 + rnd() * 6, rnd() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < 10 * g; i++) { x.fillStyle = `rgba(30,20,8,${.1 + rnd() * .15})`; x.fillRect(rnd() * 128, 30 + rnd() * 40, 1.5 + rnd() * 2, 20 + rnd() * 50); }
    }
    t.needsUpdate = true;
  };
  paint(null);
  const tile = fit.pat && (DATA.pat || {})[fit.pat];
  if (tile) svgImg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="64" height="64">${tile.replace(/\{c\}/g, fit.pc || '#fff')}</svg>`, paint);
  return t;
}
/* chest print: an SVG (viewBox 0 0 60 40) rasterised onto a curved decal in front of the body */
const decalCache = new Map();
function printDecal(fit) {
  const cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  svgImg(fit.print, (im) => { cv.getContext('2d').drawImage(im, 0, 0, 240, 160); t.needsUpdate = true; });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.892, .892, 1.0, 22, 1, true, -.7, 1.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.FrontSide }));
  m.position.y = .5; return m;
}
let smudge = null;
function smudgeTex() {
  if (smudge) return smudge; const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d');
  for (const [px, py, r] of [[96, 80, 20], [166, 88, 16], [128, 54, 12], [60, 62, 10], [200, 60, 11]]) { const gr = x.createRadialGradient(px, py, 1, px, py, r); gr.addColorStop(0, 'rgba(45,28,10,.55)'); gr.addColorStop(1, 'rgba(45,28,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 128); }
  smudge = new THREE.CanvasTexture(cv); smudge.colorSpace = THREE.SRGBColorSpace; return smudge;
}
const find = (k, id) => (DATA[k] || []).find((i) => i.id === id);

/** put `look` = { fit, head, neck } (item ids) on a person made by makePerson */
export function dress(o, look = {}) {
  const u = o.userData; if (!u || !u.body) return;
  (u.acc || []).forEach((a) => { a.removeFromParent(); a.traverse((m) => { if (m.isMesh && m.geometry) m.geometry.dispose(); }); }); u.acc = []; u.sway = []; u.fx = null;
  u.col0 = u.col0 || u.body.material.color.clone();
  const fit = find('fit', look.fit) || find('fit', 'plain'), g = fit ? fit.g : 0, bm = u.body.material;
  if (fit && fit.id !== 'plain') { bm.map = bodyTex(fit, fit.id.length); bm.color.set(0xffffff); } else { bm.map = null; bm.color.copy(u.col0); }
  { const sc = fit && fit.id !== 'plain' ? new THREE.Color(fit.c) : u.col0; if (u.setSleeve) u.setSleeve(sc); else (u.arms || []).forEach((a) => { a.children[0].material.color.copy(sc); }); }
  bm.needsUpdate = true;
  const add = (parent, ob) => { bakeGroup(ob); parent.add(ob); u.acc.push(ob); ob.traverse((m) => { if (m.userData && m.userData.sway) u.sway.push(m); }); };
  if (fit) for (const p of fit.parts) { if (TORSO[p]) add(u.body, TORSO[p](fit.c2, fit.c)); else if (HEADPART[p]) add(u.head, HEADPART[p]()); }
  if (fit && fit.print) add(u.body, printDecal(fit));
  const hd = find('head', look.head); if (hd && HEAD[hd.p]) add(u.head, HEAD[hd.p](hd.c, hd.c2));
  if (u.hair) u.hair.visible = !(hd && HEAD[hd.p] && hd.p !== 'headband' && hd.p !== 'bandana');   // hats replace the hair
  const nk = find('neck', look.neck); if (nk && NECK[nk.p]) add(u.body, NECK[nk.p](nk.c, nk.c2));
  if ((weather() === 'rain' || weather() === 'storm') && !look.dry) {                // rainy day: you carry an umbrella in your outfit's accent colour
    const r = u.r, uc = fit && fit.id !== 'plain' ? fit.c2 : '#e8b53a', um = new THREE.Group();
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(r * 2.7, r * 1.0, 10, 1, true), new THREE.MeshLambertMaterial({ color: uc, side: THREE.DoubleSide, flatShading: true }));
    canopy.position.y = r * .55; const pole = new THREE.Mesh(new THREE.CylinderGeometry(r * .06, r * .06, r * 3.4, 6), new THREE.MeshLambertMaterial({ color: '#2a2a30' })); pole.position.y = -r * 1.1;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(r * .1, 6, 5), new THREE.MeshLambertMaterial({ color: '#2a2a30' })); tip.position.y = r * 1.1;
    um.add(canopy, pole, tip); um.position.set(r * 1.5, r * 5.5, 0); um.rotation.z = -.22; add(o, um);
  }
  if (g >= .4) { const s = new THREE.Mesh(new THREE.SphereGeometry(.962, 20, 14), new THREE.MeshBasicMaterial({ map: smudgeTex(), transparent: true, depthWrite: false, opacity: Math.min(1, g) })); add(u.head, s); }
  if (g >= .7) {                                         // a couple of flies keep her company
    const fl = [0, 1, 2].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(.06, 5, 4), new THREE.MeshBasicMaterial({ color: 0x111111 })); add(o, f); return f; });
    u.fx = (t) => fl.forEach((f, i) => { const a = t * (5 + i * 1.3) + i * 2.1, r = u.r; f.position.set(Math.cos(a) * r * 1.5, r * (3.6 + Math.sin(t * 7 + i) * .35), Math.sin(a * .9) * r * 1.5); f.scale.setScalar(r * 1.1); });
  }
}
export const tickFx = (o, t) => { const u = o.userData; if (u.fx) u.fx(t); if (u.sway) for (const m of u.sway) m.rotation.x = Math.sin(t * 2.2 + m.position.x * 4) * .06 * m.userData.sway; };
