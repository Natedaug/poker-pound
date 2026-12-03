/* Tap marker: a pulsing ring + chevron on the ground where you tapped; it follows you to the spot and fades on arrival. */
import * as THREE from 'three';
export function createTapMark(scene) {
  const g = new THREE.Group(); g.visible = false; g.renderOrder = 5;
  const mat = (o) => new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: o, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .58, 36), mat(.95)), ring2 = new THREE.Mesh(new THREE.RingGeometry(.2, .3, 28), mat(.9)), dot = new THREE.Mesh(new THREE.CircleGeometry(.12, 16), mat(1));
  [ring, ring2, dot].forEach((m) => { m.rotation.x = -Math.PI / 2; m.renderOrder = 5; g.add(m); });
  scene.add(g);
  let t = 0, on = false, fade = 0;
  return {
    show(x, z) { g.position.set(x, .12, z); g.visible = true; on = true; t = 0; fade = 1; },
    hide() { on = false; },
    update(dt, P) {
      if (!g.visible) return; t += dt;
      const arrived = on && P.tx == null && !(P.wp && P.wp.length) && Math.hypot(P.x - g.position.x, P.z - g.position.z) < 1.6;
      if (arrived || (!on)) fade = Math.max(0, fade - dt * 3.2); else fade = Math.min(1, fade + dt * 6);
      if (fade <= 0 && (arrived || !on)) { g.visible = false; return; }
      const k = 1 + .18 * Math.sin(t * 7), s = on ? Math.min(1, t * 6 + .4) : 1;
      ring.scale.setScalar(k * (1 + Math.max(0, 1 - t * 3) * .9) * s); ring2.scale.setScalar(2 - k); g.rotation.y = t * 1.2;
      ring.material.opacity = .95 * fade; ring2.material.opacity = .85 * fade; dot.material.opacity = fade;
    },
  };
}
