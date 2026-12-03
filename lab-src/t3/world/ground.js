import * as THREE from 'three';
import { pal, state, SCENE } from '../core/config.js';
import { loadTex } from './textures.js';

/* labperf: the ground is one big painted texture (1.4k to 1.8k px a side, ~13 MB of GPU memory at full size). On the lowest tier it is drawn at half size (a quarter of the memory
   and upload cost); the governor can move tiers at runtime, so the returned controller swaps it live (setTier). Full size is reloaded when the tier comes back up. */
const HALF = (tex) => {
  const im = tex && tex.image; if (!im || !im.width) return tex;
  const c = document.createElement('canvas'); c.width = Math.max(2, im.width >> 1); c.height = Math.max(2, im.height >> 1);
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = tex.anisotropy; tex.dispose(); return t;
};
/* r13 spread: the painted ground is mapped through the layout warp (world/spread.js). The mesh is built in design space (a regular grid over the
   original texture) and each vertex is moved to its world position F(), so roads bend with the buildings. Landmark plazas and trails are painted into the texture
   (design space) before upload. Returns a texture (canvas) the tier logic can keep halving/reloading. */
const paintGround = (tex, D) => {
  const S = D.spread, im = tex && tex.image; if (!S || !im || !im.width) return tex;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const M0 = S.gmg0, W0 = S.w0 + 2 * M0, H0 = S.h0 + 2 * M0, ux = c.width / W0, uz = c.height / H0, T = (x, z) => [(x + M0) * ux, (z + M0) * uz];
  /* sample the road colour from an old path cell and the grass colour from a plain one */
  let road = '#8a6a50', grass = '#2c5a3c'; try {
    const od = S.oldPath; if (od) { for (let i = 0; i < od.length; i++) if (od[i] === 1) { const [x, z] = T(i % S.w0 + .5, Math.floor(i / S.w0) + .5), d = g.getImageData(x | 0, z | 0, 1, 1).data; road = `rgb(${d[0]},${d[1]},${d[2]})`; if (i > od.length / 3) break; } }
  } catch (e) { /* keep defaults */ }
  const w = D.w;
  g.lineCap = 'round'; g.lineJoin = 'round';
  S.trails.forEach((tr) => { g.strokeStyle = road; g.lineWidth = 1.5 * ux; g.beginPath(); tr.forEach((p, i) => { const [x, z] = S.G(p[0], p[1]), [X, Z] = T(x, z); i ? g.lineTo(X, Z) : g.moveTo(X, Z); }); g.stroke(); });
  S.plazas.forEach((p) => { const [x, z] = S.G(p.x, p.z), [X, Z] = T(x, z), r = p.r / S.k * ux; g.fillStyle = road; g.globalAlpha = .9; g.beginPath(); g.ellipse(X, Z, r * 1.08, r * 1.08 * (uz / ux), 0, 0, 6.2832); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.stroke(); });
  void w; void grass; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = tex.anisotropy; tex.dispose(); return t;
};
const groundGeo = (D) => {
  const S = D.spread, mg = D.mg || 6;
  if (!S) return new THREE.PlaneGeometry(D.w + 2 * mg, D.h + 2 * mg);
  const M0 = S.gmg0, W0 = S.w0 + 2 * M0, H0 = S.h0 + 2 * M0, nx = Math.round(W0 * 1.25), nz = Math.round(H0 * 1.25), pos = [], uv = [], idx = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const ox = i / nx * W0 - M0, oz = j / nz * H0 - M0, [X, Z] = S.F(ox, oz); pos.push(X, 0, Z); uv.push(i / nx, 1 - j / nz); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
export async function buildGround(scene, D) {
  const mg = SCENE === 'sov' ? 0 : (D.mg || 6); let tex = paintGround(await loadTex(D.ground), D), half = false;
  if (state.low && tex) { tex = HALF(tex); half = true; }
  const g = new THREE.Mesh(groundGeo(D), new THREE.MeshLambertMaterial({ map: tex, color: pal().ground }));
  if (D.spread) g.position.set(0, 0, 0); else { g.rotation.x = -Math.PI / 2; g.position.set(D.w / 2, 0, D.h / 2); }
  g.receiveShadow = true; scene.add(g); void mg;
  let busy = false;
  const ctl = {
    mesh: g, get half() { return half; },
    async setTier(t) {
      if (busy || !tex) return; const want = t === 0; if (want === half) return; busy = true;
      try {
        if (want) { const n = HALF(tex); g.material.map = n; tex = n; half = true; }
        else { const f = paintGround(await loadTex(D.ground), D); if (f) { const o = tex; g.material.map = f; tex = f; half = false; o.dispose(); } }
        g.material.needsUpdate = true;
      } finally { busy = false; }
      if ((state.tier === 0) !== half) ctl.setTier(state.tier);
    },
  };
  const far = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: SCENE === 'sov' ? (state.night ? 0x1c1226 : 0x6a4a3a) : state.night ? 0x10201a : 0x5c8a4a }));
  far.rotation.x = -Math.PI / 2; far.position.set(D.w / 2, -.05, D.h / 2); scene.add(far);
  return ctl;
}
