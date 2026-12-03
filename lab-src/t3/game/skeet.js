/* Skeet's Run (round 21, skeet). One small optional errand per chapter in towns 2 to 5 (Neon Bay, Port Meridian, Carnival Row, Sovereign City). Skeet is a lovable hustler who always has "a guy":
   weed is legal in most states, he moves it across the one state where it is not, in a church bus, and the "Thursday guy" (a cop with a sweet tooth) keeps wandering past. It is neutral: no right or wrong,
   it never changes the ending, nothing is lost by skipping it, and it only pays off at the Main Event (Skeet's bus fills the stands; the game page, ct115, draws that).
   LAZY: storytasks.js imports this file only when the current chapter's town is open and the errand is not done yet, and the data (story/skeet.json, built from story/cast.json `skeetRun`) is fetched then.
   Steps (data-driven): carry (walk to a contact before the Thursday guy catches you), pick (grab a crate), scene (shout so the cop wanders over), meet (hand over at a spot), chase (Skeet runs, you catch him).
   Nothing here can fail: the Thursday guy only delays you with a line. The goal chip (ui/goal.js) shows the current step through TK.skGoal(); prompts go through ui/prompts.js (one primary button).
   Cost: a few meshes and three figures, no per-frame allocation (paths are computed when a step or a patrol leg starts), the frame hook is a no-op unless an errand is available. Rewards: a little XP only. */
import * as THREE from 'three';
import { makePerson, npcColor, placePerson, say } from '../actors/people.js';
import { findPath } from '../world/nav.js';
import { unstick } from '../world/data.js';
import { doorOf } from '../world/doors.js';

const fill = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
const pick = (a) => a[Math.random() * a.length | 0];

export async function createSkeet(X) {
  const { SCENE, D, P, scene, hud, send, PM } = X;
  let J = null; try { J = await (await fetch('../story/skeet.json')).json(); } catch (e) { return null; }
  const T = J && J.towns && J.towns[SCENE]; if (!T) return null;
  const UI = J.ui || {}, COP = J.cop || {}, N = T.steps.length;
  const at = (a) => {                                             // anchor -> a free spot in this town
    let x, z;
    if (a.enter) { x = (D.px != null ? D.px : D.w / 2) + (a.dx || 0); z = (D.py != null ? D.py : D.h - 4) + (a.dz || 0); }
    else if (a.poi) { const p = D.poi.find((q) => q.id === a.poi); if (!p) return null; const d = doorOf(p); x = d[0] + (a.dx || 0); z = d[1] + .9 + (a.dz || 0); }
    else { x = a.fx * D.w; z = a.fz * D.h; }
    const u = unstick(x, z); return { x: u[0], z: u[1] };
  };
  const home = at(T.at) || { x: P.x, z: P.z - 3 };

  /* ---- figures ---- */
  const fig = (name, em, col) => { const o = makePerson(scene, em, name, col || npcColor(name)); o.visible = false; return { o, x: 0, z: 0, face: 0, mv: 0, path: null, pi: 0, vis: false }; };
  const show = (f, x, z, v) => { f.x = x; f.z = z; f.path = null; f.mv = 0; f.vis = v !== false; f.o.visible = f.vis; };
  const hide = (f) => { f.vis = false; f.o.visible = false; f.path = null; f.mv = 0; };
  const skeet = fig('Skeet', '\u{1F60F}'), cop = fig(COP.name || 'Thursday Guy', COP.e || '\u{1F46E}', new THREE.Color(.16, .22, .5)), CONS = {}, NONE = { vis: false, o: { visible: false }, path: null, mv: 0 }; let con = NONE;   // contacts are made once per name (at most two per town)
  const contact = (s) => { const k = s.who || 'Contact'; return CONS[k] || (CONS[k] = fig(k, s.e || '\u{1F9D1}')); };
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, 3, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide }));
  beacon.visible = false; scene.add(beacon);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(.55, .4, .45), new THREE.MeshLambertMaterial({ color: 0x9a6a38 })); crate.visible = false; scene.add(crate);

  /* ---- state ---- */
  let avail = false, doneNow = false, R = null, goalPos = null, outro = 0, nudge = 0, chapter = 0, lastGoalKey = '';
  const A = { on: false, done: false };
  const step = () => (R ? T.steps[R.i] : null);
  const near = (x, z, r) => (P.x - x) ** 2 + (P.z - z) ** 2 < r * r;
  const toast = (m) => { try { hud.toast(m); } catch (e) {} };

  function walk(f, dt, sp) {                                      // follow f.path at speed sp; true when it has arrived
    if (!f.path || f.pi >= f.path.length) { f.mv = 0; return true; }
    const w = f.path[f.pi], dx = w[0] - f.x, dz = w[1] - f.z, d = Math.hypot(dx, dz), s = sp * dt;
    if (d <= s) { f.x = w[0]; f.z = w[1]; f.pi++; } else { f.x += dx / d * s; f.z += dz / d * s; }
    f.face = Math.atan2(dx, dz) / .6; f.mv = 1; return false;
  }
  const route = (f, x, z) => { f.path = findPath(f.x, f.z, x, z) || [[x, z]]; f.pi = 0; };

  /* ---- the run ---- */
  function begin() {
    R = { i: -1, t: 0, cd: 0, sc: -1, legs: null, leg: 0, warn: 0, late: 0 };
    hide(con); hide(cop); crate.visible = false;
    say(skeet.o, T.pitch); toast('\u{1F33F} ' + fill(UI.step, { n: 1, total: N }));
    setTimeout(() => { if (R && R.i < 0) { say(skeet.o, T.go); next(); } }, 4200);
  }
  function next() {
    if (!R) return; R.i++; R.t = 0; R.sc = -1; R.cd = 0;
    if (R.i >= N) return finish();
    const s = step(), g = at(s.to || s.at); goalPos = g; hide(con); crate.visible = false;
    if (!g) return finish();
    beacon.position.set(g.x, 1.5, g.z); beacon.visible = true;
    if (s.k === 'pick') { crate.position.set(g.x, .22, g.z); crate.visible = true; }
    else if (s.k === 'carry' || s.k === 'meet') { con = contact(s); show(con, g.x + .5, g.z - .4, true); con.face = 3; }
    if (s.k === 'carry' || s.k === 'scene') {                    // the Thursday guy: patrols across the middle of your route (carry) or wanders over to the noise (scene)
      const a = s.k === 'carry' ? midLegs(g) : null; R.legs = a;
      if (a) { show(cop, a[0][0], a[0][1], true); R.leg = 1; route(cop, a[1][0], a[1][1]); } else { const c = unstick(g.x + 8, g.z - 6); show(cop, c[0], c[1], false); }
    } else hide(cop);
    if (s.k === 'chase') { show(skeet, home.x, home.z, true); route(skeet, g.x, g.z); say(skeet.o, 'Catch me if you can!'); }
    else if (skeet.vis) hide(skeet);
  }
  function midLegs(g) {                                           // two points either side of the middle of the route, across it
    const sx = P.x, sz = P.z, mx = (sx + g.x) / 2, mz = (sz + g.z) / 2, dx = g.x - sx, dz = g.z - sz, l = Math.hypot(dx, dz) || 1, px = -dz / l * 5.5, pz = dx / l * 5.5;
    const a = unstick(mx + px, mz + pz), b = unstick(mx - px, mz - pz); return [[a[0], a[1]], [b[0], b[1]]];
  }
  function finish() {
    const id = SCENE; R = null; goalPos = null; beacon.visible = false; crate.visible = false; hide(con); hide(cop); A.done = true; avail = false;
    const g = at(T.steps[N - 1].to || T.steps[N - 1].at) || home; show(skeet, g.x - .9, g.z + .7, true); say(skeet.o, T.done); outro = 7;
    toast('\u{1F33F} ' + fill(UI.done, { t: T.t })); send({ t: 'skeet', id });
  }
  function advance(msg) { const s = step(); if (!s) return; if (msg) toast(msg); if (s.hit) setTimeout(() => say(con.vis ? con.o : skeet.o, s.hit), 250); next(); }

  /* ---- prompts (ui/prompts.js: one primary button; probes are stateless) ---- */
  PM.register('skeet', () => {
    if (!avail) return null;
    if (!R) { if (!skeet.vis) return null; const d = Math.hypot(P.x - skeet.x, P.z - skeet.z); return d < 2.6 ? { id: 'sk:talk', d, pri: 9, hot: true, label: '\u{1F33F} ' + (UI.talk || 'Talk to Skeet'), kind: 'talk', run: begin } : null; }
    const s = step(); if (!s || !goalPos) return null; const d = Math.hypot(P.x - goalPos.x, P.z - goalPos.z);
    if (s.k === 'pick' && d < 2.2) return { id: 'sk:act', d, pri: 10, hot: true, label: '\u{1F4E6} ' + UI.pick, kind: 'talk', run: () => advance('\u{1F4E6} ' + fill(UI.step, { n: R.i + 2, total: N })) };
    if ((s.k === 'carry' || s.k === 'meet') && d < 2.4) return { id: 'sk:act', d, pri: 10, hot: true, label: '\u{1F91D} ' + (s.k === 'meet' ? UI.meet : UI.hand), kind: 'talk', run: () => advance('\u{1F91D} ' + s.who) };
    if (s.k === 'scene' && R.sc < 0 && d < 2.4) return { id: 'sk:act', d, pri: 10, hot: true, label: '\u{1F4E3} ' + UI.scene, kind: 'talk', run: () => { R.sc = 0; cop.vis = cop.o.visible = true; route(cop, goalPos.x + 1.2, goalPos.z + 1); toast('\u{1F4E3} ' + s.hit); say(con.vis ? con.o : skeet.o, pick(COP.wander || ['...'])); } };
    return null;
  }, { pri: 7 });

  /* ---- per frame (only does work while an errand exists in this town) ---- */
  function frame(t, dt, yaw) {
    if (!avail && !outro) return;
    if (outro) { outro -= dt; if (outro <= 0) { outro = 0; hide(skeet); } }
    if (!nudge && avail && !R && skeet.vis && near(skeet.x, skeet.z, 5)) { nudge = 1; say(skeet.o, 'Psst. Friend. Got a minute? I have a guy, and the guy has a job.'); }
    if (R && R.i >= 0) {
      const s = step(); R.t += dt;
      if (s.k === 'chase') {                                      // Skeet runs ahead; he is slower than you, and he waits at the end
        R.rt = (R.rt || 0) + dt; const run = (R.rt % 3.8) < 2.5;       // he sprints 2.5 s, then bends over wheezing for 1.3 s: slower than you on average
        if (run) walk(skeet, dt, 3.1); else skeet.mv = 0;
        if (R.t > 1.5 && near(skeet.x, skeet.z, 1.7)) advance('\u{1F3C3} ' + fill(UI.step, { n: R.i + 2, total: N }));
      }
      if (cop.vis) {
        const sec = s.sec || 60, late = R.t > sec; if (late && !R.late) { R.late = 1; say(cop.o, 'Right. Time to earn the doughnut.'); }
        if (s.k === 'carry' && R.legs) { if (walk(cop, dt, late ? 2.3 : 1.3)) { R.leg ^= 1; route(cop, R.legs[R.leg][0], R.legs[R.leg][1]); } }
        else if (s.k === 'scene' && R.sc >= 0) walk(cop, dt, 1.6);
        const dx = P.x - cop.x, dz = P.z - cop.z, d2 = dx * dx + dz * dz;
        R.warn = s.k === 'carry' && d2 < 49 ? 1 : 0;
        if (s.k === 'carry' && d2 < 3.4 && R.t > R.cd) {          // caught: a line, a pause, he wanders off. No penalty beyond the laugh.
          R.cd = R.t + 5; say(cop.o, pick(COP.caught || ['...'])); toast('\u{1F46E} ' + (UI.near || ''));
          if (R.legs) { R.leg ^= 1; route(cop, R.legs[R.leg][0], R.legs[R.leg][1]); }
        }
        if (s.k === 'scene' && R.sc >= 0) {                       // keep shouting near the spot until it lands
          if (!near(goalPos.x, goalPos.z, 4.5)) R.sc = 0; else { R.sc += dt; if (R.sc >= (s.sec || 7)) advance(); }
        }
      }
      beacon.rotation.y = t * 1.5;
    }
    if (skeet.vis) placePerson(skeet.o, skeet.x, skeet.z, skeet.face, t, skeet.mv, yaw);
    if (cop.vis) placePerson(cop.o, cop.x, cop.z, cop.face, t, cop.mv, yaw);
    for (const k in CONS) { const c = CONS[k]; if (c.vis) placePerson(c.o, c.x, c.z, c.face, t, 0, yaw); }
    if (crate.visible) crate.rotation.y = t;
  }

  /* ---- what the rest of the lab asks ---- */
  function sync(S, done) {                                        // S: the tasks mirror {on, chapter, scene}; done: ids from PROG.story.skeet
    chapter = S.chapter | 0; A.done = done.indexOf(SCENE) >= 0;
    const ok = !!(S.on && S.scene === SCENE && chapter === T.chapter && !A.done);
    if (ok && !avail) { avail = true; if (!R) show(skeet, home.x, home.z, true); }
    else if (!ok && avail) { avail = false; R = null; goalPos = null; beacon.visible = false; crate.visible = false; hide(skeet); hide(con); hide(cop); }
    return { id: 'sk', t: fill(UI.row, { t: T.t }), hint: A.done ? '' : (T.hint || UI.rowhint), done: A.done, quiet: true, go: { sc: SCENE, at: { x: home.x, z: home.z } } };
  }
  function goal(act) {
    if (!R || R.i < 0 || R.i >= N || !goalPos) return null; const s = step(), left = s.k === 'carry' ? Math.max(0, Math.ceil((s.sec || 60) - R.t)) : 0;
    const sub = fill(UI.step, { n: R.i + 1, total: N }) + (R.warn ? ' · \u{1F46E} ' + UI.near : left ? ' · ' + fill(UI.tick, { n: left }) : '');
    return { key: 'sk:' + R.i, t: s.t, sub, at: goalPos, act };
  }
  return { sync, frame, goal, get avail() { return avail; }, get running() { return !!R; }, get R() { return R && { i: R.i, t: R.t, sc: R.sc, cop: cop.vis, cx: cop.x, cz: cop.z }; }, T };
}
