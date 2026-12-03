/* Sky dome, stars, hemisphere + sun/moon light, optional shadow-casting sun. */
import * as THREE from 'three';
import { state, pal } from '../core/config.js';
import { glowTex } from './textures.js';

export function createSky(scene) {
  const P = pal();
  scene.fog = new THREE.FogExp2(P.fog, P.fogD);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(P.sky0) }, b: { value: new THREE.Color(P.sky1) }, c: { value: new THREE.Color(P.sky2) }, sd: { value: new THREE.Vector3(-.5, .35, -.6).normalize() }, night: { value: state.night } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;uniform vec3 a,b,c,sd;uniform float night;void main(){float h=clamp(v.y,0.,1.);vec3 col=mix(c,b,smoothstep(0.,.25,h));col=mix(col,a,smoothstep(.2,.9,h));float s=max(dot(normalize(v),sd),0.);vec3 glow=mix(vec3(1.,.85,.6),vec3(.7,.8,1.),night);col+=glow*(pow(s,40.)*.9+pow(s,6.)*.18);gl_FragColor=vec4(col,1.);}',
  }));
  dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);

  let stars = null;
  if (state.night) {                                   // stars
    const n = 220, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = .15 + Math.random() * 1.2, r = 66; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r * .9 + 4; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, map: glowTex(), size: 3, sizeAttenuation: false, fog: false, transparent: true, opacity: .6, depthWrite: false }));
    st.frustumCulled = false; scene.add(st); stars = st;
  }

  const hemi = new THREE.HemisphereLight(P.hemiS, P.hemiG, P.hemiI); scene.add(hemi);
  const sun = new THREE.DirectionalLight(P.sun, P.sunI);
  const dir = new THREE.Vector3(.55, .62, .6).normalize();
  const SC = 15; Object.assign(sun.shadow.camera, { left: -SC, right: SC, top: SC, bottom: -SC, near: 1, far: 60 });
  sun.shadow.bias = -.0003; sun.shadow.normalBias = .06; sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  return {
    sun, hemi, dome, stars, dir,     // dome/stars/dir are exposed for world/epic.js (it follows the camera and sets the sun's elevation per time of day)
    enableShadows(on, renderer) {
      renderer.shadowMap.enabled = on; sun.castShadow = on;
      if (on) { sun.shadow.mapSize.set(2048, 2048); renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
      else if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    },
    follow(x, z) { const sx = Math.round(x * 2) / 2, sz = Math.round(z * 2) / 2; sun.target.position.set(sx, 0, sz); sun.position.set(sx + dir.x * 25, dir.y * 25, sz + dir.z * 25); },
  };
}
