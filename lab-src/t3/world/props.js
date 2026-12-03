/* Painted props as billboards; soft blob shadows are ONE instanced mesh. */
import * as THREE from 'three';
import { loadTex } from './textures.js';

export async function buildProps(scene, D) {
  const blobs = [];
  for (const p of D.props) {
    if (!p.u) continue;
    const t = await loadTex(p.u);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .04, fog: true }));
    s.center.set(.5, 0); s.scale.set(p.w, p.h, 1); s.position.set(p.x + p.w / 2, 0, p.y + p.h); scene.add(s);
    blobs.push([p.x + p.w / 2, p.y + p.h - .05, p.w * .7, p.h * .16]);
  }
  if (!blobs.length) return;
  const im = new THREE.InstancedMesh(new THREE.CircleGeometry(.5, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .26, depthWrite: false }), blobs.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  blobs.forEach((b, i) => { m.compose(new THREE.Vector3(b[0], .012, b[1]), q, new THREE.Vector3(b[2], b[3], 1)); im.setMatrixAt(i, m); });
  scene.add(im);
}
