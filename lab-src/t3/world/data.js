/* Loads <scene>.json and exposes collision (blocked) for movement and pathfinding. */
import { SCENE } from '../core/config.js';
import { EXTRA_POIS, STAMP_POIS } from './pois.js';
import { spreadWorld, addLandmarks, IDENT } from './spread.js';
import { loadCast, applyCast } from './cast.js';
const webpOK = () => window.__webpOK || (window.__webpOK = new Promise((res) => { const i = new Image(); i.onload = () => res(i.width === 1); i.onerror = () => res(false); i.src = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='; }));
export const world = { D: null, solids: [], w: 0, h: 0, W: IDENT, G: IDENT, k: 1, A: (id, x, z) => [x, z] };   // W: design-space -> world (world/spread.js), for hard-coded coordinates

export async function loadWorld() {
  /* labperf: scene JSONs embed their textures as lossless WebP (smaller by ~2/3). A browser that cannot decode WebP gets <scene>.png.json (the same file with PNG data URIs) instead. */
  const ok = await webpOK(); let D = null;
  if (!ok) { try { const r = await fetch(SCENE + '.png.json'); if (r.ok) D = await r.json(); } catch (e) { /* fall through to the main file */ } }
  if (!D) D = await (await fetch(SCENE + '.json')).json();
  (EXTRA_POIS[SCENE] || []).concat(STAMP_POIS[SCENE] || []).forEach((p) => D.poi.push(p));
  await loadCast(); applyCast(D);                          // r17: the custom cast (world/cast.js): names, dropped slots, people with a spot of their own; before the spread so they spread with the town
  spreadWorld(D, world);                                   // r13: bigger, looser layout (world/spread.js); ?spread=0 disables
  world.D = D; world.w = D.w; world.h = D.h; world.solids.length = 0;
  D.poi.forEach((p) => { if (!p.sp) world.solids.push([p.x, p.y, p.w, p.h]); });
  D.trees.forEach((t) => world.solids.push([t[0] + .2, t[1] + .2, .6, .6]));
  if (D.spread) addLandmarks(D, world, blocked);
  return D;
}
/** true when a point cannot be walked on (edge, water/painted blockers, buildings, trunks) */
export function blocked(x, z) {
  if (world.ov) { const o = world.ov(x, z); if (o !== undefined) return o; }          // inside an interior: its own walls and furniture
  const D = world.D;
  if (x < .4 || z < .4 || x > D.w - .4 || z > D.h - .4) return true;
  if (D.bg) { const r = D.bg[Math.floor(z * 2)]; if (r && r[Math.floor(x * 2)] === '1') return true; }
  for (const s of world.solids) if (x > s[0] - .15 && x < s[0] + s[2] + .15 && z > s[1] - .1 && z < s[1] + s[3] + .05) return true;
  return false;
}
/** nearest walkable point (spiral search) */
export function unstick(x, z) {
  if (!blocked(x, z)) return [x, z];
  for (let r = .3; r < 5; r += .3) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (!blocked(nx, nz)) return [nx, nz]; }
  return [x, z];
}
