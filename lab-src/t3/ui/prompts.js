/* Unified interaction prompts (round 16). ONE place decides what the thumb can tap next to the player.
   Every interactable (doors, mini golf, people, pets, the plaque, the card room...) registers a `probe`: a cheap function the manager calls each frame that returns null (nothing in reach)
   or one candidate {id, label, d, run, pri?, hot?, cooldown?} (or an array of them). Nothing is stored between frames, so a prompt can never get stuck: when a chat closes, a game exits or a
   guide card goes away the next frame simply recomputes from scratch.
   - one PRIMARY big button (#eb, 48px+) = best score (score = distance - PRI_W * priority, lower wins) with hysteresis: the current primary keeps focus unless a rival is clearly better (MARGIN)
     and the primary has been up for DWELL ms, so two things at similar distance do not flicker
   - up to MAXCHIPS small SECONDARY chips (#pmc button, 44px+) beside/above it for the other things in reach; chips keep their order while they stay eligible
   - hidden while a guide card, dialogue, cutscene, ride, ending cinematic or overlay is up (the `blocked` predicate, plus body.endon)
   Layout: one fixed container above the bike/jetpack/hop buttons, centred (shifted right of the stunt buttons while riding); chips wrap above the primary on narrow screens. */
const PRI_W = .3, MARGIN = .6, DWELL = 350, MAXCHIPS = 2, CD0 = 250;
const CSS = `
#pm{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(156px + env(safe-area-inset-bottom));width:max-content;max-width:calc(100vw - 24px);z-index:6;display:none;flex-wrap:wrap-reverse;justify-content:center;align-items:flex-end;gap:8px;pointer-events:none}
#pm.on{display:flex}
body.emb #pm{bottom:calc(222px + env(safe-area-inset-bottom))}
body.bkr #pm{left:calc(50% + 40px);max-width:calc(100vw - 104px)}
#pm button{pointer-events:auto;display:block;border:0;color:#1a1020;font:800 16px system-ui,sans-serif;text-align:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;box-shadow:0 6px 24px #000a;background:#f5ebd0}
#eb{display:none;min-height:48px;padding:12px 22px;border-radius:24px;max-width:calc(100vw - 24px);line-height:1.2}
#eb.on{display:block}
#pmc{display:flex;flex-direction:column;justify-content:flex-end;gap:6px;pointer-events:none}
#pmc button{display:none;min-height:44px;min-width:44px;max-width:44vw;padding:8px 16px;border-radius:22px;font-size:14px;line-height:1.15;overflow:hidden;text-overflow:ellipsis}
#pmc button.on{display:block}
#pm button.talk{background:#ffd25a}#pm button.pet{background:#fff0c8}#pm button.shut{background:#d9d2c0;color:#4a4256}
#pm button:active{transform:scale(.96)}
#eb.new{animation:pmn 1.4s infinite}@keyframes pmn{50%{box-shadow:0 0 0 7px #ffd25a55,0 6px 24px #000a}}
@media(prefers-reduced-motion:reduce){#eb.new{animation:none}}
`;

export function createPrompts({ blocked = () => false } = {}) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'pm'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Nearby actions');
  const pri = document.createElement('button'); pri.id = 'eb'; pri.type = 'button';
  const col = document.createElement('div'); col.id = 'pmc';
  const chips = []; for (let i = 0; i < MAXCHIPS; i++) { const b = document.createElement('button'); b.id = 'pc' + (i + 1); b.type = 'button'; b.className = 'pmc'; col.appendChild(b); chips.push(b); }
  box.append(pri, col); document.body.appendChild(box);

  const srcs = [], cd = new Map();           // sources; id -> time the cooldown ends
  let cands = new Map(), fid = null, ft = 0, cids = [], hidden = true; const bodyCls = document.body.classList;

  const paint = (btn, c) => {
    if (!c) { if (btn.classList.contains('on')) { btn.classList.remove('on'); btn.removeAttribute('data-id'); } return; }
    const k = c.id + '|' + c.label + '|' + (c.kind || '') + (c.hot ? '!' : '');
    if (btn.dataset.k !== k) { btn.dataset.k = k; if (btn.textContent !== c.label) btn.textContent = c.label; btn.className = (btn === pri ? '' : 'pmc ') + (c.kind || ''); if (c.hot) btn.classList.add('new'); }
    if (!btn.classList.contains('on')) btn.classList.add('on'); btn.dataset.id = c.id;
  };
  const clear = () => { fid = null; cids = []; cands = new Map(); paint(pri, null); chips.forEach((b) => paint(b, null)); box.classList.remove('on'); };
  const fire = (btn) => {
    const id = btn.dataset.id, c = id && cands.get(id); if (!c) return;
    cd.set(id, performance.now() + (c.cooldown == null ? CD0 : c.cooldown));
    fid = null; cids = [];                                  // recompute from scratch next frame, whatever the action did
    try { c.run && c.run(); } catch (e) { console.warn('prompt action failed', id, e); }
  };
  pri.onclick = () => fire(pri); chips.forEach((b) => { b.onclick = () => fire(b); });

  const api = {
    /** register a source: probe() -> null | cand | cand[]; `pri` is the default priority for its candidates (0 to 10) */
    register(id, probe, o = {}) { srcs.push({ id, probe, pri: o.pri == null ? 5 : o.pri, kind: o.kind || '' }); return api; },
    update(now = performance.now()) {
      if (blocked() || bodyCls.contains('endon')) { if (!hidden) { hidden = true; clear(); } return; }
      hidden = false;
      const list = [];
      for (const s of srcs) {
        let r; try { r = s.probe(); } catch (e) { r = null; }
        if (!r) continue; if (!Array.isArray(r)) r = [r];
        for (const c of r) {
          if (!c || !c.label || c.d == null) continue;
          const id = c.id || s.id; if ((cd.get(id) || 0) > now) continue;
          const p = c.pri == null ? s.pri : c.pri;
          list.push({ id, label: c.label, d: c.d, run: c.run, hot: !!c.hot, cooldown: c.cooldown, kind: c.kind || s.kind, score: c.d - PRI_W * (p + (c.hot ? 2 : 0)) });
        }
      }
      if (!list.length) { if (cands.size || fid) clear(); return; }
      list.sort((a, b) => a.score - b.score);
      cands = new Map(); for (const c of list) if (!cands.has(c.id)) cands.set(c.id, c);
      const uniq = [...cands.values()], best = uniq[0], cur = fid && cands.get(fid);
      if (!cur) { fid = best.id; ft = now; }
      else if (best.id !== fid && best.score < cur.score - MARGIN && now - ft > DWELL) { fid = best.id; ft = now; }
      const prim = cands.get(fid);
      /* chips: keep the ones that are still eligible (stable order), then fill from the best of the rest; a clearly better outsider replaces the worst chip */
      const rest = uniq.filter((c) => c.id !== fid); let keep = cids.filter((id) => id !== fid && cands.has(id));
      for (const c of rest) { if (keep.length >= MAXCHIPS) break; if (!keep.includes(c.id)) keep.push(c.id); }
      if (keep.length >= MAXCHIPS) { const out = rest.find((c) => !keep.includes(c.id)); if (out) { let wi = 0; keep.forEach((id, i) => { if (cands.get(id).score > cands.get(keep[wi]).score) wi = i; }); if (out.score < cands.get(keep[wi]).score - MARGIN) keep[wi] = out.id; } }
      cids = keep.slice(0, MAXCHIPS);
      paint(pri, prim); chips.forEach((b, i) => paint(b, cids[i] ? cands.get(cids[i]) : null)); box.classList.add('on');
    },
    /** debug / tests: what is on screen right now */
    state() { const f = (b) => (b.classList.contains('on') ? { id: b.dataset.id, label: b.textContent } : null); return { hidden, primary: f(pri), chips: chips.map(f).filter(Boolean) }; },
    cooldown(id, ms) { cd.set(id, performance.now() + ms); },
    el: { box, pri, chips },
  };
  return api;
}
