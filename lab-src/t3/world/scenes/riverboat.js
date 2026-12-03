/* Riverboat Casino (Neon Bay): a proper stern-wheeler. Raked white hull with red waterline, three tiers with railings and lit windows,
   fluted twin stacks puffing smoke, a turning paddlewheel under a red housing, string lights, neon sign, gangplank to the dock.
   Occupies the same footprint as the casino door in data/bay.json (id 'boat'); the generic box building is skipped in buildBuildings. */
import * as THREE from 'three';
import { state } from '../../core/config.js';
import { glowTex, winTex, winEmit } from '../textures.js';

const L = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const box = (g, w, h, d, m, x, y, z, sh = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = sh; g.add(o); return o; };
function signTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = '#1a0a14'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#ff2fb0'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 84);
  g.font = '800 46px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff2fb0'; g.shadowBlur = 16; g.fillStyle = '#ffe9f6'; g.fillText('RIVERBOAT CASINO', 256, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function riverboat(scene, D) {
  const p = D.poi.find((q) => q.id === 'boat'); if (!p) return { update() {} };
  const night = !!state.night, root = new THREE.Group(), boat = new THREE.Group();
  root.userData.pw = 1; root.position.set(p.x + 2.7, 0, p.y + p.h * .5 - .2); root.add(boat); scene.add(root);
  const WH = L(0xf4efe6), CR = L(0xe9d9b0), RED = L(0xc8202d), DK = L(0x2a2a32), WOOD = L(0x7a5230), GOLD = L(0xe8b53a);
  const BEAM = 3.0, glass = new THREE.MeshBasicMaterial({ color: night ? 0xffd28a : 0x9ec5dc });

  /* water collar + wake */
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.6), new THREE.MeshBasicMaterial({ map: glowTex(), color: night ? 0x6fd0ff : 0xe8f6ff, transparent: true, opacity: night ? .35 : .5, depthWrite: false })); wake.rotation.x = -Math.PI / 2; wake.position.set(.6, .05, 0); root.add(wake);

  /* hull: side profile extruded across the beam; stern square, bow raked */
  const hs = new THREE.Shape(); hs.moveTo(-2.7, .15); hs.lineTo(2.35, .15); hs.lineTo(3.05, 1.0); hs.lineTo(-2.7, 1.0); hs.closePath();
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: BEAM, bevelEnabled: false }), WH); hull.position.z = -BEAM / 2; hull.castShadow = true; boat.add(hull);
  box(boat, 5.75, .16, BEAM + .04, RED, .17, .3, 0, false);                       // red waterline band
  box(boat, 5.9, .08, BEAM + .08, GOLD, .17, 1.02, 0, false);                       // gold gunwale

  /* tiers: main deck house, second deck, texas + pilothouse */
  const tier = (x0, x1, y0, h, depth, floors) => {
    const w = x1 - x0, cx = (x0 + x1) / 2; box(boat, w, h, depth, CR, cx, y0 + h / 2, 0);
    box(boat, w + .25, .1, depth + .3, WH, cx, y0 + h + .05, 0);                    // roof overhang
    const wm = new THREE.MeshLambertMaterial({ map: winTex(Math.max(3, Math.round(w * 1.7)), floors), transparent: true, emissive: 0xffd28a, emissiveMap: winEmit(Math.max(3, Math.round(w * 1.7)), floors), emissiveIntensity: night ? 1 : .15 });
    for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w - .2, h - .15), wm); m.position.set(cx, y0 + h / 2, s * (depth / 2 + .012)); if (s < 0) m.rotation.y = Math.PI; boat.add(m); }
    return cx;
  };
  tier(-2.25, 2.0, 1.04, .95, 2.45, 1);
  tier(-1.9, 1.5, 2.09, .85, 2.0, 1);
  tier(.5, 1.5, 3.04, .6, 1.3, 1);
  const hip = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), RED); hip.rotation.y = Math.PI / 4; hip.scale.set(.95, .38, .62); hip.position.set(1.0, 3.84, 0); hip.castShadow = true; boat.add(hip);
  box(boat, .08, .5, .08, GOLD, 1.0, 4.18, 0, false);                                // flagpole stub
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(.45, .26), new THREE.MeshBasicMaterial({ color: 0xff2fb0, side: THREE.DoubleSide })); flag.position.set(1.22, 4.3, 0); boat.add(flag);

  /* railings round each open deck edge */
  const rail = (x0, x1, y, dz) => { for (const s of [1, -1]) { box(boat, x1 - x0, .05, .05, WH, (x0 + x1) / 2, y + .32, s * dz, false); for (let x = x0; x <= x1 + .01; x += .32) box(boat, .04, .32, .04, WH, x, y + .16, s * dz, false); } };
  rail(-2.6, 2.7, 1.04, BEAM / 2 - .1); rail(-2.1, 1.7, 2.04, 1.12 + .08);
  box(boat, .05, .32, BEAM - .2, WH, 2.7, 1.2, 0, false); box(boat, .05, .32, BEAM - .2, WH, -2.6, 1.2, 0, false);

  /* twin fluted stacks with black crowns */
  const stacks = [];
  for (const x of [-.6, .05]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, 1.9, 12), DK); s.position.set(x, 3.0 + .95, 0); s.castShadow = true; boat.add(s);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(.34, .2, .5, 12, 1, true), DK); crown.position.set(x, 4.9 + .1, 0); crown.material.side = THREE.DoubleSide; boat.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.225, .225, .1, 12), GOLD); band.position.set(x, 3.4, 0); boat.add(band); stacks.push(x);
  }
  const puffs = []; for (let i = 0; i < 12; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: night ? 0x6a6a7a : 0xcfcfd6, transparent: true, opacity: 0, depthWrite: false })); scene.add(sp); puffs.push({ sp, x: stacks[i % 2], ph: i / 12 }); }

  /* stern paddlewheel with housing */
  const wheel = new THREE.Group(); wheel.position.set(-3.0, .95, 0);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, 2.3), WOOD); b.position.set(Math.cos(a) * .72, Math.sin(a) * .72, 0); b.rotation.z = a; wheel.add(b); const sp = new THREE.Mesh(new THREE.BoxGeometry(.7, .05, .06), RED); sp.position.set(Math.cos(a) * .35, Math.sin(a) * .35, 0); sp.rotation.z = a; wheel.add(sp); }
  for (const z of [-1.1, 1.1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.95, .05, 6, 24), RED); r.position.z = z; wheel.add(r); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 2.5, 10), DK); hub.rotation.x = Math.PI / 2; wheel.add(hub); boat.add(wheel);
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.55, 20, 1, false, 0, Math.PI), RED); housing.rotation.x = Math.PI / 2; housing.position.set(-3.0, .95, 0); housing.material.side = THREE.DoubleSide; housing.castShadow = true; boat.add(housing);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .08, 20, 1, false, 0, Math.PI), GOLD); hb.rotation.x = Math.PI / 2; for (const z of [-1.28, 1.28]) { const h2 = hb.clone(); h2.position.set(-3.0, .95, z); boat.add(h2); }

  /* neon sign on the second tier, facing the dock */
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.7, .5), new THREE.MeshBasicMaterial({ map: signTex(), toneMapped: false })); sign.position.set(-.2, 2.55, 1.02 + .02); boat.add(sign);

  /* string lights along the main deck roof and rails */
  const bulbs = []; const bc = [0xffe14a, 0xff2fb0, 0x00f0ff, 0xffffff];
  for (let i = 0; i < 18; i++) { const x = -2.3 + i * .27, m = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), new THREE.MeshBasicMaterial({ color: bc[i % 4] })); m.position.set(x, 2.02 + Math.sin(i * 1.1) * .02, BEAM / 2 - .02 + .02); boat.add(m); bulbs.push(m); const m2 = m.clone(); m2.position.z = -m.position.z; boat.add(m2); bulbs.push(m2); }
  if (night) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff9ad0, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(9, 4.5, 1); gl.position.set(0, 2.3, 1.2); boat.add(gl); }

  /* gangplank + dock apron to the door at (dx, dy) */
  const dx = p.dx - root.position.x, dockZ = p.dy - root.position.z;
  const plank = box(root, .95, .06, dockZ - (BEAM / 2 - .1) + .2, WOOD, dx, .95, (dockZ + BEAM / 2 - .1) / 2 + .05, false); plank.rotation.x = Math.atan2(.9 - .0, plank.geometry.parameters.depth) * -0; 
  box(root, 1.5, .08, .9, WOOD, dx, .06, dockZ - .1, false);
  for (const s of [-1, 1]) box(root, .05, .5, .05, WH, dx + s * .5, 1.2, BEAM / 2 + .4, false);
  box(root, 6.2, .1, .5, WOOD, .3, .06, dockZ + .05, false);                       // dock edge in front of the hull

  return {
    update(t) {
      boat.position.y = Math.sin(t * 1.3) * .035; boat.rotation.z = Math.sin(t * .9) * .006; boat.rotation.x = Math.sin(t * 1.1) * .008;
      wheel.rotation.z = -t * .9;
      flag.rotation.y = Math.sin(t * 3) * .25; flag.scale.x = .85 + Math.sin(t * 5) * .15;
      bulbs.forEach((b, i) => { b.scale.setScalar(.85 + .35 * Math.max(0, Math.sin(t * 3 + i * .9))); });
      puffs.forEach((q) => { const u = (t * .22 + q.ph) % 1; q.sp.position.set(root.position.x + q.x + u * 1.1, 5.25 + u * 2.2, root.position.z); const s = .35 + u * 1.5; q.sp.scale.set(s, s, 1); q.sp.material.opacity = Math.sin(Math.PI * Math.min(1, u)) * .42; });
    },
  };
}
