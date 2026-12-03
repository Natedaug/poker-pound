/* Card room (town3d, round 12): Pip's lesson board and Table Tells in the 3D town.
   Every casino-kind interior gets (1) a chalkboard with Pip beside it that shows your focus lesson and opens the same lesson sheet as the menu, and (2) up to four seated card players
   (the game page picks the cast from the named regulars). Each player gives off tells (a sip, a ring turned, a grin) as small floating bubbles. Walk up (or tap one), pick Strong / Weak / Bluff,
   and the game page judges it with the SAME ledger as the poker-table version (ct85, PROG.story.tells): XP only, a daily cap shared with the table, trust with named regulars. Wrong reads cost nothing.
   Truth never leaves the game page: the lab only receives the gesture that was shown, then the verdict.
   Protocol (all {pp3d:1,t:'c3d',op}): lab>game peek{rid,sc} | deal{rid,names[]} | call{hid,n,k} | lessons ;  game>lab state{rid,on,cast[],cl,lesson} | hands{rid,hands[]} | res{...}.
   Per-frame cost: a few seated rigs (one pose() each) and at most four sprites. No allocation in frame(). Offline (no game page) the players still sit but give no tells. */
import * as THREE from 'three';
import { makePerson, placePerson, npcColor } from '../actors/people.js';
import { pose } from '../actors/rig.js';
import { on } from '../core/bridge.js';
import { sfx } from './audio.js';

export const FELT = [[.3, .45], [.7, .45], [.5, .75]];          // the three felt tables of a casino-kind room (fractions of w, d); interiors.js builds them from this list
const SEATS = [[0, 3], [1, 4], [2, 3], [0, 2]];                 // [table, chair index]: back-of-table chairs first so faces point at the camera
const CAP = ['strong', 'weak', 'bluff'];
const FALLBACK = [['Wildman', '👴'], ['Dennis', '🤵'], ['Sady', '🤘'], ['Ronnie', '🧔']];
const nowS = () => performance.now() / 1000;

const texC = new Map();
function pillTex(g, s) {                                        // emoji + caption pill, cached by text so repeated tells reuse one canvas
  const key = g + '|' + s; if (texC.has(key)) return texC.get(key);
  const c = document.createElement('canvas'); c.width = 320; c.height = 112; const x = c.getContext('2d');
  x.fillStyle = '#120a22ee'; x.beginPath(); x.roundRect(6, 10, 308, 88, 44); x.fill(); x.strokeStyle = '#e3b23c'; x.lineWidth = 4; x.stroke();
  x.font = '54px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(g, 58, 56);
  x.font = '700 30px system-ui,sans-serif'; x.fillStyle = '#ffe9b0'; x.textAlign = 'left'; let t = String(s || ''); while (t.length > 3 && x.measureText(t).width > 205) t = t.slice(0, -2); x.fillText(t, 98, 57);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; texC.set(key, tx); return tx;
}
function boardTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, x, t }; }
function wrapText(x, text, w) { const out = []; let line = ''; String(text).split(' ').forEach((wd) => { const t = line ? line + ' ' + wd : wd; if (x.measureText(t).width > w && line) { out.push(line); line = wd; } else line = t; }); out.push(line); return out; }

export function createCardRoom({ scene, hud, send, P, SCENE }) {
  const CR = { gameOn: false, on: true, cl: { strong: { label: 'Strong', icon: '💪' }, weak: { label: 'Weak', icon: '😓' }, bluff: { label: 'Bluff', icon: '🎭' } } };
  let A = null;                                                  // the active room record (R.cr), or null outside a card room
  const rooms = new Map();                                       // pid -> R.cr

  /* ---------------- building ---------------- */
  CR.attach = (R, g, S, p) => {
    const cr = { R, pid: p.id, seats: [], cast: null, bd: null, pip: null, lesson: null, spot: [R.x0 + 7.8, R.z0 + 2.05], seated: false };
    const bx = R.x0 + 7.8, bz = R.z0 + .2;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.35, .06), new THREE.MeshLambertMaterial({ color: 0x6b4a2a })); frame.position.set(bx, 2.0, bz - .02); g.add(frame);
    cr.bd = boardTex(); const face = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.19), new THREE.MeshBasicMaterial({ map: cr.bd.t })); face.position.set(bx, 2.0, bz + .03); g.add(face);
    cr.pip = makePerson(scene, '🪙', 'Pip', new THREE.Color(0xe3b23c), 1.0); cr.pip.visible = false; cr.pipPos = [bx, R.z0 + 1.25];
    S.push([bx - .45, R.z0 + .9, .9, .7]);
    R.cr = cr; rooms.set(p.id, cr); drawBoard(cr);
    return cr;
  };
  function drawBoard(cr) {
    const { x, t } = cr.bd, L = cr.lesson; x.fillStyle = '#1f3a2a'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#ffffff22'; x.lineWidth = 6; x.strokeRect(6, 6, 500, 308);
    x.fillStyle = '#f5ebd0'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = '700 34px system-ui,sans-serif'; x.fillText('🎓 Pip’s lessons', 24, 56);
    const para = (txt, y, font) => { x.font = font; wrapText(x, txt, 464).slice(0, 4).forEach((l, i) => x.fillText(l, 24, y + i * 32)); };
    if (!CR.gameOn) para('Open Poker Pound to see your lesson here.', 108, '500 26px system-ui,sans-serif');
    else if (!L) para('Pip is setting up the board…', 108, '500 26px system-ui,sans-serif');
    else if (L.all) { x.font = '700 28px system-ui,sans-serif'; x.fillText('All lessons learned!', 24, 108); para('Pip: Pass them on, or go read the room.', 148, '500 24px system-ui,sans-serif'); }
    else {
      x.font = '700 30px system-ui,sans-serif'; x.fillText((L.icon || '') + ' ' + L.title + (L.done ? ' ✅' : ''), 24, 106);
      x.font = '500 22px system-ui,sans-serif'; x.fillStyle = '#cfe3d5'; x.fillText(L.concept || '', 24, 136);
      x.fillStyle = '#ffffff22'; x.fillRect(24, 154, 464, 16); x.fillStyle = '#e3b23c'; x.fillRect(24, 154, 464 * Math.min(1, (L.have || 0) / Math.max(1, L.need || 1)), 16);
      x.fillStyle = '#f5ebd0'; para('Pip: ' + (L.p || ''), 204, '500 24px system-ui,sans-serif');
    }
    t.needsUpdate = true;
  }
  /* ---------------- seats ---------------- */
  function seatUp(cr, cast) {
    const R = cr.R; cr.seats.forEach((s) => { s.o.removeFromParent(); const k = R.solids.indexOf(s.solid); if (k >= 0) R.solids.splice(k, 1); }); cr.seats = [];
    cast.slice(0, SEATS.length).forEach((m, i) => {
      const [ti, a] = SEATS[i], [fx, fz] = FELT[ti], cx = R.x0 + R.w * fx, cz = R.z0 + R.d * fz, ang = a * 1.25 + .6, sx = cx + Math.cos(ang) * 1.62, sz = cz + Math.sin(ang) * 1.62;
      const o = makePerson(scene, m.em || '🙂', m.n, npcColor(m.n), 1.0); o.visible = A === cr; const u = o.userData;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: pillTex('👀', '…'), transparent: true, depthTest: false })); sp.scale.set(1.5, .525, 1); sp.position.y = u.r * 7.4; sp.renderOrder = 22; sp.visible = false; o.add(sp);
      const solid = [sx - .32, sz - .32, .64, .64]; R.solids.push(solid);
      cr.seats.push({ n: m.n, em: m.em, o, sp, x: sx, z: sz, face: Math.atan2(cx - sx, cz - sz), hid: 0, g: null, last: null, shown: 0, at: null, until: 0, cool: 0, dealing: 0, done: 0, pend: 0, solid });
    });
    cr.cast = cast; cr.seated = true;
  }
  const seatAt = (x, z, r) => { if (!A) return null; let b = null, bd = r; for (const s of A.seats) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; };
  function deal(cr, names) { if (!names.length) return; names.forEach((n) => { const s = cr.seats.find((q) => q.n === n); if (s) s.dealing = 1; }); send({ t: 'c3d', op: 'deal', rid: cr.pid, names }); }

  /* ---------------- messages from the game page ---------------- */
  on('c3d', (d) => {
    if (d.op === 'state') {
      const cr = rooms.get(d.rid); if (!cr) return; CR.gameOn = true; CR.on = d.on !== false; if (d.cl) CR.cl = d.cl;
      cr.lesson = d.lesson || { all: 1 }; drawBoard(cr);
      const names = (d.cast || []).map((m) => m.n).join('|');
      if (!cr.seated || names !== (cr.cast || []).map((m) => m.n).join('|')) seatUp(cr, d.cast || []);
      if (CR.on) deal(cr, cr.seats.filter((s) => !s.hid && !s.dealing).map((s) => s.n));
    } else if (d.op === 'hands') {
      const cr = rooms.get(d.rid); if (!cr) return;
      (d.hands || []).forEach((h) => { const s = cr.seats.find((q) => q.n === h.n); if (!s) return; s.dealing = 0; s.hid = h.hid; s.g = h; s.born = nowS(); s.last = null; s.shown = 0; s.done = 0; s.pend = 0; s.at = nowS() + 2 + Math.random() * 3.5; s.until = 0; s.sp.visible = false; });
    } else if (d.op === 'res') result(d);
  });
  /* ---------------- the prompt (a bottom sheet, 44px+ targets, Esc / tap outside / ✕ to skip) ---------------- */
  let ui = null, cur = null;
  const css = '#c3d{display:none;position:fixed;inset:0;z-index:15;background:#05081a88;align-items:flex-end;justify-content:center;padding-bottom:calc(60px + env(safe-area-inset-bottom))}#c3d.on{display:flex}' +
    '#c3d .sh{width:100%;max-width:480px;background:linear-gradient(#2a1d44,#150e24);border:1px solid #e3b23c88;border-radius:20px;padding:14px;max-height:calc(100% - 12px);overflow-y:auto;margin:0 8px;box-sizing:border-box;color:#f5ebd0;font-family:system-ui,sans-serif;box-shadow:0 -10px 30px #000a;animation:c3up .22s ease-out}@keyframes c3up{from{transform:translateY(40px);opacity:.4}}@media(prefers-reduced-motion:reduce){#c3d .sh{animation:none}}' +
    '#c3d .hd{display:flex;align-items:center;gap:10px}#c3d .hd b{flex:1;font-size:18px}#c3d .hd i{font-style:normal;font-size:30px}#c3d .x{min-width:48px;min-height:48px;border-radius:14px;background:#ffffff1a;color:#f5ebd0;font-size:20px;border:0}' +
    '#c3d .tl{margin:8px 0 4px;font-size:15px;line-height:1.4;min-height:42px}#c3d .ru{font-size:12.5px;opacity:.78;line-height:1.4;margin:2px 0 10px}' +
    '#c3d .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#c3d .gr button{min-height:60px;border-radius:14px;border:1px solid #ffffff33;background:linear-gradient(#ffffff22,#ffffff0d);color:#fff;font-size:14px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px}#c3d .gr button span{font-size:22px}#c3d .gr button:disabled{opacity:.45}' +
    '#c3d .rs{font-size:15px;line-height:1.45;margin:8px 0}#c3d .rs.ok{color:#9ff0b0}#c3d .vo{font-size:13px;opacity:.9;margin:4px 0;line-height:1.4}#c3d .dn{width:100%;min-height:48px;border-radius:14px;background:#e3b23c;color:#111;font-weight:800;font-size:15px;border:0;margin-top:8px}';
  function mkUi() {
    if (ui) return ui; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const el = document.createElement('div'); el.id = 'c3d'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Read the table');
    el.innerHTML = '<div class="sh"><div class="hd"><i id="c3e"></i><b id="c3n"></b><button class="x" id="c3x" aria-label="Close">✕</button></div><div class="tl" id="c3t"></div><div class="ru">Strong = wins the hand · Weak = loses quietly · Bluff = betting air. Optional. A wrong read costs nothing, and it only ever pays XP.</div><div class="gr" id="c3g"></div><div id="c3r"></div></div>';
    document.body.appendChild(el); ui = { el, n: el.querySelector('#c3n'), e: el.querySelector('#c3e'), t: el.querySelector('#c3t'), g: el.querySelector('#c3g'), r: el.querySelector('#c3r') };
    el.addEventListener('click', (ev) => { if (ev.target === el) close(); }); el.querySelector('#c3x').onclick = close;
    CAP.forEach((k) => { const b = document.createElement('button'); b.dataset.k = k; b.onclick = () => guess(k); ui.g.appendChild(b); });
    addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && cur) close(); });
    return ui;
  }
  function paint() {
    if (!cur) return; const s = cur, u = mkUi(); u.n.textContent = 'Read ' + s.n; u.e.textContent = s.em || '🙂';
    u.t.textContent = s.last ? s.last.t : 'Watch a moment. Everybody gives something away…';
    u.g.querySelectorAll('button').forEach((b) => { const k = b.dataset.k, c = CR.cl[k] || { label: k, icon: '' }; b.innerHTML = '<span>' + c.icon + '</span>' + c.label; b.setAttribute('aria-label', c.label + ' read on ' + s.n); b.disabled = !s.last || !!s.done; });
  }
  function open(s) {
    if (!CR.gameOn || !CR.on) { hud.toast(CR.gameOn ? 'Table tells are switched off in Settings' : 'Tells show up when you play from Poker Pound'); return; }
    if (!s.hid || s.done) { hud.toast(s.n + ' is shuffling up. One moment.'); return; }
    cur = s; mkUi().el.classList.add('on'); ui.r.innerHTML = ''; ui.g.style.display = '';
    if (!s.last && s.at != null) s.at = Math.min(s.at, nowS() + .8);        // nothing noticed yet: let the next tell come quickly
    paint(); try { sfx.tock(.4); } catch (e) {}
  }
  function close() { cur = null; if (ui) ui.el.classList.remove('on'); }
  function guess(k) { const s = cur; if (!s || s.done || !s.hid || !s.last) return; s.done = 1; s.pend = 1; ui.g.querySelectorAll('button').forEach((b) => { b.disabled = true; }); send({ t: 'c3d', op: 'call', hid: s.hid, n: s.n, k }); try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} }
  function result(d) {
    let s = null; rooms.forEach((cr) => { const q = cr.seats.find((x) => x.hid === d.hid && x.n === d.n); if (q) s = q; }); if (!s) return;
    s.pend = 0; s.done = 1; s.cool = nowS() + 9;
    const c = CR.cl[d.truth] || { icon: '🃏', label: '' }; s.sp.material.map = pillTex(c.icon, (d.ok ? 'Right! ' : '') + c.label); s.sp.material.needsUpdate = true; s.until = nowS() + 4; s.sp.visible = true; s.sp.material.opacity = 1;
    try { (d.ok ? sfx.ding : sfx.oops)(); } catch (e) {}
    if (cur === s && ui) {
      ui.g.style.display = 'none'; ui.r.innerHTML = '';
      const a = document.createElement('div'); a.className = 'rs' + (d.ok ? ' ok' : ''); a.textContent = (d.ok ? '🎯 Right! ' + (d.xp ? '+' + d.xp + ' XP' : '(daily XP limit reached)') + (d.streak > 1 ? ' · streak ' + d.streak : '') : '🙈 It was ' + String(c.label || d.truth).toLowerCase() + '. Nothing lost.') + (d.reveal ? ' ' + d.reveal : ''); ui.r.appendChild(a);
      if (d.voice) { const v = document.createElement('div'); v.className = 'vo'; v.textContent = d.voice; ui.r.appendChild(v); }
      (d.lines || []).forEach((q) => { const v = document.createElement('div'); v.className = 'vo'; v.textContent = q[0] + ': ' + q[1]; ui.r.appendChild(v); });
      const b = document.createElement('button'); b.className = 'dn'; b.textContent = 'Done'; b.onclick = close; ui.r.appendChild(b);
    } else if (d.xp) hud.toast('🎯 Read ' + d.n + ' right · +' + d.xp + ' XP');
  }
  /* ---------------- room lifecycle, door and tap ---------------- */
  CR.enter = (R) => {
    const cr = R.cr; if (!cr) return; A = cr; cr.pip.visible = true; cr.seats.forEach((s) => { s.o.visible = true; });
    send({ t: 'c3d', op: 'peek', rid: cr.pid, sc: SCENE });
    setTimeout(() => { if (!CR.gameOn && A === cr && !cr.seated) { seatUp(cr, FALLBACK.map((m) => ({ n: m[0], em: m[1] }))); drawBoard(cr); } }, 1800);   // standalone lab: sit them down, no tells
  };
  CR.exit = () => { close(); if (A) { A.pip.visible = false; A.seats.forEach((s) => { s.o.visible = false; s.sp.visible = false; }); } A = null; };
  function lessons() { if (!CR.gameOn) { hud.toast('Lessons open when you play from Poker Pound'); return; } send({ t: 'c3d', op: 'lessons' }); }
  CR.door = () => {
    if (!A) return null; const cr = A; let best = null, bd = 1e9;
    for (const s of cr.seats) { const d = Math.hypot(P.x - s.x, P.z - s.z); if (d < 1.9 && d < bd) { bd = d; best = { label: s.done ? '👀 ' + s.n + ' is shuffling…' : '👀 Read ' + s.n, go: () => open(s) }; } }
    const dp = Math.hypot(P.x - cr.spot[0], P.z - cr.spot[1]); if (dp < 1.6 && dp < bd) best = { label: '🎓 Pip’s lessons', go: lessons };
    return best;
  };
  CR.tap = (x, z) => {
    if (!A) return false; const s = seatAt(x, z, 1.0);
    if (s) { if (Math.hypot(P.x - s.x, P.z - s.z) < 2.6) open(s); else hud.toast('Walk a little closer to read ' + s.n); return true; }
    if (Math.hypot(A.pipPos[0] - x, A.pipPos[1] - z) < 1.1) { if (Math.hypot(P.x - A.pipPos[0], P.z - A.pipPos[1]) < 3) lessons(); else hud.toast('Walk over to Pip’s board for lessons'); return true; }
    return false;
  };
  CR.frame = (t, yaw) => {
    if (!A) return; const cr = A, now = nowS(); placePerson(cr.pip, cr.pipPos[0], cr.pipPos[1], 0, t, 0, yaw);
    for (let i = 0; i < cr.seats.length; i++) {
      const s = cr.seats[i], o = s.o, u = o.userData; pose(u, t, 0, u.ph);
      u.legs[0].rotation.x = u.legs[1].rotation.x = -1.45; u.arms[0].rotation.x = u.arms[1].rotation.x = -1.0; o.position.set(s.x, .26, s.z); o.rotation.y = s.face; u.head.rotation.y = Math.sin(t * .6 + u.ph) * .18;
      if (s.hid && !s.done && s.g && s.at != null && now >= s.at && CR.gameOn && CR.on) {                       // the next tell fires
        s.last = s.g; s.shown++; s.until = now + 2.6; s.at = now + 4.6 + Math.random() * 2.6; s.sp.material.map = pillTex(s.g.g, s.g.s); s.sp.material.needsUpdate = true; s.sp.visible = true; s.sp.material.opacity = 1;
        if (cur === s) paint();
      }
      if (s.until) { if (now > s.until) { s.until = 0; s.sp.visible = false; } else { const k = s.until - now; s.sp.material.opacity = k < .4 ? k / .4 : 1; u.arms[1].rotation.x = -1.9 + Math.sin(t * 9) * .18; } }
      if (s.hid && !s.done && s.born && now - s.born > 80 && cur !== s && CR.gameOn && CR.on) s.done = 1, s.cool = now;                      // an unread hand ends after a while: a fresh deal
      if (s.done && !s.pend && s.cool && now > s.cool) { s.cool = 0; s.hid = 0; s.at = null; s.last = null; s.done = 0; if (CR.gameOn && CR.on) deal(cr, [s.n]); }
    }
  };
  return CR;
}
