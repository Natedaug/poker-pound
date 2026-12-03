import { glowTex } from './textures.js';
/* Buildings: wall box + painted facade + roof. Buildings between camera and player fade out. */
import * as THREE from 'three';
import { winTex, winEmit } from './textures.js';
import { state, SCENE } from '../core/config.js';
import { loadTex } from './textures.js';
import { wallParts, dressBuilding, styleOf } from './arch.js';

export async function buildBuildings(scene, D) {
  const list = [], sprites = [], blobs = [];
  for (const p of D.poi) {
    if (!p.tex || (SCENE === 'bay' && p.id === 'boat')) continue;   // the riverboat has its own model (scenes/riverboat.js)
    const t = await loadTex(p.tex.u), fw = p.tex.w, fh = p.tex.h;
    if (p.sp) {                                         // flat standing sign / sculpture: a billboard
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .04, fog: true }));
      s.center.set(.5, 0); s.scale.set(fw, fh, 1); s.position.set(p.tex.x + fw / 2, 0, p.y + p.h - .05); scene.add(s); sprites.push(s); continue;
    }
    const fhh = Math.min(1.7, fh * .45), area = p.w * p.h, SV = styleOf(p), floors = Math.max(area >= 12 ? 2 : 0, Math.min(area >= 12 ? 4 : area >= 7 ? 3 : 1, (area >= 12 ? 3 : area >= 7 ? 2 : 0) + SV.fl)), hh = fhh + floors * 1.1 + SV.dh, x0 = p.x, z0 = p.y, w = p.w, d = p.h, cx = x0 + w / 2, cz = z0 + d / 2;
    const wall = new THREE.MeshLambertMaterial({ color: new THREE.Color(p.c).multiplyScalar(1.05) });
    const slab = new THREE.MeshLambertMaterial({ color: new THREE.Color(p.r).multiplyScalar(.75) });
    const roof = new THREE.MeshLambertMaterial({ color: new THREE.Color(p.r), flatShading: true });
    const fac = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .05, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: state.lit ? .1 + .75 * state.litK : .1 });
    const WP = wallParts(p, w, hh, d); wall.map = WP.tex; const wallM = new THREE.Mesh(WP.geo, wall); wallM.position.set(cx, hh / 2, cz); wallM.castShadow = wallM.receiveShadow = true;
    const facM = new THREE.Mesh(new THREE.PlaneGeometry(w, fhh), fac); facM.position.set(cx, fhh / 2, z0 + d + .02);
    const win = floors ? new THREE.MeshLambertMaterial({ map: winTex(Math.round(w * 1.6), floors), color: state.night ? 0x7b82b0 : 0xffffff, transparent: true, emissive: 0xffd28a, emissiveMap: winEmit(Math.round(w * 1.6), floors), emissiveIntensity: state.lit ? 1.3 * state.litK : .0 }) : null;
    const winM = win ? new THREE.Mesh(new THREE.PlaneGeometry(w, floors * 1.1), win) : null; if (winM) { winM.position.set(cx, fhh + floors * .55, z0 + d + .02); scene.add(winM); }
    const slabM = new THREE.Mesh(new THREE.BoxGeometry(w + .2, .14, d + .2), slab); slabM.position.set(cx, hh + .07, cz); slabM.castShadow = true;
    const rh = .28 + d * .03, roofM = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1), roof);
    roofM.rotation.y = Math.PI / 4; roofM.scale.set((w + .35) / Math.SQRT2, rh, (d + .35) / Math.SQRT2); roofM.position.set(cx, hh + .14 + rh / 2, cz); roofM.castShadow = true;
    const chim = new THREE.Mesh(new THREE.BoxGeometry(.28, .55, .28), new THREE.MeshLambertMaterial({ color: 0x7a4638 })); chim.position.set(cx + w * .26, hh + .14 + rh * .55 + .2, cz - d * .18); chim.castShadow = true;
    const A = dressBuilding(p, { w, d, hh, floors, cx, cz, z0 }); A.objs.forEach((ob) => scene.add(ob)); if (A.roof !== 'hip') { roofM.visible = false; chim.visible = false; }
    scene.add(wallM, facM, slabM, roofM, chim);
    if (state.lit) {                                  // warm spill on the pavement in front of the door
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(w + .8, 2.2), new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xffb860, transparent: true, opacity: .55 * state.litK, depthWrite: false, blending: THREE.AdditiveBlending }));
      gl.rotation.x = -Math.PI / 2; gl.position.set(cx, .03, z0 + d + .8); scene.add(gl);
    }
    list.push({ p, cx, cz, mats: win ? [wall, slab, roof, fac, win] : [wall, slab, roof, fac], ex: A.mats, a: 1, chim, p, hh, custom: A.roof !== 'hip' });
  }
  return {
    info: list,                                         // r14 gating (world/gates.js): per building {p, cx, hh, a}
    chimneys: list.filter((b) => !b.custom).map((b) => b.chim.position),
    sprites,
    /** fade any building that sits between the camera and the player */
    update(cam, px, pz, dt) {
      const vx = px - cam.position.x, vz = pz - cam.position.z, L2 = vx * vx + vz * vz || 1;
      for (const b of list) {
        const t = ((b.cx - cam.position.x) * vx + (b.cz - cam.position.z) * vz) / L2, qx = cam.position.x + vx * t, qz = cam.position.z + vz * t;
        const hide = t > .05 && t < .97 && Math.hypot(b.cx - qx, b.cz - qz) < Math.max(b.p.w, b.p.h) * .5 + 1.3;
        b.a += ((hide ? .07 : 1) - b.a) * Math.min(1, dt * 9);
        const tr = b.a < .985; b.chim.visible = !b.custom && b.a > .5;
        for (const m of b.ex) { if (m.transparent !== true) { m.transparent = true; m.needsUpdate = true; } m.opacity = b.a; m.depthWrite = !tr; }
        for (let i = 0; i < b.mats.length; i++) { const m = b.mats[i]; const need = tr || i >= 3; if (m.transparent !== need) { m.transparent = need; m.needsUpdate = true; } m.opacity = b.a; m.depthWrite = !tr; }
      }
    },
  };
}

