/* Poker Town (three.js engine). Boots the world, wires input/camera/actors/quest, talks to the game page. */
import * as THREE from 'three';
import { Q, EMB, state, COARSE, SCENE } from './core/config.js';
import { on, send } from './core/bridge.js';
import { clamp, wrap } from './core/util.js';
import { hud } from './ui/hud.js';
import { createCamera } from './ui/camera.js';
import { createTapMark } from './ui/tapmark.js';
import { bindInput } from './ui/input.js';
import { loadWorld, world, blocked, unstick } from './world/data.js';
import { createInteriors } from './world/interiors.js';
import { createCardRoom } from './game/cardroom.js';
import { createLife } from './world/life.js';
import { findPath } from './world/nav.js';
import { createSky } from './world/sky.js';
import { buildGround } from './world/ground.js';
import { buildBuildings } from './world/buildings.js';
import { buildProps } from './world/props.js';
import { buildStreetProps } from './world/streetprops.js';
import { buildScenery } from './world/scenery.js';
import { buildStatue } from './world/statue.js';
import { createMinions } from './world/minions.js';
import { createCrowd } from './world/crowd.js';
import { createTempters } from './world/tempters.js';
import { buildTrees } from './world/trees.js';
import { buildLamps } from './world/lamps.js';
import { setAniso } from './world/textures.js';
import { loadOutfits, dress } from './actors/outfits.js';
import { makePerson, placePerson, npcColor, say, tickSay } from './actors/people.js';
import { createBikes } from './actors/bikes.js';
import { createBikeFun } from './game/bikefun.js';
import { createFx } from './game/fx.js';
import { createStory } from './ui/story.js';
import { createGolf } from './game/minigolf/ui.js';
import { createShuffle } from './game/shuffle/ui.js';
import { createCarnival } from './game/carnival/ui.js';
import { createShare } from './ui/share.js';
import { createPrompts } from './ui/prompts.js';
import { labPrompts } from './ui/promptsrc.js';   // unified interaction prompts (one primary + chips, ui/prompts.js)
import { createMap } from './ui/minimap.js';
import { buildDoorCues } from './world/doorcues.js';
import { createGates } from './world/gates.js';
import { doorOf, kindOf } from './world/doors.js';
import { createDiscover } from './game/discover.js';
import { createQuest, JET_AT, lapsDone } from './game/quest.js';
/* TODO(re-lock): JET_TEST unlocks the jetpack for testing. Set to false before release so it is earned with chip laps (JET_AT). */
const JET_TEST = true && Q.get('jetlock') !== '1';   // ?jetlock=1 re-locks it for QA (t122) without touching the switch
import { createJetpack } from './actors/jetpack.js';
import { unlockAudio, sfx, thrust } from './game/audio.js';
import { ambience } from './game/ambience.js';
import { createFoley } from './game/foley.js';
import { createRenderer } from './core/renderer.js';
import { createWeather, season } from './world/weather.js';
import { buildNature } from './world/nature.js';
import { buildExtras } from './world/extras.js';
import { buildStamps } from './world/stamps.js';
import { createStreetLife } from './world/streetlife.js';
import { createEndings } from './game/story/endings.js';
import { createWorldState } from './world/worldstate.js';   // r21: alive / rotting towns (world/worldstate.js)
import { createStory as createStoryFrag } from './game/story/story.js';
import { createWeekly } from './game/weekly.js';
import { buildPlaqueStone } from './world/plaquestone.js';
import { createEpic } from './world/epic.js';
import { createAnimals, SPECIES } from './actors/dog.js';
import { createStoryTasks } from './game/storytasks.js';
import { createGoal } from './ui/goal.js';   // the one goal chip + the lazy Town Journal (ui/journal.js)

const fallback = () => { try { location.replace('town.html' + location.search); } catch (e) {} };
window.addEventListener('error', (e) => { if (!window.__t3ok) fallback(); });

(async function boot() {
  const scene = new THREE.Scene(), rig = createCamera(), sky = createSky(scene), gfx = createRenderer(scene, rig.cam, sky);
  if (!gfx) { hud.noGL(); send({ t: 'nogl' }); return; }
  setAniso(Math.min(8, gfx.renderer.capabilities.getMaxAnisotropy()));
  const D = await loadWorld();
  const ground = await buildGround(scene, D);
  const bld = await buildBuildings(scene, D); await buildProps(scene, D); buildStreetProps(scene, D); buildScenery(scene, D); const statue = await buildStatue(scene, D, { scale: SCENE === 'sov' ? 1.5 : SCENE === 'town' ? 1.25 : .8 });   // a shrine in every town: the pilgrimage quest
  const plaqueStone = statue.x == null ? buildPlaqueStone(scene, D) : null;   // no room for the statue (Poker Town): a small plaque stone so the story still has its plaque
  buildTrees(scene, D, { autumn: season() === 'autumn' });
  const nat = buildNature(scene, D), wx = createWeather(scene), lamps = buildLamps(scene, D), bikes = createBikes(scene), fx = createFx(scene), ext = buildExtras(scene, D, { fx }); const life = createLife(scene, D), sl = createStreetLife(scene, D, { chimneys: bld.chimneys }); const stamps = buildStamps(scene, D);

  /* ---- actors ---- */
  const P = { x: D.px ?? 7, z: D.py ?? 21.3, tx: null, tz: null, wp: null, face: 0, moving: 0, rs: 0, ride: 0, hy: 0, vy: 0, fly: 0, alt: 0, fuel: 1, col: 0xed4073, gb: null, obj: null };
  const epic = createEpic(scene, D, { sky, gfx, rig, P, statue, wx });   // epic scale: skies, mist, birds, horizon landmarks, reveal camera (world/epic.js)
  { const fb = fx.burst; fx.burst = (x, y, z, sc, ...a) => { if (sc >= 1.5) sfx.firework(Math.max(0, 1 - Math.hypot(x - P.x, z - P.z) / 40)); return fb(x, y, z, sc, ...a); }; }   // plaza fireworks get a distant thump + crackle
  const minions = createMinions(scene, D, P, { statue, count: SCENE === 'town' ? 5 : 3 });
  const [sx, sz] = unstick(P.x, P.z); P.x = sx; P.z = sz; rig.snap(P.x, P.z);
  P.obj = makePerson(scene, Q.get('em') || '🙂', 'You', new THREE.Color(.9, .3, .5), .98);
  loadOutfits().then(() => dress(P.obj, { fit: Q.get('fit'), head: Q.get('head'), neck: Q.get('neck') })); on('fit', (d) => dress(P.obj, d));
  const npcs = D.npcs.map((n, i) => ({ ...n, hx: n.x, hz: n.y, tx: null, tz: null, w: Math.random() * 4, face: 0, mv: 0, obj: makePerson(scene, n.e, n.n, npcColor(n.n)) }));
  let GT = null;   // r14: shut campaign doors (world/gates.js), created once the guide exists
  const cues = buildDoorCues(scene, D, { P, npcs, emb: EMB, shut: (p) => !!(GT && GT.shut(p)) });   // welcome mats, doorway glow, near-door plaque, soft glints (world/doorcues.js)
  const crowd = createCrowd(scene, D, P, { statue, npcs, minions });   // ambient townsfolk, NPC idles, night crowd (world/crowd.js)
  const TMP = createTempters(scene, D, P, { npcs, crowd });   // tempter + rival figures, thinning crowd, turned-away regulars (world/tempters.js)
  bikes.scatter(P.x, P.z);
  let AN = null;   // ambient animals (actors/dog.js): Lilly and friends; created after the guide exists (needs G, route)
  const BF = createBikeFun({ scene, P, rig, hud, fx, send, D, gfx, wx }); BF.setNpcs(npcs); on('bikeinit', (d) => BF.hydrate(d));   // ride feel, tricks, Ribbon Run (game/bikefun.js)
  const foley = createFoley(), jp = createJetpack(P.obj), unlocked = () => JET_TEST || lapsDone() >= JET_AT; jp.show(unlocked());
  const quest = createQuest(scene, { hud, fx, send, onUnlock: () => { jp.show(1); hud.toast('🚀 Tap the Jetpack button to fly across the whole world!'); } }); quest.spawn(); const disc = createDiscover(scene, { hud, fx, send });
  const nearChip = () => { let bd = 1e9, bc = null; for (const c of quest.chips) if (c.on && !c.air) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; bc = c; } } return bc; };
  const clearedN = () => quest.townsCleared ? quest.townsCleared() : lapsDone();   // director's per-town API when present
  /* first-time welcome: ONE short two-line card (Pip, then Pop) with a single "Let's go". The chip, jetpack and map tips live in the Town Journal. The guide stub below lets only one entry card through per visit. */
  const welcome = () => { let seen = 0; try { seen = localStorage.getItem('pp3d_chipexp'); } catch (e) {} if (seen) return;
    const hd = D.poi.find((q) => kindOf(q) === 'enter' && q.tex);
    if (G.say({ steps: [{ who: 'pip', text: 'Welcome! A warm glow on a door means you can go in.', alt: { who: 'pop', text: 'Say hi to the locals. Some of them have a story.' }, btn: 'Let\u2019s go', poi: hd ? hd.id : null }], key: true, id: 'welcome' })) { try { localStorage.setItem('pp3d_chipexp', '1'); } catch (e) {} } };
  /* the welcome waits for the game page's {t:'entry', show:0} ("no arrival sheet this visit"); standalone (no parent page) it plays after 5 s. A show:1 sheet means no welcome at all. */
  let WEL = 0; const welcomeOnce = () => { if (WEL) return; WEL = 1; welcome(); };
  if (window.parent === window) setTimeout(welcomeOnce, 5000);
  const qwrap = document.getElementById('qc-wrap'); let qNear = 0;   // chip pill: quiet until a chip is close or one was picked up; a tiny tick once the town is cleared
  let DIRECT = 0; const closed = () => { state.paused = false; if (DIRECT) { DIRECT = 0; send({ t: 'leave' }); } };
  const golf = createGolf({ send, toast: hud.toast, onClose: closed });
  const shuffle = createShuffle({ send, onClose: closed }); const carn = createCarnival({ send, onClose: closed });
  const RIDE_LINES = [[1.5, 'Pip: Is this thing safe?'], [4, 'Pop: Inspected by a raccoon. Very thorough raccoon.'], [8, 'Pip: I can see the whole midway from here!'], [11, 'Pop: Look, the lights! Naite would love this.'], [13.5, 'Pip: Naite DOES love this. He built it.'], [19, 'Pop: Going down. Hold your lunch.'], [23, 'Pip: Best seat in the house.']];
  const FC = { t: 0, on: 0, off: 0, b: .8 };           // cinematic jetpack camera: drifts between low swoops and high overviews, orbits the statue
  const share = createShare({ canvas: gfx.el, scene: SCENE, toast: hud.toast });
  let PIL = 0, FWT = 0, RIDE = null;                                      // Ferris wheel ride: { car, t, dur }
  const endRide = (quiet) => { if (!RIDE) return; RIDE = null; P.alt = 0; { const [ex, ez] = world.A('ferris', 6.6, 20.3); P.x = ex; P.z = ez; } P.tx = null; P.wp = null; if (!quiet) { let n = 0; try { const k = 'pp3d_ferris', d = new Date().toDateString(), v = JSON.parse(localStorage.getItem(k) || '{}'); n = v.d === d ? v.n : 0; if (n < 6) localStorage.setItem(k, JSON.stringify({ d, n: n + 1 })); } catch (e) {} send({ t: 'carnival', g: 'ferris', score: 0, xp: n < 6 ? 4 : 0 }); hud.toast('🎡 What a view!' + (n < 6 ? ' +4 XP' : '')); } };
  const startRide = () => { if (RIDE || !ext.wheel) return; if (P.ride) { bikes.toss(P.x, P.z, P.face, 0); P.ride = 0; P.rs = 0; } P.fly = 0; P.tx = null; P.wp = null; RIDE = { car: ext.wheel.bottomCar(), t: 0, dur: 28, k: 0, peak: 0, lines: RIDE_LINES.slice() }; hud.toast('🎡 Hold tight! Tap Get off any time'); };
  /* ---- guide mode (ui/guide.js): Pip and Pop as a modal card over a muted scrim; locks movement while open ---- */
  const resolvePoi = (ref) => {
    if (ref == null || ref === 'player') return null;
    if (typeof ref === 'object' && ref.x != null && (ref.z != null || ref.y != null)) return { x: +ref.x, z: +(ref.z != null ? ref.z : ref.y) };
    const id = typeof ref === 'object' ? ref.id : ref; if (id === 'statue') return statue && statue.x != null ? { x: statue.x, z: statue.z } : null;
    const p = D.poi.find((q) => q.id === id); if (!p) return null; return { x: p.x + p.w / 2, z: p.y + p.h / 2, box: [p.x, p.y, p.x + p.w, p.y + p.h] };
  };
  /* Guide UI is lazy: ui/guide.js (+ its DOM) is only fetched the first time Pip/Pop speak or a place is peeked. Until then the stub below is inert and free. */
  const GOPTS = { rig, P, D, send, resolve: resolvePoi, indoors: () => !!(IN && IN.active),
    busy: (q) => state.noGuide || epic.busy || (!q && IN.active) || endings.active || story.busy || (!q && (entering || RIDE)) || document.getElementById('fade').classList.contains('on'),
    onOpen: () => { P.tx = null; P.wp = null; P.gb = null; try { BF.aimEnd(); BF.unboost(); } catch (e) {} },
    onClose: () => {} };
  let ENTRY = 0;   // an arrival card has been shown (or queued) this visit
  const G = (() => {
    let real = null, mode = 'full'; const ld = () => real ? Promise.resolve(real) : import('./ui/guide.js').then((m) => { real = m.createGuide(GOPTS); real.setMode(mode); return real; });
    const ok = (o) => mode === 'full' || (mode === 'key' && (o.key || o.must)) || (mode === 'off' && o.must);
    /* entry cards: Poker Town's welcome and the game page's per-town cameo ('duo:g_s_<town>') are both "you just arrived" cards. Only ONE gets through per visit (the first), shown as a single two-line card; the chapter
       arrival card on the game page counts too ({t:'entry'}). A dropped one reports success so its caller marks it seen. */
    const EN = /^(welcome|duo:g_s_)/, two = (o) => { const st = o.steps; return st && st.length > 1 && !st[0].alt ? Object.assign({}, o, { steps: [Object.assign({}, st[0], { alt: { who: st[1].who, text: st[1].text }, btn: 'Let\u2019s go' })] }) : o; };
    return {
      entry() { ENTRY = 1; if (real) real.drop(EN); },
      get open() { return !!real && real.open; }, get locked() { return !!real && real.locked; }, get frozen() { return !!real && real.frozen; }, get mode() { return mode; }, get pending() { return real ? real.pending : 0; },
      update(dt) { if (real) real.update(dt); }, post() { if (real) real.post(); }, cancelPeek() { if (real) real.cancelPeek(); }, skip() { if (real) real.skip(); }, next() { if (real) real.next(); },
      say(o) { if (!o || !ok(o)) return false; if (o.id && EN.test(o.id)) { if (ENTRY) return true; ENTRY = 1; o = two(o); } ld().then((g) => g.say(o)); return true; }, peek(id, h) { ld().then((g) => g.peek(id, h)); },
      setMode(m) { if (m === 'full' || m === 'key' || m === 'off') { mode = m; if (real) real.setMode(m); } },
      state() { return real ? real.state() : { open: false, locked: false, returning: 0, poi: false, t: 1, hole: null, step: -1 }; }, load: ld,
    };
  })();
  GT = createGates({ scene, D, bld, SCENE, send, hud, G, sfx }); on('campaign', (d) => GT.apply(d, () => { try { NEAR = null; } catch (e) {} }));   // game -> lab {t:'campaign', open, won, chapter}; lab -> game {t:'venue', id}
  const peekTo = (id) => { const p = D.poi.find((q) => q.id === id); if (!p) return; G.peek(id, 1500); const [dx, dz] = doorOf(p); let x = dx, z = p.y + p.h + .7; for (let r = 0; r < 3 && blocked(x, z); r += .3) z += .3; if (!P.fly) route(x, z); };
  const map = createMap(D, { goto: (id) => goto(id), worldMap: () => send({ t: 'worldmap' }), peekTo, pos: () => ({ x: P.x, z: P.z }) });

  /* ---- movement targets ---- */
  const golfRect = (p) => { const cx = p.x + p.w / 2 + .5, cz = p.y + p.h - 2.9; return [cx - 3, cz - 1.8, cx + 3, cz + 1.8]; };   // the course mat (same formula as world/scenes/town.js)
  const tapMark = createTapMark(scene);
  const route = (tx, tz) => {
    P.wp = null; tapMark.show(tx, tz); let pth = findPath(P.x, P.z, tx, tz);
    if (!(pth && pth.length)) {   // tapped a rooftop/wall (tall buildings cover the ground on phones): walk to the nearest reachable spot instead of doing nothing
      const c = []; for (let dx = -6; dx <= 6; dx += .75) for (let dz = -6; dz <= 6; dz += .75) { const d = Math.hypot(dx, dz); if (d > .01 && d <= 6) c.push([d, tx + dx, tz + dz]); }
      c.sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < c.length && i < 60 && !(pth && pth.length); i++) { const q = c[i]; if (q[1] > .6 && q[1] < D.w - .6 && q[2] > .6 && q[2] < D.h - .6 && !blocked(q[1], q[2])) pth = findPath(P.x, P.z, q[1], q[2]); }
    }
    if (pth && pth.length) { P.tx = pth[0][0]; P.tz = pth[0][1]; P.wp = pth.slice(1); } else P.tx = null;
  };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  const grab = () => { const b = bikes.nearest(P.x, P.z, 1.9); if (!b) return false; P.col = b.col; bikes.bikes.splice(bikes.bikes.indexOf(b), 1); P.ride = 1; P.rs = 0; return true; };
  const drop = () => { bikes.toss(P.x, P.z, P.face, P.moving ? P.rs : 0); P.ride = 0; P.rs = 0; hud.toast('🤾 Yeet!'); };
  function tap(sxp, syp) {
    if (G.locked) return; unlockAudio(); G.cancelPeek(); P.gb = null; if (epic.busy) epic.skip();
    if (P.fly) { ray.setFromCamera(new THREE.Vector2(sxp / innerWidth * 2 - 1, 1 - syp / innerHeight * 2), rig.cam); if (ray.ray.intersectPlane(plane, hit)) { const mg = D.mg || 6; P.tx = clamp(hit.x, -mg + .6, D.w + mg - .6); P.tz = clamp(hit.z, -mg + .6, D.h + mg - .6); P.wp = null; } return; }
    ray.setFromCamera(new THREE.Vector2(sxp / innerWidth * 2 - 1, 1 - syp / innerHeight * 2), rig.cam); if (!ray.ray.intersectPlane(plane, hit)) return;
    let tx = clamp(hit.x, .6, D.w - .6), tz = clamp(hit.z, .6, D.h - .6);
    if (!IN.active && AN && AN.tap(ray.ray)) return;
    if (!IN.active && story.tap(tx, tz)) return;
    if (!IN.active && minions.tap(tx, tz)) return;
    if (!IN.active) { const q = TMP.tap(tx, tz); if (q) { route(q.x + Math.sin(q.face) * 1.3, q.z + Math.cos(q.face) * 1.3); send({ t: 'tempt', k: 'meet', id: q.id }); return; } }
    if (IN.active && IN.tap(tx, tz)) return;
    if (IN.active && IN.R) { const R = IN.R; if (Math.hypot(R.npcPos[0] - tx, R.npcPos[1] - tz) < 1.3) { send({ t: 'npc', n: R.npcPos[3] }); return; } }
    if (EMB) { let bn = null, bd = .95; npcs.forEach((n) => { const d = Math.hypot(n.x - tx, n.y - tz + .2); if (d < bd) { bd = d; bn = n; } }); if (bn) { route(bn.x - Math.sin(P.face) * .9, bn.y - Math.cos(P.face) * .9); send({ t: 'npc', n: bn.n }); return; } }
    if (!P.ride) {
      let bb = null, bd = 1.3; bikes.bikes.forEach((b) => { if (!b.rest) return; const d = Math.hypot(b.x - tx, b.z - tz); if (d < bd) { bd = d; bb = b; } });
      if (bb) { if (Math.hypot(bb.x - P.x, bb.z - P.z) < 1.9) { grab(); P.tx = null; return; } P.gb = bb; route(bb.x, bb.z); return; }
    }
    const gp = D.poi.find((q) => q.id === 'minigolf'); if (gp) { const g = golfRect(gp); if (tx > g[0] - .6 && tx < g[2] + .6 && tz > g[1] - .6 && tz < g[3] + .6) { route(gp.x + gp.w / 2, gp.y + gp.h + .6); return; } }   // tapping the course walks you to its entry
    const p = D.poi.find((q) => tx > q.x - .2 && tx < q.x + q.w + .2 && tz > q.y - .2 && tz < q.y + q.h + .4);
    if (p) { tx = p.x + p.w / 2; tz = p.y + p.h + .6; }
    route(tx, tz);
  }
  const story = createStoryFrag({ scene, D, P, statue: statue.x != null ? statue : (plaqueStone || statue), hud, send, route, fx });   // Naite's Tells, town regulars, plaque (game/story/)
  const aimXY = (x, y) => { ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), rig.cam); if (ray.ray.intersectPlane(plane, hit)) BF.aimAt(clamp(hit.x, .6, D.w - .6), clamp(hit.z, .6, D.h - .6)); };
  const input = bindInput(gfx.el, rig, { locked: () => G.locked, onTap: tap, onPan: (dx, dy) => { G.cancelPeek(); rig.panBy(dx, dy, P.x, P.z); }, steer: { on: () => !G.locked && !!P.ride && !P.fly && !RIDE && !IN.active && !BF.sheetOpen(), down: aimXY, move: aimXY, up: () => BF.aimEnd() } });   // hold a thumb to steer the bike

  /* ---- doors ---- */
  let NEAR = null, entering = 0;
  const enter = () => { if (!NEAR || entering || RIDE) return; if (P.alt > .6 || P.fly) { hud.toast('Land first to go inside'); return; } const p = NEAR; if (GT && GT.shut(p)) { GT.tap(p); return; } if (p.id === 'toTown' || p.id === 'bikepark') { send({ t: 'goscene', sc: p.id === 'toTown' ? 'town' : 'bikepark' }); return; } if (p.local) { if (p.id === 'stamp') { sfx.tock(.7); send({ t: 'stamp', sc: SCENE }); return; } if (p.id === 'ferris') { startRide(); return; } if (/^c:/.test(p.id)) { state.paused = true; carn.open(p.id.slice(2)); return; } if (p.id === 'minigolf') { state.paused = true; golf.open(); send({ t: 'guide', k: 'golf' }); } if (p.id === 'shuffle') { state.paused = true; shuffle.open(); send({ t: 'guide', k: 'shuffle' }); } return; }
    if (IN.has(p)) { entering = 1; hud.fade(() => { IN.enter(p); setTimeout(() => { entering = 0; }, 500); }); return; }
    entering = 1; hud.fade(() => { send({ t: 'act', id: p.id }); setTimeout(() => { entering = 0; }, 900); }); };
  const CR = createCardRoom({ scene, hud, send, P, SCENE});   // Pip's lesson board + Table Tells on the seated players (game/cardroom.js)
  /* Main Event arena (Sovereign City only): world/mainevent.js is fetched when the town opens (after a short idle) or on the first time the arena door is used; it stays out of every other town and out of the first load */
  const ME = { side: 'dennis', n: 0 }; let MEV = null, MEL = 0;
  const meLoad = () => MEL ? MEL : (MEL = SCENE !== 'sov' ? Promise.resolve(null) : import('./world/mainevent.js').then((m) => m.createMainEvent({ scene, SCENE, D, P, ws: window.__T3 && window.__T3.ws, ME, hud })).then((m) => (MEV = m), () => null));
  if (SCENE === 'sov') { addEventListener('message', (e) => { const d = e.data; if (!d || !d.pp3d) return; if (d.t === 'skeet') ME.n = d.n | 0; else if (d.t === 'campaign') ME.side = d.side === 'wildman' ? 'wildman' : 'dennis'; }); setTimeout(meLoad, 2500); }
  const EXTRA = { has: (p) => SCENE === 'sov' && p.id === 'arena', enter: (R, p) => { R.xtra = 1; meLoad().then((m) => { if (m && IN.active === p) m.enter(R); }); }, exit: () => { if (MEV) MEV.exit(); }, frame: (t, yaw) => { if (MEV) MEV.frame(t, yaw); }, tap: (x, z) => !!(MEV && MEV.tap(x, z)) };
  const IN = createInteriors({ scene, hud, send, P, rig, D, cardroom: CR, extra: EXTRA, placeNear: (x, z, p) => { for (let r = 0; r < 3 && blocked(x, z); r += .3) z += .3; P.x = x; P.z = z; P.face = 0; P.tx = null; P.wp = null; rig.snap(x, z); } });
  const INDOOR = () => IN.active;
  /* ---- ambient animals (actors/dog.js; lines in ../story/lilly.json). The game page owns friendship (PROG.pets) and answers {t:'petstate'}. ---- */
  let LL = null; fetch('../story/lilly.json').then((r) => r.json()).then((j) => { LL = j; }).catch(() => {});
  const LN = (id, k, mood) => { const e = LL && LL[id], v = e && e[k]; if (!v) return ''; const a = Array.isArray(v) ? v : (v[mood] || v.calm || []); return Array.isArray(a) ? a[(Math.random() * a.length) | 0] || '' : String(a); };
  try {
    AN = createAnimals(scene, D, P, { npcs, statue, send, route, hud, fx, active: () => !IN.active && !G.locked && !RIDE,
      say: (m) => hud.toast(m), intro: () => { hud.toast('\ud83d\udc36 ' + (LN('lilly', 'intro') || 'That is Lilly Fluff, a local. Tap her to say hi.')); } });   // a toast, not a second guide card on arrival
    AN.ids().forEach((id) => send({ t: 'pet', id, peek: 1 }));
  } catch (e) { console.warn('animals off', e); AN = null; }
  on('petstate', (d) => { if (!AN) return; AN.state(d); const f = d && d.id, nm = SPECIES[f] ? SPECIES[f].name : ''; if (d.msg) hud.toast(d.msg); else if (d.up) hud.toast('\ud83c\udf89 ' + (LN(f, 'lvl' + d.lvl) || nm + ' is now friendship level ' + d.lvl)); else if (d.xp) hud.toast((LN(f, 'pet', d.mood) || nm + ' loves it') + ' +' + d.xp + ' XP'); else if (d.capped) hud.toast(LN(f, 'capped') || nm + ' is happy. Come back tomorrow for more.'); });
  on('lillyset', (d) => { if (AN) AN.setOff(!d.on); });
  const PM = createPrompts({ blocked: () => G.open || G.locked || G.frozen || state.paused || !!RIDE || story.busy });   // hidden while a guide card, dialogue, overlay or the big wheel is up
  labPrompts(PM, { D, P, IN, npcs, send, story, golfRect, GT: () => GT, AN: () => AN, EMB, enter: () => enter(), setNear: (p) => { NEAR = p; }, locked: () => G.locked });
  hud.bike('🚲 Find a bike', true, () => { if (RIDE) { endRide(); return; } if (P.ride) drop(); else if (!grab()) hud.toast('No bike close by. Look for a glowing one on the ground.'); });
  const jet = () => { if (G.locked) return; if (!unlocked()) { const c = nearChip(); hud.toast('🔒 Naite\u2019s old chips are hidden around town. Clear the chips in 3 towns to earn the jetpack (' + Math.min(clearedN(), JET_AT) + '/' + JET_AT + ').' + (c ? ' Nearest chip marked.' : '')); if (c) tapMark.show(c.x, c.z); return; } if (P.fly) { P.fly = 0; return; } if (RIDE) { hud.toast('🎡 Get off the wheel first'); return; } if (P.fuel < .2) { hud.toast('⛽ Refuelling…'); return; } if (P.ride) drop(); P.fly = 1; P.tx = null; P.wp = null; sfx.bell(); hud.toast('🚀 Fly anywhere · tap to go · tap Land to come down'); };
  hud.jet('🔒 Jetpack', 'locked', jet); addEventListener('keydown', (e) => { if (e.code === 'KeyJ') jet(); });
  const hop = () => { if (!G.locked) BF.hop(); };
  hud.hop(false, hop); addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); hop(); } });
  hud.recenter(false, () => rig.recenter());

  /* ---- bridge ---- */
  const goto = (id) => { const p = D.poi.find((q) => q.id === id); if (!p) { send({ t: 'arrived', id }); return; } let x = p.x + p.w / 2, z = p.y + p.h + .7; for (let r = 0; r < 3 && blocked(x, z); r += .3) z += .3; hud.fade(() => { if (IN.active) IN.exit(); if (RIDE) endRide(true); P.x = x; P.z = z; P.face = Math.PI; P.tx = null; P.wp = null; rig.snap(x, z); setTimeout(() => send({ t: 'arrived', id }), 420); }); };
  { const mmEl = document.getElementById('mm'); if (mmEl) mmEl.addEventListener('click', () => send({ t: 'guide', k: 'map' })); const rk = document.getElementById('rk'); if (rk) rk.onclick = () => send({ t: 'climb' }); }
  createStory({ on, send, near: () => statue && statue.x != null && !IN.active && Math.hypot(P.x - statue.x, P.z - statue.z) < 16 });
  const wkly = createWeekly({ scene, D, P, statue, send });   // weekly event dressing (game/weekly.js)
  on('rank', (d) => { const e = document.getElementById('rk'); if (e) e.textContent = String(d.e || '') + ' ' + String(d.n || '').slice(0, 24) + (d.can ? ' · 🥾 claim' : ''); });
  on('play', (d) => { DIRECT = d.direct ? 1 : 0; state.paused = true; if (d.g === 'golf') golf.open(); else if (d.g === 'shuffle') shuffle.open(); });
  /* Postcard Tour: the game page owns the progress and answers with { s: 'lock'|'ready'|'done', n, show, msg }. Tapping the chip asks for a recap. */
  on('stamped', (d) => { stamps.set(d.s); hud.tour(d.show ? d.n : null, d.total || 6); if (d.msg) hud.toast(d.msg); if (d.fx) { sfx.win(); const q = stamps.poi; if (q) fx.burst(q.x + q.w / 2, 1.6, q.y + q.h / 2, 1.8); } });
  { const te = document.getElementById('tour'); if (te) te.onclick = () => send({ t: 'stamp', sc: SCENE, info: 1 }); }
  on('pause', () => { state.paused = true; }); on('resume', () => { state.paused = !!(golf.isOpen() || shuffle.isOpen() || carn.isOpen); });
  on('goto', (d) => goto(d.id)); on('celebrate', () => { sfx.win(); for (let i = 0; i < 5; i++) setTimeout(() => fx.burst((statue && statue.x != null ? statue.x : P.x) + (Math.random() - .5) * 8, 4 + Math.random() * 6, (statue && statue.x != null ? statue.z : P.z) + (Math.random() - .5) * 6, 1.8), i * 400); G.say({ who: 'pip', text: 'NAITE! NAITE! NAITE!', quiet: true }); }); on('say', (d) => say(d.n === 'You' ? P.obj : (npcs.find((q) => q.n === d.n) || {}).obj, String(d.text || '').slice(0, 160)));
  on('entry', (d) => { if (d && d.show === 0) setTimeout(welcomeOnce, 400); else G.entry(); }); on('guide', (d) => { if (d && (d.steps || d.text)) G.say(d); }); on('guidemode', (d) => G.setMode(d.m));
  on('home', () => {}); on('vista', () => epic.reveal());
  if (window.__pend) goto(window.__pend);

  gfx.onTier = (t, prev, why) => {   // perf governor (core/renderer.js): keep the sky and crowd in step with the tier
    ground.setTier(t); if (AN) AN.shed(t === 0 && why === 'auto');
    if (t < prev) { if (t <= 1 && prev >= 2) epic.shed(1); if (t === 0) epic.shed(0); if (why === 'auto') hud.toast(t === 0 ? 'Low-power mode on' : 'Smoother mode on'); }
    else { epic.restore(t); if (why === 'auto' && t >= 1) hud.toast('Back to richer graphics'); }
    send({ t: 'perf', tier: t, why });
  };
  gfx.apply(); if (state.low) epic.shed(0);
  on('perfmode', (d) => { if (d && d.mode) gfx.setMode(d.mode); });
  window.__T3 = { get mev() { return MEV; }, PM, AN, GT, G, cues, cr: CR, state, bf: BF, epic, world, story, statue, TMP, crowd, FC, disc, P, npcs, bikes, quest, rig, scene, gfx, tap, blocked, D, IN, carn, startRide, endRide: () => endRide(true), ride: () => RIDE };
  const endings = createEndings({ scene, D, P, statue, fx, rig, hud, send, gfx, minions, npcs }); window.__T3.endings = endings; const WS = createWorldState({ scene, D, sky, npcs, fx, hud, P, statue }); window.__T3.ws = WS;
  const TK = createStoryTasks({ SCENE, D, P, npcs, story, G, hud, tapMark, send, say, resolve: resolvePoi, busy: () => IN.active || G.open || story.busy || epic.busy || endings.active || state.paused, scene, PM }); window.__T3.TK = TK;
  const JCTX = { SCENE, D, P, TK, BF, G, send, tapMark, hud, goal: null, markChip: () => { const c = nearChip(); if (!c) return false; tapMark.show(c.x, c.z); G.peek({ x: c.x, z: c.z }, 1500); return true; } };   // the one goal chip and the Town Journal (ui/goal.js, lazy ui/journal.js)
  const GL = createGoal({ SCENE, D, P, G, TK, send, tapMark, resolve: resolvePoi, busy: () => IN.active || G.open || state.paused || epic.busy || endings.active || story.busy || entering || !!RIDE, openJournal: () => import('./ui/journal.js').then((m) => m.openJournal(JCTX)) }); JCTX.goal = GL; window.__T3.GL = GL;   // Act 5 endings (game/story/endings.js) and chapter tasks in town (game/storytasks.js)
  window.__t3ok = 1; send({ t: 'guideok', sc: SCENE }); send({ t: 'stamp', sc: SCENE, peek: 1 });
  /* first-use hints (once per device, as quiet toasts): how to walk now, the door tip the first time you are close to a door. They used to be guide cards and a toast on every visit. */
  { const seen = (k) => { try { return localStorage.getItem(k); } catch (e) { return '1'; } }, mark = (k) => { try { localStorage.setItem(k, '1'); } catch (e) {} };
    if (!seen('pp3d_h_walk')) { mark('pp3d_h_walk'); hud.toast(COARSE ? 'Tap the ground to walk. A bike is faster.' : 'Click the ground to walk. A bike is faster.'); }
    if (!seen('pp3d_h_door')) { const sx0 = P.x, sz0 = P.z, iv = setInterval(() => { try { if (G.open || IN.active || state.paused || Math.hypot(P.x - sx0, P.z - sz0) < 5) return; if (D.poi.some((q) => { if (kindOf(q) !== 'enter' || !q.tex) return false; const [dx, dz] = doorOf(q); return Math.hypot(dx - P.x, dz - P.z) < 6; })) { clearInterval(iv); mark('pp3d_h_door'); hud.toast('A warm glow on a door means you can go in. Walk up and tap Go inside.'); } } catch (e) {} }, 1000); } }

  /* ---- main loop ---- */
  let last = performance.now(), fc = 0, sent = 0, NB = null, LC = 0;
  const MS = { x: 0, z: 0, face: 0, chips: null, bikes: null, get secrets() { return disc.spots.filter((s) => disc.near(s, P.x, P.z)); } };   // reused every frame; secrets only computed when the minimap actually redraws
  function step(dt) {
    if (G.locked) { P.tx = null; P.wp = null; P.gb = null; }
    let mx = 0, mz = 0; const sy = Math.sin(rig.yaw), cy = Math.cos(rig.yaw), [f, r] = G.locked ? [0, 0] : input.axis(), kb = !!(f || r);
    if (kb) { P.tx = null; P.wp = null; mx = -sy * f + cy * r; mz = -cy * f - sy * r; }
    else if (P.tx != null) { const dx = P.tx - P.x, dz = P.tz - P.z, d = Math.hypot(dx, dz); if (d < (P.fly ? .6 : P.ride ? .45 : .14)) { if (P.wp && P.wp.length) { const n = P.wp.shift(); P.tx = n[0]; P.tz = n[1]; } else P.tx = null; } else { mx = dx / d; mz = dz / d; } }
    P.moving = 0;
    P.alt += ((P.fly ? 5.2 : 0) - P.alt) * Math.min(1, dt * 3.2);
    if (!P.fly && P.alt < .15) { if (P.alt < .02) P.alt = 0; P.fuel = Math.min(1, P.fuel + dt / 7); if (blocked(P.x, P.z)) { const u = unstick(P.x, P.z); P.x = u[0]; P.z = u[1]; } }
    if (P.fly) {                                                      // jetpack: glide over everything, anywhere in the world incl. the forest
      const mg = D.mg || 6; if (!G.locked) P.fuel -= dt / 13; if (P.fuel <= 0) { P.fuel = 0; P.fly = 0; hud.toast('⛽ Out of fuel · landing'); }
      if (mx || mz) { const l = Math.hypot(mx, mz), sp = 9 * dt; P.x = clamp(P.x + mx / l * sp, -mg + .6, D.w + mg - .6); P.z = clamp(P.z + mz / l * sp, -mg + .6, D.h + mg - .6); P.face += wrap(Math.atan2(mx, mz) - P.face) * Math.min(1, dt * 8); P.moving = 1; }
    } else if (P.ride) {                                                     // bike physics, drift, boost, ramps, rails: game/bikefun.js
      BF.drive(dt, mx, mz, kb);
    } else if (mx || mz) {
      const l = Math.hypot(mx, mz), sp = 2.9 * dt; mx = mx / l * sp; mz = mz / l * sp; let ok = 0;
      if (!blocked(P.x + mx, P.z)) { P.x += mx; ok = 1; } if (!blocked(P.x, P.z + mz)) { P.z += mz; ok = 1; }
      P.moving = ok; if (ok) P.face += wrap(Math.atan2(mx, mz) - P.face) * Math.min(1, dt * 16); else { P.tx = null; P.wp = null; }
    }
    if (P.gb) { if (P.ride || !bikes.bikes.includes(P.gb)) P.gb = null; else if (Math.hypot(P.gb.x - P.x, P.gb.z - P.z) < 1.6) { P.gb = null; P.tx = null; P.wp = null; grab(); } else if (P.tx == null) P.gb = null; }
    if (P.hy > 0 || P.vy > 0) { P.vy -= 15 * dt; P.hy = Math.max(0, P.hy + P.vy * dt); if (P.hy === 0) P.vy = 0; }
    if (!P.ride) { P.hy = 0; P.vy = 0; }
    if (RIDE) { const c = ext.wheel.carPos(RIDE.car); RIDE.t += dt; if (RIDE.t > (RIDE.cl || 0)) { RIDE.cl = (RIDE.cl || 0) + 3.4; sfx.clank(.9); } P.x = c.x; P.z = c.z; P.alt = Math.max(0, c.y - .15); P.tx = null; P.wp = null; P.moving = 0; P.face = 0; while (RIDE.lines.length && RIDE.t > RIDE.lines[0][0]) { const ln = RIDE.lines.shift()[1], m = /^(Pip|Pop): ?(.*)$/.exec(ln); if (m) G.say({ who: m[1].toLowerCase(), text: m[2], quiet: true }); else hud.toast(ln); } if (!RIDE.peak && c.y > ext.wheel.cy + 3.4 - 1.1) { RIDE.peak = 1; hud.toast('🎆 The top! Look at that view!'); for (let i = 0; i < 4; i++) setTimeout(() => fx.burst(c.x + (Math.random() - .5) * 8, c.y + 2 + Math.random() * 3, c.z - 2 - Math.random() * 3, 1.6), i * 350); sfx.win(); } if (RIDE.t > RIDE.dur) endRide(); }
    bikes.step(dt);
    npcs.forEach((n) => {
      n.w -= dt; if (n.tx == null && n.w <= 0) { const a = Math.random() * 6.28, rr = Math.random() * 1.6; n.tx = n.hx + Math.cos(a) * rr; n.tz = n.hz + Math.sin(a) * rr; if (blocked(n.tx, n.tz)) n.tx = null; n.w = (2 + Math.random() * 4) * (WS.rot ? 2.5 : 1); }
      if (n.tx != null) { const dx = n.tx - n.x, dz = n.tz - n.y, d = Math.hypot(dx, dz); if (d < .1) n.tx = null; else { const sp = (WS.rot ? .38 : 1.1) * dt, nx = n.x + dx / d * sp, nz = n.y + dz / d * sp; if (!blocked(nx, nz)) { n.x = nx; n.y = nz; n.face = Math.atan2(dx, dz); n.mv = 1; } else n.tx = null; } } else n.mv = 0;
    });
    PM.update();   // the one prompt stack: doors, rooms, people, pets, plaque (it re-reads everything each frame, so nothing can stay stuck after a chat or minigame)
    const nb = NB = bikes.nearest(P.x, P.z, 1.9); hud.bike(RIDE ? '🎡 Get off' : P.ride ? '🤾 Toss bike' : (nb ? '🚲 Grab bike' : '🚲 Find a bike'), !(P.ride || nb));
  }
  /* Guide pause (round 13b): while Pip and Pop are out the town is frozen on one flag. A virtual clock (now - OFF) stops, so NPCs, crowd, minions, bikes, weather, ride and every chip/lap timer
     that reads `now` hold still; only the camera pan + spotlight and the render keep going. On resume the clock continues from where it stopped, so there is no dt jump. */
  let OFF = 0, RAW = performance.now(), FROZE = 0, DTMAX = 0, INDR = false;
  function frame(raw) {
    requestAnimationFrame(frame);
    if (state.paused) { last = raw - OFF; RAW = raw; thrust(0); PM.update(); return; }
    if (G.frozen) {
      const fdt = Math.min(.05, (raw - RAW) / 1000 || .016); OFF += raw - RAW; RAW = raw; FROZE = 1; thrust(0);
      PM.update(); G.update(fdt); if (GT) GT.update(raw / 1000, fdt); rig.update(fdt, P.x, P.z, false, P.ride); G.post(); sky.follow(rig.cx, rig.cz); WS.update(); gfx.render(); return;
    }
    if (FROZE) { FROZE = 0; last = raw - OFF; }                                   // first frame after the pause: no dt jump
    const now = raw - OFF; RAW = raw;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const t = now / 1000; DTMAX = Math.max(DTMAX, dt); window.__T3 && (window.__T3.dbg = { dt, now, OFF, DTMAX });
    step(dt);
    if (!FC.off) { if (P.fly) { FC.t += dt; FC.on = 1; const near = statue && statue.x != null && Math.hypot(P.x - statue.x, P.z - statue.z) < 20, tp = near ? .5 + .08 * Math.sin(FC.t * .6) : .4 + .55 * (.5 + .5 * Math.sin(FC.t * .33)); rig.pitch += (tp - rig.pitch) * Math.min(1, dt * .9); rig.yaw += dt * (near ? .22 : .09 * Math.sin(FC.t * .21) + .05); FC.b = near ? .9 : .5 + 1.0 * (.5 + .5 * Math.sin(FC.t * .27 + 1)); } else if (FC.on) { rig.pitch += (.88 - rig.pitch) * Math.min(1, dt * 1.5); if (Math.abs(rig.pitch - .88) < .02) FC.on = 0; } }
    endings.update(t, dt); WS.update(dt); if (MEV) MEV.update(dt);
    if (!G.open) BF.lookAhead(dt); G.update(dt); rig.update(dt, P.x, P.z, P.moving || P.tx != null, P.ride); G.post(); tapMark.update(dt, P); BF.camera(dt); epic.camera(dt);
    if (!!IN.active !== INDR) { INDR = !!IN.active; epic.indoor(INDR); }
    sky.follow(rig.cx, rig.cz); wx.update(t, dt, rig.cx, rig.cz); nat.update(t); epic.update(t, dt); ext.update(WS.t(t), WS.dt(dt)); lamps.update(P.x, P.z); bld.update(rig.cam, P.x, P.z, dt);
    placePerson(P.obj, P.x, P.z, P.face, t, P.moving, rig.yaw); P.obj.position.y += (P.ride ? .3 : 0) + P.hy + P.alt - (P.ride ? BF.pitch * .12 : 0); if (P.ride) P.obj.rotation.y += BF.spin; jp.flame(P.fly, t); foley.update(dt, P, { wheel: ext.wheel, indoors: !!IN.active }); thrust(P.fly ? 1 : 0, P.fuel); rig.boost += ((FC.off ? rig.boost : P.fly ? FC.b : RIDE ? 1 : (statue && Math.hypot(P.x - statue.x, P.z - statue.z) < 22 ? .6 : 0)) - rig.boost) * Math.min(1, dt * 2); rig.alt = P.alt; if (P.fly && (fc & 3) === 0) fx.burst(P.x, P.alt + .1, P.z, .3);
    { const R2 = (state.tier >= 2 ? 13 : state.tier === 1 ? 10 : 8) ** 2; npcs.forEach((n) => { n.obj.userData.tag.visible = !IN.active && ((n.x - P.x) ** 2 + (n.y - P.z) ** 2 < R2); }); }   // r13: nameplates only for people near you, so the view stays clear
    npcs.forEach((n) => { placePerson(n.obj, n.x, n.y, n.face, t, n.mv, rig.yaw); if (WS.rot) WS.zed(n.obj, t); }); IN.frame(t, rig.yaw); TK.frame(t, dt, rig.yaw);
    bikes.draw(P.ride ? { x: P.x, z: P.z, face: P.face + BF.spin, pitch: BF.pitch, lean: P.skid || 0, y: P.hy, col: P.col, wheel: t * P.rs } : null, NB && !P.ride ? NB : null, t);
    quest.update(dt, now, P.x, P.z, !!P.ride, rig.yaw, P.hy + P.alt); BF.update(t, dt, now);
    { if (!(fc % 30)) LC = lapsDone(); const un = JET_TEST || LC >= JET_AT, n = Math.max(0, JET_AT - LC); hud.jet(!un ? '🔒 Jetpack · clear chips in ' + JET_AT + ' towns (' + Math.min(clearedN(), JET_AT) + '/' + JET_AT + ')' : P.fly ? '🛬 Land · ⛽ ' + Math.round(P.fuel * 100) + '%' : P.fuel < .2 ? '⛽ Refuelling' : '🚀 Jetpack', !un ? 'locked' : P.fly ? 'fly' : P.fuel < .2 ? 'empty' : 'ready'); hud.hop(P.ride); } disc.update(now / 1000, P.x, P.z, P.hy + P.alt);
    MS.x = P.x; MS.z = P.z; MS.face = P.face; MS.chips = quest.chips; MS.bikes = bikes.bikes; map.update(dt, MS); fx.update(dt); life.update(t); stamps.update(t); cues.update(t, dt, G.open, !!IN.active); if (GT) GT.update(t, dt); story.update(t, dt, rig.yaw, !!IN.active); sl.update(t, dt, P); wkly.update(t); if (statue && statue.special && t > FWT) { FWT = t + 2.4 + Math.random() * 2; fx.burst(statue.x + (Math.random() - .5) * 5, 9 + Math.random() * 4, statue.z + (Math.random() - .5) * 4, 1.7); } if (statue && statue.x != null && !PIL && !IN.active && Math.hypot(P.x - statue.x, P.z - statue.z) < 6.5) { PIL = 1; send({ t: 'pilgrim', sc: SCENE }); } if (statue) statue.update(t, rig.yaw); minions.update(t, dt); if (scene.userData.treeWind) scene.userData.treeWind.value = t * (wx.W === 'storm' ? 2.2 : 1); tickSay(now);
    if (AN) AN.update(t, dt, { indoors: !!IN.active });
    if (!IN.active) crowd.update(t, dt);
    if (WS.rot && !IN.active) npcs.forEach((n) => WS.zed(n.obj, t));
    if (!IN.active) TMP.update(t, dt, rig.yaw);
    hud.recenter(rig.farFromPlayer());
    if (!(fc % 15) && qwrap) { const cl = !!(quest.cleared && quest.cleared()), c = cl ? null : nearChip(), got = quest.state && quest.state.got > 0; qwrap.classList.toggle('q0', !cl && !got && !(c && Math.hypot(c.x - P.x, c.z - P.z) < 11)); qwrap.classList.toggle('qd', cl); }
    gfx.watch();
    gfx.render(); share.tick();
    if (!sent && ++sent) { send({ t: 'ready', sc: 'town' }); }
    if (fc++ % 20 === 0) hud.fps(Math.round(1 / dt) + ' fps');
  }
  /* perf (ct95): compile every shader program in parallel before the first frame (KHR_parallel_shader_compile) instead of stalling the first frames one program at a time; capped at 5 s */
  try { await Promise.race([gfx.renderer.compileAsync(scene, rig.cam), new Promise((r) => setTimeout(r, 5000))]); } catch (e) {}
  last = performance.now();
  requestAnimationFrame(frame);
})().catch((e) => { console.error(e); fallback(); });
