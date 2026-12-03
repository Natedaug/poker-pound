/* Jetpack: two tanks strapped on the player plus flame cones. Earned by finishing chip laps (see game/quest.js). */
import * as THREE from 'three';

export function createJetpack(person) {
  const g = new THREE.Group(), tank = new THREE.MeshLambertMaterial({ color: 0xd9dde8 }), band = new THREE.MeshLambertMaterial({ color: 0xe23b3b });
  const flameM = new THREE.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
  const flames = [];
  for (const sx of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .38, 10), tank); t.position.set(sx * .11, .42, -.2);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .06, 10), band); b.position.set(sx * .11, .5, -.2);
    const n = new THREE.Mesh(new THREE.ConeGeometry(.06, .1, 8), band); n.position.set(sx * .11, .2, -.2); n.rotation.x = Math.PI;
    const f = new THREE.Mesh(new THREE.ConeGeometry(.07, .5, 8), flameM); f.position.set(sx * .11, -.05, -.2); f.rotation.x = Math.PI; f.visible = false;
    g.add(t, b, n, f); flames.push(f);
  }
  g.visible = false; person.add(g);
  return {
    show(on) { g.visible = !!on; },
    flame(on, t) { flames.forEach((f, i) => { f.visible = on; if (on) { f.scale.set(1, .7 + .5 * Math.abs(Math.sin(t * 38 + i)), 1); f.position.y = -.05 - (f.scale.y - 1) * .2; } }); },
  };
}
