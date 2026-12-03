/* A* on a 0.25 grid with line-of-sight string pulling. Falls back to the nearest reachable cell. */
import { blocked, world } from './data.js';

export function findPath(sx, sz, tx, tz) {
  const D = world.D, C = .25, GW = Math.ceil(D.w / C), GH = Math.ceil(D.h / C);
  const ci = (x) => Math.max(0, Math.min(GW - 1, Math.floor(x / C))), cj = (z) => Math.max(0, Math.min(GH - 1, Math.floor(z / C)));
  const wx = (i) => (i + .5) * C, wz = (j) => (j + .5) * C, inb = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH;
  const fr = (i, j) => inb(i, j) && !blocked(wx(i), wz(j));
  const si = ci(sx), sj = cj(sz); let ti = ci(tx), tj = cj(tz);
  if (!fr(ti, tj)) {                       // target blocked: nearest free cell
    let f = null;
    for (let r = 1; r < 48 && !f; r++) for (let a = -r; a <= r && !f; a++) for (let b = -r; b <= r && !f; b++) {
      if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; if (fr(ti + a, tj + b)) f = [ti + a, tj + b];
    }
    if (!f) return null; ti = f[0]; tj = f[1]; tx = wx(ti); tz = wz(tj);
  }
  const N = GW * GH, g = new Float32Array(N).fill(1e9), par = new Int32Array(N).fill(-1), closed = new Uint8Array(N), h = [];
  const push = (a) => { h.push(a); let i = h.length - 1; while (i > 0) { const q = (i - 1) >> 1; if (h[q][0] <= h[i][0]) break; [h[q], h[i]] = [h[i], h[q]]; i = q; } };
  const pop = () => { const t = h[0], l = h.pop(); if (h.length) { h[0] = l; let i = 0; for (;;) { let m = i; const a = 2 * i + 1, b = a + 1; if (a < h.length && h[a][0] < h[m][0]) m = a; if (b < h.length && h[b][0] < h[m][0]) m = b; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return t; };
  const k0 = sj * GW + si; g[k0] = 0; push([0, k0]);
  const oct = (i, j) => { const dx = Math.abs(i - ti), dz = Math.abs(j - tj); return dx + dz - .586 * Math.min(dx, dz); };
  let found = 0, it = 0, bd = 1e9, bk = k0;
  while (h.length && it++ < 90000) {
    const [, k] = pop(); if (closed[k]) continue; closed[k] = 1;
    const i = k % GW, j = (k / GW) | 0, dd = (i - ti) ** 2 + (j - tj) ** 2; if (dd < bd) { bd = dd; bk = k; }
    if (i === ti && j === tj) { found = 1; break; }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!a && !b) continue; const ni = i + a, nj = j + b; if (!fr(ni, nj)) continue;
      if (a && b && (!fr(i + a, j) || !fr(i, j + b))) continue;
      const nk = nj * GW + ni, c = g[k] + (a && b ? 1.414 : 1);
      if (c < g[nk]) { g[nk] = c; par[nk] = k; push([c + oct(ni, nj), nk]); }
    }
  }
  if (!found) { if (bk === k0) return null; ti = bk % GW; tj = (bk / GW) | 0; tx = wx(ti); tz = wz(tj); }
  const pts = []; let k = tj * GW + ti; while (k >= 0 && k !== k0) { pts.push([wx(k % GW), wz((k / GW) | 0)]); k = par[k]; }
  pts.reverse(); if (!pts.length) return [[tx, tz]]; pts[pts.length - 1] = [tx, tz];
  const los = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .12); for (let q = 1; q < n; q++) if (blocked(ax + (bx - ax) * q / n, az + (bz - az) * q / n)) return false; return true; };
  const out = []; let ax = sx, az = sz, idx = 0;
  while (idx < pts.length) { let far = idx; for (let q = pts.length - 1; q >= idx; q--) if (los(ax, az, pts[q][0], pts[q][1])) { far = q; break; } out.push(pts[far]); ax = pts[far][0]; az = pts[far][1]; idx = far + 1; }
  return out;
}
