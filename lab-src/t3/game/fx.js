/* Pooled particle bursts (confetti / sparkle). One Points object per burst, recycled. */
import * as THREE from 'three';

export function createFx(scene) {
  const pool = [];
  const mk = () => {
    const n = 36, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size: .16, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false; p.visible = false; scene.add(p); return { p, vel: new Float32Array(n * 3), n, t: 0, on: 0 };
  };
  for (let i = 0; i < 5; i++) pool.push(mk());
  const cols = [0xffd24a, 0xff7ab8, 0x6fe0ff, 0xb6ff6a, 0xffffff];
  return {
    burst(x, y, z, power = 1) {
      const b = pool.find((q) => !q.on) || pool[0], pa = b.p.geometry.attributes.position, ca = b.p.geometry.attributes.color, c = new THREE.Color();
      for (let i = 0; i < b.n; i++) {
        const a = Math.random() * 6.283, s = (1.2 + Math.random() * 2.2) * power; const k = i * 3; b.vel[k] = Math.cos(a) * s; b.vel[k + 1] = 2 + Math.random() * 3 * power; b.vel[k + 2] = Math.sin(a) * s;
        pa.array[k] = x; pa.array[k + 1] = y; pa.array[k + 2] = z; c.setHex(cols[(Math.random() * cols.length) | 0]); ca.array[k] = c.r; ca.array[k + 1] = c.g; ca.array[k + 2] = c.b;
      }
      pa.needsUpdate = ca.needsUpdate = true; b.t = 0; b.on = 1; b.p.visible = true; b.p.material.opacity = 1;
    },
    update(dt) {
      for (const b of pool) {
        if (!b.on) continue; b.t += dt; const pa = b.p.geometry.attributes.position;
        for (let i = 0; i < b.n; i++) { b.vel[i * 3 + 1] -= 7 * dt; pa.array[i * 3] += b.vel[i * 3] * dt; pa.array[i * 3 + 1] = Math.max(.02, pa.array[i * 3 + 1] + b.vel[i * 3 + 1] * dt); pa.array[i * 3 + 2] += b.vel[i * 3 + 2] * dt; }
        pa.needsUpdate = true; b.p.material.opacity = Math.max(0, 1 - b.t / 1.1); if (b.t > 1.1) { b.on = 0; b.p.visible = false; }
      }
    },
  };
}
