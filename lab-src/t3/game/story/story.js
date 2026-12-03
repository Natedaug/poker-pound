/* Fragments and Regulars (lab side). Content is data: ../story/fragments.json and ../story/regulars.json (served from the package root).
   - Naite's Tells are delivered in town by that town's regular once you have helped them (cutscene, skippable, replayable from the plaque).
   - Each town has one regular with a 3-step friendship: greet (1), help with a small errand (2), trust (3, cosmetic + a story line).
   - The statue's plaque is worn blank and regains words as fragments are found (and as the Pound fills).
   State lives in the game page (PROG.story via ST). The lab keeps an optimistic copy, sends actions with {t:'story',k:'fr_*'} and takes the game's
   authoritative {k:'fr_sync'} reply. Without a game page (standalone lab) it persists to localStorage so the scene is still testable.
   Messages use their own 'fr_' prefix and a plain window listener, because the bridge keeps a single on('story') handler (owned by the story mirror). */
import * as THREE from 'three';
import { SCENE, state } from '../../core/config.js';
import { world } from '../../world/data.js';
import { makePerson, placePerson, say } from '../../actors/people.js';
import { glowTex } from '../../world/textures.js';
import { sfx } from '../audio.js';
import { createDialogue } from './dialogue.js';
import { makePlaque } from './plaque.js';

const LSK = 'pp3d_story_fr_v1', BASE = '../story/';
const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const emojiTex = (em, px = 128) => { const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.font = (px * .72) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(em, px / 2, px / 2 + px * .04); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const CSS = `
#sq{display:none;position:fixed;left:50%;top:calc(54px + env(safe-area-inset-top));transform:translateX(-50%);min-height:44px;max-width:calc(100vw - 24px);padding:8px 16px;border-radius:999px;background:#0b1026dd;border:1px solid #ffd25a88;color:#ffe9a8;font:700 13px system-ui,sans-serif;z-index:5;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#sq.on{display:block}body.emb #sq{top:calc(150px + env(safe-area-inset-top))}
#sq i{display:inline-block;font-style:normal;transition:transform .15s}
#sx{position:fixed;inset:0;z-index:19;display:none;flex-direction:column;justify-content:flex-end;background:#05081c99}
#sx.on{display:flex}
#sx .sx-box{margin:0 auto;width:min(560px,100vw);max-height:84vh;display:flex;flex-direction:column;border-radius:22px 22px 0 0;background:#0b1026;border:1px solid #ffd25a66;color:#fff}
body.emb #sx .sx-box{margin-bottom:76px;max-height:calc(100vh - 190px);border-radius:22px}
#sx .sx-h{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #ffd25a44;font:800 15px system-ui,sans-serif;letter-spacing:.08em;color:#ffd25a}
#sx .sx-h button{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff1f;color:#fff;font-size:18px}
#sx .sx-b{overflow-y:auto;padding:12px 14px 16px;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}
#sx .pq{text-align:center;padding:14px 10px;border-radius:14px;background:#3a2a1a;border:3px solid #e8b53a;display:flex;flex-direction:column;gap:6px}
#sx .pq b{font:800 26px system-ui;color:#f6e6b8;letter-spacing:.06em}#sx .pq div{font:700 16px system-ui;color:#e9d9a8;letter-spacing:.05em}#sx .pq small{font:600 13px system-ui;color:#cdbb90}
#sx .pq s{text-decoration:none;opacity:.35;letter-spacing:0}
#sx .sec{font:800 12px system-ui;letter-spacing:.14em;color:#ffd25a;margin-top:4px}
#sx .tl{border-radius:14px;border:1px solid #ffffff26;background:#ffffff10;padding:10px 12px;display:flex;flex-direction:column;gap:6px;text-align:left}
#sx .tl.lk{opacity:.6;border-style:dashed}#sx .tl b{font:800 15px system-ui}#sx .tl small{font:600 12px system-ui;opacity:.75}#sx .tl p{margin:0;font:500 14px/1.45 system-ui}
#sx .tl button{align-self:flex-start;min-height:44px;padding:8px 16px;border-radius:12px;background:#ffd25a;color:#1a1020;font:800 14px system-ui}
#sx .rg{display:flex;justify-content:space-between;align-items:center;min-height:44px;font:600 14px system-ui;padding:4px 2px}#sx .rg span{letter-spacing:.2em;color:#ffd25a}
`;

export function createStory({ scene, D, P, statue, hud, send, route, fx }) {
  const dlg = createDialogue(), st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const S = { frags: [], friends: {}, q: {}, pound: 0, intensity: 'standard', synced: false };
  const hasPPS = () => window.PPSTORY && window.PPSTORY.state;
  let FD = null, RD = null, regs = [], SPK = {}, plaque = null, shownWords = -1, want = null, nudged = false, qMarker = null, lastPrompt = '', lastChip = '', busy = false;
  const ui = (tag, id, html) => { const e = document.createElement(tag); e.id = id; if (html != null) e.innerHTML = html; document.body.appendChild(e); return e; };
  const spB = document.createElement('button'), sqB = ui('button', 'sq'), sxB = ui('div', 'sx');
  spB.setAttribute('aria-live', 'polite');

  /* ---------- state ---------- */
  const loadLocal = () => { try { const v = JSON.parse(localStorage.getItem(LSK) || 'null'); if (v) { S.frags = v.frags || []; S.friends = v.friends || {}; S.q = v.q || {}; } } catch (e) {} };
  const saveLocal = () => { try { localStorage.setItem(LSK, JSON.stringify({ frags: S.frags, friends: S.friends, q: S.q })); } catch (e) {} };
  const act = (k, o) => { try { send(Object.assign({ t: 'story', k: 'fr_' + k }, o || {})); } catch (e) {} };
  const haveFrag = (id) => S.frags.indexOf(id) >= 0, step = (r) => S.friends[r.id] | 0, qs = (r) => S.q[r.id] | 0;
  const setFriend = (r, n) => { if (step(r) < n) { S.friends[r.id] = n; act(n === 1 ? 'greet' : n === 2 ? 'help' : 'trust', { id: r.id }); saveLocal(); } };
  const setQ = (r, n) => { S.q[r.id] = n; act('q', { id: r.id, st: n }); saveLocal(); };
  const addFrag = (id) => { if (!haveFrag(id)) { S.frags.push(id); act('tell', { id }); saveLocal(); } };
  const known = (by) => { const [k, v] = String(by).split(':'); return k === 'frag' ? haveFrag(v) : k === 'pound' ? (hasPPS() ? window.PPSTORY.state.pound : S.pound) >= +v : false; };
  const trustOk = (r) => { const n = String(r.trustNeeds || ''); if (n === 'tell') return haveFrag(r.tell); if (n.startsWith('frag:')) return haveFrag(n.slice(5)); if (n.startsWith('frags:')) return S.frags.filter((i) => !/^f_deep_|_deep$/.test(i)).length >= +n.slice(6); return true; };
  const trustHint = (r) => { const n = String(r.trustNeeds || ''); return n.startsWith('frag:') ? 'She has more to say once we have read the statue’s plaque.' : 'They will open up once we have found a couple more of Naite’s Tells.'; };
  const fragOf = (id) => FD && FD.fragments.find((f) => f.id === id);
  const avail = (r) => { const s = step(r), q = qs(r); return s === 0 || (s === 1 && (q === 0 || q === 2)) || (s === 2 && trustOk(r)); };

  /* ---------- placing things ---------- */
  const SC = statue && statue.scale || 1, ST_OK = !!(statue && statue.x != null), STAND = ST_OK ? (statue.stand || [statue.x, statue.z + 2.4 * SC + .9]) : null, HIT = ST_OK ? (statue.hit || 2.9 * SC) : 0, PSZ = (statue && statue.plaqueSize) || [2.3, 1.04];
  /* Our own collision test: data.js blocked() defers to the interiors override even outdoors, so it is not usable for placement. Same rules otherwise. */
  const solid = (x, z) => { if (x < .4 || z < .4 || x > D.w - .4 || z > D.h - .4) return true; if (D.bg) { const r = D.bg[Math.floor(z * 2)]; if (r && r[Math.floor(x * 2)] === '1') return true; } for (const q of world.solids) if (x > q[0] - .15 && x < q[0] + q[2] + .15 && z > q[1] - .1 && z < q[1] + q[3] + .05) return true; return false; };
  const free = (x, z, m = .5) => !solid(x, z) && !solid(x + m, z) && !solid(x - m, z) && !solid(x, z + m) && !solid(x, z - m);
  let FLOOD = null;                                  // cells (0.5 grid) reachable from the player's start, so errands never land behind a fence or in the river
  const reach = (fx, fz, tx, tz) => { if (!FLOOD) { const C = .5, GW = Math.ceil(D.w / C), GH = Math.ceil(D.h / C), seen = new Uint8Array(GW * GH), q = []; const sx = Math.floor(D.px / C), sz = Math.floor(D.py / C); seen[sz * GW + sx] = 1; q.push([sx, sz]);
      while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + a, nj = j + b; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH || seen[nj * GW + ni]) continue; if (solid((ni + .5) * C, (nj + .5) * C)) continue; seen[nj * GW + ni] = 1; q.push([ni, nj]); } } FLOOD = { seen, GW, C }; }
    return !!FLOOD.seen[Math.floor(tz / FLOOD.C) * FLOOD.GW + Math.floor(tx / FLOOD.C)]; };
  const taken = [];
  const apart = (x, z, d) => taken.every((t) => Math.hypot(t[0] - x, t[1] - z) > d);
  function standSpot(r) {
    const base = hash(r.id) % 360, R0 = statue.stone ? 4.2 : Math.min(6.6 * SC + 1.6, 8.2);
    for (const dr of [0, -1.2, 1.4, -2.4, 2.6, -3.6]) for (let k = 0; k < 18; k++) {
      const a = (base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 22) * Math.PI / 180, x = statue.x + Math.sin(a) * (R0 + dr), z = statue.z + Math.cos(a) * (R0 + dr);
      if (x < 2 || z < 2 || x > D.w - 2 || z > D.h - 2) continue; if (!free(x, z, .6) || !apart(x, z, 2.2)) continue;
      if (statue.fans && statue.fans.some((f) => Math.hypot(f.px - x, f.pz - z) < 1.8)) continue; if (Math.hypot(x - D.px, z - D.py) < 2.5) continue;
      if (reach(D.px, D.py, x, z)) return [x, z];
    }
    return null;
  }
  function questSpot(r, from) {
    const cand = []; for (let z = 2; z < D.h - 2; z += .9) for (let x = 2; x < D.w - 2; x += .9) if (free(x, z, .45) && apart(x, z, 3.5)) { const d = Math.hypot(x - from[0], z - from[1]); if (d > 4.5 && d < 22) cand.push([x, z, d]); }
    const want = r.quest.type === 'deliver' ? 15 : 11, h = hash(r.id + 'q');
    cand.sort((a, b) => (Math.abs(a[2] - want) + ((hash(a[0] + ',' + a[1]) ^ h) % 40) / 8) - (Math.abs(b[2] - want) + ((hash(b[0] + ',' + b[1]) ^ h) % 40) / 8));
    for (let i = 0, n = 0; i < cand.length && n < 10; i++, n++) if (reach(from[0], from[1], cand[i][0], cand[i][1])) return [cand[i][0], cand[i][1]];
    return cand.length ? [cand[0][0], cand[0][1]] : null;
  }
  function mkMarker(r, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd27a, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(2.6, 2.6, 1); gl.position.y = .9; g.add(gl);
    const em = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(r.quest.marker || r.quest.item), transparent: true, depthWrite: false })); em.scale.set(.95, .95, 1); em.position.y = .95; g.add(em);
    scene.add(g); return { g, em, gl, x, z, r };
  }
  const dropMarker = () => { if (qMarker) { qMarker.g.removeFromParent(); qMarker = null; } };
  function syncQuest() {                             // (re)create the marker when a quest in this scene is active
    const r = regs.find((q) => q.r.town === SCENE && qs(q.r) === 1); const cur = qMarker && qMarker.r;
    if (!r) { dropMarker(); return; } if (cur === r.r) return; dropMarker();
    const from = [r.x, r.z], sp = questSpot(r.r, from); if (sp) { taken.push(sp); qMarker = mkMarker(r.r, sp[0], sp[1]); }
  }

  /* ---------- plaque on the statue ---------- */
  function paintPlaque(announce) {
    if (!plaque || !FD) return; const n = plaque.paint(known).shown;
    if (announce && shownWords >= 0 && n > shownWords) { sfx.bell(); hud.toast('\u{1F4DC} The plaque has ' + (n - shownWords) + ' more word' + (n - shownWords > 1 ? 's' : '') + ' back'); }
    shownWords = n;
  }
  const plazaBurst = () => { if (!ST_OK) return; for (let i = 0; i < 3; i++) setTimeout(() => fx.burst(statue.x + (Math.random() - .5) * 4, 6 + Math.random() * 3, statue.z + 1 + Math.random() * 2, 1.5), i * 300); };

  /* ---------- cutscenes ---------- */
  const play = async (nodes, o) => { spB.classList.remove('on'); sqB.classList.remove('on'); lastPrompt = ''; lastChip = ''; const r = await dlg.play(nodes, Object.assign({ intensity: S.intensity }, o)); return r; };
  async function playFrag(f, award) {
    const head = { n: f.id === 'f_plaque' ? '\u{1F4DC} The plaque' : '\u{1F4DC} Naite’s Tell: ' + f.title };
    const r = await play([head].concat(f.script || []));
    if (award) { addFrag(f.id); paintPlaque(true); plazaBurst(); sfx.win(); (f.after || []).forEach((l, i) => setTimeout(() => hud.toast(l), 1800 + i * 2900)); }
    return r;
  }
  const hint = (t) => hud.toast(t);
  async function talk(R) {
    if (busy || dlg.open) return; busy = true; const r = R.r; want = null;
    try {
      const s = step(r), q = qs(r);
      if (s === 0) { await play(r.greet); setFriend(r, 1); hint('\u{1F49B} You met ' + r.id); }
      else if (s === 1 && q === 0) {
        const res = await play(r.ask), accept = res.skipped || res.picks[0] === 0;
        if (accept) { setQ(r, 1); syncQuest(); hint(r.quest.give || ('New errand: ' + r.quest.label)); }
      } else if (s === 1 && q === 1) { await play(r.busy); hint(r.quest.hint); }
      else if (s === 1 && q === 2) {
        await play(r.done); setFriend(r, 2); hint('\u{1F91D} ' + r.id + ' counts you a friend');
        const f = r.tell && fragOf(r.tell); if (f && !haveFrag(f.id)) { await playFrag(f, true); }
      } else if (s === 2 && trustOk(r)) {
        await play(r.trust); setFriend(r, 3); sfx.win(); hint('\u{1F49B} ' + r.id + ' trusts you' + (r.reward && r.reward.item ? ' · ' + r.reward.item.n : '')); plazaBurst();
      } else {
        const idle = r.idle[hash(r.id + Date.now() / 6e4 | 0) % r.idle.length], f = r.tell && fragOf(r.tell);
        const nodes = [{ s: r.key, t: idle }]; if (s === 2 && !trustOk(r)) nodes.push({ s: 'pip', t: trustHint(r) });
        const old = s === 3 && S.intensity === 'deep' && r.backstory && r.backstory.length;   // Deep: a regular who trusts you tells their own story, then the town's extra tell
        nodes.push({ ch: [{ t: f && haveFrag(f.id) ? 'Tell me that story again.' : 'How are you?', then: [] }, { t: 'Just saying hi.', then: [] }].concat(old ? [{ t: 'Ask about the old days.', then: [] }] : []) });
        const res = await play(nodes, { noSkip: false });
        if (!res.skipped && res.picks[0] === 0 && f && haveFrag(f.id)) await playFrag(f, false);
        else if (!res.skipped && res.picks[0] === 2 && old) { await play(r.backstory); const bf = r.bfrag && fragOf(r.bfrag); if (bf && bf.script) await playFrag(bf, !haveFrag(bf.id)); }
      }
    } finally { busy = false; refreshUI(true); }
  }
  async function readPlaque() {
    if (busy || dlg.open) return; want = null;
    const hk = fragOf('f_plaque');
    if (SCENE === 'town' && hk && !haveFrag('f_plaque')) { busy = true; try { await playFrag(hk, true); } finally { busy = false; refreshUI(true); } return; }
    openCodex();
  }

  /* ---------- plaque / codex panel ---------- */
  function openCodex() {
    if (!FD) return; const b = [];
    const rows = (FD.plaque && FD.plaque.lines || []).map((ln) => '<div>' + ln.words.map((w) => known(w.by) ? w.w : '<s>' + '▒'.repeat(Math.max(2, w.w.length - 1)) + '</s>').join(' ') + '</div>').join('');
    b.push('<div class="pq">' + rows + '</div>');
    b.push('<div class="sec">NAITE’S TELLS</div>');
    FD.fragments.filter((f) => f.script && (!/^f_deep_|_deep$/.test(f.id) || haveFrag(f.id) || S.intensity === 'deep')).forEach((f) => {
      const got = haveFrag(f.id), TN = { town: 'Poker Town', port: 'Port Meridian', fair: 'Carnival Row', shack: 'The Swamp', bay: 'River Bay', sov: 'Sovereign City' };
      b.push(got ? '<div class="tl"><b>' + f.title + '</b><small>' + (TN[f.town] || '') + ' · told by ' + f.by + '</small><p>' + f.text + '</p><button data-f="' + f.id + '">▶ Hear it again</button></div>'
        : '<div class="tl lk"><b>\u{1F512} ???</b><small>Found in ' + (TN[f.town] || 'the world') + '</small></div>');
    });
    b.push('<div class="sec">TOWN REGULARS</div>');
    regsAll().forEach((r) => { const n = step(r); b.push('<div class="rg"><div>' + r.e + ' ' + r.id + '<br><small style="opacity:.65">' + r.role + '</small></div><span aria-label="friendship ' + n + ' of 3">' + '●'.repeat(n) + '○'.repeat(3 - n) + '</span></div>'); });
    sxB.innerHTML = '<div class="sx-box" role="dialog" aria-label="The plaque"><div class="sx-h"><span>\u{1F4DC} THE PLAQUE</span><button aria-label="Close">✕</button></div><div class="sx-b">' + b.join('') + '</div></div>';
    const pv = state.paused; state.paused = true; sxB.classList.add('on');
    const close = () => { sxB.classList.remove('on'); state.paused = pv; };
    sxB.querySelector('.sx-h button').onclick = close; sxB.onclick = (e) => { if (e.target === sxB) close(); };
    sxB.querySelectorAll('button[data-f]').forEach((bt) => bt.onclick = () => { close(); const f = fragOf(bt.dataset.f); if (f) { busy = true; playFrag(f, false).finally(() => { busy = false; }); } });
  }
  const regsAll = () => (RD ? RD.regulars : []);

  /* ---------- prompt + quest chip ---------- */
  const nearest = () => { let b = null, bd = 2.5; regs.forEach((R) => { const d = Math.hypot(R.x - P.x, R.z - P.z); if (d < bd) { bd = d; b = R; } }); return b; };
  const plaquePt = () => STAND;
  const nearPlaque = () => ST_OK && Math.hypot(P.x - STAND[0], P.z - STAND[1]) < (statue.stone ? 2.6 : 3.4 + SC);
  /* the Talk / Read-the-plaque prompt is drawn by ui/prompts.js: offers() reports what is in reach right now (stateless, so it can never get stuck after a chat) */
  function refreshUI() {}
  const offers = () => {
    if (dlg.open || busy || sxB.classList.contains('on')) return null;
    const R = nearest();
    if (R) return { id: 'talk:' + R.r.id, d: Math.hypot(R.x - P.x, R.z - P.z), label: '\u{1F4AC} Talk to ' + R.r.id, hot: avail(R.r), kind: 'talk', pri: 7, run: () => talk(R) };
    if (nearPlaque()) { const hk = SCENE === 'town' && !haveFrag('f_plaque'); return { id: 'plaque', d: Math.hypot(P.x - STAND[0], P.z - STAND[1]), label: '\u{1F4DC} Read the plaque', hot: hk, kind: 'talk', pri: 6, run: readPlaque }; }
    return null;
  };
  function chip(yaw) {
    const r = regs.find((q) => q.r.town === SCENE && qs(q.r) === 1), r2 = regs.find((q) => q.r.town === SCENE && qs(q.r) === 2); let t = '', arrow = null;
    if (r && qMarker && !dlg.open) { const dx = qMarker.x - P.x, dz = qMarker.z - P.z; arrow = Math.atan2(dx, -dz) + yaw; t = (r.r.quest.item) + ' ' + r.r.quest.label + ' · ' + Math.round(Math.hypot(dx, dz)) + ' m '; }
    else if (r2 && !dlg.open) { const dx = r2.x - P.x, dz = r2.z - P.z; arrow = Math.atan2(dx, -dz) + yaw; t = '↩ Back to ' + r2.r.id + ' · ' + Math.round(Math.hypot(dx, dz)) + ' m '; }
    const key = t + (arrow == null ? '' : Math.round(arrow * 6)); if (key === lastChip) return; lastChip = key;
    sqB.classList.toggle('on', !!t); if (t) sqB.innerHTML = t.replace(/&/g, '&amp;') + '<i style="transform:rotate(' + arrow + 'rad)">⬆</i>';
  }
  sqB.onclick = () => { const r = regs.find((q) => q.r.town === SCENE && qs(q.r) === 1); hint(r ? r.r.quest.hint : 'Head back to your friend'); };

  /* ---------- bridge from the game page ---------- */
  addEventListener('message', (e) => {
    const d = e.data; if (!d || !d.pp3d || d.t !== 'story' || d.k !== 'fr_sync' || !d.s) return;
    S.synced = true; S.frags = d.s.frags || []; S.friends = d.s.friends || {}; S.q = d.s.q || {}; S.pound = d.s.pound | 0; S.intensity = d.s.intensity || 'standard'; dlg.setIntensity(S.intensity);
    paintPlaque(true); syncQuest(); refreshUI(true);
  });

  /* ---------- boot ---------- */
  async function boot() {
    try { [FD, RD] = await Promise.all([fetch(BASE + 'fragments.json').then((r) => r.json()), fetch(BASE + 'regulars.json').then((r) => r.json())]); } catch (e) { return; }
    SPK = Object.assign({}, FD.speakers); SPK.pop = Object.assign({ right: true }, SPK.pop); RD.regulars.forEach((r) => { SPK[r.key] = { n: r.id, e: r.e, c: r.col }; }); dlg.setSpeakers(SPK);
    if (!S.synced) loadLocal();
    if (ST_OK && statue.plaque && FD.plaque) {
      plaque = makePlaque(FD.plaque); const m = statue.plaque; const old = m.material.map; m.material.map = plaque.tex; m.material.color.set(0xffffff); m.material.needsUpdate = true; m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(PSZ[0], PSZ[1]); if (old) old.dispose(); paintPlaque(false);
    }
    if (ST_OK) RD.regulars.filter((r) => r.town === SCENE).forEach((r) => {
      const sp = standSpot(r); if (!sp) return; taken.push(sp);
      const o = makePerson(scene, r.e, r.id, new THREE.Color(r.col), 1.0), face = Math.atan2(statue.x - sp[0], statue.z - sp[1]);
      const al = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex('❗', 96), transparent: true, depthWrite: false, depthTest: false })); al.scale.set(.5, .5, 1); al.position.y = 1.62; al.renderOrder = 10; al.visible = false; o.add(al);
      regs.push({ r, x: sp[0], z: sp[1], face, o, al, bub: 12 + Math.random() * 10 });
    });
    syncQuest(); refreshUI(true); act('ask');
    setTimeout(() => { if (!S.synced) { loadLocal(); paintPlaque(false); syncQuest(); } }, 1500);   // no game page answered: standalone lab
  }
  setTimeout(boot, 700);

  /* ---------- per-frame + input ---------- */
  let acc = 0;
  return {
    offers,
    debug() { return { syncQuest, anchor: statue, S, regs, marker: qMarker, talk, readPlaque, openCodex, plaque, dlg, FD, RD }; },
    get busy() { return dlg.open || busy || sxB.classList.contains('on'); },
    tap(tx, tz) {
      if (dlg.open || sxB.classList.contains('on')) return true;
      for (const R of regs) if (Math.hypot(R.x - tx, R.z - tz) < 1.1) { want = R; if (Math.hypot(R.x - P.x, R.z - P.z) < 2.4) { talk(R); return true; } const a = Math.atan2(P.x - R.x, P.z - R.z); route(R.x + Math.sin(a) * 1.5, R.z + Math.cos(a) * 1.5); return true; }
      if (ST_OK && plaque && Math.hypot(statue.x - tx, statue.z - tz) < HIT) { want = 'plaque'; if (nearPlaque()) { readPlaque(); return true; } const [px, pz] = plaquePt(); route(px, pz); return true; }
      want = null; return false;
    },
    update(t, dt, yaw, indoors) {
      regs.forEach((R) => { R.o.visible = !indoors; placePerson(R.o, R.x, R.z, R.face, t, 0, yaw); R.al.visible = !indoors && avail(R.r) && !busy; R.al.position.y = 1.62 + Math.sin(t * 3 + R.x) * .06; });
      if (qMarker) { qMarker.em.position.y = .95 + Math.sin(t * 2.4) * .12; qMarker.gl.material.opacity = .55 + .25 * Math.sin(t * 3); qMarker.g.visible = !indoors; }
      if (indoors) { spB.classList.remove('on'); lastPrompt = ''; return; }
      if (want && !busy && !dlg.open) { if (want === 'plaque') { if (nearPlaque()) readPlaque(); } else if (Math.hypot(want.x - P.x, want.z - P.z) < 2.3) talk(want); }
      if (qMarker && !busy && !dlg.open && P.alt < .6 && !P.fly && Math.hypot(qMarker.x - P.x, qMarker.z - P.z) < 1.35) {
        const R = regs.find((q) => q.r === qMarker.r); setQ(qMarker.r, 2); dropMarker(); sfx.pickup(3); lastChip = '';
        if (R) { busy = true; play(R.r.found).then(() => { hint('↩ Back to ' + R.r.id); }).finally(() => { busy = false; refreshUI(true); }); }
      }
      acc += dt; if (acc > .25) {
        acc = 0; refreshUI(); chip(yaw);
        if (!nudged && SCENE === 'town' && FD && ST_OK && !haveFrag('f_plaque') && !busy && !dlg.open && Math.hypot(P.x - statue.x, P.z - statue.z) < (statue.stone ? 7 : 8.5 * SC)) { nudged = true; const hk = fragOf('f_plaque'), pop = statue.fans && statue.fans[1]; if (hk && hk.nudge) { if (pop) say(pop.o, hk.nudge); else hint('Pop: ' + hk.nudge); setTimeout(() => hint('Tap the plaque to read it'), 2600); } }
        regs.forEach((R) => { R.bub -= .25; if (R.bub < 0 && !busy && !dlg.open && Math.hypot(R.x - P.x, R.z - P.z) < 6) { R.bub = 22 + Math.random() * 14; say(R.o, R.r.idle[(Math.random() * R.r.idle.length) | 0]); } });
      }
    },
  };
}
