/* Street-level life and polish, all cheap: every effect is one or two instanced/merged draw calls, built once, updated in place (no per-frame allocation).
   - pavers, manholes and leaf litter on the paths (breaks up the flat ground)
   - lantern strings between the street lamps (lit at dusk and night)
   - chimney smoke
   - rain: wet-darkened ground, puddles that catch the sky, and ripples
   - snow: footprints behind the player */
import * as THREE from 'three';
import { state, SCENE } from '../core/config.js';
import { world, blocked } from './data.js';
import { glowTex } from './textures.js';
import { season, weather } from './weather.js';

const LANTERN_PAL = {
  town: [0xffb04a, 0xff6a4a, 0xffe08a, 0xff8a3a], fair: [0xff4a7a, 0xffd23a, 0x4ad0ff, 0xb06aff, 0xff8a3a], sov: [0xffc040, 0xff4a3a, 0xffe6a0],
  port: [0xfff0c8, 0xffb860, 0xff7a4a], bay: [0xff4ad0, 0x4af0ff, 0xb08aff, 0xffe06a],
};

export function createStreetLife(scene, D, { chimneys = [] } = {}) {
  const w = D.w, h = D.h, q = state.quality, W = weather(), SE = season();
  let seed = 4242 + SCENE.length * 97; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const onPath = (x, z) => D.path && D.path[Math.floor(z) * w + Math.floor(x)] === 1;
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), v3 = new THREE.Vector3(), sc3 = new THREE.Vector3(), col = new THREE.Color();
  const put = (im, i, x, y, z, sx, sy, sz, ry) => { eu.set(0, ry, 0); qt.setFromEuler(eu); m4.compose(v3.set(x, y, z), qt, sc3.set(sx, sy, sz)); im.setMatrixAt(i, m4); };
  const free = (x, z) => x > .6 && z > .6 && x < w - .6 && z < h - .6 && !blocked(x, z);
  const pickPath = (tries = 40) => { for (let i = 0; i < tries; i++) { const x = .6 + rnd() * (w - 1.2), z = .6 + rnd() * (h - 1.2); if (onPath(x, z) && free(x, z)) return [x, z]; } return null; };
  const tickers = [];

  /* ---- ground detail: pavers (soft light/dark patches), manholes, leaf litter ---- */
  {
    const area = w * h, N = Math.min(220, Math.round(area * .32));
    const ov = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .13, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const pav = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, .5, .004, 5), ov, N); let n = 0;
    for (let i = 0; i < N; i++) { const p = pickPath(); if (!p) continue; put(pav, n, p[0], .012, p[1], .2 + rnd() * .35, 1, .12 + rnd() * .3, rnd() * 3.14); pav.setColorAt(n++, col.setHex(rnd() < .5 ? 0x000000 : 0xffffff)); }
    pav.count = n; pav.instanceMatrix.needsUpdate = true; if (pav.instanceColor) pav.instanceColor.needsUpdate = true; if (n) scene.add(pav);
    const mh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .2, .012, 14), new THREE.MeshLambertMaterial({ color: 0x3c3a44, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 5); let k = 0;
    for (let i = 0; i < 5; i++) { const p = pickPath(); if (p) put(mh, k++, p[0], .014, p[1], 1, 1, 1, 0); }
    mh.count = k; if (k) scene.add(mh);
    if (SE === 'autumn' && W !== 'snow') {                                   // leaf litter in autumn
      const L = Math.min(160, Math.round(area * .3)), lf = new THREE.InstancedMesh(new THREE.CircleGeometry(.5, 4), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), L), lc = [0xd9822a, 0xb5551f, 0xe6b03a, 0x8a4a22, 0xa8742a]; let c = 0;
      for (let i = 0; i < L; i++) { let x = .6 + rnd() * (w - 1.2), z = .6 + rnd() * (h - 1.2); if (!free(x, z)) continue; eu.set(-Math.PI / 2, 0, rnd() * 6.28); qt.setFromEuler(eu); m4.compose(v3.set(x, .016, z), qt, sc3.set(.09 + rnd() * .07, .06 + rnd() * .05, 1)); lf.setMatrixAt(c, m4); lf.setColorAt(c++, col.setHex(lc[(rnd() * lc.length) | 0])); }
      lf.count = c; if (c) scene.add(lf);
    }
  }

  /* ---- lantern strings between nearby street lamps ---- */
  const pal = LANTERN_PAL[SCENE];
  if (pal && D.lamps && D.lamps.length > 1) {
    const L = D.lamps, links = [], deg = new Array(L.length).fill(0);
    const pairs = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const d = Math.hypot(L[i][0] - L[j][0], L[i][1] - L[j][1]); if (d > 1.6 && d < 5.2) pairs.push([d, i, j]); }
    pairs.sort((a, b) => a[0] - b[0]); for (const [d, i, j] of pairs) if (deg[i] < 2 && deg[j] < 2) { deg[i]++; deg[j]++; links.push([i, j, d]); }
    let total = 0; const cap = q > 1 ? 110 : 60; links.forEach((l) => { l.n = Math.max(2, Math.round(l[2] / .85)); total += l.n; });
    const lan = new THREE.InstancedMesh(new THREE.SphereGeometry(.085, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: true }), Math.min(total, cap) || 1);
    const seg = []; let c = 0;
    for (const [i, j, d] of links) {
      const a = L[i], b = L[j], n = links.find((l) => l[0] === i && l[1] === j).n, sag = .1 + d * .05, SEG = 6;
      for (let s = 0; s < SEG; s++) for (const t of [s / SEG, (s + 1) / SEG]) seg.push(a[0] + (b[0] - a[0]) * t, 1.0 - 4 * sag * t * (1 - t), a[1] + (b[1] - a[1]) * t);
      for (let s = 1; s <= n && c < cap; s++) { const t = s / (n + 1), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = 1.0 - 4 * sag * t * (1 - t) - .09; put(lan, c, x, y, z, 1, 1.25, 1, 0); const cc = col.setHex(pal[(rnd() * pal.length) | 0]); if (!state.lit) cc.multiplyScalar(.8); lan.setColorAt(c++, cc); }
    }
    lan.count = c; scene.add(lan);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: state.lit ? 0x8a7a66 : 0x4a3f38, fog: true })));
  }

  /* ---- chimney smoke ---- */
  if (chimneys.length && W !== 'storm') {
    const C = chimneys.slice(0, q > 1 ? 10 : 5), PER = 4, N = C.length * PER, pos = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const ph = new Float32Array(N); for (let i = 0; i < N; i++) ph[i] = rnd();
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex(), color: state.night ? 0x8a94b8 : SE === 'winter' ? 0xffffff : 0xdad6d0, size: 1.1, sizeAttenuation: true, transparent: true, opacity: state.night ? .22 : .32, depthWrite: false, fog: true })); pts.frustumCulled = false; scene.add(pts);
    const cold = SE === 'winter' || W === 'snow' || W === 'fog' ? 1.4 : 1;
    tickers.push((t) => {
      for (let i = 0; i < N; i++) { const c = C[(i / PER) | 0], u = (t * .09 * cold + ph[i]) % 1, o = i * 3; pos[o] = c.x + Math.sin(u * 5 + i) * .12 + u * .9; pos[o + 1] = c.y + .3 + u * 1.9; pos[o + 2] = c.z + Math.cos(u * 4 + i) * .1; }
      g.attributes.position.needsUpdate = true;
    });
  }

  /* ---- rain: wet ground, puddles, ripples ---- */
  if (W === 'rain' || W === 'storm') {
    scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.material.map && Math.abs(o.rotation.x + Math.PI / 2) < .01 && o.geometry.parameters.width >= w) o.material.color.multiplyScalar(.8); });
    const P = Math.min(26, Math.round(w * h * .05)), sky = scene.fog ? scene.fog.color.clone().lerp(new THREE.Color(state.lit ? 0xffd9a0 : 0xbfd6ee), .35) : new THREE.Color(0xaec4de);
    const pud = new THREE.InstancedMesh(new THREE.CircleGeometry(.5, 14), new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: state.night ? .5 : .42, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), P);
    const spots = []; for (let i = 0; i < P; i++) { const p = pickPath(); if (!p) continue; const r = .3 + rnd() * .5; eu.set(-Math.PI / 2, 0, rnd() * 6); qt.setFromEuler(eu); m4.compose(v3.set(p[0], .02, p[1]), qt, sc3.set(r * 1.5, r, 1)); pud.setMatrixAt(spots.length, m4); spots.push([p[0], p[1], r]); }
    pud.count = spots.length; if (spots.length) scene.add(pud);
    const rip = new THREE.InstancedMesh(new THREE.RingGeometry(.42, .5, 18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), spots.length || 1);
    rip.count = spots.length; rip.frustumCulled = false; scene.add(rip); let f = 0;
    tickers.push((t) => {
      if ((f++ & 1) || !spots.length) return;
      for (let i = 0; i < spots.length; i++) { const s = spots[i], u = (t * (W === 'storm' ? 1.6 : 1.05) + i * .37) % 1; eu.set(-Math.PI / 2, 0, 0); qt.setFromEuler(eu); const r = s[2] * (.25 + u * .6); m4.compose(v3.set(s[0] + Math.sin(i * 7) * s[2] * .4, .024, s[1] + Math.cos(i * 5) * s[2] * .25), qt, sc3.set(r, r, 1)); rip.setMatrixAt(i, m4); }
      rip.instanceMatrix.needsUpdate = true; rip.material.opacity = .45;
    });
  }

  /* ---- snow: footprints behind the walker ---- */
  if (W === 'snow') {
    const N = 56, fp = new THREE.InstancedMesh(new THREE.CircleGeometry(.5, 8), new THREE.MeshBasicMaterial({ color: 0x9aa6bf, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), N);
    fp.frustumCulled = false; eu.set(-Math.PI / 2, 0, 0); let n = 0, side = 1, lx = 1e9, lz = 1e9; for (let i = 0; i < N; i++) { m4.makeScale(0, 0, 0); fp.setMatrixAt(i, m4); } scene.add(fp);
    tickers.push((t, dt, P) => {
      if (!P || !P.moving || P.fly || P.ride || P.alt > .1) return; const dx = P.x - lx, dz = P.z - lz;
      if (dx * dx + dz * dz < .36) return; lx = P.x; lz = P.z; side = -side; const ry = Math.atan2(dx, dz);
      eu.set(-Math.PI / 2, 0, -ry); qt.setFromEuler(eu); m4.compose(v3.set(P.x + Math.cos(ry) * .09 * side, .022, P.z - Math.sin(ry) * .09 * side), qt, sc3.set(.11, .2, 1)); fp.setMatrixAt(n % N, m4); n++; fp.instanceMatrix.needsUpdate = true;
    });
  }

  return { update(t, dt, P) { for (let i = 0; i < tickers.length; i++) tickers[i](t, dt, P); } };
}
