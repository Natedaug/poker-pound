/* A small standing stone with Naite's plaque, for towns where the big statue does not fit (Poker Town is too crowded for the plinth and has none).
   Returns the same shape the story module reads from the statue: { x, z, scale, plaque (the mesh), stand:[x,z] (where to stand to read it), hit (tap radius), plaqueSize }. */
import * as THREE from 'three';
import { Merge } from './arch.js';
import { world, blocked } from './data.js';
import { glowTex } from './textures.js';

export function buildPlaqueStone(scene, D) {
  const px = D.px || D.w / 2, pz = D.py || D.h / 2; let best = null;
  for (const [pm, rm, sx, sz] of [[1.1, .8, 1.1, 1.6], [.6, .4, 1.1, 1.2], [.3, .2, 1.0, .9]]) {   // relax clearances until a spot exists
    let bd = 1e9;
    for (let x = 2.5; x < D.w - 2.5; x += .5) for (let z = 2.5; z < D.h - 2.5; z += .5) {
      const d = Math.hypot(x - px, z - pz); if (d < 3 || d >= bd || d > 16) continue;
      if (D.poi.some((p) => x > p.x - pm && x < p.x + p.w + pm && z > p.y - pm && z < p.y + p.h + pm + .3)) continue;
      if (D.props.some((p) => x > p.x - rm && x < p.x + p.w + rm && z > p.y - rm && z < p.y + p.h + rm)) continue;
      let ok = true; for (let a = -sx; a <= sx && ok; a += .55) for (let b = -.8; b <= sz; b += .4) if (blocked(x + a, z + b)) { ok = false; break; }
      if (ok) { best = [x, z]; bd = d; }
    }
    if (best) break;
  }
  if (!best) return { update() {} };
  const [x, z] = best, g = new THREE.Group(); g.position.set(x, 0, z);
  const M = Merge(), s1 = '#8c8780', s2 = '#a8a298', s3 = '#c4beb2', gold = '#d8a838';
  M.box(2.1, .3, 1.1, 0, .15, 0, s1); M.box(1.8, .2, .9, 0, .4, 0, s2); M.box(1.6, 1.5, .4, 0, 1.25, 0, s3); M.box(1.7, .1, .5, 0, 2.05, 0, gold); M.box(1.7, .08, .5, 0, .52, 0, gold);
  const body = M.mesh(); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .68), new THREE.MeshBasicMaterial({ transparent: true })); pl.position.set(0, 1.25, .21); g.add(pl);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd27a, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(5, 4, 1); gl.position.set(0, 1.4, .3); g.add(gl);
  scene.add(g); world.solids.push([x - 1.05, z - .55, 2.1, 1.1]);
  return { x, z, scale: .5, plaque: pl, stand: [x, z + 1.7], hit: 1.5, plaqueSize: [1.5, .68], stone: true, fans: [], update() {} };
}
