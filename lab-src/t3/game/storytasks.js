/* Chapter tasks in the 3D town (round 16, tasks3d). The game page (ct108) owns the chapter engine and mirrors the current chapter's tasks here: { t:'tasks', on, chapter, scene, title, list:[{id,t,hint,done,go}], finale, side, cfg? }.
   This module (a) emits { t:'task', id } for the tasks the town itself can witness (talk to named people, hear a tempter out), only for the CURRENT chapter and only in that chapter's town,
   (b) shows a small in-world bubble when you walk up to someone a task is waiting on, (c) shows a quiet corner chip (hidden when nothing is left, in other towns, indoors, in guide mode and in
   cutscenes) that opens a "what's next" card: tap a row and the camera peeks at the place with a tap marker, or opens the Dennis-or-Wildman pick (chapter 2).
   Completion is always decided by the game page (so the menu and the town agree); names, lines and kinds come from story/tasks3d.json via the game's `cfg`, nothing is hard-coded here.
   Cost: no meshes, one DOM chip, nothing per frame beyond a 4 Hz check. Poker Only never loads the lab, and the game sends on:false there. */
import { on, spy } from '../core/bridge.js';

const CSS = `
#tk{display:none;position:fixed;left:12px;top:calc(352px + env(safe-area-inset-top));z-index:6;min-height:44px;min-width:44px;max-width:156px;padding:5px 12px;border-radius:999px;border:1px solid #ffd25a66;background:#0b1026cc;color:#ffe9a8;font:700 12.5px/1.2 system-ui,sans-serif;align-items:center;gap:6px;cursor:pointer}
#tk.on{display:flex}#tk.hot{border-color:#ffd25a;box-shadow:0 0 0 3px #ffd25a44}
#tkp{display:none;position:fixed;left:12px;bottom:calc(160px + env(safe-area-inset-bottom));z-index:7;width:min(340px,calc(100vw - 24px));max-height:min(56vh,420px);flex-direction:column;border-radius:18px;border:1px solid #ffd25a77;background:#0b1026f4;color:#fff;box-shadow:0 10px 30px #000b}
#tkp.on{display:flex}
#tkp .tkh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 6px 6px 14px;border-bottom:1px solid #ffd25a44;font:800 13px system-ui,sans-serif;letter-spacing:.04em;color:#ffd25a}
#tkp .tkx{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff1f;color:#fff;font-size:18px}
#tkp .tkb{overflow-y:auto;padding:6px;display:flex;flex-direction:column;gap:6px;-webkit-overflow-scrolling:touch}
#tkp .tkr{display:flex;gap:10px;align-items:center;min-height:48px;padding:6px 10px;border-radius:12px;background:#ffffff12;border:1px solid #ffffff1f;color:#fff;text-align:left;font:600 14px/1.3 system-ui,sans-serif}
#tkp .tkr i{font-style:normal;font-size:18px;flex:0 0 24px;text-align:center}#tkp .tkr span{flex:1;min-width:0}#tkp .tkr small{display:block;font-weight:500;font-size:12px;opacity:.78;margin-top:1px}
#tkp .tkr.d{opacity:.55}#tkp .tkr.d b{text-decoration:line-through}#tkp .tkr em{font-style:normal;font-size:12px;font-weight:800;color:#1a1020;background:#ffd25a;border-radius:10px;padding:8px 10px;flex:0 0 auto}
#tkp .tkf{padding:4px 14px 12px;font:600 12.5px/1.4 system-ui,sans-serif;opacity:.85}
body.emb #tkp{bottom:calc(224px + env(safe-area-inset-bottom))}
`;

export function createStoryTasks({ SCENE, D, P, npcs, story, G, hud, tapMark, send, say, resolve, busy, scene, PM }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  let S = { on: false, chapter: 0, scene: '', title: '', list: [], finale: null, side: null }, CFG = null, chip = null, panel = null;
  const LS = 'pp3d_tk_v1', E = {}, BUB = {};                      // E: emit attempts per task; BUB: last bubble time per person
  let seen = {}; try { seen = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(LS, JSON.stringify(seen)); } catch (e) {} };
  const fill = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
  const ui = (k, o) => fill((CFG && CFG.ui && CFG.ui[k]) || '', o);
  const cfgOf = (id) => (CFG && CFG.tasks && CFG.tasks[id]) || null;
  const pend = new Set(), undone = () => S.list.filter((x) => !x.done && !x.quiet && !pend.has(x.id));   // pend: emitted, waiting for the game's answer
  const active = () => S.on && S.scene === SCENE;

  /* ---- DOM (built on first use) ---- */
  function dom() {
    if (chip) return; chip = document.createElement('button'); chip.id = 'tk'; chip.type = 'button'; chip.innerHTML = '<span>📖</span><span class="tkt"></span>';
    panel = document.createElement('div'); panel.id = 'tkp'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Chapter tasks');
    panel.innerHTML = '<div class="tkh"><span></span><button type="button" class="tkx" aria-label="Close">✕</button></div><div class="tkb"></div><div class="tkf"></div>';
    document.body.append(chip, panel);
    chip.onclick = () => (panel.classList.contains('on') ? closeP() : openP());
    panel.querySelector('.tkx').onclick = closeP;
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('on')) { e.stopPropagation(); closeP(); } }, true);
  }
  const closeP = () => { if (panel) panel.classList.remove('on'); };
  function where(go) {                                           // -> { x, z, ref } for a task target in this scene
    if (!go || go.sc !== SCENE) return null;
    if (go.at) return { x: go.at.x, z: go.at.z, ref: { x: go.at.x, z: go.at.z } };
    if (go.npc) { const n = npcs.find((q) => q.n === go.npc); if (n) return { x: n.x, z: n.y, ref: { x: n.x, z: n.y } }; try { const R = story.debug().regs.find((q) => q.r.id === go.npc); if (R) return { x: R.x, z: R.z, ref: { x: R.x, z: R.z } }; } catch (e) {} return null; }
    if (go.poi) { const r = resolve(go.poi); return r ? { x: r.x, z: r.box ? r.box[3] + .6 : r.z, ref: go.poi } : null; }
    return null;
  }
  function row(it) {
    const k = cfgOf(it.id) || {}, b = document.createElement('button'); b.type = 'button'; b.className = 'tkr' + (it.done ? ' d' : '');
    const pick = k.open === 'side' && !it.done && !S.side;
    b.innerHTML = '<i>' + (it.done ? '✅' : '⬜') + '</i><span><b></b>' + (it.done ? '' : '<small></small>') + '</span>' + (pick ? '<em></em>' : '');
    b.querySelector('b').textContent = it.t; const sm = b.querySelector('small'); if (sm) sm.textContent = it.hint; const em = b.querySelector('em'); if (em) em.textContent = ui('pick');
    b.disabled = !!it.done;
    b.onclick = () => act(it);
    return b;
  }
  function act(it) {                                             // a task row was tapped (also from the goal chip and the Town Journal): point at it, or open the side pick
    const k = cfgOf(it.id) || {}; if (k.open === 'side' && !it.done && !S.side) { send({ t: 'chapter', k: 'side' }); closeP(); return; }
    const w = where(it.go); if (!w) return; closeP(); G.peek(w.ref, 1500); try { tapMark.show(w.x, w.z); } catch (e) {}
  }
  function openP() {
    dom(); const u = undone(), body = panel.querySelector('.tkb'); body.innerHTML = '';
    panel.querySelector('.tkh span').textContent = '📖 ' + ui('head', { c: S.chapter, title: S.title });
    S.list.forEach((it) => body.append(row(it)));
    panel.querySelector('.tkf').textContent = u.length ? '' : ui('alldone', { name: S.finale ? S.finale.name : 'the finale' });
    panel.classList.add('on');
  }
  function paint() {
    if (!active() || !S.list.length) { if (chip) chip.classList.remove('on'); closeP(); return; }
    dom(); const u = undone(); chip.querySelector('.tkt').textContent = ui('chip', { c: S.chapter, n: u.length });
    chip.setAttribute('aria-label', 'Chapter ' + S.chapter + ': ' + u.length + ' tasks left. Open the list.');
    const pickable = u.some((x) => (cfgOf(x.id) || {}).open === 'side') && !S.side && S.list.some((x) => x.id === 'c2_heard' && x.done);
    chip.classList.toggle('hot', pickable);
  }

  /* ---- emitting ---- */
  function emit(id) {
    const e = E[id] || (E[id] = { n: 0, t: 0 }), now = performance.now();
    if (e.n >= 3 || now - e.t < 4000) return; e.n++; e.t = now;
    pend.add(id); send({ t: 'task', id }); paint();       // the game's next {t:'tasks'} is the truth
  }
  function talked(n) {
    if (!active()) return;
    undone().forEach((it) => {
      const k = cfgOf(it.id); if (!k || k.kind !== 'talk' || k.npcs.indexOf(n) < 0) return;
      const set = seen[it.id] || (seen[it.id] = []); if (set.indexOf(n) < 0) { set.push(n); keep(); }
      const need = k.all === false ? 1 : k.npcs.length, have = k.npcs.filter((q) => set.indexOf(q) >= 0).length;
      if (have >= need) emit(it.id); else hud.toast('📖 ' + ui('step', { n: have, total: need }));
    });
  }
  function tempted(id) {
    if (!active()) return;
    undone().forEach((it) => { const k = cfgOf(it.id); if (k && k.kind === 'tempter' && k.ids.indexOf(id) >= 0) emit(it.id); });
  }
  spy((m) => { if (!m || !S.on) return; if (m.t === 'npc') talked(m.n); else if (m.t === 'tempt' && m.k === 'meet') tempted(m.id); });

  /* ---- state from the game page ---- */
  on('tasks', (d) => {
    const prev = S; if (d.cfg) CFG = d.cfg; pend.clear();
    S = { on: !!d.on, chapter: d.chapter | 0, scene: d.scene || '', title: d.title || '', list: Array.isArray(d.list) ? d.list : [], finale: d.finale || null, side: d.side || null };
    Object.keys(seen).forEach((id) => { if (S.list.some((x) => x.id === id && x.done)) delete seen[id]; });
    if (prev.on && S.on && prev.chapter === S.chapter && S.scene === SCENE) {      // a transition seen live: celebrate quietly
      const fresh = S.list.filter((x) => x.done && prev.list.some((y) => y.id === x.id && !y.done));
      fresh.forEach((x) => { const k = cfgOf(x.id); hud.toast('✅ ' + x.t); if (k && k.done) G.say({ who: k.done[0], text: k.done[1], quiet: true, key: true, id: 'tk:' + x.id }); });
      if (fresh.length && !undone().length && CFG && CFG.chapterDone && CFG.chapterDone[S.chapter]) { const c = CFG.chapterDone[S.chapter]; setTimeout(() => G.say({ who: c[0], text: fill(c[1], { name: S.finale ? S.finale.name : 'the finale' }), key: true, id: 'tkc:' + S.chapter }), 3200); }
    }
    skSync(); paint(); if (panel && panel.classList.contains('on')) openP();
  });
  /* ---- Skeet's Run (r21): one optional errand per chapter in towns 2 to 5. game/skeet.js (+ story/skeet.json) loads only when this town's errand is open and not done; its row is quiet (never counted, never the goal). ---- */
  let SKM = null, SKP = null, SKD = [];
  function skSync() {
    const row = SKM ? SKM.sync(S, SKD) : null;
    if (row && S.on && S.scene === SCENE && S.list.length) S.list.push(row);
    const need = S.on && S.scene === SCENE && S.chapter >= 2 && S.chapter <= 5 && SKD.indexOf(SCENE) < 0;
    if (need && !SKM && !SKP) SKP = import('./skeet.js').then((m) => m.createSkeet({ SCENE, D, P, scene, hud, send, PM })).then((m) => { SKM = m; if (m) { skSync(); paint(); } }).catch(() => {});
  }
  on('skeet', (d) => { SKD = Array.isArray(d.done) ? d.done.slice() : []; S.list = S.list.filter((x) => x.id !== 'sk'); skSync(); paint(); });
  send({ t: 'tasks', k: 'ask' });
  setInterval(() => { try { tick(); } catch (e) {} }, 250);

  return {
    state: () => S, get cfg() { return CFG; }, get sk() { return SKM; }, frame: (t, dt, yaw) => { if (SKM) SKM.frame(t, dt, yaw); }, skGoal: () => (SKM ? SKM.goal(() => { const it = S.list.find((x) => x.id === 'sk'); if (it) act(it); }) : null), act, where, undone, emit, talked, tempted, paint,
    get chipOn() { return !!chip && chip.classList.contains('on'); }, get panelOn() { return !!panel && panel.classList.contains('on'); },
    tick,
  };
  function tick() {                                  // 4 Hz on its own timer: the frame loop is paused while a guide card is open, and the chip must still hide then
      const now = performance.now();
      const show = active() && S.list.length && undone().length > 0 && !busy();
      if (chip) { chip.classList.toggle('on', !!show); if (!show) closeP(); } else if (show) paint();
      if (!show || !CFG) return;
      // a bubble when you walk up to someone a task is waiting on
      for (const it of undone()) {
        const k = cfgOf(it.id); if (!k || k.kind !== 'talk' || !k.bubble) continue; const set = seen[it.id] || [];
        for (const nm of k.npcs) {
          if (set.indexOf(nm) >= 0 || !k.bubble[nm] || now - (BUB[nm] || 0) < 45000) continue;
          const n = npcs.find((q) => q.n === nm); if (n && !n.hide && (n.x - P.x) ** 2 + (n.y - P.z) ** 2 < 20) { BUB[nm] = now; say(n.obj, k.bubble[nm]); return; }
        }
      }
  }
}
