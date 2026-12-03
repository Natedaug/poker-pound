/* EPIC SCALE (round 7): a grand sense of scale for the 3D town, all procedural and cheap.
   Layered drifting clouds, storm fronts that roll in and clear, god rays, valley mist, moving cloud shadows, flocks of birds (GPU animated),
   sun glitter on water, ridge lines and colossal landmarks on the horizon, a golden rim and a sweeping beam on the Naite statue,
   and a cinematic "reveal" camera that cranes down from a low hero shot when a town loads (any input skips it).
   Quality tiers: 0 = ridges and landmarks only, 1 = phone (one cloud layer, one mist sheet, one flock), 2 = full. gfx.watch sheds a tier when frames run long.
   URL: ?ep=0|1|2 forces a tier, ?ft=0..1 pins the storm front, ?rv=0 skips the reveal. No per-frame allocation: everything is driven by shared uniforms. */
import * as THREE from 'three';
import { Q, state, SCENE } from '../core/config.js';
import { glowTex } from './textures.js';
import { weather } from './weather.js';
import { wrap } from '../core/util.js';

const LOWEND = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
const REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches;
const c01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
const sm = (a, b, x) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hashS = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const TITLES = { town: ['Poker Town', 'where the pound began'], port: ['Dockside', 'a hat on a barrel'], fair: ['The Fair', 'everyone staffs a stall'], bay: ['Neon Bay', 'the crews hold the line'], shack: ['The Swamp', 'lanterns, one by one'], sov: ['Sovereign City', 'the top table'], riverboat: ['The Riverboat', 'deal me in'] };

/* tileable value-noise fbm, 128x128, one channel (16 KB); shared by clouds, mist and cloud shadows */
let _nt;
function noiseTex() {
  if (_nt) return _nt;
  const N = 128, d = new Uint8Array(N * N), r = rng(1234), oc = [[4, .5], [8, .27], [16, .15], [32, .08]], lat = oc.map(([f]) => { const a = new Float32Array(f * f); for (let i = 0; i < a.length; i++) a[i] = r(); return a; }), raw = new Float32Array(N * N);
  let lo = 9, hi = -9;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0;
    for (let o = 0; o < 4; o++) { const f = oc[o][0], fx = x / N * f, fy = y / N * f, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), a = lat[o], X1 = (x0 + 1) % f, Y1 = (y0 + 1) % f, X0 = x0 % f, Y0 = y0 % f;
      v += oc[o][1] * mix(mix(a[Y0 * f + X0], a[Y0 * f + X1], sx), mix(a[Y1 * f + X0], a[Y1 * f + X1], sx), sy); }
    raw[y * N + x] = v; if (v < lo) lo = v; if (v > hi) hi = v;
  }
  for (let i = 0; i < N * N; i++) d[i] = Math.round((raw[i] - lo) / (hi - lo) * 255);
  _nt = new THREE.DataTexture(d, N, N, THREE.RedFormat, THREE.UnsignedByteType); _nt.wrapS = _nt.wrapT = THREE.RepeatWrapping; _nt.magFilter = _nt.minFilter = THREE.LinearFilter; _nt.needsUpdate = true;
  return _nt;
}

/* time-of-day looks. lit/shade/rim tint the clouds; rayC the god rays; ray their strength; elev the sun's elevation (sin) */
const PH = {
  day: { lit: [1, .98, .94], shade: [.66, .74, .88], rim: [1, .92, .7], rayC: [1, .9, .66], ray: .5, cover: .5, glow: .14, elev: null },
  dawn: { lit: [1, .86, .8], shade: [.56, .5, .68], rim: [1, .7, .5], rayC: [1, .76, .5], ray: .85, cover: .55, glow: .5, elev: .27 },
  dusk: { lit: [1, .72, .5], shade: [.4, .28, .46], rim: [1, .55, .25], rayC: [1, .66, .36], ray: 1, cover: .6, glow: .65, elev: .25 },
  night: { lit: [.5, .56, .8], shade: [.1, .12, .26], rim: [.7, .8, 1], rayC: [.55, .65, 1], ray: .42, cover: .42, glow: .3, elev: .5 },
};
const STORM = { shade: [.17, .19, .25], lit: [.42, .45, .54], sky: [.16, .19, .27], fog: [.42, .47, .56] };

/* small helper: accumulate transformed primitives (positions only) for the silhouette landmarks */
function Parts() {
  const P = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), o = new THREE.Vector3();
  const add = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const n = g.index ? g.toNonIndexed() : g; e.set(rx, ry, rz); q.setFromEuler(e); v.set(x, y, z); s.set(sx, sy, sz); m.compose(v, q, s);
    const a = n.attributes.position.array; for (let i = 0; i < a.length; i += 3) { o.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(m); P.push(o.x, o.y, o.z); } if (n !== g) n.dispose(); g.dispose();
  };
  return { P, box: (w, h, d, x, y, z, rx, ry, rz) => add(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz), cyl: (rt, rb, h, x, y, z, seg = 7) => add(new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z), cone: (r, h, x, y, z, seg = 6) => add(new THREE.ConeGeometry(r, h, seg), x, y, z), torus: (R, t, x, y, z, arc = Math.PI * 2, rz = 0, seg = 28) => add(new THREE.TorusGeometry(R, t, 5, seg, arc), x, y, z, 0, 0, rz), ball: (r, x, y, z, sx, sy, sz) => add(new THREE.SphereGeometry(r, 8, 6), x, y, z, 0, 0, 0, sx, sy, sz) };
}
const LM = {
  gate(p) { p.box(6, 36, 6, -11, 18, 0); p.box(6, 36, 6, 11, 18, 0); p.box(30, 6, 6, 0, 39, 0); p.box(12, 4, 5, 0, 44, 0); p.box(8, 3, 8, -11, 37.5, 0); p.box(8, 3, 8, 11, 37.5, 0); return 48; },
  aqueduct(p) { for (let i = 0; i < 7; i++) { p.box(2.2, 24, 2.2, -18 + i * 6, 12, 0); if (i < 6) p.torus(2.6, .6, -15 + i * 6, 22.5, 0, Math.PI, 0, 10); } p.box(40, 1.8, 3.2, 0, 25.4, 0); p.box(40, 1.2, .6, 0, 26.9, 1.4); return 28; },
  obelisk(p) { const h = 46; p.cyl(.5, 2.2, h, 0, h / 2, 0, 6); p.cone(.8, 4, 0, h + 2, 0); p.box(5, 1.6, 5, 0, .8, 0); return h + 4; },
  crane(p) { p.box(1, 24, 1, -3.5, 12, 0); p.box(1, 24, 1, 3.5, 12, 0); p.box(9, 1.4, 1.6, 0, 24, 0); p.box(26, 1, 1, 7, 26, 0, 0, 0, .05); p.box(5, 3, 2, -3, 22, 0); p.box(.3, 11, .3, 17, 21, 0); return 28; },
  light(p) { p.cyl(2, 3.6, 34, 0, 17, 0, 9); p.cyl(3, 2.4, 2, 0, 35, 0, 9); p.cyl(1.8, 1.8, 3, 0, 37.5, 0, 9); p.cone(2.6, 3.5, 0, 40.7, 0, 9); return 43; },
  ferris(p) { p.torus(16, .45, 0, 22, 0, Math.PI * 2, 0, 36); p.torus(10, .3, 0, 22, 0, Math.PI * 2, 0, 28); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.box(32, .3, .3, 0, 22, 0, 0, 0, a); p.box(1.8, 1.5, 1.2, Math.cos(a) * 16, 22 + Math.sin(a) * 16 - 1.3, 0); } p.cyl(1.6, 1.6, 2, 0, 22, 0, 8); p.box(1.2, 24, 1.2, -7, 11, 0, 0, 0, .3); p.box(1.2, 24, 1.2, 7, 11, 0, 0, 0, -.3); return 40; },
  loop(p) { p.torus(10, .5, 0, 12, 0, Math.PI * 2, 0, 30); p.box(40, .8, 1.4, 0, 1, 0); p.box(1, 22, 1, -9, 10, 0); p.box(1, 22, 1, 9, 10, 0); p.cyl(1.2, 1.2, 52, 24, 26, 0, 8); p.box(5, 3, 3, 24, 52, 0); return 56; },
  tree(p) { p.cyl(1.4, 2.8, 28, 0, 14, 0, 7); p.ball(8, 0, 30, 0, 1.5, .55, 1.5); p.ball(6, -7, 25, 1, 1.3, .5, 1.2); p.ball(6, 7, 26, -1, 1.3, .5, 1.2); p.cone(.5, 8, -6, 20, 2, 5); p.cone(.5, 6, 5, 21, 2, 5); return 36; },
  bridge(p) { p.box(3, 46, 3, -22, 23, 0); p.box(3, 46, 3, 22, 23, 0); p.box(3, 2, 6, -22, 40, 0); p.box(3, 2, 6, 22, 40, 0); p.box(72, 1.4, 4, 0, 10, 0); for (let i = 0; i < 20; i++) { const x0 = -22 + i * 2.2, x1 = x0 + 2.2, y0 = 12 + 32 * Math.pow(x0 / 22, 2), y1 = 12 + 32 * Math.pow(x1 / 22, 2), l = Math.hypot(x1 - x0, y1 - y0); p.box(l, .35, .35, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0)); if (i % 3 === 0) p.box(.2, y0 - 10.7, .2, x0, (y0 + 10.7) / 2, 0); } p.box(30, .35, .35, -37, 27, 0, 0, 0, -.5); p.box(30, .35, .35, 37, 27, 0, 0, 0, .5); return 48; },
  towers(p, r) { for (let i = 0; i < 9; i++) { const w = 4 + r() * 4, h = 26 + r() * 46, x = -24 + i * 6 + r() * 2; p.box(w, h, 5 + r() * 3, x, h / 2, r() * 3); if (r() > .45) p.cyl(.18, .3, 10, x, h + 5, 0, 5); if (r() > .6) p.box(w * .6, 5, 4, x, h + 2.5, 0); } return 82; },
};
const SCN = {
  town: [['gate', .55, 62], ['aqueduct', -1.7, 63], ['obelisk', 2.4, 60], ['obelisk', 2.75, 66]],
  port: [['crane', -.7, 62, .7], ['crane', -.5, 65, .65], ['crane', -.3, 62, .7], ['crane', -.1, 66, .6], ['light', .75, 62], ['crane', 2.6, 64, .65]],
  fair: [['ferris', .5, 62], ['loop', -1.0, 64], ['obelisk', 2.7, 62]],
  shack: [['tree', .3, 56], ['tree', -.7, 60], ['tree', 1.4, 58], ['tree', 2.6, 60], ['tree', -2.2, 57]],
  bay: [['bridge', .15, 64], ['towers', 2.6, 64]],
  sov: [['towers', .6, 64], ['towers', -.7, 62], ['towers', 2.9, 64], ['obelisk', 1.8, 62]],
};

export function createEpic(scene, D, { sky, gfx, rig, P, statue, wx }) {
  const qp = Q.get('ep'), explicit = qp != null && qp !== 'auto' && qp !== '' ? Math.max(0, Math.min(2, +qp | 0)) : null;
  let tier = explicit != null ? explicit : LOWEND ? 1 : state.quality === 2 ? 2 : 1;
  const ph = state.phase in PH ? state.phase : 'day', PP = PH[ph], night = !!state.night;
  const cx = D.w / 2, cz = D.h / 2, rnd = rng(hashS(SCENE) ^ 0x9e37), cam = rig.cam, T = { value: 0 };
  const hasStatue = statue && statue.x != null, sx0 = hasStatue ? statue.x : cx, sz0 = hasStatue ? statue.z : cz, sk = hasStatue ? statue.scale || 1 : 1.15;
  const W = weather(), baseK = W === 'storm' ? .7 : W === 'rain' ? .32 : 0, sceneRay = SCENE === 'bay' || SCENE === 'shack' ? .6 : 1;
  const builtTier = tier, out = { tier, objs: [], T };
  if (explicit === 0) { out.update = out.camera = out.shed = out.indoor = () => {}; out.busy = false; out.skip = out.reveal = () => {}; out.state = () => ({ tier: 0 }); return out; }

  /* ---- sun elevation per time of day (long shadows at dusk/dawn); the day keeps the original light ---- */
  const dir = sky.dir; { if (PP.elev != null) { const h = Math.hypot(dir.x, dir.z) || 1, hz = Math.sqrt(1 - PP.elev * PP.elev); dir.set(dir.x / h * hz, PP.elev, dir.z / h * hz); } }
  const SUN = dir.clone().normalize();

  /* ---- sky: dome follows the camera and grows so the ridge line sits inside it ---- */
  const dome = sky.dome, stars = sky.stars; dome.scale.setScalar(1.3); dome.material.uniforms.sd.value.copy(SUN);
  if (stars) stars.scale.setScalar(1.3);
  const domeU = dome.material.uniforms, dom0 = [domeU.a.value.clone(), domeU.b.value.clone(), domeU.c.value.clone()], dom1 = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
  const tmpC = new THREE.Color(), stormSky = new THREE.Color(...STORM.sky), stormFog = new THREE.Color(...STORM.fog), stormShade = new THREE.Color(...STORM.shade), stormLit = new THREE.Color(...STORM.lit);
  const noise = noiseTex();

  /* ---- cloud shells (1 on phones, 2 on high) ---- */
  const clouds = [], cU = (r, scale, spd, op, cover) => ({ tn: { value: noise }, t: T, cover: { value: cover }, scale: { value: scale }, spd: { value: spd * (REDUCED ? .12 : 1) }, op: { value: op }, sd: { value: SUN }, lit: { value: new THREE.Color() }, shade: { value: new THREE.Color() }, rim: { value: new THREE.Color() } });
  const cloudMat = (u) => new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;uniform sampler2D tn;uniform float t,cover,scale,spd,op;uniform vec3 sd,lit,shade,rim;void main(){vec3 d=normalize(v);float h=d.y;if(h<.01)discard;'
      + 'vec2 uv=d.xz/(h+.24)*scale+vec2(t*spd,t*spd*.37);float n=texture2D(tn,uv).r*.64+texture2D(tn,uv*2.9+.37).r*.36;'
      + 'float c=smoothstep(1.-cover,1.-cover+.3,n);float s=max(dot(d,sd),0.);float body=smoothstep(.3,.85,n);'
      + 'vec3 col=mix(shade,lit,body);col+=rim*(pow(s,5.)*.55+pow(s,24.)*.5)*(1.-c*.35)*(.4+.6*(1.-body));'
      + 'gl_FragColor=vec4(col,c*smoothstep(.01,.2,h)*op);}',
  });
  const shellGeo = new THREE.SphereGeometry(1, 32, 10, 0, Math.PI * 2, 0, 1.72);
  const nShell = tier >= 2 ? 2 : 1;
  for (let i = 0; i < nShell; i++) { const u = cU(0, i ? 2.3 : 1.15, i ? .006 : .0035, i ? .8 : .92, i ? PP.cover * .8 : PP.cover), m = new THREE.Mesh(shellGeo, cloudMat(u)); m.scale.setScalar(94 + i * 4); m.renderOrder = -9 + i; m.frustumCulled = false; scene.add(m); clouds.push({ m, u, c0: u.cover.value }); }

  /* ---- ridge lines + landmarks: unlit silhouettes that fade into the fog colour ---- */
  const fogC = scene.fog ? scene.fog.color : new THREE.Color(0x888888);
  const ridgeMat = (col, mixK, win) => new THREE.ShaderMaterial({
    uniforms: { col: { value: col }, fogc: { value: new THREE.Color() }, mk: { value: mixK }, night: { value: night ? 1 : 0 }, win: { value: win ? 1 : 0 }, dim: { value: 1 } },
    fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: 'attribute float a;varying float va;varying vec3 wp;void main(){va=a;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying float va;varying vec3 wp;uniform vec3 col,fogc;uniform float mk,night,win,dim;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){'
      + 'vec3 c=mix(fogc,col,mk*smoothstep(0.,.55,va));'
      + 'float lit=win*night*step(.86,hs(floor(vec2((wp.x+wp.z)*.9,wp.y*.7))))*step(.08,va);c=mix(c,vec3(1.,.82,.5),lit*.7);gl_FragColor=vec4(mix(fogc,c,dim),smoothstep(0.,.2,va));}',
  });
  const farC = new THREE.Color(), nearC = new THREE.Color(), dark = new THREE.Color(night ? 0x05060f : ph === 'day' ? 0x1a2a40 : 0x1c1430);
  const ridges = [];
  { const layers = tier >= 2 ? 3 : tier === 1 ? 2 : 2;
    for (let L = 0; L < layers; L++) {
      const R = 52 + L * 7, A = [10, 15, 22][L + (3 - layers)] || 12, N = 144, pos = new Float32Array((N + 1) * 6), att = new Float32Array((N + 1) * 2), idx = [], p1 = rnd() * 6, p2 = rnd() * 6, p3 = rnd() * 6, p4 = rnd() * 6;
      for (let i = 0; i <= N; i++) {
        const th = i / N * Math.PI * 2, n = .5 + .5 * (Math.sin(3 * th + p1) * .45 + Math.sin(7 * th + p2) * .3 + Math.sin(17 * th + p3) * .15 + Math.sin(41 * th + p4) * .1), h = 3 + A * Math.pow(c01(n), 1.35);
        pos.set([cx + Math.cos(th) * R, -1.5, cz + Math.sin(th) * R, cx + Math.cos(th) * R, h, cz + Math.sin(th) * R], i * 6); att[i * 2] = 0; att[i * 2 + 1] = 1;
        if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.BufferAttribute(att, 1)); g.setIndex(idx);
      const m = new THREE.Mesh(g, ridgeMat(new THREE.Color(), .0, false)); m.renderOrder = -6 + (layers - 1 - L); m.frustumCulled = false; scene.add(m); ridges.push({ m, k: (L + 1) / (layers + 1) });
    }
  }
  const lmMat = ridgeMat(new THREE.Color(), 0, true), lms = [];
  { const th0 = Math.atan2(SUN.z, SUN.x), list = SCN[SCENE] || [['gate', .55, 62], ['obelisk', 2.4, 60]], pp = Parts(), pos = [], att = [];
    for (const [k, da, R, sc = 1] of list) {
      pp.P.length = 0; const H = LM[k](pp, rnd) * sc, th = th0 + da, tx = -Math.sin(th), tz = Math.cos(th), nx = -Math.cos(th), nz = -Math.sin(th), ox = cx + Math.cos(th) * R, oz = cz + Math.sin(th) * R;
      for (let i = 0; i < pp.P.length; i += 3) { const lx = pp.P[i], ly = pp.P[i + 1], lz = pp.P[i + 2]; pos.push(ox + tx * lx * sc + nx * lz * sc, ly * sc, oz + tz * lx * sc + nz * lz * sc); att.push(c01(ly * sc / H)); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(att, 1));
    const m = new THREE.Mesh(g, lmMat); m.renderOrder = -3; m.frustumCulled = false; scene.add(m); lms.push(m); out.landmarkVerts = pos.length / 3;
  }

  /* ---- god rays: slanted additive shafts along the sun direction (static geometry, strength by uniform) ---- */
  const rayU = { t: T, k: { value: 0 }, ax: { value: SUN }, col: { value: new THREE.Color(...PP.rayC) } };
  const rayMat = new THREE.ShaderMaterial({
    uniforms: rayU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'attribute float ph;attribute float sw;uniform vec3 ax;varying vec2 vu;varying float vp;varying vec3 wp;void main(){vu=uv;vp=ph;vec3 cp=(modelMatrix*vec4(position,1.)).xyz;vec3 off=normalize(cross(ax,cameraPosition-cp));vec3 w=cp+off*sw;wp=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: 'varying vec2 vu;varying float vp;varying vec3 wp;uniform float t,k;uniform vec3 col;void main(){float across=1.-abs(vu.x*2.-1.);across=across*across*(3.-2.*across);'
      + 'float along=smoothstep(0.,.18,vu.y)*pow(1.-vu.y,.8);float br=.78+.22*sin(t*.23+vp);float nearF=smoothstep(3.,13.,distance(wp,cameraPosition));'
      + 'gl_FragColor=vec4(col*across*along*br*nearF*k,1.);}',
  });
  function shafts(n, spread, ox, oz, wmin, wmax, L) {        // one camera-facing (about the sun axis) ribbon per shaft
    const pos = [], uv = [], ph = [], sw = [], idx = [], a = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const gx = ox + (rnd() - .5) * 2 * spread, gz = oz + (rnd() - .5) * 2 * spread, w = (wmin + rnd() * (wmax - wmin)) / 2, pv = rnd() * 6.28, len = L * (.7 + rnd() * .5), base = pos.length / 3;
      for (const [along, side] of [[0, -1], [0, 1], [1, 1], [1, -1]]) { a.set(gx, 0, gz).addScaledVector(SUN, along * len); pos.push(a.x, a.y, a.z); uv.push(side > 0 ? 1 : 0, along); ph.push(pv); sw.push(side * w * (1 + along * .6)); }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1)); g.setAttribute('sw', new THREE.Float32BufferAttribute(sw, 1)); g.setIndex(idx); return g;
  }
  let raysM = null, sweepM = null, pool = null, rim = null;
  if (tier >= 1) {
    raysM = new THREE.Mesh(shafts(tier >= 2 ? 9 : 5, 15, cx, cz, 3.5, 8, 26), rayMat); raysM.frustumCulled = false; raysM.renderOrder = 2; scene.add(raysM);
    sweepM = new THREE.Mesh(shafts(1, 0, 0, 0, 7, 10, 30), rayMat); sweepM.frustumCulled = false; sweepM.renderOrder = 2; scene.add(sweepM);
    const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
    pool = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(...PP.rayC), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); pool.scale.set(11, 1, 8); pool.position.y = .09; pool.renderOrder = 2; scene.add(pool);
    rim = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(...PP.rayC), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); rim.scale.setScalar(13 * sk); rim.position.set(sx0, (7.4 + 2.6 * sk) , sz0); rim.renderOrder = 3; scene.add(rim);
  }

  /* ---- valley mist (ring around the town, noise-masked, normal blending) + moving cloud shadows ---- */
  const mistU = { t: T, tn: { value: noise }, c: { value: new THREE.Color() }, ctr: { value: new THREE.Vector2(cx, cz) } };
  const mists = [];
  const mistMat = (sc, drift, r0, op) => new THREE.ShaderMaterial({
    uniforms: { ...mistU, sc: { value: sc }, dr: { value: drift * (REDUCED ? .1 : 1) }, r0: { value: r0 }, op: { value: op } }, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec3 wp;uniform sampler2D tn;uniform float t,sc,dr,r0,op;uniform vec3 c;uniform vec2 ctr;void main(){float d=distance(wp.xz,ctr);float m=smoothstep(r0,r0+16.,d)*(1.-smoothstep(r0+30.,r0+42.,d));'
      + 'vec2 uv=wp.xz*sc+vec2(t*dr,t*dr*.6);float n=texture2D(tn,uv).r*.65+texture2D(tn,uv*2.3+.5).r*.35;gl_FragColor=vec4(c,m*smoothstep(.3,.78,n)*op);}',
  });
  const mistGeo = new THREE.PlaneGeometry(2 * (Math.hypot(D.w, D.h) / 2 + 50), 2 * (Math.hypot(D.w, D.h) / 2 + 50)); mistGeo.rotateX(-Math.PI / 2);
  { const r0 = Math.hypot(D.w, D.h) / 2 * 1.02, defs = tier >= 2 ? [[.35, .055, .004, .42], [1.3, .04, -.003, .3], [3.2, .028, .002, .2]] : tier === 1 ? [[1.0, .05, .004, .36]] : [];
    for (const [y, sc, dr, op] of defs) { const m = new THREE.Mesh(mistGeo, mistMat(sc, dr, r0, op)); m.position.set(cx, y, cz); m.renderOrder = 1; m.frustumCulled = false; scene.add(m); mists.push({ m, op }); } }
  let shad = null;
  if (tier >= 1 && !night) {
    const g = new THREE.PlaneGeometry(D.w + 14, D.h + 14); g.rotateX(-Math.PI / 2);
    shad = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: T, tn: { value: noise }, op: { value: .2 }, dr: { value: REDUCED ? .0004 : .004 } }, transparent: true, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'varying vec3 wp;uniform sampler2D tn;uniform float t,op,dr;void main(){vec2 uv=wp.xz*.034+vec2(t*dr*1.2,t*dr*.45);float n=texture2D(tn,uv).r*.7+texture2D(tn,uv*2.6).r*.3;gl_FragColor=vec4(.04,.07,.16,smoothstep(.5,.72,n)*op);}' }));
    shad.position.set(cx, .035, cz); shad.renderOrder = 1; scene.add(shad);
  }

  /* ---- birds: GPU-animated flocks (orbit + flap in the vertex shader, zero CPU per bird) ---- */
  const flocks = [], birdU = { t: T, a: { value: 1 }, col: { value: new THREE.Color(night ? 0x0c0e18 : ph === 'day' ? 0x1c2230 : 0x2a1c30) } };
  const birdMat = new THREE.ShaderMaterial({
    uniforms: birdU, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'attribute vec4 o1;attribute vec4 o2;uniform float t;void main(){float ang=o1.x+t*o1.z/o1.y;vec3 p=vec3(o2.z+cos(ang)*o1.y,o1.w+sin(ang*2.+o1.x)*.7,o2.w+sin(ang)*o1.y);vec3 f=vec3(-sin(ang),0.,cos(ang));vec3 r=vec3(-f.z,0.,f.x);'
      + 'vec3 l=position*o2.x;l.y+=abs(l.x)*sin(t*o2.y+o1.x*5.)*.6;vec3 w=p+r*l.x+f*l.z+vec3(0.,l.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: 'uniform vec3 col;uniform float a;void main(){gl_FragColor=vec4(col,a*.85);}',
  });
  if (tier >= 1 && !REDUCED) {
    const base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .32, -1.1, 0, -.05, 0, 0, -.12, 0, 0, .32, 0, 0, -.12, 1.1, 0, -.05], 3));
    const per = tier >= 2 ? 22 : 12, nf = tier >= 2 ? 2 : 1;
    for (let f = 0; f < nf; f++) {
      const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.instanceCount = per;
      const o1 = new Float32Array(per * 4), o2 = new Float32Array(per * 4), R = 17 + f * 9, ph0 = rnd() * 6.28, hh = 15 + f * 5, sp = (f ? -1 : 1) * (3.5 + rnd() * 1.5);
      for (let i = 0; i < per; i++) { o1.set([ph0 + (rnd() - .5) * .5 - i * .035, R + (rnd() - .5) * 3.5 + (i % 2 ? 1.2 : -1.2), sp * (.85 + rnd() * .3), hh + (rnd() - .5) * 2.5 + (i % 2) * .8], i * 4); o2.set([.27 + rnd() * .11, 8 + rnd() * 4, cx, cz], i * 4); }
      g.setAttribute('o1', new THREE.InstancedBufferAttribute(o1, 4)); g.setAttribute('o2', new THREE.InstancedBufferAttribute(o2, 4));
      const m = new THREE.Mesh(g, birdMat); m.userData.n0 = per; m.frustumCulled = false; m.renderOrder = 4; scene.add(m); flocks.push(m);
    }
  }

  /* ---- water glitter: find water in the painted ground texture (blue-dominant pixels), scatter twinkling points ---- */
  let glit = null; const glitU = { t: T, k: { value: 0 }, col: { value: new THREE.Color(...PP.rayC) }, px: { value: Math.min(devicePixelRatio || 1, 2) } };
  if (tier >= 1 && D.ground) {
    const img = new Image(); img.onload = () => {
      try {
        const SP = D.spread, S = 5, W = (SP ? SP.w0 : D.w) * S, H = (SP ? SP.h0 : D.h) * S, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
        const px = g.getImageData(0, 0, W, H).data, cand = []; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = (y * W + x) * 4, r = px[i], gg = px[i + 1], b = px[i + 2]; if (b > 70 && b > r + 28 && b > gg + 6) { if (SP) { const [X, Z] = SP.F(x / W * (SP.w0 + 2 * SP.gmg0) - SP.gmg0, y / H * (SP.h0 + 2 * SP.gmg0) - SP.gmg0); cand.push(X, Z); } else cand.push(x / S, y / S); } }
        out.waterCells = cand.length / 2; if (cand.length < 40) return;
        const n = Math.min(tier >= 2 ? 150 : 56, cand.length / 2), pos = new Float32Array(n * 3), ph2 = new Float32Array(n), sz = new Float32Array(n), rr = rng(hashS(SCENE) ^ 77);
        for (let i = 0; i < n; i++) { const k = Math.floor(rr() * cand.length / 2); pos.set([cand[k * 2] + rr() * .3, .16, cand[k * 2 + 1] + rr() * .3], i * 3); ph2[i] = rr() * 6.28; sz[i] = 2.2 + rr() * 3.2; }
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gg.setAttribute('ph', new THREE.BufferAttribute(ph2, 1)); gg.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
        glit = new THREE.Points(gg, new THREE.ShaderMaterial({ uniforms: glitU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
          vertexShader: 'attribute float ph;attribute float sz;uniform float t,px;varying float vb;void main(){vb=pow(.5+.5*sin(t*(.7+fract(ph*7.)*.8)+ph),5.);gl_PointSize=sz*px*(.6+.7*vb);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
          fragmentShader: 'uniform float k;uniform vec3 col;varying float vb;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(col*a*a*vb*k,1.);}' }));
        glit.frustumCulled = false; glit.renderOrder = 3; scene.add(glit); out.glitter = n;
      } catch (e) {}
    }; img.src = D.ground;
  }

  /* ---- storm front: a deterministic cycle from the wall clock (everyone sees the same sky); ?ft=0..1 pins it ---- */
  const PERIOD = 840, dayOff = (hashS(new Date().toISOString().slice(0, 10)) % 400), ft = Q.get('ft');
  let front = 0, fk = 0, bump = 0, rayBase = 0, fogD0 = scene.fog ? scene.fog.density : 0, lastD = fogD0, lastC = fogC.clone(), fogBase = fogC.clone();
  const expo0 = gfx.renderer.toneMappingExposure, FC = { u: 0 };
  function frontAt() { if (ft != null && ft !== 'auto' && ft !== '') { bump = 0; return c01(+ft); } const u = (((Date.now() / 1000) + dayOff) % PERIOD) / PERIOD; FC.u = u; bump = sm(.7, .78, u) * (1 - sm(.82, .95, u)); return sm(.5, .62, u) * (1 - sm(.72, .84, u)); }

  /* palette: set once per look() from phase + theme, then storm-blended */
  const litB = new THREE.Color(...PP.lit).lerp(new THREE.Color(pal2('sky2')), .22), shadeB = new THREE.Color(...PP.shade).lerp(new THREE.Color(pal2('sky0')), .28), rimB = new THREE.Color(...PP.rim);
  function pal2(k) { return dome.material.uniforms[k === 'sky0' ? 'a' : k === 'sky1' ? 'b' : 'c'].value.getHex(); }
  const shed = { rays: 1, clouds: 1 }, IND = { on: 0, v: null };
  function look(t) {
    front = frontAt(); fk = 1 - (1 - front) * (1 - baseK);
    const f2 = fk * fk * (3 - 2 * fk), rayK = (PP.ray * sceneRay * (1 - f2 * .95) + bump * .6 * (night ? .3 : 1)) * (tier >= 2 ? 1 : .8);
    for (let i = 0; i < clouds.length; i++) { const u = clouds[i].u; u.cover.value = mix(clouds[i].c0, .98, fk * .9); u.shade.value.copy(shadeB).lerp(stormShade, f2); u.lit.value.copy(litB).lerp(stormLit, f2); u.rim.value.copy(rimB).multiplyScalar(1 - f2 * .9); u.op.value = (i ? .8 : .92) * shed.clouds; }
    for (let i = 0; i < 3; i++) domeU[['a', 'b', 'c'][i]].value.copy(dom0[i]).lerp(stormSky, f2 * .65);
    gfx.renderer.toneMappingExposure = expo0 * (1 - .18 * f2);
    /* fog: compose with whoever else writes it (endings dissolve): if it changed since our last write, adopt that as the new base */
    if (scene.fog) {
      const F = scene.fog; if (Math.abs(F.density - lastD) > 1e-9) fogD0 = F.density; if (Math.abs(F.color.r - lastC.r) + Math.abs(F.color.g - lastC.g) + Math.abs(F.color.b - lastC.b) > 1e-4) fogBase.copy(F.color);
      F.density = lastD = fogD0 * (1 + .5 * front * front); F.color.copy(fogBase).lerp(stormFog, .38 * front); lastC.copy(F.color);
    }
    const fc = scene.fog ? scene.fog.color : fogBase;
    for (let i = 0; i < ridges.length; i++) { const m = ridges[i].m.material, u = m.uniforms; u.fogc.value.copy(fc); const k = ridges[i].k; u.col.value.copy(dom0[0]).lerp(dark, .5 + .35 * k).lerp(fc, (1 - k) * .45); u.mk.value = 1 - .25 * (1 - k); }
    { const u = lmMat.uniforms; u.fogc.value.copy(fc); u.col.value.copy(dom0[0]).lerp(dark, .55).lerp(fc, .42); u.mk.value = 1; }
    rayBase = Math.min(.14, rayK * .085) * shed.rays; rayU.k.value = rayBase; if (pool) { pool.material.opacity = Math.min(.45, rayK * .32) * shed.rays; rim.material.opacity = Math.min(.8, PP.glow * (1 - f2) * (ph === 'day' ? .7 : 1)) * shed.rays; }
    mistU.c.value.copy(fc).lerp(tmpC.setRGB(1, .93, .8), night ? 0 : .22 * (1 - f2)); for (let i = 0; i < mists.length; i++) mists[i].m.material.uniforms.op.value = mists[i].op * (1 + .5 * f2) * (ph === 'day' ? 1 : .85);
    if (shad) shad.material.uniforms.op.value = .2 * (1 - f2) * shed.clouds; glitU.k.value = (night ? .55 : .95) * (1 - f2 * .8) * shed.rays; glitU.col.value.setRGB(PP.rayC[0], PP.rayC[1], PP.rayC[2]);
    birdU.a.value = c01(1 - f2 * 1.6) * (night ? 0 : 1);
    out.front = front; out.fk = fk;
  }
  { const far = scene.children.find((o) => o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.width === 400); if (far && far.material && far.material.color) far.material.color.lerp(fogC, .45); }   // the flat ground beyond the town melts into the valley haze
  look(0);
  /* the sweeping beam: a wide shaft wandering across the statue and plaza, strongest as it crosses the statue */
  const sweepAt = (t) => { const a = t * .045, x = sx0 + Math.sin(a) * 9 + Math.sin(a * 2.7) * 2, z = sz0 + Math.cos(a * .8 + 1) * 6; sweepM.position.set(x, 0, z); const near = 1 - c01(Math.hypot(x - sx0, z - sz0) / 9); pool.position.set(x, .09, z); return near; };

  /* ---- cinematic reveal camera ---- */
  const rv = { on: 0, u: 0, dur: 3.4, yaw0: 0, cx0: sx0, cz0: sz0, p0: .075, d0: 28, ly0: 6, fov0: 48 }, vec = new THREE.Vector3();
  const title = document.createElement('div'), vb = document.createElement('button');
  { const st = document.createElement('style');
    st.textContent = '#eptitle{position:fixed;left:0;right:0;bottom:calc(18% + env(safe-area-inset-bottom));text-align:center;pointer-events:none;z-index:4;opacity:0;transform:translateY(8px);transition:opacity .9s ease,transform .9s ease;color:#fff6d8;text-shadow:0 2px 18px #000c,0 0 2px #000}'
      + '#eptitle.on{opacity:1;transform:none}#eptitle b{display:block;font:800 clamp(26px,8vw,44px)/1.05 system-ui,sans-serif;letter-spacing:.02em}#eptitle span{display:block;margin-top:6px;font:600 clamp(13px,3.6vw,17px)/1.2 system-ui,sans-serif;color:#ffd978;letter-spacing:.08em;text-transform:uppercase}'
      + '#vb{position:fixed;left:12px;top:calc(204px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;background:#0b1026cc;border:1px solid #ffd25a88;color:#fff;font-size:22px;line-height:1;z-index:5;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#vb:active{transform:scale(.94)}body.emb #vb{top:calc(296px + env(safe-area-inset-top))}'
      + '@media (prefers-reduced-motion:reduce){#eptitle{transition:none}}';
    document.head.appendChild(st); title.id = 'eptitle'; title.setAttribute('aria-hidden', 'true'); const tt = TITLES[SCENE] || [String(SCENE), '']; title.innerHTML = '<b></b><span></span>'; title.firstChild.textContent = tt[0]; title.lastChild.textContent = tt[1]; document.body.appendChild(title);
    vb.id = 'vb'; vb.type = 'button'; vb.textContent = '🌄'; vb.setAttribute('aria-label', 'Vista: cinematic view of the town'); vb.title = 'Vista'; document.body.appendChild(vb); }
  const ease = (u) => u * u * u * (u * (u * 6 - 15) + 10);
  function start() {
    if (rv.on || explicit === 0 || REDUCED && !vb._forced) return;
    rv.on = 1; rv.u = 0; rv.t0 = 0; rv.yaw0 = Math.atan2(-SUN.x, -SUN.z); rv.cx0 = sx0; rv.cz0 = sz0; const hc = 9 + 2 * sk; rv.d0 = 26 + 8 * sk; rv.p0 = Math.asin(Math.min(.9, (hc - .4) / rv.d0)); rv.ly0 = hc + 3; title.classList.add('on'); setTimeout(() => title.classList.remove('on'), rv.dur * 700); out.busy = true;
  }
  function stop() {
    if (!rv.on) return; rv.on = 0; out.busy = false; title.classList.remove('on'); cam.fov = 30; cam.updateProjectionMatrix();
    rig.update(0, P.x, P.z, false, P.ride); cam.updateMatrixWorld(true);                     // snap to the gameplay pose so a tap raycast right after is correct
  }
  vb.addEventListener('click', (e) => { e.stopPropagation(); if (rv.on) { stop(); return; } vb._forced = 1; start(); vb._forced = 0; });
  const skip = () => { if (rv.on) stop(); };
  gfx.el.addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); gfx.el.addEventListener('wheel', skip, { passive: true });

  Object.assign(out, {
    busy: false, skip, reveal: start,
    camera(dt) {
      if (!rv.on) return; { const nw = performance.now(), rd = rv.t0 ? Math.min(.5, (nw - rv.t0) / 1000) : dt; rv.t0 = nw; rv.u += rd / rv.dur; } if (rv.u >= 1) { stop(); return; }
      const e = ease(rv.u), yaw = rig.yaw + wrap(rv.yaw0 - rig.yaw) * (1 - e), pit = mix(rv.p0, rig.pitch, e), D2 = mix(rv.d0, rig.dist * (1 + rig.boost * .55), e), ccx = mix(rv.cx0, rig.cx, e), ccz = mix(rv.cz0, rig.cz, e), ly = mix(rv.ly0, .45 + rig.alt * .6, e), cp = Math.cos(pit);
      cam.position.set(ccx + Math.sin(yaw) * cp * D2, Math.sin(pit) * D2 + .4 + rig.alt * .6 * e, ccz + Math.cos(yaw) * cp * D2); cam.lookAt(ccx, ly, ccz);
      cam.fov = mix(rv.fov0, 30, e); cam.updateProjectionMatrix();
    },
    /** inside a walk-in room (world/interiors.js): the room sits outside the map, so the ridge/landmark silhouettes, ground mist, shafts and glitter would hang between the camera and the floor and black it out; hide them there and put them back on the way out */
    indoor(on) {
      on = !!on; if (on === !!IND.on) return; IND.on = on;
      const all = [...lms, ...ridges.map((r) => r.m), ...mists.map((m) => m.m), ...flocks, raysM, sweepM, pool, rim, shad, glit];
      if (on) { IND.v = all.map((o) => (o ? o.visible : 0)); all.forEach((o) => { if (o) o.visible = false; }); }
      else if (IND.v) { all.forEach((o, i) => { if (o) o.visible = !!IND.v[i]; }); IND.v = null; }
    },
    update(t, dt) {
      T.value = t; const cp = cam.position; dome.position.set(cp.x, 0, cp.z); if (stars) stars.position.set(cp.x, 0, cp.z);
      for (let i = 0; i < clouds.length; i++) clouds[i].m.position.set(cp.x, 0, cp.z);
      if ((out.fc = (out.fc | 0) + 1) % 8 === 1) look(t);
      if (sweepM && shed.rays && !IND.on) { const n = sweepAt(t); sweepM.visible = pool.visible = true; rayU.k.value = Math.min(.24, rayBase * (1 + 1.3 * n * n)); }
    },
    /** called from gfx.watch: 1 = frames long on high tier (drop a tier), 0 = still long (keep only the cheap sky) */
    shed(level) {
      if (level >= 1 && tier >= 2) { tier = 1; out.tier = 1; for (let i = 1; i < clouds.length; i++) clouds[i].m.visible = false; for (let i = 1; i < mists.length; i++) mists[i].m.visible = false; flocks.forEach((f, i) => { f.visible = i === 0; if (!i) f.geometry.instanceCount = 12; }); if (glit) glit.visible = false; }
      if (level <= 0) { tier = 0; out.tier = 0; shed.rays = 0; shed.clouds = 0.0001; clouds.forEach((c) => { c.m.visible = false; }); mists.forEach((m) => { m.m.visible = false; }); flocks.forEach((f) => { f.visible = false; }); [raysM, sweepM, pool, rim, glit, shad].forEach((o) => { if (o) o.visible = false; }); look(0); }
    },
    /** perf governor going back up (ct95): 1 = bring back the phone-tier sky after the minimal one, 2 = the full sky if it was built */
    restore(level) {
      if (level >= 1 && tier === 0) { tier = 1; out.tier = 1; shed.rays = 1; shed.clouds = 1; if (clouds[0]) clouds[0].m.visible = true; if (mists[0]) mists[0].m.visible = true; if (flocks[0]) flocks[0].visible = true; [raysM, rim, shad].forEach((o) => { if (o) o.visible = true; }); }
      if (level >= 2 && tier === 1 && builtTier >= 2) { tier = 2; out.tier = 2; clouds.forEach((c) => { c.m.visible = true; }); mists.forEach((m) => { m.m.visible = true; }); flocks.forEach((f) => { f.visible = true; if (f.userData.n0) f.geometry.instanceCount = f.userData.n0; }); if (glit) glit.visible = true; }
    },
    state() { return { tier, front, fk, bump, reveal: rv.on, u: rv.u, ph, clouds: clouds.length, mists: mists.length, flocks: flocks.length, ridges: ridges.length, landmarkVerts: out.landmarkVerts, glitter: out.glitter | 0, waterCells: out.waterCells | 0 }; },
    setFront(k) { Q.set('ft', String(k)); },
    look, rv,
  });
  /* auto-start once the town is up (not when arriving through a pending door, in embeds that are hidden, or when disabled) */
  if (Q.get('rv') !== '0' && !window.__pend && !REDUCED) setTimeout(() => { if (document.visibilityState !== 'hidden') start(); }, 500);
  return out;
}
