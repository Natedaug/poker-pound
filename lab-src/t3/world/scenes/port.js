/* Port Meridian, the workers' quay: red banners with a gear-and-star emblem, gantry cranes, container stacks, smoking chimneys,
   a big "one table, same chips for all" mural. Working-class dockyard feel; everything is decoration over the exported map. */
import * as THREE from 'three';
import { state } from '../../core/config.js';
import { world } from '../data.js';
import { glowTex } from '../textures.js';

const RED = 0xb3121f;
function banner(w, h) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#b3121f'; g.fillRect(0, 0, 128, 256); g.strokeStyle = '#ffd24a'; g.lineWidth = 6; g.strokeRect(8, 8, 112, 240);
  g.fillStyle = '#ffd24a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 50; g.lineTo(64 + Math.cos(a) * r, 92 + Math.sin(a) * r); } g.closePath(); g.fill();   // star
  g.strokeStyle = '#ffd24a'; g.lineWidth = 9; g.beginPath(); g.arc(64, 190, 28, 0, 6.283); g.stroke();                                                           // gear ring
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.save(); g.translate(64 + Math.cos(a) * 34, 190 + Math.sin(a) * 34); g.rotate(a); g.fillStyle = '#ffd24a'; g.fillRect(-6, -6, 12, 12); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function mural(text) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#9c1220'; g.fillRect(0, 0, 768, 192); g.strokeStyle = '#ffd24a'; g.lineWidth = 8; g.strokeRect(10, 10, 748, 172);
  g.fillStyle = '#fff3c4'; g.font = '900 64px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text[0], 384, 66); g.font = '800 46px system-ui'; g.fillStyle = '#ffd24a'; g.fillText(text[1], 384, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function port(scene, D) {
  const upd = [];
  /* banners down the main avenue */
  const bt = banner(), bm = new THREE.MeshLambertMaterial({ map: bt, side: THREE.DoubleSide }), pole = new THREE.MeshLambertMaterial({ color: 0x2b2e35 });
  const flags = [];
  for (const z of [6, 9.5, 20, 23.5, 27]) for (const x of [6.5, 11.5]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 3.6, 6), pole); p.position.set(x, 1.8, z); p.castShadow = true;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.5), bm); f.position.set(x + (x < 9 ? .4 : -.4), 2.55, z); f.rotation.y = Math.PI / 2; scene.add(p, f); flags.push(f);
  }
  /* mural over the avenue, between the two terminal blocks */
  const mu = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: mural(['ONE TABLE', 'SAME CHIPS FOR ALL']) })); mu.position.set(9, 4.3, 7.4); scene.add(mu);
  const mp = [[7.1, 7.4], [10.9, 7.4]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 4.4, 6), pole); m.position.set(x, 2.2, z); scene.add(m); return m; });
  /* gantry cranes at the quay edge (decor on the dock side) */
  const cranes = [];
  for (const [x, z] of [[16.4, 9], [14.6, 24]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); const steel = new THREE.MeshLambertMaterial({ color: 0xd0742a });
    for (const dx of [-.7, .7]) for (const dz of [-.5, .5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.12, 6, .12), steel); l.position.set(dx, 3, dz); g.add(l); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.5, .25, .45), steel); beam.position.set(-1.2, 6.1, 0); g.add(beam);
    const trolley = new THREE.Group(); const tb = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .5), new THREE.MeshLambertMaterial({ color: 0x2b2e35 })); const cable = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 3, 4), pole); cable.position.y = -1.5; const hook = new THREE.Mesh(new THREE.BoxGeometry(.6, .4, .4), new THREE.MeshLambertMaterial({ color: RED })); hook.position.y = -3; trolley.add(tb, cable, hook); trolley.position.y = 6; g.add(trolley); scene.add(g); cranes.push({ trolley, g, z });
  }
  /* container stacks near the water */
  const colors = [0xb3261f, 0x2a6f9c, 0xd0a02a, 0x3b7a4a, 0x7a4a2a], cm = colors.map((c) => new THREE.MeshLambertMaterial({ color: c }));
  [[16.3, 4], [16.3, 6.2], [16.3, 17], [16.3, 19.4], [14.5, 28], [3.6, 28.6]].forEach(([x, z], i) => { for (let k = 0; k < 1 + (i % 3); k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.7, .75, .75), cm[(i + k) % 5]); c.position.set(x, .38 + k * .76, z); c.castShadow = true; scene.add(c); } });
  /* shuffleboard table by the quay (the game itself lives in game/shuffle/) */
  { const anc = (o) => { o.userData.anchor = ['shuffle', o.position.x, o.position.z]; scene.add(o); }, wood = new THREE.MeshLambertMaterial({ color: 0x8a5a2c }), top = new THREE.MeshLambertMaterial({ color: 0xd9a860 });
    const tb = new THREE.Mesh(new THREE.BoxGeometry(2.6, .5, .8), wood); tb.position.set(14.6, .55, 14.5); tb.castShadow = true; anc(tb);
    const tt = new THREE.Mesh(new THREE.BoxGeometry(2.4, .06, .62), top); tt.position.set(14.6, .83, 14.5); anc(tt);
    [[13.5, 14.2], [15.7, 14.2], [13.5, 14.8], [15.7, 14.8]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.1, .45, .1), wood); l.position.set(x, .25, z); anc(l); });
    [[13.9, 0xd7263d], [14.3, 0x2a6fdb], [15.2, 0xd7263d]].forEach(([x, c]) => { const pk = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .06, 12), new THREE.MeshLambertMaterial({ color: c })); pk.position.set(x, .89, 14.5); anc(pk); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .4), new THREE.MeshBasicMaterial({ map: mural(['SHUFFLEBOARD', 'free play']), side: THREE.DoubleSide })); sg.position.set(14.6, 1.7, 14.9); anc(sg); }
  /* smoke from the terminal's chimneys */
  const N = 40, sg = new THREE.BufferGeometry(), sp = new Float32Array(N * 3), ss = []; sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  for (let i = 0; i < N; i++) { const [sx2, sz2] = world.W(4.8 + (i % 2) * 7.5, 3.6); ss.push({ x: sx2, z: sz2, y: Math.random() * 5, s: .5 + Math.random() * .5 }); }
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: state.night ? 0x667085 : 0xcfd3d8, map: glowTex(), size: 18, sizeAttenuation: false, transparent: true, opacity: .2, depthWrite: false, fog: false })));
  return {
    update(t, dt) {
      flags.forEach((f, i) => { f.rotation.z = Math.sin(t * 2.2 + i) * .09; f.rotation.x = Math.sin(t * 1.7 + i * 2) * .05; });
      cranes.forEach((c, i) => { c.trolley.position.x = -1.2 + Math.sin(t * .35 + i * 2) * 1.8; c.trolley.children[2].position.y = -2.4 - (Math.sin(t * .7 + i) * .5 + .5) * 1.4; });
      ss.forEach((p, i) => { p.y += p.s * dt; if (p.y > 6) p.y = 0; sp.set([p.x + p.y * .35 + Math.sin(t + i) * .15, 4.8 + p.y, p.z], i * 3); }); sg.attributes.position.needsUpdate = true;
    },
  };
}
