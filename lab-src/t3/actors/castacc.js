/* Cast accessories (r17): small shared-geometry props for people whose look asks for them (look.acc): shades, glasses, cig, cigar, phone.
   Head parts sit on the head (radius .95, face toward +z), the phone on the body. Geometry and materials are created once and shared; nothing allocates per frame. */
import * as THREE from 'three';

let G = null;
const M = {};
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
function init() {
  if (G) return G;
  G = {
    lens: new THREE.BoxGeometry(.52, .3, .1), bar: new THREE.BoxGeometry(.5, .07, .08), arm: new THREE.BoxGeometry(.07, .07, .6),
    ring: new THREE.TorusGeometry(.2, .035, 6, 14), cig: new THREE.CylinderGeometry(.045, .045, .62, 6), tip: new THREE.SphereGeometry(.06, 6, 5), cigar: new THREE.CylinderGeometry(.08, .075, .8, 7),
    phone: new THREE.BoxGeometry(.42, .66, .05), scr: new THREE.PlaneGeometry(.34, .56),
  };
  M.blk = lam('#101014'); M.paper = lam('#f4efe4'); M.ember = new THREE.MeshBasicMaterial({ color: '#ff7a28' }); M.cigar = lam('#6b3f1f'); M.band = lam('#d8b25a'); M.phone = lam('#1b1b20'); M.scr = new THREE.MeshBasicMaterial({ color: '#7fd4ff' }); M.wire = lam('#2a2018');
  return G;
}
const mk = (g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const BUILDERS = {
  shades(h) { const g = init(); [-1, 1].forEach((s) => h.add(mk(g.lens, M.blk, s * .36, .16, .8, 0, s * -.42))); h.add(mk(g.bar, M.blk, 0, .2, .92)); [-1, 1].forEach((s) => h.add(mk(g.arm, M.blk, s * .74, .18, .5, 0, s * -.4))); },
  glasses(h) { const g = init(); [-1, 1].forEach((s) => h.add(mk(g.ring, M.wire, s * .34, .16, .86, 0, s * -.35))); h.add(mk(g.bar, M.wire, 0, .2, .93)); },
  cig(h) { const g = init(); const c = mk(g.cig, M.paper, .24, -.34, .98, Math.PI / 2 + .2, 0, 0); h.add(c); h.add(mk(g.tip, M.ember, .24, -.3, 1.31)); },
  cigar(h) { const g = init(); h.add(mk(g.cigar, M.cigar, .26, -.36, 1.0, Math.PI / 2 + .25, 0, 0)); h.add(mk(g.bar, M.band, .26, -.34, 1.06, 0, 0, 0)); h.add(mk(g.tip, M.ember, .26, -.27, 1.43)); },
  phone(h, b) { const g = init(); const p = mk(g.phone, M.phone, .42, .5, .86, -.35, -.2, .12); p.add(mk(g.scr, M.scr, 0, 0, .03)); b.add(p); },
};
/** add the accessories in `list` to a person made by makePerson (u = userData) */
export function addAcc(u, list) { for (const k of list || []) { const f = BUILDERS[k]; if (f) f(u.head, u.body); } }
