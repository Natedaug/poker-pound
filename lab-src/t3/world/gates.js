/* Shut doors (round 14). A building that hosts a campaign match you cannot play yet gets a roll-down shutter over its facade and windows (so it reads dark and closed),
   a hanging CLOSED sign, and a locked tap ("Closed. Win X first." or "Closed. Wait for an invitation."). When the game page opens the match the shutter lifts,
   the doorway glows gold for a while and Pip says one line (the invitation moment). The table of which doors are gated lives in world/venues.js; the state comes from the game
   page as {t:'campaign', open:[stages], won:[stages], chapter}. Cost: one plane and one sprite per gated door (2 to 4 per town), nothing per frame while nothing changes. */
import * as THREE from 'three';
import { glowTex } from './textures.js';
import { VENUES, setCampaign, isShut, closedLine, openLine, GATE } from './venues.js';

const shutterTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#2b2536'; g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) { g.fillStyle = '#3a3347'; g.fillRect(0, y, 64, 3); g.fillStyle = '#18141f'; g.fillRect(0, y + 5, 64, 3); }
  t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const signTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.strokeStyle = '#d8c8a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 0); g.lineTo(100, 24); g.moveTo(186, 0); g.lineTo(156, 24); g.stroke();
  g.fillStyle = '#7a1f2a'; g.beginPath(); g.roundRect ? g.roundRect(22, 24, 212, 92, 14) : g.rect(22, 24, 212, 92); g.fill();
  g.strokeStyle = '#f0e2b8'; g.lineWidth = 4; g.beginPath(); g.roundRect ? g.roundRect(28, 30, 200, 80, 10) : g.rect(28, 30, 200, 80); g.stroke();
  g.fillStyle = '#f7ecc8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 40px system-ui,sans-serif'; g.fillText('🔒 CLOSED', 128, 60); g.font = '600 19px system-ui,sans-serif'; g.fillText('not yet', 128, 94);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();

export function createGates({ scene, D, bld, SCENE, send, hud, G, sfx }) {
  const ids = VENUES[SCENE] || {}, list = [], root = new THREE.Group(); scene.add(root);
  for (const id of Object.keys(ids)) {
    const p = D.poi.find((q) => q.id === id), b = p && bld && bld.info && bld.info.find((i) => i.p === p); if (!p || !p.tex || !b) continue;
    const w = p.w, hh = b.hh, front = p.y + p.h, cx = p.x + w / 2;
    const tx = shutterTex().clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, w / 1.2), Math.max(1, hh / 1.0));
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w + .02, hh), new THREE.MeshLambertMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false })); sh.position.set(cx, hh / 2, front + .06); sh.visible = false; root.add(sh);
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex(), transparent: true, opacity: 0, depthWrite: false })); sign.center.set(.5, 1); sign.scale.set(1.3, .65, 1); sign.position.set(cx, 1.5, front + .12); sign.visible = false; root.add(sign);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd47a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); glow.scale.set(3.4, 2.6, 1); glow.position.set(cx, 1.0, front + .3); glow.visible = false; root.add(glow);
    list.push({ id, p, b, sh, sign, glow, k: 0, kt: 0, glowT: 0, shake: 0, rate: 99 });
  }
  const byId = (id) => list.find((v) => v.id === id);
  const setTargets = (instant) => { for (const v of list) { v.kt = isShut(SCENE, v.id) ? 1 : 0; if (instant) v.k = v.kt; } };
  const api = {
    list,
    shut: (p) => !!p && isShut(SCENE, p.id),
    /** tap on a shut door: feedback, and tell the game page (it may point at the board or the next character) */
    tap(p) {
      const v = byId(p.id); hud.toast(closedLine(SCENE, p.id)); try { sfx.tock(.15); } catch (e) {} if (v) v.shake = 1; send({ t: 'venue', id: p.id });
    },
    /** the game page's {t:'campaign'} message */
    apply(d, nearReset) {
      const was = GATE.known, before = {}; list.forEach((v) => { before[v.id] = isShut(SCENE, v.id); });
      setCampaign(d); setTargets(!was);
      let first = null;
      list.forEach((v) => { if (was && before[v.id] && !isShut(SCENE, v.id)) { v.rate = 1.6; v.glowT = 9; if (!first) first = v; } else if (!was) v.rate = 99; else if (!before[v.id] && isShut(SCENE, v.id)) v.rate = 2; });
      if (first) { try { sfx.chime ? sfx.chime() : sfx.win(); } catch (e) {} G.say({ who: 'pip', text: openLine(SCENE, first.id), poi: first.id, key: true, id: 'gate:' + first.id }); }
      if (nearReset) nearReset();
    },
    update(t, dt) {
      for (const v of list) {
        if (v.k !== v.kt) { const r = Math.min(1, dt * v.rate); v.k += Math.sign(v.kt - v.k) * Math.min(Math.abs(v.kt - v.k), r * 1); }
        const a = v.b.a, vis = v.k > .01 && a > .02;
        v.sh.visible = vis; v.sign.visible = vis && a > .4; if (vis) { v.sh.material.opacity = .9 * v.k * a; v.sign.material.opacity = v.k * a; }
        if (v.shake > 0) { v.shake = Math.max(0, v.shake - dt * 1.6); v.sign.material.rotation = Math.sin(t * 30) * .14 * v.shake; } else if (v.sign.material.rotation) v.sign.material.rotation = 0;
        if (v.glowT > 0) { v.glowT -= dt; const k = Math.min(1, v.glowT / 2.5) * (.55 + .3 * Math.sin(t * 4)); v.glow.visible = true; v.glow.material.opacity = Math.max(0, k) * a; if (v.glowT <= 0) v.glow.visible = false; }
      }
    },
  };
  return api;
}
