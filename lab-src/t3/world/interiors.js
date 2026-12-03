/* Walk-in interiors. Each building with a game behind its door gets a themed room (dollhouse cut-away: back and side walls, low front wall) built on demand
   in empty space beside the map. The player walks in, and the building's usual action fires at its "spot" (counter, felt, bar, desk) exactly as the door used to.
   Kinds are small builder functions in KINDS; add a kind by adding one entry and a keyword in kindOf(). Static geometry is merged to one vertex-coloured mesh. */
import * as THREE from 'three';
import { Merge } from './arch.js';
import { makePerson, placePerson } from '../actors/people.js';
import { world } from './data.js';
import { FELT } from '../game/cardroom.js';

const kindOf = (p) => { const k = (p.id + ' ' + (p.n || '')).toLowerCase();
  if (/alley|back ?door|backroom/.test(k)) return 'alley'; if (/school|class|academy|learn/.test(k)) return 'school'; if (/home|house|apartment|bunk|cottage/.test(k)) return 'home'; if (/tourney|tournament|arena|champ/.test(k)) return 'hall';
  if (/shop|store|market|boutique|collect/.test(k)) return 'shop'; if (/casino|felt|den|hilo|club|poker|sdden|table|cardroom|vault/.test(k)) return 'casino';
  if (/pub|bar|cafe|café|tavern|diner|tank/.test(k)) return 'pub'; if (/bank|terminal|tour|office|board|cboard|hall|city|academy|gym/.test(k)) return 'office'; return 'generic'; };
const SPOT = { shop: ['🛍️ Browse the shelves', '🛍️'], casino: ['🃏 Take a seat', '🃏'], pub: ['🍺 Order at the bar', '🍺'], office: ['📋 Talk to the clerk', '📋'], generic: ['✋ Step up', '✋'], home: ['🛋️ Sit by the fire', '🛋️'], school: ['📚 Take a lesson', '📚'], hall: ['🏆 Check the bracket', '🏆'], alley: ['🎲 Join the back game', '🎲'] };
const PAL = {
  shop: { wall: '#caa77a', floor: 'planks', trim: '#6b4a2a', acc: '#c8202d' }, casino: { wall: '#4a1020', floor: 'carpet', trim: '#d8a838', acc: '#0f6b3c' },
  pub: { wall: '#6b3f26', floor: 'planks', trim: '#2c1a10', acc: '#e8b53a' }, office: { wall: '#8fa3b0', floor: 'tile', trim: '#44505a', acc: '#2f7a9a' }, home: { wall: '#d9c4a0', floor: 'planks', trim: '#6b4a2a', acc: '#c8602d' }, school: { wall: '#a8c4a0', floor: 'tile', trim: '#4a5a40', acc: '#e8b53a' }, hall: { wall: '#2a3350', floor: 'carpet', trim: '#d8a838', acc: '#c8202d' }, alley: { wall: '#3a3a42', floor: 'planks', trim: '#1a1a20', acc: '#ff8a3a' }, generic: { wall: '#b8a688', floor: 'planks', trim: '#5a4630', acc: '#7a5a9a' },
};
const FT = {};
function floorTex(kind, base) {
  const key = kind + base; if (FT[key]) return FT[key]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); let s = 99; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  if (kind === 'planks') { for (let i = 0; i < 8; i++) { const g = 150 + r() * 70 | 0; x.fillStyle = `rgb(${g},${g * .78 | 0},${g * .55 | 0})`; x.fillRect(0, i * 16, 128, 15); x.fillStyle = '#0006'; x.fillRect(0, i * 16 + 15, 128, 1); for (let j = 0; j < 2; j++) x.fillRect(r() * 128, i * 16, 1, 15); } }
  else if (kind === 'tile') { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#d8dde0' : '#a8b4bc'; x.fillRect(j * 32, i * 32, 32, 32); } }
  else { x.fillStyle = '#7a1428'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#e8b53a55'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 32 + 16, j * 32 + 16, 5, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return (FT[key] = t);
}
const iconTex = (e) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '96px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/* --- builders: (M, w, d, X, Z, pal, ctx) add furniture to merger M and push solids [x,z,w,d] / spot / npc positions --- */
const table = (M, solids, x, z, w, d, h, col) => { M.box(w, .08, d, x, h, z, col); for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box(.08, h, .08, x + sx * (w / 2 - .1), h / 2, z + sz * (d / 2 - .1), '#3a2a1a'); solids.push([x - w / 2, z - d / 2, w, d]); };
const chair = (M, x, z, col) => { M.box(.42, .08, .42, x, .45, z, col); M.box(.42, .5, .06, x, .75, z - .2, col); for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box(.05, .45, .05, x + sx * .17, .22, z + sz * .17, '#2a1d12'); };
const shelf = (M, solids, x, z, w, rows, items) => { M.box(w, rows * .75 + .2, .45, x, (rows * .75 + .2) / 2, z, '#6b4a2a'); for (let r = 0; r < rows; r++) { M.box(w - .1, .05, .5, x, .3 + r * .75, z + .02, '#8a6238'); for (let i = 0; i < w * 3; i++) M.box(.22, .3 + (i * 7 % 3) * .08, .22, x - w / 2 + .25 + i * .33, .5 + r * .75, z + .04, items[(i + r) % items.length]); } solids.push([x - w / 2, z - .25, w, .5]); };
const KINDS = {
  shop(M, S, w, d, X, Z, P) {
    shelf(M, S, X + w * .3, Z + .5, 3.2, 3, ['#c8202d', '#e8b53a', '#2f7a9a', '#7bd36a', '#f4efe6']); shelf(M, S, X + w * .72, Z + .5, 3.2, 3, ['#b86be8', '#ff8a3a', '#f4efe6', '#3aa7e8']);
    table(M, S, X + w * .5, Z + d * .55, 3.0, .9, .95, '#8a5a2a'); M.box(.5, .4, .35, X + w * .35, 1.2, Z + d * .55, '#1a1a22'); M.box(.35, .25, .2, X + w * .62, 1.1, Z + d * .55, '#e8b53a');
    for (let i = 0; i < 3; i++) { table(M, S, X + 1.2, Z + 2.2 + i * 1.7, 1.4, .8, .75, '#a8794a'); M.box(.5, .2, .5, X + 1.2, .96, Z + 2.2 + i * 1.7, ['#c8202d', '#2f7a9a', '#e8b53a'][i]); }
    M.cyl(.08, .08, 1.6, X + w - 1, .8, Z + 2.2, '#3a2a1a'); M.cyl(.35, .12, .35, X + w - 1, 1.75, Z + 2.2, '#121218'); M.cyl(.45, .45, .06, X + w - 1, 1.95, Z + 2.2, '#121218');
    return { spot: [X + w * .5, Z + d * .55 + 1.1], npc: [X + w * .5, Z + d * .55 - .8, '🧑‍💼', 'Shopkeeper'] };
  },
  casino(M, S, w, d, X, Z, P) {
    for (const [fx, fz] of FELT) { const x = X + w * fx, z = Z + d * fz; M.cyl(1.35, 1.35, .12, x, .88, z, P.acc, 24); M.cyl(1.45, 1.45, .06, x, .84, z, '#3a1a10', 24); M.cyl(.18, .24, .85, x, .42, z, '#2a1a10'); S.push([x - 1.4, z - 1.4, 2.8, 2.8]);
      for (let a = 0; a < 5; a++) chair(M, x + Math.cos(a * 1.25 + .6) * 1.9, z + Math.sin(a * 1.25 + .6) * 1.9, '#7a1428'); for (let i = 0; i < 4; i++) M.cyl(.16, .16, .05 + i * .035, x - .3 + i * .02, .96 + i * .02, z + .1, ['#c8202d', '#f4efe6', '#2f7a9a', '#e8b53a'][i], 10); }
    table(M, S, X + w - 1.4, Z + 1.0, 2.4, .8, 1.0, '#3a1a10'); for (let i = 0; i < 6; i++) M.cyl(.28, .28, .06, X + w - 2.2 + i * .35, .85, Z + 1.0 + 1.0, '#d8a838', 10);
    return { spot: [X + w * .3, Z + d * .45 + 2.1], npc: [X + w - 1.4, Z + .4, '🕴️', 'Dealer'] };
  },
  pub(M, S, w, d, X, Z, P) {
    M.box(w * .62, 1.05, .8, X + w * .5, .52, Z + 1.7, '#3a2210'); M.box(w * .62 + .1, .08, .95, X + w * .5, 1.06, Z + 1.7, '#8a5a2a'); S.push([X + w * .19, Z + 1.3, w * .62, .85]);
    for (let i = 0; i < 5; i++) { const x = X + w * .26 + i * w * .12; M.cyl(.18, .18, .06, x, .7, Z + 2.5, '#c8202d', 12); M.cyl(.04, .04, .7, x, .35, Z + 2.5, '#444', 6); }
    M.box(w * .62, 1.6, .22, X + w * .5, 1.8, Z + .35, '#2c1a10'); for (let i = 0; i < 14; i++) M.cyl(.09, .09, .45 + (i % 3) * .08, X + w * .22 + i * .27, 1.9 + (i % 2) * .5, Z + .32, ['#2f7a4a', '#8a4a1a', '#c8202d', '#2f7a9a'][i % 4], 8);
    for (const [fx, fz] of [[.2, .65], [.5, .7], [.8, .65]]) { const x = X + w * fx, z = Z + d * fz; M.cyl(.6, .6, .06, x, .8, z, '#8a5a2a', 16); M.cyl(.07, .07, .8, x, .4, z, '#2a1a10', 6); S.push([x - .6, z - .6, 1.2, 1.2]); for (const a of [0, 2.1, 4.2]) chair(M, x + Math.cos(a) * 1.0, z + Math.sin(a) * 1.0, '#5a3a1a'); }
    M.box(1.8, 1.6, .5, X + .7, .8, Z + d * .5, '#4a3a38'); M.box(1.2, .8, .1, X + .98, .5, Z + d * .5, '#ff7a2a'); S.push([X + .1, Z + d * .5 - .3, 1.2, .8]);
    return { spot: [X + w * .5, Z + 3.1], npc: [X + w * .5, Z + .95, '🧔', 'Barkeep'] };
  },
  office(M, S, w, d, X, Z, P) {
    table(M, S, X + w * .5, Z + 2.0, 3.2, 1.0, .85, '#5a4a3a'); M.box(.8, .5, .06, X + w * .5 - .6, 1.3, Z + 1.85, '#14181c'); M.box(.5, .06, .3, X + w * .5 + .6, .92, Z + 2.0, '#f4efe6');
    for (let i = 0; i < 3; i++) { M.box(.8, 1.7, .6, X + 1.0 + i * .9, .85, Z + .5, '#6a7480'); S.push([X + .6 + i * .9, Z + .2, .8, .6]); }
    M.box(2.6, 1.3, .08, X + w - 2.0, 2.0, Z + .15, '#e8e8e0'); for (let i = 0; i < 6; i++) M.box(.35, .3, .02, X + w - 3.0 + i * .38, 1.7 + (i % 2) * .6, Z + .2, ['#e8b53a', '#ff6a6a', '#6ad0ff'][i % 3]);
    M.cyl(.3, .24, .4, X + w - 1, .2, Z + d - 1.4, '#7a4a2a', 10); M.ball && 0; M.cyl(.02, .02, .3, X + w - 1, .6, Z + d - 1.4, '#2a7a3a', 5);
    for (const z of [3.8, 5.0]) { chair(M, X + 1.6, Z + z, '#44505a'); } S.push([X + 1.2, Z + 3.5, 1, 1.8]);
    return { spot: [X + w * .5, Z + 3.3], npc: [X + w * .5, Z + .95, '👩‍💼', 'Clerk'] };
  },
  home(M, S, w, d, X, Z, P) {
    M.box(2.6, .7, 1.0, X + w * .3, .35, Z + d * .55, '#b8552a'); M.box(2.6, .8, .25, X + w * .3, .85, Z + d * .55 + .45, '#b8552a'); M.box(.3, .6, 1.0, X + w * .3 - 1.2, .75, Z + d * .55, '#a8482a'); M.box(.3, .6, 1.0, X + w * .3 + 1.2, .75, Z + d * .55, '#a8482a'); S.push([X + w * .3 - 1.3, Z + d * .55 - .5, 2.6, 1.1]);
    M.box(1.8, 1.7, .6, X + w * .72, .85, Z + .5, '#5a3a22'); M.box(1.2, .9, .1, X + w * .72, .75, Z + .82, '#1a1210'); M.box(1.4, .08, .5, X + w * .72, 1.74, Z + .5, '#3a2616'); for (let i = 0; i < 3; i++) M.cyl(.14, .14, .3 - i * .04, X + w * .72 - .4 + i * .4, 1.95, Z + .5, ['#c8202d', '#e8b53a', '#2f7a9a'][i], 8); S.push([X + w * .72 - .9, Z + .2, 1.8, .6]);
    M.box(1.9, .6, 2.4, X + 1.3, .3, Z + 2.6, '#e8d8c0'); M.box(1.9, .5, .3, X + 1.3, .8, Z + 1.5, '#8a4a5a'); M.box(.5, .12, .35, X + 1.3, .64, Z + 1.9, '#f4efe6'); S.push([X + .3, Z + 1.4, 2.0, 2.5]);
    M.box(2.4, .02, 1.5, X + w * .45, .03, Z + d * .7, '#a04a4a'); table(M, S, X + w - 1.5, Z + d - 1.4, 1.1, 1.1, .7, '#8a6238'); M.cyl(.14, .1, .4, X + w - 1.5, .9, Z + d - 1.4, '#e8b53a', 8);
    return { spot: [X + w * .3, Z + d * .55 + 1.2], npc: [X + w * .5, Z + 2.0, '👵', 'Neighbor'] };
  },
  school(M, S, w, d, X, Z, P) {
    M.box(w * .55, 1.3, .08, X + w * .5, 1.9, Z + .15, '#1f3a2a'); M.box(w * .55 + .14, .08, .14, X + w * .5, 2.6, Z + .15, '#6b4a2a'); M.box(w * .55 + .14, .08, .14, X + w * .5, 1.24, Z + .15, '#6b4a2a');
    for (let i = 0; i < 4; i++) M.box(.5, .02, .1, X + w * .3 + i * .6, 1.9 + (i % 2) * .3, Z + .22, '#f4efe6');
    table(M, S, X + w * .5, Z + 2.0, 2.4, 1.0, .85, '#7a5a3a'); M.box(.5, .12, .35, X + w * .5 - .6, .96, Z + 2.0, '#c8202d'); M.cyl(.2, .2, .3, X + w * .5 + .7, 1.0, Z + 2.0, '#2f7a9a', 10);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = X + 1.7 + c * (w - 3.4) / 2, z = Z + 4.2 + r * 1.6; table(M, S, x, z, 1.2, .7, .72, '#a8794a'); chair(M, x, z + .8, '#5a4630'); }
    M.cyl(.5, .5, .06, X + w - 1.0, .03, Z + 2.0, '#7a9a8a', 14); M.cyl(.3, .3, .5, X + w - 1.0, .3, Z + 2.0, '#2f7a9a', 14); M.cyl(.02, .02, .3, X + w - 1.0, .7, Z + 2.0, '#2a7a3a', 5);
    for (let i = 0; i < 3; i++) shelf(M, S, X + 1.0 + i * 1.7, Z + d - .5, 1.5, 2, ['#c8202d', '#2f7a9a', '#e8b53a', '#3a8a4a']);
    return { spot: [X + w * .5, Z + 3.4], npc: [X + w * .5, Z + 1.0, '👨‍🏫', 'Teacher'] };
  },
  hall(M, S, w, d, X, Z, P) {
    M.box(w * .7, .3, 2.0, X + w * .5, .15, Z + 1.5, '#5a1a2a'); M.box(w * .7, .04, 2.0, X + w * .5, .32, Z + 1.5, '#d8a838'); M.box(1.6, 1.2, 1.4, X + w * .5, .9, Z + 1.7, '#3a2210'); M.box(1.8, .1, 1.6, X + w * .5, 1.55, Z + 1.7, '#d8a838'); M.cyl(.28, .18, .4, X + w * .5, 1.8, Z + 1.7, '#e8b53a', 12); M.cyl(.06, .06, .2, X + w * .5, 2.1, Z + 1.7, '#e8b53a', 8); S.push([X + w * .5 - .9, Z + 1.0, 1.8, 1.5]);
    M.box(w * .5, 1.4, .1, X + w * .5, 2.7, Z + .2, '#e8e8e0'); for (let i = 0; i < 8; i++) M.box(.5, .12, .02, X + w * .27 + (i % 4) * .8, 2.4 + Math.floor(i / 4) * .6, Z + .27, i % 3 ? '#16161c' : '#c8202d');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { chair(M, X + 1.6 + c * (w - 3.2) / 3, Z + 3.9 + r * 1.3, '#7a1428'); }
    for (const sx of [1.0, w - 1.0]) { M.cyl(.08, .08, 2.2, X + sx, 1.1, Z + 1.0, '#d8a838', 8); M.cyl(.35, .0, .5, X + sx, 2.35, Z + 1.0, '#c8202d', 10); }
    return { spot: [X + w * .5, Z + 3.0], npc: [X + w * .5 + 1.9, Z + 1.0, '🎙️', 'Host'] };
  },
  alley(M, S, w, d, X, Z, P) {
    for (let i = 0; i < 3; i++) { M.cyl(.45, .45, .9, X + 1.0 + i * 1.0, .45, Z + .8, ['#4a5a4a', '#3a4a5a', '#5a4a3a'][i], 12); M.cyl(.48, .48, .06, X + 1.0 + i * 1.0, .93, Z + .8, '#2a2a30', 12); S.push([X + .5 + i * 1.0, Z + .3, 1, 1]); }
    for (let i = 0; i < 3; i++) M.box(.9, .7, .7, X + w - 1.2, .35 + i * .72, Z + 1.0, ['#7a5a3a', '#6a4a2a', '#8a6a3a'][i]); S.push([X + w - 1.7, Z + .5, 1, 1]);
    M.cyl(.6, .6, .06, X + w * .5, .72, Z + d * .5, '#3a3a30', 16); M.cyl(.45, .5, .72, X + w * .5, .36, Z + d * .5, '#5a3a22', 14); S.push([X + w * .5 - .65, Z + d * .5 - .65, 1.3, 1.3]);
    for (let a = 0; a < 4; a++) M.box(.45, .45, .45, X + w * .5 + Math.cos(a * 1.57) * 1.6, .23, Z + d * .5 + Math.sin(a * 1.57) * 1.6, '#4a4038');
    M.cyl(.04, .04, 2.6, X + .6, 1.3, Z + 2.2, '#222', 6); M.cyl(.22, .22, .12, X + .6, 2.66, Z + 2.2, '#ffb84a', 10); M.box(.02, 1.6, 1.4, X + .35, 1.6, Z + 4.6, '#c8202d');
    return { spot: [X + w * .5, Z + d * .5 + 1.3], npc: [X + w * .5 - 1.4, Z + d * .5 - 1.4, '🕶️', 'Lookout'] };
  },
  generic(M, S, w, d, X, Z, P) {
    table(M, S, X + w * .5, Z + 2.0, 2.6, 1.0, .9, '#6b4a2a'); table(M, S, X + 1.8, Z + d * .6, 1.2, 1.2, .75, '#8a6238'); chair(M, X + 1.8, Z + d * .6 + 1.0, '#5a4630'); table(M, S, X + w - 1.8, Z + d * .6, 1.2, 1.2, .75, '#8a6238');
    return { spot: [X + w * .5, Z + 3.2], npc: [X + w * .5, Z + .95, '🙂', 'Host'] };
  },
};

export function createInteriors({ scene, hud, send, P, rig, D, placeNear, cardroom, extra }) {   // extra: optional room dresser { has(p), enter(R, p), exit(R), frame(t, yaw), tap(x, z) } (the Main Event arena, world/mainevent.js)
  /* Two shared warm PointLights live in the scene from the start at intensity 0 and are moved into the room being visited. A per-room PointLight changes the scene's light count on first entry, which recompiles every lit material (a visible hitch), and rooms stacked up 2 lights each. */
  const POOL = [0, 1].map(() => { const l = new THREE.PointLight(0xffc98a, 0, 14, 2); scene.add(l); return l; }), BULB_G = new THREE.SphereGeometry(.14, 8, 6), BULB_M = new THREE.MeshBasicMaterial({ color: 0xffe0a8 });
  const lightRoom = (R) => POOL.forEach((l, i) => { if (R) { l.position.copy(R.lp[i]); l.intensity = 14; } else l.intensity = 0; });
  const IN = { active: null }, cache = new Map(), X0 = D.w + 40, Z0 = 6; let curSolids = [], curRoom = null;
  world.ov = (x, z) => { if (!IN.active) return undefined; const r = curRoom; if (x < r.x0 + .45 || x > r.x0 + r.w - .45 || z < r.z0 + 1.0 || z > r.z0 + r.d - .35) return true; for (const s of curSolids) if (x > s[0] - .2 && x < s[0] + s[2] + .2 && z > s[1] - .2 && z < s[1] + s[3] + .2) return true; return false; };
  IN.has = (p) => !p.local && p.id !== 'toTown' && p.id !== 'bikepark' && !/^(exit|col:|g:|trail|road|masterkey)/.test(p.id) && !p.sp;
  function build(p) {
    const kind = kindOf(p), pal = PAL[kind], w = kind === 'casino' ? 12 : 10, d = 9, g = new THREE.Group(), M = Merge(), S = [], X = X0, Z = Z0; g.position.set(0, 0, 0);
    const ft = floorTex(pal.floor).clone(); ft.needsUpdate = true; ft.repeat.set(w / 4, d / 4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: ft })); floor.rotation.x = -Math.PI / 2; floor.position.set(X + w / 2, .01, Z + d / 2); floor.receiveShadow = true; g.add(floor);
    const stage = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ color: new THREE.Color(pal.trim).multiplyScalar(.35) })); stage.rotation.x = -Math.PI / 2; stage.position.set(X + w / 2, -.03, Z + d / 2); g.add(stage);
    const wc = pal.wall, H = 3.4;
    M.box(w, H, .25, X + w / 2, H / 2, Z, wc); M.box(.25, 2.4, d, X, 1.2, Z + d / 2, wc); M.box(.25, 2.4, d, X + w, 1.2, Z + d / 2, wc);                // back + side walls
    M.box(w, .28, .25, X + w / 2, .14, Z + .02, pal.trim); M.box(w, .1, .3, X + w / 2, H - .05, Z, pal.trim); M.box(.3, .1, d, X, 2.4, Z + d / 2, pal.trim); M.box(.3, .1, d, X + w, 2.4, Z + d / 2, pal.trim);   // skirting + trim
    const dw = 2.2, dxc = X + w / 2; M.box((w - dw) / 2, .55, .25, X + (w - dw) / 4, .28, Z + d, wc); M.box((w - dw) / 2, .55, .25, X + w - (w - dw) / 4, .28, Z + d, wc);   // low front wall with a door gap
    M.box(.14, 1.6, .14, dxc - dw / 2, .8, Z + d, pal.trim); M.box(.14, 1.6, .14, dxc + dw / 2, .8, Z + d, pal.trim); M.box(dw + .14, .14, .14, dxc, 1.6, Z + d, pal.trim);
    for (let i = 0; i < 3; i++) { const wx = X + w * (.2 + i * .3); M.box(1.5, 1.2, .08, wx, 2.0, Z + .16, pal.trim); M.box(1.34, 1.04, .1, wx, 2.0, Z + .17, '#bfe3f4'); M.box(.06, 1.04, .12, wx, 2.0, Z + .18, pal.trim); }   // back windows
    const k = KINDS[kind](M, S, w, d, X, Z, { ...pal, acc: pal.acc }); g.add(M.mesh());
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: iconTex(p.e || SPOT[kind][1]), transparent: true })); sign.position.set(X + w / 2, 2.85, Z + .2); g.add(sign);
    const lp = []; for (const fx of [.25, .75]) { const pos = new THREE.Vector3(X + w * fx, 2.9, Z + d * .5); lp.push(pos); const bulb = new THREE.Mesh(BULB_G, BULB_M); bulb.position.copy(pos); g.add(bulb); }   // warm light comes from the shared pool (POOL), not per-room PointLights
    scene.add(g); const npc = makePerson(scene, k.npc[2], k.npc[3], new THREE.Color(pal.acc), 1.05); npc.visible = false;
    const R = { lp, g, kind, x0: X, z0: Z, w, d, solids: S, spot: k.spot, npc, npcPos: k.npc, door: [dxc, Z + d - .9] }; if (cardroom && kind === 'casino') cardroom.attach(R, g, S, p); g.visible = false; cache.set(p.id, R); return R;
  }
  IN.enter = (p) => { const R = cache.get(p.id) || build(p); curRoom = R; curSolids = R.solids; IN.active = p; lightRoom(R); R.g.visible = true; R.npc.visible = true; IN.R = R; IN.saved = { x: P.x, z: P.z, dist: rig.dist, pitch: rig.pitch }; rig.dist = Math.max(rig.dist, 15); rig.pitch = Math.max(rig.pitch, .95);
    P.x = R.door[0]; P.z = R.door[1]; P.face = Math.PI; P.tx = null; P.wp = null; P.ride = 0; rig.snap(P.x, P.z); hud.toast(SPOT[R.kind][0].slice(3) + ' · ' + (p.n || '')); if (cardroom && R.cr) cardroom.enter(R); if (extra && extra.has(p)) extra.enter(R, p); };
  IN.exit = () => { const p = IN.active; if (!p) return; const R = curRoom; if (cardroom && R.cr) cardroom.exit(R); if (extra && extra.has(p)) extra.exit(R, p); R.g.visible = false; R.npc.visible = false; lightRoom(null); IN.active = null; if (IN.saved) { rig.dist = IN.saved.dist; rig.pitch = IN.saved.pitch; } const x = p.dx != null ? p.dx : p.x + p.w / 2; let z = p.y + p.h + .8; placeNear(x, z, p); };
  IN.frame = (t, yaw) => { if (!IN.active) return; const R = curRoom; placePerson(R.npc, R.npcPos[0], R.npcPos[1], 0, t, 0, yaw); if (cardroom && R.cr) cardroom.frame(t, yaw); if (R.xtra) extra.frame(t, yaw); };
  IN.tap = (x, z) => !!(IN.active && ((cardroom && curRoom.cr && cardroom.tap(x, z)) || (curRoom.xtra && extra.tap(x, z))));
  IN.door = () => { if (!IN.active) return null; if (cardroom && curRoom.cr) { const x = cardroom.door(); if (x) return x; } const R = curRoom, ds = Math.hypot(P.x - R.spot[0], P.z - R.spot[1]), de = Math.hypot(P.x - R.door[0], P.z - R.door[1]); if (ds < 1.7) return { label: SPOT[R.kind][0], go: () => send({ t: 'act', id: IN.active.id }) }; if (de < 1.3 && P.z > R.z0 + R.d - 1.6) return { label: '🚪 Leave', go: () => hud.fade(() => IN.exit()) }; return { label: '', go: null }; };
  return IN;
}
