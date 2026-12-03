/* Secrets: a handful of hidden glints per town, off the beaten path. Walk (or fly) into one to find it. XP only, once each; all found = Explorer bonus. */
import * as THREE from 'three';
import { SCENE } from '../core/config.js';
import { blocked, world } from '../world/data.js';
import { glowTex } from '../world/textures.js';
import { sfx } from './audio.js';

const KEY = 'pp3d_disc_' + SCENE, TOTAL = 5;
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

export function createDiscover(scene, { hud, fx, send }) {
  const D = world.D; let seed = 0; for (const ch of SCENE) seed = (seed * 31 + ch.charCodeAt(0)) | 0; seed = Math.abs(seed) + 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const found = new Set(ls(KEY, [])), spots = [];
  /* prefer quiet corners: far from the path network and from other secrets */
  const cand = []; for (let z = 1; z < D.h - 1; z += .7) for (let x = 1; x < D.w - 1; x += .7) { if (!blocked(x, z) && D.path[Math.floor(z) * D.w + Math.floor(x)] !== 1) cand.push([x, z]); }
  while (spots.length < TOTAL && cand.length) {
    let bi = 0, bd = -1; for (let i = 0; i < 60; i++) { const k = (rnd() * cand.length) | 0, c = cand[k], d = spots.reduce((m, s) => Math.min(m, Math.hypot(s.x - c[0], s.z - c[1])), 99); if (d > bd) { bd = d; bi = k; } }
    const c = cand.splice(bi, 1)[0]; spots.push({ x: c[0], z: c[1], i: spots.length });
  }
  const objs = spots.map((s) => {
    const g = new THREE.Group(), gem = new THREE.Mesh(new THREE.OctahedronGeometry(.2), new THREE.MeshBasicMaterial({ color: 0x8af4ff })), gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x7ae6ff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    gl.scale.setScalar(1.6); g.add(gem, gl); g.position.set(s.x, .7, s.z); g.visible = !found.has(s.i); scene.add(g); return { s, g, gem };
  });
  const paint = () => hud.disc(found.size, TOTAL);
  paint();
  return {
    found: () => found.size, total: TOTAL, spots, isFound: (i) => found.has(i), near: (s, x, z) => !found.has(s.i) && Math.hypot(s.x - x, s.z - z) < 7,
    update(t, px, pz, py) {
      for (const o of objs) {
        if (!o.g.visible) continue; o.gem.rotation.y = t * 2; o.g.position.y = .7 + Math.sin(t * 2 + o.s.i) * .12;
        if (Math.hypot(o.s.x - px, o.s.z - pz) < 1.25 && py < 6) {
          o.g.visible = false; found.add(o.s.i); lsSet(KEY, [...found]); sfx.win(); fx.burst(o.s.x, .8, o.s.z, 1.6); paint();
          const all = found.size === TOTAL, xp = 15 + (all ? 60 : 0);
          hud.pop(all ? '🧭 EXPLORER! all secrets found' : '🔍 Secret found! +15 XP'); send({ t: 'disc', xp, n: found.size, total: TOTAL, sc: SCENE, all });
        }
      }
    },
  };
}
