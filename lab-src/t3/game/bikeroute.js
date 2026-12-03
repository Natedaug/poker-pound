/* Bike routes: a deterministic "Ribbon Run" for every town, traced along the existing paths (D.path), plus boost pads, ramps, rails and
   collectible streams placed on the straights. Pure data, no THREE: bikefun.js builds the meshes. Same scene = same route for every player. */
import { blocked } from '../world/data.js';

const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function buildRoute(D, scene, spawnX, spawnZ) {
  const W = D.w, H = D.h, rnd = mulberry(hashStr('ribbon:' + scene));
  const open = (cx, cz) => cx > 0 && cz > 0 && cx < W - 1 && cz < H - 1 && D.path[cz * W + cx] === 1 && !blocked(cx + .5, cz + .5);
  const cells = []; for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) if (open(x, z)) cells.push(z * W + x);
  if (cells.length < 14) return null;
  /* start: the open path cell nearest the player's spawn, at least 2.5 away so the gate is a thing you ride toward */
  let s0 = -1, bd = 1e9; for (const k of cells) { const x = k % W + .5, z = ((k / W) | 0) + .5, d = Math.hypot(x - spawnX, z - spawnZ); if (d >= 2.5 && d < bd) { bd = d; s0 = k; } }
  if (s0 < 0) s0 = cells[0];
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  const bfs = (src) => {                                          // distance + parent over the path graph (diagonals only when both sides are open)
    const dist = new Int16Array(W * H).fill(-1), par = new Int32Array(W * H).fill(-1), q = [src]; dist[src] = 0;
    for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W, z = (k / W) | 0;
      for (const [a, b] of NB) { const nx = x + a, nz = z + b; if (!open(nx, nz)) continue; if (a && b && (!open(x + a, z) || !open(x, z + b))) continue; const nk = nz * W + nx; if (dist[nk] >= 0) continue; dist[nk] = dist[k] + 1; par[nk] = k; q.push(nk); } }
    return { dist, par };
  };
  const B0 = bfs(s0), comp = cells.filter((k) => B0.dist[k] >= 0);
  if (comp.length < 14) return null;
  const K = Math.max(4, Math.min(8, Math.round(Math.sqrt(comp.length) / 2.4)));
  const cx = (k) => k % W + .5, cz = (k) => ((k / W) | 0) + .5;
  const pick = [s0];                                              // farthest-point sampling (seeded jitter) spreads the gates over the whole town
  while (pick.length < K) { let bi = -1, bv = -1; for (const k of comp) { let m = 1e9; for (const p of pick) m = Math.min(m, Math.hypot(cx(k) - cx(p), cz(k) - cz(p))); m += rnd() * 2.2; if (m > bv) { bv = m; bi = k; } } pick.push(bi); }
  const order = [pick[0]], rest = pick.slice(1);                  // nearest-neighbour tour from the start; the finish is the start again
  while (rest.length) { const l = order[order.length - 1]; let bi = 0, bv = 1e9; rest.forEach((k, i) => { const d = Math.hypot(cx(k) - cx(l), cz(k) - cz(l)); if (d < bv) { bv = d; bi = i; } }); order.push(rest.splice(bi, 1)[0]); }
  order.push(s0);
  const onPath = (x, z) => { const i = Math.floor(x), j = Math.floor(z); return i > 0 && j > 0 && i < W - 1 && j < H - 1 && D.path[j * W + i] === 1 && !blocked(x, z); };
  const los = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .2); for (let q = 1; q <= n; q++) if (!onPath(ax + (bx - ax) * q / n, az + (bz - az) * q / n)) return false; return true; };
  const poly = [[cx(s0), cz(s0)]], gates = [{ x: cx(s0), z: cz(s0), i: 0 }];
  for (let g = 1; g < order.length; g++) {
    const B = bfs(order[g]), cellsPath = []; let k = order[g - 1]; let guard = 0;   // walk from the previous gate toward this one by descending distance
    while (k !== order[g] && guard++ < 900) { cellsPath.push([cx(k), cz(k)]); let nk = -1, nd = B.dist[k]; const x = k % W, z = (k / W) | 0;
      for (const [a, b] of NB) { const mx = x + a, mz = z + b; if (!open(mx, mz)) continue; if (a && b && (!open(x + a, z) || !open(x, z + b))) continue; const d = B.dist[mz * W + mx]; if (d >= 0 && d < nd) { nd = d; nk = mz * W + mx; } }
      if (nk < 0) break; k = nk; }
    cellsPath.push([cx(order[g]), cz(order[g])]);
    let a = 0; const out = [];                                    // string-pull along the path only (never cut a corner across the grass or a building)
    while (a < cellsPath.length - 1) { let far = a + 1; for (let q = cellsPath.length - 1; q > a; q--) if (los(cellsPath[a][0], cellsPath[a][1], cellsPath[q][0], cellsPath[q][1])) { far = q; break; } out.push(cellsPath[far]); a = far; }
    out.forEach((p) => poly.push(p)); gates.push({ x: cx(order[g]), z: cz(order[g]), i: g, pi: poly.length - 1 });
  }
  gates[0].pi = 0;
  { const gi = new Set(gates.map((g) => g.pi));                  // merge near-collinear points so the straights are long enough for pads, ramps and rails
    const np = poly.filter((p, i) => { if (i === 0 || i === poly.length - 1 || gi.has(i)) return true; const a1 = Math.atan2(p[0] - poly[i - 1][0], p[1] - poly[i - 1][1]), a2 = Math.atan2(poly[i + 1][0] - p[0], poly[i + 1][1] - p[1]); return Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1))) > .22; });
    gates.forEach((g, i) => { g.pi = i === 0 ? 0 : i === gates.length - 1 ? np.length - 1 : np.findIndex((p) => p[0] === g.x && p[1] === g.z); }); poly.length = 0; np.forEach((p) => poly.push(p)); }
  const cum = [0]; for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const len = cum[cum.length - 1];
  /* features on the straights: [pad, ramp, rail, pad, ramp, pad ...] one per long-enough segment, never near a gate or another feature */
  const pads = [], ramps = [], rails = [], streams = [], taken = gates.map((g) => [g.x, g.z, 2.2]);
  const clear = (x, z, a, lenA, wid, back = lenA) => { const sx = Math.sin(a), sz = Math.cos(a); for (let u = -back; u <= lenA; u += .45) for (let v = -wid; v <= wid; v += .45) { if (blocked(x + sx * u + sz * v, z + sz * u - sx * v)) return false; } return true; };
  const free = (x, z, r) => taken.every((t) => Math.hypot(t[0] - x, t[1] - z) > r + t[2] * .5);
  const kinds = ['pad', 'ramp', 'rail', 'pad', 'ramp', 'rail', 'pad', 'ramp']; let ki = 0;
  for (let i = 0; i + 1 < poly.length; i++) {
    const [x0, z0] = poly[i], [x1, z1] = poly[i + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < 2.6) continue;
    const a = Math.atan2(x1 - x0, z1 - z0), sx = Math.sin(a), sz = Math.cos(a), at = (u) => [x0 + sx * u, z0 + sz * u];
    for (let t = 0; t < 3; t++) {                                  // the wanted kind first, then the others: use every straight that can hold something
      const kind = kinds[(ki + t) % kinds.length]; let ok = false;
      if (kind === 'pad') { const [x, z] = at(Math.min(1.5, L * .3)); if (free(x, z, 1.2) && clear(x, z, a, .8, .5)) { pads.push({ x, z, a }); taken.push([x, z, 1.6]); ok = true; } }
      else if (kind === 'ramp' && L >= 5) { for (const f of [.25, .4]) { const [x, z] = at(L * f); if (free(x, z, 1.4) && clear(x, z, a, Math.min(4.6, L * (1 - f) + 1.5), .5, 1)) {
          ramps.push({ x, z, a }); taken.push([x, z, 2]); const orbs = []; for (let d = 1.5; d <= 4.5; d += .75) orbs.push({ x: x + sx * d, z: z + sz * d, y: .5 + 1.15 * Math.sin(Math.PI * (d - .6) / 5.2) });
          streams.push({ orbs, air: 1 }); orbs.forEach((o) => taken.push([o.x, o.z, .3])); ok = true; break; } } }
      else if (kind === 'rail' && L >= 4) { const [x, z] = at(L * .5); if (free(x, z, 1.8) && clear(x, z, a, 1.9, .4)) { rails.push({ x, z, a, len: 3.4 }); taken.push([x, z, 3.6]); ok = true; } }
      if (ok) { ki += t + 1; break; }
    }
  }
  /* town3d (r12): tight paths. Where the straights above left a town short of furniture (the Plaza had no ramp, Sovereign City nothing at all), scan the open path cells in all 8 headings for
     room to hold a pad, a ramp or a rail. Candidates are ordered by distance to the ribbon (seeded jitter), so the pieces sit on or beside the run, are collision-checked with the same clear() and
     only ADD to what exists: the ribbon, gates and every feature placed above are unchanged. Targets are modest so a small town is not littered. */
  { const want = { pad: 2, ramp: 2, rail: 1 }, have = { pad: pads.length, ramp: ramps.length, rail: rails.length };
    const dPoly = (x, z) => { let m = 1e9; for (let i = 0; i < poly.length; i++) m = Math.min(m, Math.hypot(poly[i][0] - x, poly[i][1] - z)); for (let i = 0; i + 1 < poly.length; i++) { const ax = poly[i][0], az = poly[i][1], bx = poly[i + 1][0] - ax, bz = poly[i + 1][1] - az, L2 = bx * bx + bz * bz || 1, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / L2)); m = Math.min(m, Math.hypot(ax + bx * t - x, az + bz * t - z)); } return m; };
    const fr = (x, z, r) => taken.every((t) => Math.hypot(t[0] - x, t[1] - z) > r * .5 + t[2] * .4);   // a little tighter than free(): small towns have little room
    if (have.pad < want.pad || have.ramp < want.ramp || have.rail < want.rail) {
      const cand = []; for (const k of comp) for (let d = 0; d < 8; d++) { const x = cx(k), z = cz(k); cand.push({ x, z, a: d * Math.PI / 4, s: dPoly(x, z) + rnd() * 1.6 }); }
      cand.sort((p, q) => p.s - q.s);
      for (const kind of ['ramp', 'pad', 'rail']) for (const c of cand) { if (have[kind] >= want[kind]) break; const { x, z, a } = c, sx = Math.sin(a), sz = Math.cos(a);
        if (kind === 'ramp') { if (!fr(x, z, 1.4) || !clear(x, z, a, 3.4, .6, 1.3)) continue; ramps.push({ x, z, a }); taken.push([x, z, 2]); const orbs = []; for (let d = 1.5; d <= 3.3; d += .6) orbs.push({ x: x + sx * d, z: z + sz * d, y: .5 + 1.0 * Math.sin(Math.PI * (d - .6) / 4.2) }); streams.push({ orbs, air: 1 }); orbs.forEach((o) => taken.push([o.x, o.z, .3])); have.ramp++; }
        else if (kind === 'rail') { if (!fr(x, z, 1.8) || !clear(x, z, a, 2.0, .5, 2.0)) continue; rails.push({ x, z, a, len: 3.4 }); taken.push([x, z, 3.6]); have.rail++; }
        else { if (!fr(x, z, 1.2) || !clear(x, z, a, .9, .6, .9)) continue; pads.push({ x, z, a }); taken.push([x, z, 1.6]); have.pad++; } } } }
  for (let i = 0; i + 1 < poly.length; i++) {                      // ground streams on the remaining straights
    const [x0, z0] = poly[i], [x1, z1] = poly[i + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < 4.2) continue; const a = Math.atan2(x1 - x0, z1 - z0), sx = Math.sin(a), sz = Math.cos(a), orbs = [];
    for (let d = Math.min(1.4, L * .2); d <= L - 1; d += .8) { const x = x0 + sx * d, z = z0 + sz * d; if (free(x, z, .5) && !blocked(x, z)) orbs.push({ x, z, y: .55 }); }
    if (orbs.length >= 3) { streams.push({ orbs: orbs.slice(0, 6), air: 0 }); orbs.slice(0, 6).forEach((o) => taken.push([o.x, o.z, .3])); }
  }
  return { gates, poly, cum, len, pads, ramps, rails, streams, K: gates.length - 1 };
}
