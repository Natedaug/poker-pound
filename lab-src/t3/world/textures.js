import * as THREE from 'three';
let AN = 4;
export const setAniso = (n) => { AN = n; };
const loader = new THREE.TextureLoader();
export const loadTex = (u) => new Promise((res) => loader.load(u, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = AN; res(t); }, undefined, () => res(null)));

/** soft radial glow (white centre fading to transparent) for light pools and spills */
let _glow;
export function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c); return _glow;
}

/** upper-floor windows: dark panes in a light wall; a seeded subset glows (used as emissive map at night) */
const _win = {}, _winE = {};
export function winTex(cols, floors) {
  const k = cols + 'x' + floors; if (_win[k]) return _win[k];
  const cw = 24, W = cols * cw, H = floors * 28, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#d9cdb8'; g.fillRect(0, 0, W, H); let seed = cols * 31 + floors * 7;
  for (let r = 0; r < floors; r++) for (let q = 0; q < cols; q++) { seed = (seed * 9301 + 49297) % 233280; const lit = seed / 233280 > .45; g.fillStyle = lit ? '#ffd88a' : '#3b4a6a'; g.fillRect(q * cw + 5, r * 28 + 5, cw - 10, 18); g.fillStyle = '#00000055'; g.fillRect(q * cw + 5, r * 28 + 14, cw - 10, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; _win[k] = t;
  const ce = document.createElement('canvas'); ce.width = W; ce.height = H; const ge = ce.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H); seed = cols * 31 + floors * 7;
  for (let r = 0; r < floors; r++) for (let q = 0; q < cols; q++) { seed = (seed * 9301 + 49297) % 233280; if (seed / 233280 > .45) { ge.fillStyle = '#ffd88a'; ge.fillRect(q * cw + 5, r * 28 + 5, cw - 10, 18); } }
  const te = new THREE.CanvasTexture(ce); te.colorSpace = THREE.SRGBColorSpace; te.magFilter = THREE.NearestFilter; _winE[k] = te; return t;
}
export const winEmit = (cols, floors) => { winTex(cols, floors); return _winE[cols + 'x' + floors]; };
