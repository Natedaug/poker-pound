/* Street furniture: benches, planters, hydrants, crates, barrels and mailboxes placed beside building doors and along walkable edges.
   Everything is merged into ONE vertex-coloured mesh; each piece also adds a small solid so you walk around it. Deterministic (seeded by position). */
import * as THREE from 'three';
import { Merge } from './arch.js';
import { world, blocked } from './data.js';
import { rnd } from '../core/util.js';
import { state } from '../core/config.js';

const WOOD = ['#8a5a2a', '#6b4a2a', '#a0703a'];
const PIECES = {
  bench: (M, x, z, i) => { M.box(1.1, .08, .38, x, .42, z, WOOD[i % 3]); M.box(1.1, .36, .06, x, .66, z - .18, WOOD[(i + 1) % 3]); for (const s of [-.45, .45]) M.box(.08, .4, .34, x + s, .2, z, '#2a2a30'); return [1.2, .5]; },
  planter: (M, x, z, i) => { M.box(.8, .35, .5, x, .18, z, '#7a4a30'); M.box(.74, .06, .44, x, .36, z, '#3a2a1a'); for (let k = 0; k < 4; k++) M.geo(new THREE.IcosahedronGeometry(.16 + (k % 2) * .05, 0), x - .27 + k * .18, .5 + (k % 2) * .06, z + (k % 3 - 1) * .08, ['#4f9a4f', '#6fb35a', '#d85a7a', '#e8b53a'][(k + i) % 4]); return [.85, .55]; },
  hydrant: (M, x, z) => { M.cyl(.11, .13, .5, x, .25, z, '#c8202d', 8); M.cyl(.14, .14, .06, x, .52, z, '#9a1620', 8); M.geo(new THREE.SphereGeometry(.1, 8, 6), x, .6, z, '#c8202d'); M.box(.3, .08, .08, x, .35, z, '#c8202d'); return [.35, .35]; },
  crates: (M, x, z, i) => { M.box(.5, .5, .5, x, .25, z, WOOD[i % 3], 0, .2, 0); M.box(.4, .4, .4, x + .45, .2, z + .1, WOOD[(i + 2) % 3], 0, -.3, 0); M.box(.34, .34, .34, x + .1, .67, z, WOOD[(i + 1) % 3], 0, .5, 0); return [1.0, .7]; },
  barrel: (M, x, z, i) => { M.cyl(.24, .24, .6, x, .3, z, '#6b4a2a', 10); for (const y of [.12, .48]) M.cyl(.255, .255, .04, x, y, z, '#2a2a30', 10); M.cyl(.22, .22, .02, x, .61, z, '#3a2616', 10); return [.5, .5]; },
  mailbox: (M, x, z) => { M.box(.07, .7, .07, x, .35, z, '#3a3a40'); M.box(.34, .22, .24, x, .78, z, '#2f5fb0'); M.geo(new THREE.CylinderGeometry(.12, .12, .34, 10, 1, false, 0, Math.PI), x, .89, z, '#2f5fb0', 0, 0, Math.PI / 2); M.box(.03, .14, .03, x + .18, .88, z, '#e8b53a'); return [.35, .35]; },
};
const SEQ = ['bench', 'planter', 'crates', 'hydrant', 'barrel', 'mailbox'];

export function buildStreetProps(scene, D, { mode = 'town' } = {}) {
  const M = Merge(); let n = 0;
  const free = (x, z, w, d) => !blocked(x - w / 2, z - d / 2) && !blocked(x + w / 2, z - d / 2) && !blocked(x - w / 2, z + d / 2) && !blocked(x + w / 2, z + d / 2) && !world.solids.some((s) => x + w / 2 > s[0] && x - w / 2 < s[0] + s[2] && z + d / 2 > s[1] && z - d / 2 < s[1] + s[3]);
  const put = (kind, x, z, i) => { if (!free(x, z, .9, .6)) return; const sz = PIECES[kind](M, x, z, i); if (kind === 'bench') (D.benches || (D.benches = [])).push([x, z]); world.solids.push([x - sz[0] / 2, z - sz[1] / 2, sz[0], sz[1]]); n++; };
  D.poi.forEach((p, i) => {
    if (p.sp || p.local || /^(exit|trail|road|toTown)/.test(p.id)) return;
    const dx = p.dx != null ? p.dx : p.x + p.w / 2, zf = p.y + p.h + .55, r = (k) => rnd(i * 7 + k, 1);
    const left = SEQ[(i + 1) % 3 === 0 ? 1 : 0], right = SEQ[2 + (i % 4)];
    /* r13: less clutter in the camera view. Full set on tier 2; tier 1 keeps one piece per side and drops the extras; tier 0 furnishes every other door with a single piece. */
    const T = state.tier;
    if (T === 0 && i % 2) return;
    put(left, dx - 1.7 - r(1) * .6, zf, i); if (T >= 1 || i % 4 === 0) put(right, dx + 1.7 + r(2) * .6, zf, i + 1);
    if (T >= 2 && r(3) > .55) put('planter', p.x + .6, zf, i + 2);
    if (T >= 2 && r(4) > .6) put('hydrant', p.x + p.w - .5, zf + .1, i);
  });
  if (!n) return;
  const mesh = M.mesh(); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
}
