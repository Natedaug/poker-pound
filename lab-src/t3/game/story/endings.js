/* Act 5 endings (lab side). Data lives in endings.json; the game page (ct81.js) decides which ending and posts { t:'ending', k:'play', e:'A'|'B' }.
   A "The Commons": plaque restored with contributor names (incl. the player's nick), fireworks + golden outfit (pilgrimage assets), a long table with the cast and an empty chair.
   B "The Dissolve": the world thins from its edges in: lights, crowd agents (window.__T3.crowd), distant geometry jitter (tier 2 only), an empty statue. Tragic, never a punishment screen.
   Every cutscene is skippable; quality tier 1 (phones) drops the shader jitter, extra glow and halves fireworks. Dev preview: ?ending=A|B. */
import * as THREE from 'three';
import { Q, EMB, state, SCENE } from '../../core/config.js';
import { on } from '../../core/bridge.js';
import { blocked } from '../../world/data.js';
import { makePerson, say } from '../../actors/people.js';
import { dress } from '../../actors/outfits.js';
import { glowTex } from '../../world/textures.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const FALLBACK = { A: { plaque: { title: 'NAITE', sub: 'Kept by everyone' }, contributors: ['Pip', 'Pop'], cast: [{ n: 'Pip', e: '🪙', c: '#c8202d' }, { n: 'Pop', e: '🥸', c: '#2a2a30' }], timeline: [{ at: 0, cap: 'The pound is full.', cam: [0, .5, 14], act: 'plaque2' }, { at: 4, cam: [0, .5, 14], act: 'table' }, { at: 8, act: 'end' }] },
  B: { stages: [{ at: 0, cap: 'The towns thin out.', dis: .6, cam: [0, .6, 20] }, { at: 6, cap: '', dis: 1, cam: [0, .8, 22], end: true }], persistent: { default: .3 } }, skip: 'Skip' };
let DATA = null;
async function loadData() { if (DATA) return DATA; try { DATA = await (await fetch('endings.json')).json(); } catch (e) { DATA = FALLBACK; } return DATA; }
const css = 'body.endon #btns,body.endon #jb,body.endon #hb,body.endon #eb,body.endon #rc,body.endon #mm,body.endon #qc-wrap,body.endon #disc,body.endon #tour,body.endon #cmp,body.endon #rk,body.endon #share,body.endon #cam{display:none!important}' +
  '#endcine{position:fixed;inset:0;z-index:40;touch-action:none}#endcine .bar{position:absolute;left:0;right:0;height:7vh;background:#07040ee0}#endcine .t{top:0}#endcine .b{bottom:0}' +
  '#endcine .cap{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(9vh + env(safe-area-inset-bottom));width:min(92vw,520px);text-align:center;color:#f6e6b8;font:600 17px/1.35 system-ui,sans-serif;text-shadow:0 2px 8px #000;opacity:0;transition:opacity .6s}#endcine .cap.on{opacity:1}' +
  '#endcine .lb{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14vh + env(safe-area-inset-bottom));color:#dcb8ff;font:700 12px system-ui;letter-spacing:.12em;text-transform:uppercase;opacity:.85}' +
  '#endcine button{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(8vh + env(safe-area-inset-top));min-width:88px;min-height:44px;border-radius:22px;border:1px solid #e8b53a99;background:#1c1230d0;color:#f6e6b8;font:700 15px system-ui;cursor:pointer}';

export function createEndings(ctx) {
  const { scene, D, P, statue, fx, rig, hud, send, gfx, minions, npcs } = ctx;
  const T1 = () => state.quality === 1 || Q.get('eq') === '1', reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const hasS = !!(statue && statue.x != null), sx = hasS ? statue.x : D.w / 2, sz = hasS ? statue.z : D.h / 2, ss = hasS && statue.scale ? statue.scale : 1;
  const Rmax = Math.hypot(Math.max(sx, D.w - sx), Math.max(sz, D.h - sz)) + 6;
  const API = { active: false, level: 0 };
  let tl = null, cine = null, ui = null, dis = 0, disT = 0, ringAt = 0, dirty = true, fwOn = 0, fwT = 0, qs = [], tableG = null, tableObj = null, plaqueM = null, plaqueDone = -1, restoreFit = false, hinted = false;
  const crowd = () => (window.__T3 && window.__T3.crowd) || null;
  const Ujit = { uEdA: { value: 0 }, uEdT: { value: 0 }, uEdC: { value: new THREE.Vector2(sx, sz) }, uEdR: { value: 99 } };

  /* ---------- dimmers: lights, glow sprites, emissive materials; collected once, applied when the level changes ---------- */
  let dim = null; const origAg = new Map();
  function collect() {
    dim = [];
    scene.traverse((o) => {
      if (o.userData && o.userData.endFx) return;
      if (o.isPointLight || o.isSpotLight) { dim.push({ k: 0, o, v: o.intensity, x: o.getWorldPosition(new THREE.Vector3()).x, z: o.getWorldPosition(new THREE.Vector3()).z }); return; }
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) {
        if (o.isSprite && m.blending === THREE.AdditiveBlending) { const w = o.getWorldPosition(new THREE.Vector3()); dim.push({ k: 1, m, v: m.opacity, x: w.x, z: w.z }); }
        else if (o.isMesh && m.blending === THREE.AdditiveBlending && m.transparent) dim.push({ k: 2, m, v: m.opacity });
        else if (m.emissive && m.emissiveIntensity > 0 && (m.emissiveMap || m.emissive.getHex() > 0)) dim.push({ k: 3, m, v: m.emissiveIntensity });
      }
    });
  }
  const ringR = () => lerp(Rmax, 3, dis);
  function applyDim() {
    if (!dim) collect();
    const R = ringR(), g = 1 - .85 * dis, ak = (x, z) => clamp((R - Math.hypot(x - sx, z - sz)) / 6, 0, 1) * g;
    for (const d of dim) {
      if (d.k === 0) d.o.intensity = d.v * ak(d.x, d.z);
      else if (d.k === 1) d.m.opacity = d.v * ak(d.x, d.z);
      else if (d.k === 2) d.m.opacity = d.v * g;
      else d.m.emissiveIntensity = d.v * g;
    }
    if (scene.fog) { if (API._fd == null) { API._fd = scene.fog.density; API._fc = scene.fog.color.clone(); } { scene.fog.density = API._fd * (1 + 1.4 * dis); scene.fog.color.copy(API._fc).lerp(new THREE.Color(0x15151f), dis * .6); } }
    Ujit.uEdR.value = R; Ujit.uEdA.value = (reduced || T1() || ui === null && !tl) ? 0 : dis > .08 ? dis : 0;
  }
  function applyPeople() {
    const R = ringR(), c = crowd(), ag = c && c.agents ? c.agents : [];
    for (const a of ag) { if (!origAg.has(a)) origAg.set(a, a.on); const d = Math.hypot(a.x - sx, a.z - sz), off = d > R || (dis > .9); a.on = origAg.get(a) && !off; a.o.visible = a.on; }
    for (const n of npcs || []) { if (n.obj) n.obj.visible = !(Math.hypot(n.x - sx, n.y - sz) > R || dis > .9); }
    const wn = minions && minions.wanderers; if (wn) for (const w of wn) if (w.o) w.o.visible = !(Math.hypot(w.x - sx, w.z - sz) > R || dis > .9);
    if (hasS && statue.fans) for (const f of statue.fans) f.o.visible = dis < .9;
    if (hasS && statue.g && gfx) { /* lamp over the plinth fades with the world */ }
  }
  function setDis(v, instant) { disT = v; if (instant) { dis = v; } dirty = true; }
  function patchAll() {
    if (T1() || reduced) return; let n = 0;
    scene.traverse((o) => { if (!o.isMesh || o.userData.endFx) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || m.userData.endP || !(m.isMeshLambertMaterial || m.isMeshBasicMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) continue;
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
      m.onBeforeCompile = function (s, r) {
        if (prev) prev.call(this, s, r); if (s.vertexShader.indexOf('#include <begin_vertex>') < 0) return;
        Object.assign(s.uniforms, Ujit);
        s.vertexShader = 'uniform float uEdA;uniform float uEdT;uniform vec2 uEdC;uniform float uEdR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
          'vec4 edW = modelMatrix * vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nedW = modelMatrix * instanceMatrix * vec4(transformed,1.0);\n#endif\n' +
          'float edM = uEdA * smoothstep(uEdR, uEdR + 7.0, distance(edW.xz, uEdC));\nvec3 edC = floor(edW.xyz * 1.3) + floor(uEdT * 5.0);\nvec3 edH = fract(sin(edC * vec3(12.9898,78.233,37.719)) * 43758.5453);\ntransformed += (edH - 0.5) * vec3(1.0,0.6,1.0) * edM * 0.9;');
      };
      m.customProgramCacheKey = () => key + '|ed'; m.userData.endP = 1; m.needsUpdate = true; n++;
    } });
    return n;
  }

  /* ---------- Ending A pieces ---------- */
  function plaqueTex(A, names, shown, nick) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d');
    g.fillStyle = '#3a2a1a'; g.beginPath(); g.roundRect(6, 6, 628, 468, 24); g.fill(); g.strokeStyle = '#e8b53a'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#f6e6b8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 56px system-ui'; g.fillText(A.plaque.title, 320, 58);
    g.fillStyle = '#e8b53a'; g.font = '600 26px system-ui'; g.fillText(A.plaque.sub, 320, 104); g.fillRect(120, 128, 400, 3);
    g.font = '600 27px system-ui'; const rows = Math.ceil(names.length / 2);
    names.forEach((n, i) => { const col = i < rows ? 0 : 1, r = i % rows, y = 166 + r * Math.min(46, 290 / rows); if (i >= shown) return; g.fillStyle = n === nick ? '#ffe27a' : '#f6e6b8'; g.textAlign = 'center'; g.fillText(n, col ? 480 : 160, y); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function showPlaque(stage, A, nick) {            // stage: 0 none, 1 about half, 2 everyone
    if (!hasS || !statue.g) return; const names = (A.contributors || []).concat(nick ? [nick] : []);
    if (!plaqueM) { plaqueM = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.0), new THREE.MeshBasicMaterial({ transparent: true })); plaqueM.position.set(0, 2.3, 1.23); plaqueM.userData.endFx = 1; statue.g.add(plaqueM);
      if (!T1()) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd27a, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(5, 4, 1); gl.position.set(0, 2.3, .4); gl.userData.endFx = 1; plaqueM.add(gl); } }
    if (statue.pl) statue.pl.visible = false;
    const n = stage >= 2 ? names.length : stage === 1 ? Math.ceil(names.length / 2) : 0;
    if (plaqueDone === n) return; plaqueDone = n; if (plaqueM.material.map) plaqueM.material.map.dispose(); plaqueM.material.map = plaqueTex(A, names, n, nick); plaqueM.material.needsUpdate = true;
  }
  function buildTable(A, instant) {
    if (tableG) return; const g = new THREE.Group(); g.userData.endFx = 1; const cast = T1() ? (A.cast || []).slice(0, 6) : (A.cast || []);
    const per = Math.ceil(cast.length / 2), gap = 1.0, L = Math.max(4, per * gap + 1.2);
    const rects = (D.poi || []).filter((p) => !p.sp).map((p) => [p.x, p.y, p.w, p.h]).concat((D.props || []).map((p) => [p.x, p.y, p.w || 1, p.h || 1]));
    const spot = (cx, cz, th) => { const co = Math.cos(th), si = Math.sin(th);
      for (let x = -L / 2 - .8; x <= L / 2 + 1.4; x += .6) for (let w = -1.5; w <= 1.5; w += .5) { const X = cx + x * co + w * si, Z = cz - x * si + w * co; if (blocked(X, Z) || rects.some((r) => X > r[0] - .7 && X < r[0] + r[2] + .7 && Z > r[1] - .7 && Z < r[1] + r[3] + .7)) return false; if (SCENE === 'sov' && Math.abs(X - 9) < 2.1 && Z > 8) return false; } return true; };
    let best = null, bs = 1e9;
    for (let r = 5 * ss; r < 20 * ss; r += .8) for (let a = 0; a < 6.28; a += .3) { const cx = sx + Math.sin(a) * r, cz = sz + Math.cos(a) * r, sc = r + (Math.cos(a) < 0 ? 4 : 0); if (sc >= bs) continue; for (const th of [0, Math.PI / 2]) if (spot(cx, cz, th)) { best = [cx, cz, th]; bs = sc; break; } }
    if (!best) best = [sx, sz + 9 * ss, 0];
    const [tcx, tcz, th] = best, co = Math.cos(th), si = Math.sin(th), W = (lx, lz) => [tcx + lx * co + lz * si, tcz - lx * si + lz * co];
    g.position.set(tcx, 0, tcz); g.rotation.y = th; const M = (c) => new THREE.MeshLambertMaterial({ color: c }), B = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); g.add(m); return m; };
    B(L, .08, 1.3, 0, .66, 0, '#7a1f2e'); B(L + .1, .05, 1.38, 0, .62, 0, '#e8b53a'); B(.1, .62, .1, -L / 2 + .2, .32, -.45, '#4a3220'); B(.1, .62, .1, L / 2 - .2, .32, -.45, '#4a3220'); B(.1, .62, .1, -L / 2 + .2, .32, .45, '#4a3220'); B(.1, .62, .1, L / 2 - .2, .32, .45, '#4a3220');
    const figs = [], seat = (x, side) => { B(.42, .06, .4, x, .33, side * 1.05, '#5a3a22'); B(.42, .5, .06, x, .58, side * 1.28, '#5a3a22'); };
    cast.forEach((cm, i) => { const side = i % 2 ? 1 : -1, x = -L / 2 + .9 + Math.floor(i / 2) * gap; const o = makePerson(scene, cm.e, cm.n, new THREE.Color(cm.c), .85); o.userData.endFx = 1; const u = o.userData;
      const y = .46 - u.r * 1.05 + .02 + .02; const wp = W(x, side * 1.0); o.position.set(wp[0], y, wp[1]); o.rotation.y = Math.atan2(-side * si, -side * co); u.legs[0].rotation.x = u.legs[1].rotation.x = -1.4; u.arms[0].rotation.x = u.arms[1].rotation.x = -.55; u.body.rotation.x = -.05; seat(x, side);
      B(.3, .02, .3, x, .71, side * .38, '#f4efe6'); figs.push({ o, cm, ph: i * .9, y, rot: th }); });
    const hx = L / 2 + .7; B(.5, .06, .5, hx, .33, 0, '#5a3a22'); B(.06, .55, .5, hx + .24, .6, 0, '#5a3a22');   // the empty chair at the head
    const chip = (x, y, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .035, 14), M(c)); m.position.set(hx, y, 0); g.add(m); };
    [['#e8b53a'], ['#c8202d'], ['#e8b53a']].forEach((c, i) => chip(0, .38 + i * .04, c[0]));
    const cg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd27a, transparent: true, opacity: T1() ? .0 : .55, blending: THREE.AdditiveBlending, depthWrite: false })); cg.scale.set(2.6, 2.6, 1); cg.position.set(hx, .8, 0); cg.userData.endFx = 1; g.add(cg);
    for (const cx of [-L / 4, L / 4]) { const cd = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); cd.position.set(cx, .8, 0); g.add(cd); }
    scene.add(g); tableG = g; tableObj = { g, figs, hx, L, cg, k: instant ? 1 : 0, centre: [tcx, tcz], chair: W(hx, 0) };
    g.scale.y = tableObj.k || .001; figs.forEach((f) => { f.o.visible = !!instant; });
    if (instant) { tableObj.k = 1; g.scale.y = 1; }
  }
  const tableFrame = (t, dt) => {
    if (!tableObj) return; const T = tableObj; if (T.k < 1) { T.k = Math.min(1, T.k + dt / 1.6); T.g.scale.y = Math.max(.001, T.k); T.figs.forEach((f, i) => { f.o.visible = T.k > .3 + i * .05; }); }
    T.figs.forEach((f) => { const u = f.o.userData; u.body.rotation.x = -.05 + Math.sin(t * 1.4 + f.ph) * .02; u.head.rotation.y = Math.sin(t * .7 + f.ph) * .35; f.o.position.y = f.y * T.k; });
    if (T.cg && T.cg.material.opacity > 0) T.cg.material.opacity = .45 + .15 * Math.sin(t * 2);
  };
  function tableSpeak() { if (!tableObj) return; const lines = tableObj.figs.filter((f) => f.cm.line); lines.forEach((f, i) => q(2 + i * 3.4, () => say(f.o, f.cm.line.replace(/^[^:]+:\s*/, '')))); }
  const q = (delay, fn) => qs.push({ t: (tl ? tl.t : 0) + delay, fn });

  /* ---------- cinematic ---------- */
  function mkUi(skippable) {
    if (ui) { ui.el.remove(); ui = null; }
    if (!document.getElementById('endcss')) { const s = document.createElement('style'); s.id = 'endcss'; s.textContent = css; document.head.appendChild(s); }
    const el = document.createElement('div'); el.id = 'endcine'; el.innerHTML = '<div class="bar t"></div><div class="bar b"></div><div class="lb"></div><div class="cap"></div>' + (skippable && !EMB ? '<button type="button">' + ((DATA && DATA.skip) || 'Skip') + ' ▸▸</button>' : '');
    document.body.appendChild(el); document.body.classList.add('endon'); const b = el.querySelector('button'); if (b) b.onclick = () => skip();
    ui = { el, cap: el.querySelector('.cap'), lb: el.querySelector('.lb') };
  }
  const caption = (txt, lab) => { if (!ui) return; ui.cap.classList.remove('on'); if (txt) setTimeout(() => { if (ui) { ui.cap.textContent = txt; ui.cap.classList.add('on'); } }, 350); if (lab !== undefined) ui.lb.textContent = lab || ''; };
  function camBegin() {
    if (cine) return; cine = { yaw0: rig.yaw, pitch0: rig.pitch, dist0: rig.dist, tgt: [0, .6, 18], focus: [sx, sz], free: 0 };
    P.fly = 0; P.tx = null; P.wp = null; P.x = sx; P.z = sz + 4.2 * ss; P.face = Math.PI;
  }
  function camEnd() { if (!cine) return; rig.pitch = clamp(cine.pitch0, .3, 1.2); rig.dist = cine.dist0; rig.recenter(); cine = null; }
  function camFrame(dt) {
    if (!cine) return; const k = 1 - Math.exp(-dt * 1.3), [yo, pt, dd] = cine.tgt, f = cine.focus, wob = 1 + rig.boost * .55;
    cine.yaw = (cine.yaw || 0) + dt * .05;       // slow drift; yaw itself eased below
    const wantYaw = yo + (cine.yaw || 0); let dy = wantYaw - rig.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); rig.yaw += dy * k;
    rig.pitch += (pt - rig.pitch) * k; rig.dist += (dd * (.6 + .4 * ss) / wob - rig.dist) * k; rig.panX += (f[0] - P.x - rig.panX) * k; rig.panZ += (f[1] - P.z - rig.panZ) * k;
  }
  function setCam(c, focusTable) { if (!cine) camBegin(); cine.tgt = c || cine.tgt; cine.focus = focusTable && tableObj ? tableObj.centre : [sx, sz]; }

  /* ---------- timeline player ---------- */
  function runAct(a, A, now) {
    const nick = (tl && tl.nick) || '';
    if (a === 'gold') { try { dress(P.obj, { fit: 'tee_gold' }); restoreFit = true; } catch (e) {} }
    else if (a === 'plaque1') showPlaque(1, A, nick);
    else if (a === 'plaque2') { showPlaque(2, A, nick); if (!T1()) for (let i = 0; i < 2; i++) setTimeout(() => fx.burst(sx, 6, sz + 2, 1.5), i * 300); }
    else if (a === 'fireworks') { fwOn = 1; for (let i = 0; i < (T1() ? 2 : 5); i++) setTimeout(() => fx.burst(sx + (Math.random() - .5) * 8, 4 + Math.random() * 6, sz + (Math.random() - .5) * 6, 1.8), i * 380); }
    else if (a === 'table') { buildTable(A, now); setCam(null, true); if (!now) tableSpeak(); }
    else if (a === 'chair') { buildTable(A, now); if (tableObj) { tableObj.k = 1; } fwOn = 1; setCam(null, true); }
  }
  async function play(e, o = {}) {
    if (tl) stopTl(true); await loadData(); const X = DATA[e] || DATA.A; API.active = true; restore(true);
    tl = { e, X, t: 0, i: 0, nick: o.nick || '', preview: !!o.preview, steps: e === 'A' ? X.timeline : X.stages, skipped: false };
    mkUi(true); camBegin(); hud.fade(() => {}); API.level = 0;
    if (e === 'B') { collect(); patchAll(); }
    if (e === 'A' && hasS) showPlaque(0, X, tl.nick);
  }
  function stepTo(s, A) {
    if (tl.e === 'A') { const act = s.act; caption(s.cap || ''); setCam(s.cam, act === 'table' || act === 'chair'); if (act && act !== 'end') runAct(act, tl.X, false); if (act === 'end') finish(false); }
    else { caption(s.cap, s.label); setCam(s.cam); setDis(s.dis); if (s.end) tl.endAt = tl.t + 6; }
  }
  function update(t, dt) {
    if (state.paused) return; Ujit.uEdT.value = t;
    if (tl) {
      tl.t += dt; while (tl && tl.i < tl.steps.length && tl.steps[tl.i].at <= tl.t) { const s = tl.steps[tl.i++]; stepTo(s); }
      if (tl && tl.endAt && tl.t >= tl.endAt) finish(false);
    }
    for (let i = qs.length - 1; i >= 0; i--) if (qs[i].t <= (tl ? tl.t : 1e9) || !tl) { const f = qs.splice(i, 1)[0]; try { f.fn(); } catch (e) {} }
    camFrame(dt);
    if (disT !== dis) { dis += (disT - dis) * (1 - Math.exp(-dt * 1.2)); if (Math.abs(disT - dis) < .003) dis = disT; dirty = true; }
    if (dirty && (!dim || t > ringAt)) { applyDim(); ringAt = t + .12; dirty = false; }
    if (dis > 0 && t > (API._pt || 0)) { applyPeople(); API._pt = t + .4; }
    if (fwOn && hasS && t > fwT) { fwT = t + (T1() ? 1.4 : .7) + Math.random() * .8; fx.burst(sx + (Math.random() - .5) * 9, 5 + Math.random() * 6, sz + (Math.random() - .5) * 7, 1.8); }
    tableFrame(t, dt);
  }
  function stopTl() { tl = null; qs.length = 0; if (ui) { ui.el.remove(); ui = null; } document.body.classList.remove('endon'); }
  function finish(skipped) {
    if (!tl) return; const T = tl, X = T.X; T.skipped = skipped;
    if (T.e === 'A') { showPlaque(2, X, T.nick); buildTable(X, skipped); if (tableObj) { tableObj.k = skipped ? 1 : tableObj.k; } fwOn = 0; }
    else { const L = (X.persistent && (X.persistent[SCENE] ?? X.persistent.default)) ?? .3; if (skipped) { setDis(1, true); applyDim(); applyPeople(); } setTimeout(() => setDis(skipped ? 1 : L), 0); setTimeout(() => setDis(L), 1500); }
    const e = T.e, pre = T.preview; stopTl(); camEnd();
    if (restoreFit) { restoreFit = false; if (!pre) send({ t: 'story', k: 'refit' }); }
    API.active = false; send({ t: 'story', k: 'ending-done', e, skipped: !!skipped, preview: pre });
  }
  function skip() { if (!tl) return; const T = tl; while (T.i < T.steps.length) { const s = T.steps[T.i++]; if (T.e === 'A' && s.act && s.act !== 'end') runAct(s.act, T.X, true); } finish(true); }

  /* ---------- persistent state after an ending (read from localStorage by every scene) ---------- */
  function restore(keepFit) {
    setDis(0, true); applyDim(); applyPeople(); origAg.forEach((v, a) => { a.on = v; a.o.visible = v; }); Ujit.uEdA.value = 0; fwOn = 0;
    if (tableG) { scene.remove(tableG); tableG = null; tableObj = null; } if (plaqueM) { plaqueM.removeFromParent(); plaqueM = null; plaqueDone = -1; if (statue && statue.pl) statue.pl.visible = true; }
  }
  async function persist() {
    let e = null, nick = ''; try { e = localStorage.getItem('pp_ending'); nick = localStorage.getItem('pp_ending_nick') || ''; } catch (x) {} if (!e) return; await loadData();
    let LT = null; try { LT = JSON.parse(localStorage.getItem('pp_lt') || 'null'); } catch (x) {}   // The Long Table (ct88): names accrue across chapters; the Dissolve fades back as Solidarity recovers
    if (e === 'A') { const A = LT && Array.isArray(LT.names) && LT.names.length ? Object.assign({}, DATA.A, { contributors: (DATA.A.contributors || []).concat(LT.names.filter((n) => n !== nick)).slice(-13) }) : DATA.A; showPlaque(2, A, nick); if (SCENE === 'sov') buildTable(DATA.A, true); }
    else if (e === 'B') { const p = DATA.B.persistent || {}, f = LT && typeof LT.dis === 'number' ? Math.max(0, Math.min(1, LT.dis)) : 1; collect(); setDis((p[SCENE] ?? p.default ?? .3) * f, true); applyDim(); applyPeople(); if (!hinted && f > .05) { hinted = true; setTimeout(() => hud.toast(DATA.B.hint || ''), 4500); } }
  }

  /* ---------- messages from the game page ---------- */
  on('ending', (d) => {
    if (d.k === 'begin') { camBegin(); setCam([.3, .5, 17]); if (!ui) mkUi(false); hud.fade(() => {}); }
    else if (d.k === 'end') { camEnd(); if (ui && !tl) { ui.el.remove(); ui = null; document.body.classList.remove('endon'); } }
    else if (d.k === 'play') play(d.e === 'B' ? 'B' : 'A', { nick: d.nick, preview: !!d.preview });
    else if (d.k === 'restore') { restore(); persist(); }
    else if (d.k === 'skip') skip();
  });
  API.update = update; API.play = play; API.skip = skip; API.restore = () => restore(); API.persist = persist; API.state = () => ({ dis, tl: !!tl, table: !!tableObj, centre: tableObj && tableObj.centre, plaque: plaqueDone, R: ringR() });
  if (!Q.get('ending')) setTimeout(persist, 1200);
  else setTimeout(() => { const e = (Q.get('ending') || '').toUpperCase(); if (e === 'A' || e === 'B') play(e, { nick: Q.get('nick') || 'You', preview: true }); }, 1500);
  return API;
}
