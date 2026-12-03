/* Town Journal (round 20, townfix). LAZY: this file is only fetched the first time the book button on the goal chip is tapped.
   A quiet drawer for the town you are in. It holds everything the 3D HUD no longer shows all the time: what is next (chapter tasks, the campaign match, the chapter briefing),
   the collections (Chip Hunt, Secrets, Parking Lot, Ribbon Run, stamps, quiz night, the Pound once the first decision is made), the people (Regulars, Story, World guide) and the tools
   (photo, clip, vista, music, 2D/3D, settings, Ask Pip, sign in). Counters are read from the elements the town already keeps current, so nothing new is tracked here.
   Actions that live on the game page go through {t:'jact',k} (ct112). The town pauses while the drawer is open; Esc, the scrim and the close button leave it. */
import { state } from '../core/config.js';
import { TOWN_NAME } from './goal.js';

const NAME = Object.assign({ shack: 'The Shack' }, TOWN_NAME);
const CSS = `
#jr{position:fixed;inset:0;z-index:32;display:none;background:#040810b8}#jr.on{display:block}
#jrp{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:520px;max-height:86vh;display:flex;flex-direction:column;border-radius:20px 20px 0 0;background:#0e1a16;border:1px solid #e3b23c66;border-bottom:0;box-shadow:0 -10px 30px #000a;color:#f5ebd0}
#jr.on #jrp{animation:jrin .22s ease-out}@keyframes jrin{from{transform:scale(.97);transform-origin:50% 100%;opacity:.4}to{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){#jr.on #jrp{animation:none}}
#jrh{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 16px;border-bottom:1px solid #e3b23c44;font:800 15px system-ui,sans-serif;color:#e3b23c}#jrh span{flex:1}
#jrx{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff1f;color:#fff;font-size:18px;border:0}
#jrb{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:4px 10px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px}
#jrb h4{margin:12px 4px 2px;font:700 11px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.65}
#jrb .jr{display:flex;align-items:center;gap:12px;min-height:52px;padding:6px 12px;border-radius:14px;background:#ffffff12;border:1px solid #ffffff1f;color:#fff;text-align:left;font:600 14.5px/1.3 system-ui,sans-serif;width:100%}
#jrb .jr:active{background:#ffffff26}#jrb .jr i{font-style:normal;font-size:20px;flex:0 0 26px;text-align:center}#jrb .jr span{flex:1;min-width:0}#jrb .jr small{display:block;font-weight:500;font-size:12px;opacity:.75;margin-top:1px}
#jrb .jr em{font-style:normal;font-size:12px;font-weight:800;color:#1a1020;background:#ffd25a;border-radius:10px;padding:8px 10px;flex:0 0 auto}#jrb .jr.d{opacity:.55}#jrb .jr.n{cursor:default}
#jrb .jt{margin:8px 4px 0;font:500 12.5px/1.45 system-ui,sans-serif;opacity:.72}
`;

let el = null, ctx = null, guest = null;
const $ = (id) => document.getElementById(id);
const txt = (id) => { const e = $(id); return e ? (e.textContent || '').trim() : ''; };
addEventListener('message', (e) => { const d = e.data; if (d && d.t === 'jinfo') { guest = !!d.guest; if (el && el.classList.contains('on')) paint(); } });

function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement('div'); el.id = 'jr'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Town Journal'); el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div id="jrp"><div id="jrh"><span></span><button type="button" id="jrx" aria-label="Close the journal">✕</button></div><div id="jrb"></div></div>';
  document.body.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el) close(); }); el.querySelector('#jrx').onclick = close;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
}
function close() { if (!el || !el.classList.contains('on')) return; el.classList.remove('on'); el.setAttribute('aria-hidden', 'true'); state.paused = false; try { ctx.G.cancelPeek(); } catch (e) {} }

/** one row: {i icon, t title, s sub, b button label, f action (closes the drawer first unless keep), d done, n no action} */
function row(o) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'jr' + (o.d ? ' d' : '') + (o.f ? '' : ' n');
  b.innerHTML = '<i></i><span><b></b><small></small></span>' + (o.b ? '<em></em>' : ''); b.querySelector('i').textContent = o.i || '';
  b.querySelector('b').textContent = o.t; const sm = b.querySelector('small'); if (o.s) sm.textContent = o.s; else sm.remove(); const em = b.querySelector('em'); if (em) em.textContent = o.b;
  if (o.f) b.onclick = () => { if (!o.keep) close(); o.f(); }; else b.disabled = true;
  return b;
}
const jact = (k) => () => ctx.send({ t: 'jact', k });
const click = (sel) => () => { const e = document.querySelector(sel); if (e) e.click(); };

function paint() {
  const C = ctx, B = el.querySelector('#jrb'), P = C.P; B.innerHTML = '';
  el.querySelector('#jrh span').textContent = '\u{1F4D6} ' + (NAME[C.SCENE] || 'Town') + ' · Journal';
  const sec = (t) => { const h = document.createElement('h4'); h.textContent = t; B.append(h); }, add = (o) => B.append(row(o));
  /* ---- next ---- */
  sec('Next');
  const g = C.goal.goal, mi = C.goal.matchInfo(), S = C.TK && C.TK.state(), tasks = S && S.on && S.scene === C.SCENE ? S.list : [];
  const pickLbl = (C.TK && C.TK.cfg && C.TK.cfg.ui && C.TK.cfg.ui.pick) || 'Choose', pk = (it) => { const k = C.TK && C.TK.cfg && C.TK.cfg.tasks && C.TK.cfg.tasks[it.id]; return !!(k && k.open === 'side' && !it.done && S && !S.side); };
  if (g) add({ i: '\u{1F3AF}', t: g.t, s: (g.sub || '') + (g.m ? (g.sub ? ' · ' : '') + g.m : ''), b: g.pick ? pickLbl : 'Show me', f: g.act });
  tasks.forEach((it) => { if (g && g.key === 't:' + it.id) return; add({ i: it.done ? '✅' : '⬜', t: it.t, s: it.done ? '' : it.hint, d: it.done, b: it.done ? '' : pk(it) ? pickLbl : 'Show me', f: it.done ? null : () => C.TK.act(it) }); });
  if (!g && !tasks.length) add({ i: '\u{1F0CF}', t: mi && !mi.done ? 'Match ' + mi.k + ' of 7 · ' + mi.name : 'Nothing is waiting in town', s: mi && !mi.done ? 'Chapter ' + mi.c + '. The campaign board is the signpost.' : 'Wander, ride, say hello, or play a table.' });
  add({ i: '\u{1F4D6}', t: 'Chapter briefing', s: 'The story so far, in a few lines', b: 'Read', f: jact('brief') });
  /* ---- collect ---- */
  sec('Collect');
  const cq = txt('qc').replace(/^Chip Hunt\s*/, ''), best = txt('qbest');
  add({ i: '\u{1FA99}', t: 'Chip Hunt', s: (cq || '0/12') + (best && best !== '–' ? ' · Best ' + best : '') + '. Naite’s old chips are hidden around town; clear 3 towns for the jetpack.', b: 'Mark one', f: () => { if (!C.markChip()) C.hud.toast('Every chip here is collected. Nice.'); } });
  const ds = txt('disc').replace(/^\S+\s*/, ''); if (ds) add({ i: '\u{1F50D}', t: 'Secrets', s: ds.replace(/^Secrets\s*/, '') + ' found. A glint shows on the map when one is close.' });
  const tr = txt('tour'); if (tr) add({ i: '\u{1F4EE}', t: 'Postcard tour', s: tr.replace(/^\S+\s*/, ''), b: 'Recap', f: click('#tour') });
  const rk = txt('rk'); if (rk) add({ i: '\u{1F697}', t: 'Parking Lot', s: rk.replace(/^\S+\s*/, ''), b: /claim/i.test(rk) ? 'Claim' : 'Open', f: click('#rk') });
  const BF = C.BF, rr = BF && BF.route, tb = BF && BF.ST && BF.ST.tb && BF.ST.tb[C.SCENE];
  if (rr && rr.gates && rr.gates[0]) { const g0 = rr.gates[0], t = tb ? (tb.ms / 1000).toFixed(1) + ' s ' + ['', '\u{1F949}', '\u{1F948}', '\u{1F947}'][tb.m || 0] : 'no time yet'; add({ i: '\u{1F3C1}', t: 'Ribbon Run', s: 'Ride through the glowing gate by the start. Best: ' + t, b: 'Show me', f: () => { C.G.peek({ x: g0.x, z: g0.z }, 1500); C.tapMark.show(g0.x, g0.z); } }); }
  const wk = txt('wkchip'); if (wk) add({ i: '\u{1F3A4}', t: 'Quiz night', s: wk.replace(/^\S+\s*/, '') + ' quests done this week', b: 'Open', f: click('#wkchip') });
  const dq = (C.goal.camp() || {}).decisions || {}, PS = window.PPSTORY && window.PPSTORY.state;
  if (PS && (dq.c1 || PS.pound > 0 || PS.ending)) add({ i: '\u{1FA99}', t: 'The Pound', s: PS.pound + '% full' + (PS.lean ? '. Lean spell: you can draw from it.' : ''), b: PS.lean ? 'Draw' : 'Top up', f: () => C.send({ t: 'story', k: 'pound' }) });
  /* ---- people and story ---- */
  sec('People and story');
  add({ i: '\u{1F465}', t: 'The Regulars', s: 'Who you have met and how they play', f: jact('reg') });
  add({ i: '\u{1F4DC}', t: 'The Story', s: 'Naite, the Pound and the five towns', f: jact('story') });
  add({ i: '\u{1F5FA}', t: 'World guide', s: 'All five towns and the road between them', f: () => C.send({ t: 'worldmap' }) });
  add({ i: '\u{1F4CB}', t: 'Daily goals', s: 'Small things worth doing today', f: jact('daily') });
  /* ---- tools ---- */
  sec('Tools');
  add({ i: '\u{1F4F7}', t: 'Take a photo', s: 'A framed still of the town', f: click('#shm [data-k=p]') });
  add({ i: '\u{1F3A5}', t: 'Record a 5 s clip', f: click('#shm [data-k=c]') });
  add({ i: '\u{1F304}', t: 'Vista', s: 'A slow cinematic look at the town', f: click('#vb') });
  add({ i: '\u{1F3B5}', t: 'Music on or off', f: jact('music') });
  add({ i: '\u{1F9CA}', t: 'Switch to the flat 2D town', f: jact('mode') });
  add({ i: '⚙️', t: 'Settings', f: jact('settings') });
  add({ i: '\u{1F4A1}', t: 'Ask Pip', s: 'Help with anything on screen', f: jact('help') });
  if (guest) add({ i: '\u{1F512}', t: 'Sign in', s: 'Save your progress across devices', b: 'Sign in', f: jact('signin') });
  const tip = document.createElement('p'); tip.className = 'jt'; tip.textContent = 'Tap the ground to walk. A warm glow on a door means you can go in. Tap the little map for a list of places.'; B.append(tip);
}

export function openJournal(C) {
  ctx = C; if (!el) build(); try { C.send({ t: 'jact', k: 'info' }); } catch (e) {}
  paint(); el.classList.add('on'); el.setAttribute('aria-hidden', 'false'); state.paused = true; el.querySelector('#jrb').scrollTop = 0;
  setTimeout(() => { try { el.querySelector('#jrx').focus({ preventScroll: true }); } catch (e) {} }, 30);
}
export const journalOpen = () => !!el && el.classList.contains('on');
