/* Geometry baking for people (labperf): merge many tiny static meshes into one so a character costs a handful of draw calls instead of 12-25.
   - bakeGeometry(parts, opts): merge [{geo, matrix, color?, bone?}] into one BufferGeometry (positions/normals, optional vertex colours, optional skin indices).
   - bakeGroup(root): replace the plain Lambert meshes below `root` (hats, scarves, vests...) with one vertex-coloured mesh per side/shadow flag.
     Anything that must move on its own (userData.sway), is textured, transparent or not Lambert is left exactly as it was.
   Vertex colours are written in the renderer's working (linear) space, taken straight from THREE.Color, so the lit result is identical to material.color. */
import * as THREE from 'three';

const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();

/** parts: [{ geo, matrix (Matrix4, geometry -> output space), color (THREE.Color, optional), bone (index, optional) }] */
export function bakeGeometry(parts, { colors = false, skin = false } = {}) {
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = colors ? new Float32Array(nv * 3) : null;
  const sidx = skin ? new Uint16Array(nv * 4) : null, swt = skin ? new Float32Array(nv * 4) : null, idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const p of parts) {
    const g = p.geo, P = g.attributes.position, N = g.attributes.normal, n = P.count; _nm.getNormalMatrix(p.matrix);
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(p.matrix); pos[(vo + i) * 3] = _v.x; pos[(vo + i) * 3 + 1] = _v.y; pos[(vo + i) * 3 + 2] = _v.z;
      if (N) { _n.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize(); nor[(vo + i) * 3] = _n.x; nor[(vo + i) * 3 + 1] = _n.y; nor[(vo + i) * 3 + 2] = _n.z; }
      if (col) { const c = p.color; col[(vo + i) * 3] = c.r; col[(vo + i) * 3 + 1] = c.g; col[(vo + i) * 3 + 2] = c.b; }
      if (skin) { sidx[(vo + i) * 4] = p.bone || 0; swt[(vo + i) * 4] = 1; }
    }
    if (g.index) { const gi = g.index; for (let i = 0; i < gi.count; i++) idx[io + i] = gi.getX(i) + vo; io += gi.count; } else { for (let i = 0; i < n; i++) idx[io + i] = vo + i; io += n; }
    p.start = vo; p.count = n; vo += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (skin) { out.setAttribute('skinIndex', new THREE.BufferAttribute(sidx, 4)); out.setAttribute('skinWeight', new THREE.BufferAttribute(swt, 4)); }
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

const MATS = {};
const vcMat = (side) => MATS[side] || (MATS[side] = new THREE.MeshLambertMaterial({ vertexColors: true, side }));

const mergeable = (o) => o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position && o.material && !Array.isArray(o.material)
  && o.material.isMeshLambertMaterial && !o.material.map && !o.material.transparent && !o.material.flatShading && !o.material.vertexColors && o.material.opacity === 1;

/** Replace the mergeable meshes below `root` by merged vertex-coloured meshes. Returns `root`. */
export function bakeGroup(root) {
  const buckets = new Map(), done = [];
  root.updateMatrix();
  const walk = (node, mat, swaying) => {
    for (const c of node.children) {
      c.updateMatrix(); const cm = new THREE.Matrix4().multiplyMatrices(mat, c.matrix);
      const sw = swaying || !!(c.userData && c.userData.sway);
      if (!sw && mergeable(c) && c.visible) {
        const key = c.material.side + (c.castShadow ? 's' : 'n'); let b = buckets.get(key); if (!b) buckets.set(key, b = { side: c.material.side, cast: c.castShadow, parts: [] });
        b.parts.push({ geo: c.geometry, matrix: cm, color: c.material.color.clone() }); done.push(c);
      } else if (c.children.length) walk(c, cm, sw);
    }
  };
  walk(root, new THREE.Matrix4(), false);
  for (const c of done) { c.removeFromParent(); c.geometry.dispose(); c.material.dispose(); }
  for (const b of buckets.values()) {
    const m = new THREE.Mesh(bakeGeometry(b.parts, { colors: true }), vcMat(b.side)); m.castShadow = b.cast; m.userData.baked = 1; root.add(m);
  }
  return root;
}

/** One merged, uncoloured geometry from a temporary group of meshes (used for hair styles, which share one material per colour). */
export function bakeObject(root) {
  const parts = []; root.updateMatrixWorld(true);
  const rinv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  root.traverse((o) => { if (o.isMesh && o.geometry) parts.push({ geo: o.geometry, matrix: new THREE.Matrix4().multiplyMatrices(rinv, o.matrixWorld) }); });
  return bakeGeometry(parts);
}
