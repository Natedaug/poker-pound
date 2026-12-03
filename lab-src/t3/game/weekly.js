/* Weekly event dressing for the lab. The game page owns the event (ISO week -> story/weekly.json) and mirrors it with {t:'story',k:'weekly',w:{id,name,icon,palette,props,done,total}}.
   This module only decorates: coloured lamp halos, pennant garlands between nearby lamps, a few themed props round the statue, and a small chip (tap = open the event sheet in the game).
   Standing next to the statue sends {t:'story',k:'wk_visit'} once. Subscribes through PPSTORY.sub (the bridge keeps a single on('story') handler). All decoration is instanced and never collides. */
import * as THREE from 'three';
import { state } from '../core/config.js';
import { glowTex } from '../world/textures.js';
import { blocked } from '../world/data.js';

export function createWeekly({ scene, D, P, statue, send }) {
  const root = new THREE.Group(); root.name = 'weekly'; scene.add(root);
  let cur = null, halos = null, flags = null, built = '', visited = false;
  const L = (D && D.lamps) || [];
  const sx = statue && statue.x != null ? statue.x : null, sz = statue && statue.z != null ? statue.z : null;
  const clear = () => { root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); while (root.children.length) root.remove(root.children[0]); halos = flags = null; };
  const css = document.createElement('style');
  css.textContent = '#wkchip{position:fixed;right:12px;top:calc(104px + env(safe-area-inset-top));z-index:5;display:none;align-items:center;gap:6px;min-height:44px;min-width:44px;padding:4px 12px;border-radius:999px;border:1px solid #ffd25a88;background:#0b1026e0;color:#ffe9a8;font:700 13px system-ui;cursor:pointer;pointer-events:auto}#wkchip.on{display:flex}#wkchip.done{background:#2a7a4a;color:#fff;border-color:#9fe8b8}';
  document.head.appendChild(css);
  const chip = document.createElement('button'); chip.id = 'wkchip'; chip.onclick = () => send({ t: 'story', k: 'wk_open' }); document.body.appendChild(chip);

  function inst(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; return m; }
  function build(w) {
    clear(); const pal = (w.palette || ['#ffd25a']).map((c) => new THREE.Color(c)), hi = state.quality >= 2, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
    /* lamp halos: a coloured glow around each bulb (also reads in daylight, stronger at night) */
    if (L.length) {
      halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, opacity: state.night ? .85 : .5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), L.length);
      halos.frustumCulled = false; const cam = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.9, 0, 0));
      L.forEach((l, i) => { M4.compose(V.set(l[0], 1.1, l[1]), cam, S.set(2.6, 2.6, 2.6)); halos.setMatrixAt(i, M4); halos.setColorAt(i, c.copy(pal[i % pal.length])); }); root.add(halos);
    }
    /* pennant garlands between lamps that are close together (capped) */
    const segs = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const d = Math.hypot(L[i][0] - L[j][0], L[i][1] - L[j][1]); if (d > 1.5 && d < 9.5 && segs.length < (hi ? 90 : 45)) segs.push([L[i], L[j], d]); }
    const per = 5, tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.2, 0, 0, .2, 0, 0, 0, -.42, 0], 3)); tri.computeVertexNormals();
    flags = new THREE.InstancedMesh(tri, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), Math.max(1, segs.length * per)); flags.frustumCulled = false; let k = 0;
    segs.forEach(([a, b, d], s) => { const ang = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let f = 0; f < per; f++) { const u = (f + .5) / per, sag = Math.sin(u * Math.PI) * .22 * Math.min(1.4, d / 6);
      Q.setFromEuler(new THREE.Euler(0, ang + Math.PI / 2, 0)); M4.compose(V.set(a[0] + (b[0] - a[0]) * u, 1.07 - sag, a[1] + (b[1] - a[1]) * u), Q, S.set(1, 1, 1)); flags.setMatrixAt(k, M4); flags.setColorAt(k, c.copy(pal[(f + s) % pal.length])); k++; } });
    flags.count = k; root.add(flags);
    /* themed props round the statue (no collision, purely visual) */
    if (sx != null && state.quality >= 1) { const g = new THREE.Group(), kind = w.props, mat = (col) => new THREE.MeshLambertMaterial({ color: col }), ring = (n, r, a0, fn) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; const x = sx + Math.cos(a) * r, z = sz + Math.sin(a) * r; let ok = true; try { ok = !blocked(x, z); } catch (e) {} if (ok) fn(x, z, a, i); } };
      const add = (geo, col, x, y, z, ry) => { const m = new THREE.Mesh(geo, mat(col)); m.position.set(x, y, z); if (ry) m.rotation.y = ry; g.add(m); return m; };
      if (kind === 'harvest') ring(7, 7.2, .3, (x, z, a, i) => { if (i % 2) add(new THREE.SphereGeometry(.34, 10, 8), '#e8761c', x, .3, z).scale.y = .8; else add(new THREE.BoxGeometry(.9, .5, .55), '#d9b45a', x, .25, z, -a); });
      else if (kind === 'dock') ring(6, 7.0, .2, (x, z, a, i) => { add(new THREE.BoxGeometry(.7, .6, .7), '#9a6b3a', x, .3, z, a); if (i % 2) { add(new THREE.CylinderGeometry(.03, .03, 1.5, 5), '#6b4a2a', x, .75, z); add(new THREE.BoxGeometry(.62, .42, .04), i % 4 === 1 ? '#e84a3a' : '#f4efe6', x, 1.5, z, a + Math.PI / 2); } });
      else if (kind === 'lantern') ring(8, 6.6, 0, (x, z, a) => { add(new THREE.CylinderGeometry(.03, .03, 2.2, 5), '#4a3a2a', x, 1.1, z); add(new THREE.SphereGeometry(.28, 10, 8), pal[0].getHex(), x, 2.3, z).scale.y = 1.2; });
      else if (kind === 'picnic') ring(5, 7.0, .5, (x, z, a, i) => { add(new THREE.BoxGeometry(1.7, .04, 1.3), i % 2 ? '#f4efe6' : '#e8556a', x, .03, z, a); add(new THREE.BoxGeometry(.3, .18, .22), '#d9b45a', x + .2, .14, z); });
      else ring(2, 6.5, 1.2, (x, z, a) => { add(new THREE.BoxGeometry(2.6, .35, 1.4), '#3a2a48', x, .18, z, a + Math.PI / 2); add(new THREE.BoxGeometry(2.6, .14, .1), pal[0].getHex(), x, 2.2, z, a + Math.PI / 2); add(new THREE.CylinderGeometry(.04, .04, 2.2, 5), '#2a2a30', x + Math.cos(a + 1.57) * 1.25, 1.1, z + Math.sin(a + 1.57) * 1.25); add(new THREE.CylinderGeometry(.04, .04, 2.2, 5), '#2a2a30', x - Math.cos(a + 1.57) * 1.25, 1.1, z - Math.sin(a + 1.57) * 1.25); });
      root.add(g); }
    built = w.id;
  }
  function paint(w) {
    chip.textContent = w.icon + ' ' + (w.done | 0) + '/' + w.total; chip.classList.toggle('on', true); chip.classList.toggle('done', (w.done | 0) >= w.total);
    chip.setAttribute('aria-label', w.name + ': ' + (w.done | 0) + ' of ' + w.total + ' quests done. Tap for details.');
  }
  function onStory(k, d) { if (k !== 'weekly' || !d.w) return; cur = d.w; if (cur.id && cur.id !== built) build(cur); paint(cur); if (cur.off) { clear(); built = ''; chip.classList.remove('on'); } }
  let tries = 0; const iv = setInterval(() => { if (window.PPSTORY) { clearInterval(iv); window.PPSTORY.sub(onStory); } else if (++tries > 60) clearInterval(iv); }, 100);
  return {
    update(t) {
      if (halos) halos.material.opacity = (state.night ? .8 : .45) + Math.sin(t * 2) * .06;
      if (cur && !visited && sx != null && !visited && Math.hypot(P.x - sx, P.z - sz) < 7.5) { visited = true; send({ t: 'story', k: 'wk_visit' }); }
    },
  };
}
