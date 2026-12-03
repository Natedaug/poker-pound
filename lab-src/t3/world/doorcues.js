/* Diegetic door cues (round 13b). Buildings already carry painted signs, awnings and lanterns (world/arch.js + the facade textures), so this only fills the gaps, quietly:
   - a welcome mat on the step of every enterable building, and a soft doorway glow by day (the lit windows/lanterns at night already exist in arch.js)
   - a small painted trail-sign plaque that fades in beside a door when you are close (what the place is + the verb), never a stack of tags
   - a soft glint on the nearest door within reach, and on a person you can talk to when you stand near them
   Nothing is drawn on tier 0 (low-power mode). */
import * as THREE from 'three';
import { state } from '../core/config.js';
import { glowTex } from './textures.js';
import { kindOf, doorOf, BLURB, KINDLINE } from './doors.js';

const starTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(.25, 'rgba(255,225,140,.55)'); r.addColorStop(1, 'rgba(255,225,140,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(255,248,215,.95)'; g.beginPath(); g.moveTo(32, 4); g.lineTo(36, 28); g.lineTo(60, 32); g.lineTo(36, 36); g.lineTo(32, 60); g.lineTo(28, 36); g.lineTo(4, 32); g.lineTo(28, 28); g.closePath(); g.fill(); t = new THREE.CanvasTexture(c); return t; }; })();

function plaqueTex(p, kind) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#4a3220'; g.fillRect(118, 92, 20, 98);                                         // post
  g.fillStyle = '#6b4a2c'; g.beginPath(); g.roundRect ? g.roundRect(6, 8, 244, 90, 14) : g.rect(6, 8, 244, 90); g.fill();
  g.strokeStyle = '#e8d3a0'; g.lineWidth = 4; g.beginPath(); g.roundRect ? g.roundRect(11, 13, 234, 80, 10) : g.rect(11, 13, 234, 80); g.stroke();
  g.fillStyle = '#ffe9a8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const l1 = (p.e ? p.e + ' ' : '') + (BLURB[p.id] || String(p.n || '')); let fs = 28; g.font = '800 ' + fs + 'px system-ui,sans-serif'; while (g.measureText(l1).width > 214 && fs > 15) { fs -= 2; g.font = '800 ' + fs + 'px system-ui,sans-serif'; }
  g.fillText(l1, 128, 42); g.fillStyle = '#f5ebd0'; g.font = '600 18px system-ui,sans-serif'; g.fillText(KINDLINE[kind] || '', 128, 74);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildDoorCues(scene, D, { P, npcs, emb, shut }) {
  const doors = [];
  D.poi.forEach((p) => { const k = kindOf(p); if (k === 'find' || !p.n) return; const [ax, az] = doorOf(p); doors.push({ p, k, ax, az }); });
  const bld = doors.filter((d) => d.k === 'enter' && d.p.tex && !d.p.sp);
  const root = new THREE.Group(); scene.add(root);
  /* welcome mats (one instanced mesh) */
  let mats = null;
  if (bld.length) {
    mats = new THREE.InstancedMesh(new THREE.BoxGeometry(1.05, .025, .5), new THREE.MeshLambertMaterial({ color: 0xffffff }), bld.length); const m4 = new THREE.Matrix4(), col = new THREE.Color();
    bld.forEach((d, i) => { m4.makeTranslation(d.ax, .035, d.p.y + d.p.h + .86); mats.setMatrixAt(i, m4); col.set(d.p.r || '#8a2a2a').multiplyScalar(.7); mats.setColorAt(i, col); }); mats.receiveShadow = true; root.add(mats);
  }
  /* daytime doorway glow (arch.js already lights doors at night) */
  const glows = bld.concat(doors.filter((d) => d.k === 'play' && d.p.tex)).map((d) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd896, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.set(2.0, 1.5, 1); s.position.set(d.ax, 1.0, d.p.y + d.p.h + .3); root.add(s); return { d, s }; });
  /* the one plaque + the glints */
  const plaque = new THREE.Sprite(new THREE.SpriteMaterial({ map: null, transparent: true, opacity: 0, depthWrite: false })); plaque.center.set(.5, 0); plaque.scale.set(1.55, 1.16, 1); plaque.visible = false; root.add(plaque);
  const mk = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.visible = false; root.add(s); return s; };
  const gDoor = mk(), gNpc = mk(); const cache = new Map(); let shown = null, po = 0;
  const api = {
    doors, plaque, glint: { door: gDoor, npc: gNpc },
    update(t, dt, hidden, indoors) {
      const on = state.tier >= 1 && !hidden && !indoors; root.visible = !indoors && state.tier >= 1;
      if (!on) { plaque.visible = gDoor.visible = gNpc.visible = false; po = 0; return; }
      let best = null, bd = 99; for (const d of doors) { const dd = Math.hypot(P.x - d.ax, P.z - d.az); if (dd < bd) { bd = dd; best = d; } }
      const near = best && bd < 3.4 ? best : null, glintD = best && bd < 6.5 ? best : null;
      for (const g of glows) { const dd = Math.hypot(P.x - g.d.ax, P.z - g.d.az), k = (state.lit || (shut && shut(g.d.p))) ? 0 : .16 + .12 * Math.sin(t * 1.3 + g.d.ax) + (dd < 6 ? .18 * (1 - dd / 6) : 0); g.s.material.opacity += (k - g.s.material.opacity) * Math.min(1, dt * 4); g.s.visible = dd < 9 && g.s.material.opacity > .01; }
      /* plaque: fade out, swap, fade in */
      if (near !== shown) { po = Math.max(0, po - dt * 5); if (po <= 0) { shown = near; if (shown) { let tx = cache.get(shown.p.id); if (!tx) { tx = plaqueTex(shown.p, shown.k); cache.set(shown.p.id, tx); } plaque.material.map = tx; plaque.material.needsUpdate = true; plaque.position.set(shown.ax + (shown.p.w > 3 ? 1.5 : 1.25), .02, shown.az + .62); } } }
      else if (shown) po = Math.min(1, po + dt * 3.5);
      plaque.material.opacity = po * (indoors ? 0 : 1); plaque.visible = po > .02 && !!shown;
      /* glint on the nearest door within reach */
      if (glintD) { gDoor.position.set(glintD.ax + Math.sin(t * .9) * .5, 1.35 + Math.sin(t * 1.7) * .12, glintD.az + .15); const k = .5 + .5 * Math.sin(t * 3.1), s = .35 + .22 * k; gDoor.scale.set(s, s, 1); gDoor.material.opacity = (1 - Math.max(0, bd - 2) / 4.5) * (.45 + .45 * k); gDoor.visible = true; } else gDoor.visible = false;
      /* glint over a person you can talk to (only where taps talk to them) */
      let nb = null, nd = 3.6; if (emb) for (const n of npcs) { const dd = Math.hypot(P.x - n.x, P.z - n.y); if (dd < nd) { nd = dd; nb = n; } }
      if (nb) { const k = .5 + .5 * Math.sin(t * 2.6 + 1); gNpc.position.set(nb.x + Math.sin(t * 1.3) * .22, 2.0 + Math.sin(t * 1.9) * .07, nb.y); gNpc.scale.setScalar(.3 + .16 * k); gNpc.material.opacity = (1 - Math.max(0, nd - 1.6) / 2) * (.4 + .5 * k); gNpc.visible = true; } else gNpc.visible = false;
    },
  };
  return api;
}
