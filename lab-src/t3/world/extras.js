/* Scene registry: one module per town in world/scenes/. To add a town, create scenes/<name>.js exporting a builder
   (scene, D, ctx) => { update(t, dt) }, add a palette in world/themes.js, and register it below. */
import * as THREE from 'three';
import { SCENE } from '../core/config.js';
import { world } from './data.js';
import { sovereign } from './scenes/sovereign.js';
import { bay } from './scenes/bay.js';
import { swamp } from './scenes/swamp.js';
import { townExtras } from './scenes/town.js';
import { port } from './scenes/port.js';
import { fair } from './scenes/fair.js';

const REGISTRY = { town: townExtras, port, fair, sov: sovereign, bay, shack: swamp };
/* r13 spread: the set pieces below are authored in design-space coordinates. They are built into a Group, then every top-level object is shifted by the layout warp
   (world.W, translation only, so sizes are unchanged) and their collision solids are re-seated. Objects that derive from D.poi already sit in world space: mark them userData.pw = 1.
   userData.anchor = [poiId, x, z] re-seats an object relative to a building instead (world.A). Points and instanced clouds sit at the origin and are placed by their own code. */
export function buildExtras(scene, D, ctx) {
  const f = REGISTRY[SCENE]; if (!f) return { update() {} };
  if (!D.spread || SCENE === 'town') return f(scene, D, ctx);      // (the town's mini-golf is built from its own entry post, so it is already in world space)
  const g = new THREE.Group(); scene.add(g); const s0 = world.solids.length, r = f(g, D, ctx);
  g.children.forEach((c) => {
    const u = c.userData || {}; if (u.pw || (c.position.x === 0 && c.position.z === 0 && !u.anchor)) return;
    let dx, dz; if (u.anchor) { const [id, ax, az] = u.anchor, [X, Z] = world.A(id, ax, az); dx = X - ax; dz = Z - az; } else { const [X, Z] = world.W(c.position.x, c.position.z); dx = X - c.position.x; dz = Z - c.position.z; }
    c.position.x += dx; c.position.z += dz;
  });
  world.solids.slice(s0).forEach((s) => { const [X, Z] = world.W(s[0] + s[2] / 2, s[1] + s[3] / 2); s[0] = X - s[2] / 2; s[1] = Z - s[3] / 2; });
  return r;
}
