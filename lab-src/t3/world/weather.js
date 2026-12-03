/* Season + weather: falling leaves (autumn), snow (winter), rain. Cheap Points/LineSegments that follow the camera. */
import * as THREE from 'three';
import { Q, state, SCENE } from '../core/config.js';
import { glowTex } from './textures.js';

export function season() {
  const q = Q.get('season'); if (q && q !== 'auto') return q;
  const m = new Date().getMonth(); return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
}
export function weather() {
  const q = Q.get('wx'); if (q && q !== 'auto') return q;
  if (SCENE === 'bay') return 'rain';
  const day = Math.floor(Date.now() / 864e5), r = ((day * 9301 + 49297) % 233280) / 233280;     // same weather all day, varies by day
  return season() === 'winter' ? (r < .6 ? 'snow' : r < .7 ? 'fog' : 'clear') : r < .08 ? 'storm' : r < .22 ? 'rain' : r < .3 ? 'fog' : 'clear';
}
export function createWeather(scene) {
  const S = season(), W = weather(), kind = W === 'rain' || W === 'storm' ? 'rain' : W === 'snow' ? 'snow' : S === 'autumn' ? 'leaves' : null;
  if (!kind) return { update() {}, kind: null };
  const N = kind === 'rain' ? (W === 'storm' ? 700 : 420) : kind === 'snow' ? (state.tier >= 2 ? 320 : 170) : (state.tier >= 2 ? 160 : 56), R = 15, H = 14, seed = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { seed[i * 3] = Math.random() * 2 * R - R; seed[i * 3 + 1] = Math.random() * H; seed[i * 3 + 2] = Math.random() * 2 * R - R; }
  let obj, pos;
  if (kind === 'rain') {
    pos = new Float32Array(N * 6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    obj = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xbcd4ff, transparent: true, opacity: state.night ? .35 : .45, fog: false, depthWrite: false }));
  } else {
    pos = new Float32Array(N * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    obj = new THREE.Points(g, new THREE.PointsMaterial({ color: kind === 'snow' ? 0xffffff : 0xe08a2a, map: glowTex(), alphaTest: .02, size: kind === 'snow' ? 7 : 8, sizeAttenuation: false, transparent: true, opacity: .55, depthWrite: false, fog: false }));
  }
  obj.frustumCulled = false; scene.add(obj);
  /* fog days: thicker, greyer air. Storm days: heavier rain and lightning flashes from a high point light. */
  if (W === 'fog' && scene.fog) { scene.fog.density *= 2.6; scene.fog.color.lerp(new THREE.Color(0xb8c0c8), .6); }
  let bolt = null, next = 4; if (W === 'storm') { bolt = new THREE.PointLight(0xcfe0ff, 0, 120, 1); bolt.position.set(0, 30, 0); scene.add(bolt); if (scene.fog) scene.fog.density *= 1.4; }
  return {
    kind, W,
    update(t, dt, cx, cz) {
      const fall = kind === 'rain' ? (W === 'storm' ? 24 : 16) : kind === 'snow' ? 1.6 : 1.1;
      if (bolt) { bolt.position.x = cx; bolt.position.z = cz; next -= dt; if (next < 0) { bolt.intensity = 900; try { dispatchEvent(new Event('pp3d-bolt')); } catch (e) {} next = 5 + Math.random() * 9; setTimeout(() => { bolt.intensity = 300; }, 90); setTimeout(() => { bolt.intensity = 700; }, 160); setTimeout(() => { bolt.intensity = 0; }, 260); } }
      for (let i = 0; i < N; i++) {
        let y = seed[i * 3 + 1] - fall * dt; if (y < 0) y += H; seed[i * 3 + 1] = y;
        const sw = kind === 'rain' ? 0 : Math.sin(t * .9 + i) * (kind === 'leaves' ? 1.4 : .5);
        const x = cx + ((seed[i * 3] - cx + R + 2 * R * 4) % (2 * R)) - R + sw, z = cz + ((seed[i * 3 + 2] - cz + R + 2 * R * 4) % (2 * R)) - R;
        if (kind === 'rain') { pos.set([x, y, z, x - .05, y + .55, z], i * 6); } else pos.set([x, y, z], i * 3);
      }
      obj.geometry.attributes.position.needsUpdate = true;
    },
  };
}
