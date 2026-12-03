/* Spread (r13): a load-time layout transform that turns each baked, grid-tight town into a bigger, looser, more organic one.
   The scene JSON stays untouched (old coordinates = "design space"). loadWorld() calls spreadWorld(D) right after the fetch:
     F(x,z)  design -> world: uniform stretch by k plus a smooth, edge-pinned displacement field, so straight roads bend into gentle S curves
     G(x,z)  world -> design (numeric inverse), used to resample the blocked mask (bg), the path grid and the painted ground
   Buildings keep their size and are anchored at their front edge (the door stays on its road), so streets get wider and buildings get breathing room.
   Anything with a hard-coded design-space coordinate elsewhere (scenery SPEC, scene set pieces, bike spots) calls world.W(x,z) to follow.
   Extras: seeded landmarks (fountain plaza, grove, standing stones) in open grass with a winding trail back to the nearest road (painted into the ground + path grid).
   ?spread=0 turns the whole thing off (identity), which is also the before/after switch used by tests. */
import { SCENE, Q } from '../core/config.js';

const CFG = {
  town: { k: 1.7, A: [1.6, 1.4], lx: .8, lz: .9 },
  bay:  { k: 1.7, A: [1.5, 1.8], lx: .9, lz: .8 },
  port: { k: 1.7, A: [1.4, 1.8], lx: .9, lz: .8 },
  fair: { k: 1.8, A: [1.5, 1.6], lx: .9, lz: .8 },
  sov:  { k: 1.6, A: [1.2, 1.4], lx: .9, lz: .8 },
  shack: { k: 1.6, A: [1.2, 1.4], lx: .9, lz: .8 },
};
export const hashS = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const mulb = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const SPREAD_ON = Q.get('spread') !== '0';
export const IDENT = (x, z) => [x, z];

/** warp pair for a design-space map of size w0 x h0 */
export function makeWarp(w0, h0, cfg, seed) {
  const r = mulb(seed), p1 = r() * 6.28, p2 = r() * 6.28, p3 = r() * 6.28, p4 = r() * 6.28, k = cfg.k, [ax, az] = cfg.A, TAU = 6.2832;
  const win = (v, n) => (v <= 0 || v >= n ? 0 : Math.sin(Math.PI * v / n));
  const dX = (x, z) => ax * win(x, w0) * (Math.sin(TAU * z / (h0 * cfg.lz) + p1) + .35 * Math.sin(2.1 * TAU * z / h0 + p3));
  const dZ = (x, z) => az * win(z, h0) * (Math.sin(TAU * x / (w0 * cfg.lx) + p2) + .35 * Math.sin(1.9 * TAU * x / w0 + p4));
  const F = (x, z) => [k * x + dX(x, z), k * z + dZ(x, z)];
  const G = (nx, nz) => { let x = nx / k, z = nz / k; for (let i = 0; i < 8; i++) { x = (nx - dX(x, z)) / k; z = (nz - dZ(x, z)) / k; } return [x, z]; };
  return { F, G, k };
}

/** the main entry. D is the freshly fetched scene (extra pois already pushed). Returns the transformed D (same object). */
export function spreadWorld(D, world) {
  const cfg = CFG[SCENE];
  if (!SPREAD_ON || !cfg) { world.W = IDENT; world.k = 1; world.G = IDENT; world.A = (id, x, z) => [x, z]; return D; }
  const w0 = D.w, h0 = D.h, mg0 = D.mg || 6, { F, G, k } = makeWarp(w0, h0, cfg, hashS('spread:' + SCENE)), rnd = mulb(hashS('jit:' + SCENE));
  const w1 = Math.round(w0 * k), h1 = Math.round(h0 * k), mg1 = Math.round(mg0 * k);
  D.spread = { w0, h0, mg0, gmg0: SCENE === 'sov' ? 0 : mg0, F, G, k, trails: [], plazas: [], oldPath: D.path };
  const old = { path: D.path, bg: D.bg, px: D.px, py: D.py };
  /* the baked blocked mask also fences every building LOT (the grass round a building) so people stay on the roads. In the spread layout the lots are open ground (the building keeps its own
     solid): flood the old mask, and any compact blocked island that holds a building is dropped. Water, the border ring and big masses stay blocked. */
  const GW0 = w0 * 2, GH0 = h0 * 2, lot = new Uint8Array(GW0 * GH0), seen = new Uint8Array(GW0 * GH0), isB = (i, j) => i >= 0 && j >= 0 && i < GW0 && j < GH0 && old.bg[j] && old.bg[j][i] === '1';
  const hubs = D.poi.filter((p) => !p.sp && !p.local && p.w > 1).map((p) => [Math.floor((p.x + p.w / 2) * 2), Math.floor((p.y + p.h / 2) * 2)]);
  for (let j0 = 1; j0 < GH0 - 1; j0++) for (let i0 = 1; i0 < GW0 - 1; i0++) {
    if (seen[j0 * GW0 + i0] || !isB(i0, j0)) continue;
    const comp = [], st = [[i0, j0]]; seen[j0 * GW0 + i0] = 1;
    while (st.length) { const [i, j] = st.pop(); comp.push(j * GW0 + i); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 1 || y < 1 || x >= GW0 - 1 || y >= GH0 - 1 || seen[y * GW0 + x] || !isB(x, y)) continue; seen[y * GW0 + x] = 1; st.push([x, y]); } }
    if (comp.length * .25 > 150) continue;
    if (hubs.some(([hi, hj]) => comp.includes(hj * GW0 + hi) || comp.some((k) => Math.abs((k % GW0) - hi) < 3 && Math.abs(((k / GW0) | 0) - hj) < 3))) comp.forEach((k) => { lot[k] = 1; });
  }
  D.spread.lotCells = lot.reduce((a, v) => a + v, 0);

  /* pois: anchored at the front-centre so each door stays on its (now wider, bending) road; seeded sideways jitter breaks the rows */
  D.poi.forEach((p) => {
    const fx = p.x + p.w / 2, fz = p.y + p.h, [nx0, nz0] = F(fx, fz), jx = (rnd() - .5) * (p.sp ? .3 : .9), jz = p.sp ? 0 : (rnd() - .5) * .5;
    const nx = nx0 + jx, nz = nz0 + jz, ox = p.x, oy = p.y; p._f0 = [fx, fz]; p._f1 = [nx, nz];
    p.x = nx - p.w / 2; p.y = nz - p.h;
    if (p.dx != null) p.dx = nx + (p.dx - fx); if (p.dy != null) p.dy = nz + (p.dy - fz);
    if (p.tex) { p.tex.x += p.x - ox; p.tex.y += p.y - oy; }
  });
  /* painted props (billboards), trees, lamps, npc homes, spawn */
  D.props.forEach((p) => { const [nx, nz] = F(p.x + p.w / 2, p.y + p.h); const ox = p.x, oy = p.y; p.x = nx - p.w / 2; p.y = nz - p.h; if (p.y0 != null) p.y0 += p.y - oy; void ox; });
  D.trees = D.trees.map((t) => { const [nx, nz] = F(t[0] + .5, t[1] + .5); const o = t.slice(); o[0] = nx - .5; o[1] = nz - .5; return o; });
  D.lamps = D.lamps.map((l) => { const [nx, nz] = F(l[0], l[1]); const o = l.slice(); o[0] = nx; o[1] = nz; return o; });
  D.npcs.forEach((n) => { const [nx, nz] = F(n.x, n.y); n.x = nx; n.y = nz; });
  if (D.px != null) { const [a, b] = F(old.px, old.py); D.px = a; D.py = b; }

  /* new grids: resample the blocked mask (2 per unit) and the path grid (1 per unit) through G */
  D.w = w1; D.h = h1; D.mg = mg1;
  const bgv = (ox, oz) => { const r = old.bg[Math.floor(oz * 2)]; if (!r || ox < 0 || oz < 0 || ox >= w0 || oz >= h0) return '1'; const ci = Math.floor(ox * 2); if (lot[Math.floor(oz * 2) * GW0 + ci]) return '0'; return r[ci] || '1'; };
  D.bg = []; for (let j = 0; j < h1 * 2; j++) { let row = ''; for (let i = 0; i < w1 * 2; i++) { const [ox, oz] = G((i + .5) / 2, (j + .5) / 2); row += bgv(ox, oz); } D.bg.push(row); }
  D.path = new Array(w1 * h1).fill(0);
  for (let j = 0; j < h1; j++) for (let i = 0; i < w1; i++) { const [ox, oz] = G(i + .5, j + .5), a = Math.floor(ox), b = Math.floor(oz); if (a >= 0 && b >= 0 && a < w0 && b < h0 && old.path[b * w0 + a] === 1) D.path[j * w1 + i] = 1; }
  world.W = F; world.G = G; world.k = k;
  world.A = (id, x, z) => { const p = D.poi.find((q) => q.id === id); return p && p._f0 ? [x - p._f0[0] + p._f1[0], z - p._f0[1] + p._f1[1]] : F(x, z); };   // design-space point relative to a poi's front-centre (set pieces that belong to a building)
  return D;
}

/* ---- landmarks and winding trails (run once the solids exist; modifies D.trees, D.path, D.landmarks, D.spread.trails/plazas) ---- */
export function addLandmarks(D, world, blocked) {
  const S = D.spread; if (!S) return;
  const rnd = mulb(hashS('lm:' + SCENE)), w = D.w, h = D.h, N = Math.max(2, Math.round(w * h / 520));
  const onPath = (x, z) => D.path[Math.floor(z) * w + Math.floor(x)] === 1;
  const BIG = { minigolf: 6.5, ferris: 6.5, shuffle: 3, stamp: 3 };   // set pieces that are bigger than their poi box
  const nearPoi = (x, z, r) => D.poi.some((p) => { const e = r + (BIG[p.id] || (p.sp || p.local ? 1.2 : 0)); return x > p.x - e && x < p.x + p.w + e && z > p.y - e && z < p.y + p.h + e + (p.sp ? 0 : 1.2); });
  const open = (x, z, R) => { if (blocked(x, z) || onPath(x, z) || nearPoi(x, z, R + .5)) return false; for (let a = 0; a < 12; a++) { const q = a * .5236, X = x + Math.cos(q) * R, Z = z + Math.sin(q) * R; if (blocked(X, Z) || nearPoi(X, Z, .6)) return false; } return true; };
  const spawn = [D.px ?? w / 2, D.py ?? h / 2], KINDS = ['fountain', 'grove', 'stones', 'grove', 'fountain', 'stones'], picks = [];
  const cand = []; for (let z = 4; z < h - 4; z += 1) for (let x = 4; x < w - 4; x += 1) if (open(x, z, 2.3)) cand.push([x + (rnd() - .5) * .6, z + (rnd() - .5) * .6]);
  for (let i = cand.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [cand[i], cand[j]] = [cand[j], cand[i]]; }
  for (const c of cand) { if (picks.length >= N) break; if (Math.hypot(c[0] - spawn[0], c[1] - spawn[1]) < 6) continue; if (picks.some((p) => Math.hypot(p.x - c[0], p.z - c[1]) < 9)) continue; if (!open(c[0], c[1], 2.3)) continue; picks.push({ x: c[0], z: c[1], kind: KINDS[picks.length % KINDS.length] }); }
  D.landmarks = picks;
  /* trail to the nearest road: a gentle quadratic bend sampled and line-of-sight checked; painted in design space, written into the path grid */
  const pc = []; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (D.path[j * w + i] === 1 && !blocked(i + .5, j + .5)) pc.push([i + .5, j + .5]);
  for (const lm of picks) {
    const ord = pc.map((q) => [Math.hypot(q[0] - lm.x, q[1] - lm.z), q]).sort((a, b) => a[0] - b[0]).slice(0, 14);
    for (const [dist, q] of ord) {
      if (dist < 3.2) break; const mx = (lm.x + q[0]) / 2 + (rnd() - .5) * dist * .5, mz = (lm.z + q[1]) / 2 + (rnd() - .5) * dist * .5, pts = [];
      let ok = true; for (let t = 0; t <= 1.0001 && ok; t += .04) { const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t, x = a * lm.x + b * mx + c * q[0], z = a * lm.z + b * mz + c * q[1]; if (blocked(x, z)) ok = false; pts.push([x, z]); }
      if (!ok) continue;
      pts.forEach(([x, z]) => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const i = Math.floor(x + dx * .9), j = Math.floor(z + dz * .9); if (i > 0 && j > 0 && i < w - 1 && j < h - 1 && !blocked(i + .5, j + .5)) D.path[j * w + i] = 1; } });
      S.trails.push(pts); break;
    }
    S.plazas.push({ x: lm.x, z: lm.z, r: lm.kind === 'fountain' ? 2.3 : lm.kind === 'stones' ? 1.8 : 1.5 });
    if (lm.kind === 'grove') {                                     // a ring of trees (kinds copied from the scene's own trees) with a gap on the south side
      const kind = (D.trees.find((t) => t[2]) || [0, 0])[2];
      for (let a = 0; a < 7; a++) { const q = .5 + a * (Math.PI * 2 - 1.2) / 7 + 1.1, X = lm.x + Math.cos(q) * 2.3, Z = lm.z - Math.sin(q) * 2.0; if (!blocked(X, Z)) { const t = [X - .5, Z - .5]; if (kind) t.push(kind); D.trees.push(t); world.solids.push([t[0] + .2, t[1] + .2, .6, .6]); } }
    }
  }
}
