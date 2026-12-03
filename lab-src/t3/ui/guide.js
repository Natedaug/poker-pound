/* Guide mode (round 13b): Pip and Pop as a modal-style card over a muted scrim, instead of bubbles over the view.
   API: guide.say({ who:'pip'|'pop', text, poi?: {x,z} | 'poiId' | 'statue', steps?: [{ who, text, poi? }], quiet? })
   - While a guide card is open the player is locked (no walking, taps, bike steering or camera drag); the bike rolls to a stop; everything is restored on dismiss.
   - `poi`: the scrim gets a soft cutout over the POI (tracked every frame), the camera pans there (~0.8 s), holds while the text is read, and pans back to the player on dismiss.
   - Never traps: Skip (all) and Esc always work. Defers (never fights) the epic reveal, endings, story dialogue, interior transitions.
   - `quiet: true` = a small card at the top that does not lock or dim (used for the hands-off Ferris wheel banter).
   The game page can trigger it with { t:'guide', steps:[...] } (ct103.js routes its Pip and Pop cameos here while the 3D town is on screen). */
import * as THREE from 'three';

const WHO = { pip: { n: 'PIP', e: '🪙', c: '#e3b23c' }, pop: { n: 'POP', e: '🎲', c: '#9fc4ff' } };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (u) => u * u * (3 - 2 * u);

export function createGuide({ rig, P, D, send, resolve, busy, onOpen, onClose, indoors }) {
  const root = document.createElement('div'); root.id = 'gd'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div id="gdh"></div>';
  const card = document.createElement('div'); card.id = 'gdc'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'Pip and Pop');
  card.innerHTML = '<div class="gdw"><div class="gav"></div><div class="gb"><b class="gn"></b><p class="gt"></p><p class="gt gt2"></p></div></div><div class="gbt"><span class="gdots"></span><button type="button" class="gskip">Skip</button><button type="button" class="gnext">Next</button></div>';
  const quiet = document.createElement('div'); quiet.id = 'gdq'; quiet.setAttribute('role', 'status'); quiet.innerHTML = '<span class="gav"></span><span class="gt"></span>';
  document.body.append(root, card, quiet);
  const hole = root.querySelector('#gdh'), $av = card.querySelector('.gav'), $n = card.querySelector('.gn'), $t = card.querySelector('.gt'), $t2 = card.querySelector('.gt2'), $dots = card.querySelector('.gdots'), $skip = card.querySelector('.gskip'), $next = card.querySelector('.gnext');

  let mode = 'full';                                                     // guidance level from Settings: full | key | off (the game page pushes it)
  const allowed = (s) => mode === 'full' || (mode === 'key' && (s.key || s.must)) || (mode === 'off' && s.must);
  let cur = null, pending = [], open = false, locked = false, returning = 0, lockedPaused = false;
  const cam = { from: [0, 0], t: 1, dur: .8, poi: null, on: 0 };       // camera pan tween (offset from the player), poi = resolved target or null
  const v3 = new THREE.Vector3();
  const norm = (o) => {                                                // -> { steps:[{ who, text, poi }], quiet }
    if (!o) return null; const steps = (Array.isArray(o.steps) && o.steps.length ? o.steps : [{ who: o.who, text: o.text, poi: o.poi }]).map((s) => ({ who: s && s.who === 'pop' ? 'pop' : 'pip', text: String((s && s.text) || '').slice(0, 220), poi: s && s.poi != null ? s.poi : (o.poi != null ? o.poi : null), alt: s && s.alt && s.alt.text ? { who: s.alt.who === 'pop' ? 'pop' : 'pip', text: String(s.alt.text).slice(0, 160) } : null, btn: s && s.btn ? String(s.btn).slice(0, 20) : '' })).filter((s) => s.text).slice(0, 8);
    return steps.length ? { steps, i: 0, quiet: !!o.quiet, key: !!o.key, must: !!o.must, id: o.id || null, t0: performance.now() } : null;
  };

  /* ---- camera + spotlight ---- */
  const setCamTarget = (poi) => { cam.from = [rig.panX, rig.panZ]; cam.t = 0; cam.poi = poi || null; cam.on = 1; };
  const POIH = 3.2;
  const place = () => {                                                // follow the POI on screen with the cutout
    if (!open || !cam.poi) { if (hole.dataset.on) { hole.dataset.on = ''; root.classList.remove('spot'); } return; }
    const p = cam.poi, W = innerWidth, H = innerHeight; rig.cam.updateMatrixWorld(true); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const bx = p.box, X0 = bx ? bx[0] : p.x - .8, X1 = bx ? bx[2] : p.x + .8, Z0 = bx ? bx[1] : p.z - .8, Z1 = bx ? bx[3] : p.z + .8, Y1 = bx ? POIH : 1.8;
    for (let k = 0; k < 8; k++) { v3.set(k & 1 ? X1 : X0, k & 4 ? Y1 : 0, k & 2 ? Z1 : Z0).project(rig.cam); const sx = (v3.x * .5 + .5) * W, sy = (1 - (v3.y * .5 + .5)) * H; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; }
    const pad = 14, w = clamp(x1 - x0 + pad * 2, 96, W * .92), h = clamp(y1 - y0 + pad * 2, 96, H * .6), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    hole.style.width = w + 'px'; hole.style.height = h + 'px'; hole.style.transform = 'translate(' + (cx - w / 2).toFixed(1) + 'px,' + (cy - h / 2).toFixed(1) + 'px)';
    hole.dataset.on = '1'; hole.dataset.cx = cx.toFixed(1); hole.dataset.cy = cy.toFixed(1); hole.dataset.w = w.toFixed(0); hole.dataset.h = h.toFixed(0); root.classList.add('spot');
  };
  /* camera pan tween: runs before rig.update */
  const update = (dt) => {
    if (!cam.on) return;
    cam.t = Math.min(1, cam.t + dt / cam.dur); const u = ease(cam.t);
    const tx = cam.poi ? cam.poi.x - P.x : 0, tz = cam.poi ? cam.poi.z - P.z : 0;
    rig.panX = cam.from[0] + (tx - cam.from[0]) * u; rig.panZ = cam.from[1] + (tz - cam.from[1]) * u;
    if (cam.t >= 1 && !cam.poi && !open) { cam.on = 0; rig.panX = rig.panZ = 0; }
  };
  const post = () => { if (open) place(); };

  /* ---- card ---- */
  const dots = (n, i) => { $dots.innerHTML = ''; if (n < 2) return; for (let k = 0; k < n; k++) { const d = document.createElement('i'); if (k === i) d.className = 'on'; $dots.append(d); } };
  const showStep = () => {
    const s = cur.steps[cur.i], w = WHO[s.who]; $av.textContent = w.e; $av.style.borderColor = w.c; $n.textContent = w.n; $n.style.color = w.c; $t.textContent = s.text; card.dataset.who = s.who;
    $t2.textContent = ''; $t2.hidden = !s.alt; if (s.alt) { const w2 = WHO[s.alt.who], b2 = document.createElement('b'); b2.textContent = w2.n + ' '; b2.style.color = w2.c; b2.className = 'gn'; $t2.append(b2, document.createTextNode(s.alt.text)); }   // an entry card carries two short lines (Pip, then Pop)
    dots(cur.steps.length, cur.i); const last = cur.i >= cur.steps.length - 1; $next.textContent = last ? (s.btn || 'Got it') : 'Next'; $skip.style.display = cur.steps.length > 1 && !last ? '' : 'none';
    let poi = null; if (s.poi != null && !(indoors && indoors())) { try { poi = resolve(s.poi); } catch (e) { poi = null; } }
    setCamTarget(poi); if (!poi) { hole.dataset.on = ''; root.classList.remove('spot'); }
    try { send({ t: 'guidestep', who: s.who, i: cur.i, n: cur.steps.length }); } catch (e) {}
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    setTimeout(() => { try { $next.focus({ preventScroll: true }); } catch (e) {} }, 30);
  };
  const begin = (s) => {
    cur = s; open = true; locked = true; returning = 0; if (onOpen) onOpen(); showStep();
    root.classList.add('on'); card.classList.add('on'); root.setAttribute('aria-hidden', 'false');
  };
  const finish = (skipped) => {
    if (!cur) return; const id = cur.id; cur = null; open = false; root.classList.remove('on', 'spot'); card.classList.remove('on'); root.setAttribute('aria-hidden', 'true'); hole.dataset.on = '';
    setCamTarget(null); returning = 1;                                     // pan back to the player, keep the lock until we are there (<= 0.8 s)
    try { send({ t: 'guidedone', id, skipped: !!skipped }); } catch (e) {}
    const at = performance.now(); const wait = () => { if (open) return; if (cam.t >= 1 || performance.now() - at > 1100) { returning = 0; locked = false; if (cam.t >= 1) { cam.on = 0; rig.panX = rig.panZ = 0; } if (onClose) onClose(); pump(); } else setTimeout(wait, 40); }; setTimeout(wait, 60);
  };
  const next = () => { if (!cur) return; if (cur.i < cur.steps.length - 1) { cur.i++; showStep(); } else finish(false); };
  const skip = () => { if (cur) finish(true); };
  $next.addEventListener('click', next); $skip.addEventListener('click', skip);
  addEventListener('keydown', (e) => { if (!open) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); skip(); } else if (e.key === 'Enter' || e.code === 'Space' || e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); next(); } }, true);
  root.addEventListener('click', (e) => { e.stopPropagation(); });        // the scrim swallows every tap: nothing underneath can be steered (Skip and Esc are the way out)

  /* ---- quiet one-liners (no lock) ---- */
  let qt = 0;
  const sayQuiet = (s) => { if (open) return; const st = s.steps[0], w = WHO[st.who]; quiet.querySelector('.gav').textContent = w.e; quiet.querySelector('.gt').innerHTML = ''; const b = document.createElement('b'); b.textContent = w.n + ' '; b.style.color = w.c; quiet.querySelector('.gt').append(b, document.createTextNode(st.text)); quiet.classList.add('on'); clearTimeout(qt); qt = setTimeout(() => quiet.classList.remove('on'), clamp(2200 + st.text.length * 45, 2600, 5200)); };
  quiet.addEventListener('click', () => { clearTimeout(qt); quiet.classList.remove('on'); });

  /* ---- queue: defer while the story/epic/endings are busy, retry for up to 25 s ---- */
  const isBusy = (q) => { try { return !!busy(q); } catch (e) { return true; } };
  function pump() {
    if (open || returning || !pending.length) return; const now = performance.now(); pending = pending.filter((s) => now - s.t0 < 25000); if (!pending.length) return;
    if (isBusy()) return; begin(pending.shift());
  }
  setInterval(pump, 350);
  const say = (o) => {
    const s = norm(o); if (!s) return false; if (!allowed(s)) return false;
    if (s.quiet) { if (!isBusy(true)) sayQuiet(s); return true; }
    if (cur && cur.id && cur.id === s.id) return true;
    pending.push(s); pump(); return true;
  };

  /* ---- peek (non-locking): camera visits a place, then returns; used by the Places list ---- */
  let pk = null;
  const peek = (ref, hold) => {
    if (open || returning) return; let poi = null; try { poi = resolve(ref); } catch (e) {} if (!poi) return; clearTimeout(pk); setCamTarget(poi); cam.dur = .8;
    pk = setTimeout(() => { if (!open) setCamTarget(null); }, 800 + (hold || 1300));
  };
  /* drop queued guides whose id matches (the game page already showed the entry card, so the town's own welcome would be a second card) */
  const drop = (re) => { pending = pending.filter((s) => !(s.id && re.test(s.id))); if (open && cur && cur.id && re.test(cur.id)) skip(); };   // (round 21) also close an entry card that already opened: the game page's arrival sheet can come later than the town's 5 s welcome timer on a slow device, and two cards at once is the one thing the arrival must never be
  const cancelPeek = () => { clearTimeout(pk); if (!open && !returning && cam.on) cam.on = 0; };    // the player grabbed the camera: let go of it

  return {
    say, peek, drop, setMode(m) { if (m === 'full' || m === 'key' || m === 'off') { mode = m; pending = pending.filter(allowed); if (cur && !allowed(cur)) skip(); quiet.classList.remove('on'); } }, get mode() { return mode; }, cancelPeek, next, skip, update, post,
    get open() { return open; }, get locked() { return locked; }, get frozen() { return open || returning > 0; }, get quietOn() { return quiet.classList.contains('on'); }, get pending() { return pending.length; },
    state() { return { open, locked, returning, poi: !!cam.poi, t: cam.t, hole: hole.dataset.on ? { cx: +hole.dataset.cx, cy: +hole.dataset.cy, w: +hole.dataset.w, h: +hole.dataset.h } : null, step: cur ? cur.i : -1 }; },
  };
}
