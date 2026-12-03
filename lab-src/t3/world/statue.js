/* The Creator statue: a giant painted-stone tribute (black hair, full beard, comedy tee, cardigan, green crocs) on a plinth.
   Finds the nearest open plaza spot to the player start, adds a collision footprint, a plaque and a warm night glow. Reusable per scene. */
import * as THREE from 'three';
import { Merge } from './arch.js';
import { world, blocked } from './data.js';
import { loadOutfits } from '../actors/outfits.js';
import { glowTex } from './textures.js';
import { weather, season } from './weather.js';
import { Q, state } from '../core/config.js';
import { makePerson } from '../actors/people.js';

function plaque(lines) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#3a2a1a'; g.beginPath(); g.roundRect(4, 4, 504, 152, 18); g.fill(); g.strokeStyle = '#e8b53a'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#f6e6b8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 44px system-ui'; g.fillText(lines[0], 256, 52); g.font = '600 26px system-ui'; g.fillStyle = '#e8b53a'; g.fillText(lines[1], 256, 100); g.fillStyle = '#cdbb90'; g.font = '500 22px system-ui'; g.fillText(lines[2], 256, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function findSpot(D, px, pz) {
  const GOLF = world.W(17.5, 14.8);      // the east plaza (mini golf) is off limits in the town; design-space corner mapped into the spread layout
  for (const [pm, rm, r] of [[3, 2, 2.4], [1.8, 1, 2.0], [1.0, .5, 1.8], [.3, 0, 1.6]]) {      // relax the clearances until a spot exists
    let best = null, bd = 1e9;
    for (let x = 3; x < D.w - 3; x += .5) for (let z = 3; z < D.h - 3; z += .5) {
      if (x > GOLF[0] && z < GOLF[1]) continue; const d = Math.hypot(x - px, z - pz); if (d >= bd || d < 3) continue;
      if (D.poi.some((p) => !p.sp && x > p.x - pm && x < p.x + p.w + pm && z > p.y - pm && z < p.y + p.h + pm)) continue;
      if (D.props.some((p) => x > p.x - rm && x < p.x + p.w + rm && z > p.y - rm && z < p.y + p.h + rm)) continue;
      let ok = true; for (let a = -r; a <= r && ok; a += .8) for (let b = -r; b <= r; b += .8) if (blocked(x + a, z + b)) { ok = false; break; }
      if (ok) { best = [x, z]; bd = d; }
    }
    if (best) return best;
  }
  return null;
}
export async function buildStatue(scene, D, { x, z, scale = 1.1 } = {}) {
  if (x == null) { const sp = findSpot(D, D.px || D.w / 2, D.py || D.h / 2); if (!sp) return { update() {} }; [x, z] = sp; }
  D.trees = (D.trees || []).filter((t) => Math.hypot(t[0] + .5 - x, t[1] + .5 - z) > 8.5 * scale);   // clear a small grove around the plinth (runs before the forest is built)
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
  const M = Merge(), skin = '#e0a878', hair = '#14100e', jean = '#3a4a6b', card = '#d9a42a', cardD = '#a87a18', tee = '#f4efe6', croc = '#58c443', crocD = '#3a9a2c', stone = '#8c8780', stone2 = '#a8a298', stone3 = '#c4beb2', gold = '#d8a838', red = '#b81e2a';
  const G = (geo, px, py, pz, c, rx = 0, ry = 0, rz = 0) => M.geo(geo, px, py, pz, c, rx, ry, rz);
  /* ---- monumental plinth: three steps, a tall pedestal, cornice, gold band and a relief panel ---- */
  M.box(5.4, .4, 4.8, 0, .2, 0, stone); M.box(4.5, .45, 3.9, 0, .62, 0, stone2); M.box(3.7, .3, 3.1, 0, 1.0, 0, stone);
  M.box(3.0, 2.3, 2.4, 0, 2.3, 0, stone3); M.box(3.3, .22, 2.7, 0, 3.55, 0, stone2); M.box(3.4, .1, 2.8, 0, 3.7, 0, gold); M.box(3.05, .14, 2.45, 0, 1.2, 0, stone2); M.box(3.1, .08, 2.5, 0, 3.4, 0, gold);
  for (const sx of [-1.5, 1.5]) for (const sz of [-1.2, 1.2]) M.box(.28, 2.3, .28, sx, 2.3, sz, stone2);               // corner pilasters
  { const pv = new THREE.Mesh(new THREE.CircleGeometry(7.2, 40), new THREE.MeshLambertMaterial({ color: '#b8b0a0' })); pv.rotation.x = -Math.PI / 2; pv.position.y = .03; pv.receiveShadow = true; g.add(pv);          // paved plaza
    const rg = new THREE.Mesh(new THREE.RingGeometry(6.6, 7.2, 40), new THREE.MeshLambertMaterial({ color: gold })); rg.rotation.x = -Math.PI / 2; rg.position.y = .04; g.add(rg);
    const st = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.9, 40), new THREE.MeshLambertMaterial({ color: '#8c8780' })); st.rotation.x = -Math.PI / 2; st.position.y = .045; g.add(st); }
  const Y = 3.8;
  /* ---- stride: left leg forward, right leg back; green crocs the size of canoes ---- */
  const croc3 = (cx, cz, rot) => { G(new THREE.SphereGeometry(.55, 12, 8), cx, Y + .3, cz + .15, croc, 0, rot); G(new THREE.BoxGeometry(.7, .26, .6), cx, Y + .16, cz + .22, croc, 0, rot);
    for (const [hx, hz] of [[-.14, .5], [.14, .42], [0, .6], [-.22, .34], [.22, .54], [0, .3]]) G(new THREE.SphereGeometry(.055, 6, 4), cx + hx, Y + .55, cz + hz, crocD);
    G(new THREE.TorusGeometry(.3, .05, 6, 12, Math.PI), cx, Y + .6, cz - .2, crocD); G(new THREE.CylinderGeometry(.1, .1, .22, 6), cx - .3, Y + .56, cz - .05, '#e8e8d8', 0, 0, Math.PI / 2); G(new THREE.CylinderGeometry(.1, .1, .22, 6), cx + .3, Y + .56, cz - .05, '#e8e8d8', 0, 0, Math.PI / 2); };
  croc3(-.55, .55, .12); croc3(.6, -.55, -.1);
  G(new THREE.CylinderGeometry(.3, .34, 3.0, 10), -.5, Y + 2.0, .25, jean, .2, 0, 0.0); G(new THREE.CylinderGeometry(.3, .34, 3.0, 10), .55, Y + 2.0, -.25, jean, -.18, 0, 0);
  G(new THREE.CylinderGeometry(.2, .24, .5, 8), -.55, Y + .8, .5, skin); G(new THREE.CylinderGeometry(.2, .24, .5, 8), .6, Y + .8, -.5, skin);
  /* ---- torso: tee, long open cardigan like a greatcoat blown back by the wind ---- */
  G(new THREE.CylinderGeometry(.82, .78, 1.9, 18), 0, Y + 3.9, 0, tee);
  G(new THREE.CylinderGeometry(.92, 1.0, 1.95, 18, 1, true, .55, Math.PI * 2 - 1.1), 0, Y + 3.95, 0, card);                // cardigan shell, open at the front
  G(new THREE.CylinderGeometry(1.0, 1.2, 1.4, 18, 1, true, .55, Math.PI * 2 - 1.1), 0, Y + 2.35, 0, card);                // coat skirt
  for (const sx of [-1, 1]) { M.box(.26, 2.5, .1, sx * .52, Y + 3.15, .92, cardD, 0, sx * .12, 0); M.box(.14, 1.5, .08, sx * .62, Y + 4.35, .9, cardD, 0, sx * .5, 0); }  // front bands and lapels
  for (const sx of [-1, 1]) M.box(.7, 2.2, .1, sx * .5, Y + 1.7, -.95, card, .45, sx * .25, 0);                          // windblown tails
  M.box(1.2, 1.8, .1, 0, Y + 1.75, -1.15, card, .55, 0, 0);
  for (let i = 0; i < 4; i++) G(new THREE.SphereGeometry(.07, 6, 5), -.42, Y + 4.7 - i * .55, .99, '#f4efe6');
  G(new THREE.CylinderGeometry(.84, .9, .24, 18), 0, Y + 4.95, 0, cardD);
  /* left arm bent, hand gripping the lapel */
  G(new THREE.CylinderGeometry(.26, .22, 1.3, 8), -1.05, Y + 4.1, .2, card, .5, 0, .15); G(new THREE.CylinderGeometry(.22, .2, 1.2, 8), -.75, Y + 3.7, .8, card, 1.2, 0, .5); G(new THREE.SphereGeometry(.24, 8, 6), -.45, Y + 4.1, 1.1, skin);
  /* ---- head: stern, chin raised, black hair swept back, full pointed beard ---- */
  const hy = Y + 6.1, hz = .15;
  G(new THREE.CylinderGeometry(.3, .33, .4, 8), 0, Y + 5.3, 0, skin);
  G(new THREE.SphereGeometry(.76, 20, 14), 0, hy, hz, skin);
  G(new THREE.SphereGeometry(.83, 20, 10, 0, Math.PI * 2, 0, Math.PI * .5), 0, hy + .07, hz - .08, hair);
  G(new THREE.SphereGeometry(.48, 10, 8), 0, hy + .15, hz - .62, hair); G(new THREE.SphereGeometry(.3, 8, 6), 0, hy - .12, hz - .78, hair); G(new THREE.SphereGeometry(.2, 8, 6), -.74, hy - .1, hz, hair); G(new THREE.SphereGeometry(.2, 8, 6), .74, hy - .1, hz, hair);
  G(new THREE.SphereGeometry(.74, 16, 10, 0, Math.PI * 2, Math.PI * .5, Math.PI * .44), 0, hy - .03, hz + .1, hair);               // beard mass
  G(new THREE.ConeGeometry(.42, 1.15, 10), 0, hy - .85, hz + .62, hair, Math.PI * .92, 0, 0);                                     // pointed beard, thrust forward
  G(new THREE.SphereGeometry(.34, 10, 8), 0, hy - .3, hz + .64, hair); G(new THREE.BoxGeometry(.8, .16, .16), 0, hy - .12, hz + .72, hair);   // moustache
  G(new THREE.BoxGeometry(.28, .06, .08), 0, hy - .3, hz + .84, '#7a2a2a');                                                   // stern mouth
  for (const sx of [-.28, .28]) { G(new THREE.SphereGeometry(.08, 8, 6), sx, hy + .16, hz + .7, '#14100e'); G(new THREE.BoxGeometry(.36, .09, .1), sx, hy + .34, hz + .68, hair, 0, 0, sx * -1.2); }   // heavy brows
  G(new THREE.SphereGeometry(.11, 6, 5), 0, hy, hz + .78, '#c98c60');
  const body = M.mesh(); body.castShadow = true; body.receiveShadow = true; g.add(body);
  /* ---- right arm thrust forward and up, finger pointing at the horizon ---- */
  const arm = new THREE.Group(); arm.position.set(1.0, Y + 4.6, .1); const AM = Merge();
  AM.geo(new THREE.CylinderGeometry(.26, .22, 2.2, 8), 0, 1.1, 0, card); AM.geo(new THREE.SphereGeometry(.28, 8, 6), 0, 2.28, 0, skin); AM.geo(new THREE.CylinderGeometry(.07, .06, .55, 6), 0, 2.7, 0, skin); AM.geo(new THREE.CylinderGeometry(.16, .13, .22, 8), 0, 2.2, 0, cardD);
  const am = AM.mesh(); am.castShadow = true; arm.add(am); arm.rotation.set(1.95, 0, -.25); g.add(arm);
  /* ---- chest print: the Bang Bang tee from the wardrobe data ---- */
  try { const DATA = await loadOutfits(), f = (DATA.fit || []).find((i) => i.id === 'tee_bang');
    if (f && f.print) { const cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const im = new Image(); im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0, 240, 160); t.needsUpdate = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(f.print);
      const pr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .73), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); pr.position.set(0, Y + 3.9, .84); g.add(pr); } } catch (e) { /* print optional */ }
  /* ---- snow settles on the statue ---- */
  if (weather() === 'snow') {
    const W = Merge(), w = '#f4f8ff', w2 = '#dfe8f4';
    W.geo(new THREE.SphereGeometry(.86, 16, 8, 0, Math.PI * 2, 0, Math.PI * .34), 0, hy + .1, hz - .08, w); W.geo(new THREE.SphereGeometry(.5, 8, 6), 0, hy + .2, hz - .62, w);
    W.cyl(.88, .94, .16, 0, Y + 5.06, 0, w, 16); W.box(.6, .14, .6, -1.05, Y + 4.72, .2, w); W.box(.3, .1, 1.0, .95, Y + 5.2, .9, w);
    for (const [cx, cz] of [[-.55, .7], [.6, -.4]]) W.geo(new THREE.SphereGeometry(.46, 10, 6, 0, Math.PI * 2, 0, Math.PI * .4), cx, Y + .55, cz, w);
    W.box(3.8, .12, 3.2, 0, 1.2, 0, w); W.box(3.0, .12, 2.5, 0, 3.78, 0, w); W.box(5.5, .1, 4.9, 0, .43, 0, w2); W.box(4.6, .1, 4.0, 0, .87, 0, w2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; W.geo(new THREE.SphereGeometry(.5 + (i % 3) * .16, 8, 5, 0, Math.PI * 2, 0, Math.PI * .5), Math.cos(a) * 3.0, 0, Math.sin(a) * 2.6, w2); }
    const sn = W.mesh(); sn.receiveShadow = true; g.add(sn);
  }
  /* ---- seasonal dress: scarf and beanie in winter, flowers in spring, sunglasses in summer, pumpkins in autumn ---- */
  { const S = season(), A = Merge();
    if (S === 'winter') { const rd = '#c23b3b', rd2 = '#f4efe6';
      A.cyl(.62, .66, .34, 0, Y + 5.0, 0, rd, 16); A.cyl(.64, .64, .1, 0, Y + 5.08, 0, rd2, 16); A.box(.32, 1.5, .1, .46, Y + 4.3, .74, rd, 0, 0, -.1); A.box(.32, .12, .11, .46, Y + 3.7, .76, rd2);
      A.geo(new THREE.SphereGeometry(.88, 16, 8, 0, Math.PI * 2, 0, Math.PI * .46), 0, hy + .12, hz - .08, rd); A.cyl(.9, .9, .22, 0, hy + .1, hz - .08, rd2, 16); A.geo(new THREE.SphereGeometry(.24, 8, 6), 0, hy + .98, hz - .08, rd2); }
    if (S === 'spring') { const cols = ['#ff7ab8', '#ffd24a', '#ffffff', '#b06bff'];
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, rx = 3.3 + (i % 2) * .5, rz = 2.9 + (i % 2) * .4, px = Math.cos(a) * rx, pz = Math.sin(a) * rz; A.cyl(.03, .03, .45, px, .22, pz, '#3a9a3a', 5); A.geo(new THREE.SphereGeometry(.17, 8, 6), px, .5, pz, cols[i % 4]); A.geo(new THREE.SphereGeometry(.07, 6, 5), px, .56, pz, '#ffe08a'); }
      for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; A.geo(new THREE.SphereGeometry(.13, 8, 6), Math.sin(a) * .85, hy + .45 + Math.cos(a) * .35, hz - .08 + Math.cos(a) * .1, cols[i % 4]); } }
    if (S === 'summer') { A.box(.36, .2, .09, -.28, hy + .15, hz + .78, '#14100e'); A.box(.36, .2, .09, .28, hy + .15, hz + .78, '#14100e'); A.box(.2, .06, .08, 0, hy + .2, hz + .78, '#14100e');
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; A.geo(new THREE.SphereGeometry(.14, 6, 5), Math.cos(a) * .66, Y + 4.95, Math.sin(a) * .66, ['#ff5a8a', '#ffd24a', '#40d0ff'][i % 3]); } }
    if (S === 'autumn') { for (const [px, pz, r] of [[-3.0, 2.3, .55], [3.1, 2.4, .45], [-2.9, -2.1, .4], [3.0, -2.3, .6]]) { A.geo(new THREE.SphereGeometry(r, 10, 8).scale(1, .82, 1), px, r * .8, pz, '#e8761a'); A.cyl(.05, .07, .22, px, r * 1.55, pz, '#3a6a2a', 5); } }
    if (S !== 'none') { const dm = A.mesh(); if (dm) g.add(dm); } }
  /* ---- banners, floodlights, plaque ---- */
  const flags = [];
  for (const sx of [-2.5, 2.5]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 5.2, 6), new THREE.MeshLambertMaterial({ color: '#d8d2c2' })); pole.position.set(sx, 2.6, 2.1); g.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.0, 8, 1), new THREE.MeshLambertMaterial({ color: red, side: THREE.DoubleSide })); fl.position.set(sx + .9, 4.6, 2.1); fl.userData.k = sx; g.add(fl); flags.push(fl);
    const st = new THREE.Mesh(new THREE.CircleGeometry(.22, 5), new THREE.MeshBasicMaterial({ color: gold, side: THREE.DoubleSide })); st.position.set(0, 0, .02); fl.add(st); }
  for (const sx of [-2.0, 2.0]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe6a8, transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })); cone.position.set(sx * .8, 4.5, 1.4); cone.rotation.z = -sx * .06; g.add(cone); }
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .72), new THREE.MeshBasicMaterial({ map: plaque(['NAITE', 'The Creator', 'Poker Pound \u00b7 est. 2026']), transparent: true })); pl.position.set(0, 2.3, 1.22); g.add(pl);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd27a, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(16, 12, 1); gl.position.set(0, 6, 0); g.add(gl);
  const lamp = new THREE.PointLight(0xffd8a0, 8, 18, 2); lamp.position.set(0, 4.5, 3.4); g.add(lamp);
  scene.add(g); world.solids.push([x - 1.5 * scale, z - 1.2 * scale, 3 * scale, 2.4 * scale]);   // just the plinth: the old 5.4x4.8 box (x scale) swallowed doors once outdoor collision was live
  /* ---- Pip and Pop, and a crowd of little minion copies of them, gathered in reverence: bowing, arms raised, rocking in unison ---- */
  const fans = []; const spec = [['\ud83e\ude99', 'Pip', '#c8202d'], ['\ud83e\udd78', 'Pop', '#2a2a30']];
  const NF = state.tier === 0 ? 5 : state.tier === 1 ? 7 : 9;   // r13: fewer figures crowding the camera on the lighter tiers
  for (let i = 0; i < NF; i++) {
    const [em, nm, col] = spec[i % 2], a = -1.15 + i * (2.3 / (NF - 1)), R = 4.6 * scale + (i % 3) * .55, px = x + Math.sin(a) * R, pz = z + 2.0 * scale + Math.cos(a) * R * .8;
    const o = makePerson(scene, em, i < 2 ? nm : '', new THREE.Color(col), i < 2 ? .85 : .62); o.userData.tag.visible = i < 2;
    fans.push({ o, px, pz, rot: Math.atan2(x - px, z - pz), ph: i * .7 });
  }
  const dt0 = new Date(), md = (dt0.getMonth() + 1) + '/' + dt0.getDate(), special = Q.get('fw') === '1' || ['1/1', '7/4', '12/31', '10/31', '12/25'].includes(md);   // fireworks over the plinth on holidays
  return { x, z, g, pl, scale, fans, special, update(t) {
    const now = performance.now();
    for (const f of fans) { const u = f.o.userData, k = Math.sin(t * 1.5 + f.ph * .3), G = f.gag; let bow = .3 + .22 * k, by = .02 + (k > .6 ? .05 : 0), ry = f.rot, rx = 0, hx = -.25 + .15 * k, ax = -2.5 - .25 * k, az = .25, lg = 0;
      if (G) { const p = (now - G.t0) / G.ms; if (p >= 1) f.gag = null; else if (G.kind === 'pratfall') { const q = p < .25 ? p / .25 : p > .75 ? 1 - (p - .75) / .25 : 1; rx = -1.45 * q; by = .1 * q; ax = -1 + Math.sin(t * 25) * 1.2 * q; az = 1.2 * q; hx = .2 * q; bow = 0; }
        else if (G.kind === 'spin') { ry = f.rot + p * Math.PI * 4; bow = .1; ax = -.6; az = 1.3; }
        else if (G.kind === 'cancan') { const s = Math.sin(t * 9 + (f.ph > 3 ? Math.PI : 0)); lg = s; by = .02 + Math.abs(s) * .08; ax = -2.2 + s * .5; az = s * .8; bow = .05; hx = 0; }
        else if (G.kind === 'curtain') { const q = Math.sin(Math.min(p, 1) * Math.PI); bow = .3 + 1.1 * q; hx = .4 * q; ax = -.2; az = .5; }
        else if (G.kind === 'spit') { const q = p < .2 ? p / .2 : Math.max(0, 1 - (p - .2) / .8); bow = -.5 * q; hx = -.9 * q; rx = -.25 * q; ax = -1.2; az = .5; } }
      f.o.position.set(f.px, by, f.pz); f.o.rotation.set(rx, ry, 0); u.body.rotation.x = bow; u.head.rotation.x = hx; u.arms.forEach((a, j) => { a.rotation.x = ax; a.rotation.z = (j ? -1 : 1) * az; }); if (u.legs && u.legs.forEach) u.legs.forEach((l, j) => { l.rotation.x = lg * (j ? -1 : 1) * 1.1; }); }    for (const fl of flags) { const p = fl.geometry.attributes.position, q = fl.userData.q || (fl.userData.q = p.array.slice()); for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 3 + q[i * 3] * 3 + fl.userData.k) * .18 * (q[i * 3] + .85)); p.needsUpdate = true; fl.geometry.computeVertexNormals(); } } };
}
