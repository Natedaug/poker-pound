/* The one goal chip (round 20, townfix). The 3D town shows four things: Menu (game page), the minimap, ONE goal chip and the bike button. This is the chip.
   Left part: the single thing worth doing next, with "Match 3 of 7" under it (tap = the camera peeks at it and a marker shows the way). Right part: the book icon that opens the Town Journal
   (ui/journal.js, fetched on first tap), which holds everything else (Chip Hunt, Secrets, Parking Lot, Ribbon Run, stamps, the Pound, regulars, tasks, photo, settings).
   Priority: a waiting invitation or decision, then the first open chapter task in this town, then the next campaign match (at its door or the board; in another town: the world map).
   Data is mirrored from the game page ({t:'campaign'} and the storytasks module), nothing is hard-coded here beyond the five-chapters-of-seven-matches contract in STORY_STRUCTURE.md.
   Cost: one DOM pill, a 2 Hz text refresh that writes the DOM only when the text changed. */
import { rn } from '../world/cast.js';
import { VENUES, STAGE_NAMES, GATE, isOpenStage } from '../world/venues.js';

const SCENES = ['town', 'bay', 'port', 'fair', 'sov'];            // chapter c plays in SCENES[c - 1], matches 7c-6 .. 7c
const TOWN_NAME = { town: 'Poker Town', bay: 'Neon Bay', port: 'Port Meridian', fair: 'Carnival Row', sov: 'Sovereign City' };
export { TOWN_NAME };

export function createGoal({ SCENE, D, P, G, TK, send, tapMark, resolve, busy, openJournal }) {
  const root = document.createElement('div'); root.id = 'gc';
  root.innerHTML = '<button type="button" id="gcg" hidden><b></b><small></small></button><button type="button" id="gcj" aria-label="Town Journal">\u{1F4D6}</button>';
  document.body.appendChild(root);
  const gb = root.querySelector('#gcg'), jb = root.querySelector('#gcj'), tb = gb.querySelector('b'), ts = gb.querySelector('small');
  let CAMP = null, cur = null, shown = '';
  addEventListener('message', (e) => { const d = e.data; if (d && d.t === 'campaign') { CAMP = d; refresh(); } });   // read-only mirror (gates.js owns the bridge handler for this type)

  /* ---- what the campaign says ---- */
  const matchInfo = () => {
    const c = (CAMP && +CAMP.chapter) || 0; if (!c || c > 5) return null;
    for (let k = c * 7 - 6; k <= c * 7; k++) if (!GATE.won.has(k)) return { c, stage: k, k: k - (c - 1) * 7, name: rn(STAGE_NAMES[k - 1]) || 'the next match', open: isOpenStage(k), sc: SCENES[c - 1] };
    return { c, done: true };
  };
  const doorFor = (stage) => {                                   // the poi (id) that hosts a stage in THIS town, else the campaign board
    const v = VENUES[SCENE] || {}; for (const id in v) if (v[id].indexOf(stage) >= 0 && D.poi.some((q) => q.id === id)) return id;
    const b = D.poi.find((q) => q.id === 'lodge' || q.id === 'cboard'); return b ? b.id : null;
  };
  const point = (ref, x, z) => { try { G.peek(ref, 1500); } catch (e) {} try { tapMark.show(x, z); } catch (e) {} };

  /* ---- the goal ---- */
  function compute() {
    const mi = matchInfo(), sub = mi && !mi.done ? 'Chapter ' + mi.c + ' · Match ' + mi.k + ' of 7' : '';
    const pend = CAMP && CAMP.pending;
    if (pend && (pend.t === 'invite' || pend.t === 'decide')) return { key: pend.t, t: pend.t === 'invite' ? 'Open your invitation' : 'Make your decision', sub, act: () => send({ t: 'venue', id: '' }) };
    const sg = TK && TK.skGoal && TK.skGoal(); if (sg) return Object.assign(sg, { sub: sg.sub || sub });   // Skeet's errand in progress (game/skeet.js)
    const S = TK && TK.state && TK.state();
    if (S && S.on && S.scene === SCENE) {
      const it = TK.undone()[0]; if (it) { const w = TK.where(it.go), k = TK.cfg && TK.cfg.tasks && TK.cfg.tasks[it.id]; return { key: 't:' + it.id, t: it.t, sub, at: w, pick: !!(k && k.open === 'side' && !S.side), act: () => TK.act(it) }; }
    }
    if (mi && !mi.done) {
      if (mi.sc === SCENE) { const id = doorFor(mi.stage), r = id && resolve(id); if (r && mi.open) return { key: 'm:' + mi.stage, t: 'Play: ' + mi.name, sub, at: { x: r.x, z: r.box ? r.box[3] + .6 : r.z }, act: () => point(id, r.x, r.box ? r.box[3] + .6 : r.z) }; }
      else if (mi.open) return { key: 'w:' + mi.stage, t: 'Next match: ' + (TOWN_NAME[mi.sc] || 'the next town'), sub, act: () => send({ t: 'worldmap' }) };
    }
    return null;
  }
  function paint() {
    const g = cur, line = g ? g.t + '|' + g.sub + '|' + (g.m || '') : '';
    if (line === shown) return; shown = line; gb.hidden = !g;
    if (g) { tb.textContent = g.t + (g.m ? ' · ' + g.m : ''); ts.textContent = g.sub; ts.hidden = !g.sub; gb.setAttribute('aria-label', g.t + (g.sub ? '. ' + g.sub : '') + '. Tap to see where.'); }
    root.classList.toggle('g1', !!g);
  }
  function refresh() { cur = compute(); if (cur && cur.at) cur.m = Math.max(1, Math.round(Math.hypot(cur.at.x - P.x, cur.at.z - P.z))) + ' m'; paint(); }
  gb.onclick = () => { if (cur && cur.act) cur.act(); };
  jb.onclick = () => openJournal();
  setInterval(() => { try { root.classList.toggle('off', !!busy()); refresh(); } catch (e) {} }, 500);
  refresh();
  return { refresh, get goal() { return cur; }, matchInfo, camp: () => CAMP, el: root };
}
