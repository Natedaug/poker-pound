/* Camera rig: orbit (yaw/pitch/zoom) + free pan with auto-recenter. Time-based smoothing (frame-rate independent). */
import * as THREE from 'three';
import { clamp } from '../core/util.js';
import { world } from '../world/data.js';

export function createCamera() {
  /* round 36: GTA-style follow view. The character is about a quarter of the screen height (was about 8%): lens 38 deg, pitch about 40 deg, 10 to 12 units back. */
  const tall = innerWidth / innerHeight < .7;
  const cam = new THREE.PerspectiveCamera(38, 1, .3, 120);
  const r = { cam, yaw: 0, pitch: tall ? .78 : .66, dist: tall ? 11.5 : 10.5, cx: 0, cz: 0, panX: 0, panZ: 0, boost: 0, alt: 0 };
  r.snap = (x, z) => { r.cx = x; r.cz = z; r.panX = r.panZ = 0; };
  r.panBy = (dx, dy, px, pz) => {
    const s = r.dist * 1.15 / Math.max(300, innerHeight), fx = -Math.sin(r.yaw), fz = -Math.cos(r.yaw), rx = Math.cos(r.yaw), rz = -Math.sin(r.yaw);
    r.panX += -rx * dx * s + fx * dy * s * 1.25; r.panZ += -rz * dx * s + fz * dy * s * 1.25;
    const m = Math.hypot(r.panX, r.panZ); if (m > 16) { r.panX *= 16 / m; r.panZ *= 16 / m; }
    r.panX += clamp(px + r.panX, .6, world.w - .6) - (px + r.panX); r.panZ += clamp(pz + r.panZ, .6, world.h - .6) - (pz + r.panZ);
  };
  r.recenter = () => { r.panX = r.panZ = 0; };
  r.farFromPlayer = () => Math.hypot(r.panX, r.panZ) > 2.2;
  r.update = (dt, px, pz, moving, riding) => {
    if (moving) { const k = 1 - Math.exp(-dt * 1.6); r.panX -= r.panX * k; r.panZ -= r.panZ * k; }
    const k = 1 - Math.exp(-dt * (riding ? 7 : 6));
    r.cx += (px + r.panX - r.cx) * k; r.cz += (pz + r.panZ - r.cz) * k;
    const cp = Math.cos(r.pitch), sp = Math.sin(r.pitch);
    const D = r.dist * (1 + r.boost * .9);
    cam.position.set(r.cx + Math.sin(r.yaw) * cp * D, sp * D + .4 + r.alt * .6, r.cz + Math.cos(r.yaw) * cp * D); cam.lookAt(r.cx, 1.05 + r.alt * .6, r.cz);
  };
  return r;
}
