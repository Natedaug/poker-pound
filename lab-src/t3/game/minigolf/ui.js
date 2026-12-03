/* Mini golf screen: a full-screen canvas overlay. Drag back from anywhere to aim, release to putt (slingshot). Mobile first. */
import { HOLES, PAR_TOTAL } from './courses.js';
import { createHole, shoot, step, verdict, bladeEnds, BALL_R, CUP_R, FIELD } from './engine.js';
import { sfx } from '../audio.js';

const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

export function createGolf({ send, toast, onClose }) {
  const ov = document.getElementById('golf'), cv = document.getElementById('gcv'), g = cv.getContext('2d'), hud = document.getElementById('ghud');
  let parts = [], trail = [], hole = 0, H = null, total = 0, scores = [], open = false, raf = 0, last = 0, drag = null, S = 1, ox = 0, oy = 0, banner = '', bannerT = 0, flash = 0;
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  const power = (l) => { const p = Math.min(1, l / 42); return 22 + 190 * p * p; };
  /* ghost shot: runs the real physics on a copy so the dotted path is honest (bounces, bumpers, sand, even the water) */
  const preview = (dx, dy, l) => {
    const C = { def: H.def, ball: { x: H.ball.x, y: H.ball.y, vx: -dx / l * power(l), vy: -dy / l * power(l) }, last: { ...H.last }, strokes: 0, sunk: false, sink: 0, moving: true, t: H.t, msg: '' }, pts = [];
    for (let i = 0; i < 70 && C.moving && !C.sunk; i++) { const ev = step(C, 1 / 40); pts.push([C.ball.x, C.ball.y]); if (ev.includes('splash') || ev.includes('sunk')) { pts.end = ev[0]; break; } }
    return pts;
  };
  const best = () => lsGet('pp3d_golf_best', 0);
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1), w = ov.clientWidth, h = ov.clientHeight - 66 - 34 - 58; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; S = Math.min(w / FIELD.w, h / FIELD.h) * dpr; ox = (cv.width - FIELD.w * S) / 2; oy = (cv.height - FIELD.h * S) / 2; };
  const toField = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return [((e.clientX - r.left) * k - ox) / S, ((e.clientY - r.top) * k - oy) / S]; };
  const card = document.getElementById('gcard');
  const paintHud = () => {
    hud.innerHTML = '<div class="gt"><b>Hole ' + (hole + 1) + '/' + HOLES.length + '</b> · ' + HOLES[hole].name + ' · Par ' + HOLES[hole].par + ' · Strokes <b>' + (H ? H.strokes : 0) + '</b> · Total ' + total + '</div>';
    card.innerHTML = HOLES.map((h, i) => { const s = scores[i]; const cl = i === hole ? 'cur' : ''; const k = s == null ? '' : s < h.par ? 'u' : s === h.par ? 'p' : 'o'; return '<div class="c ' + cl + ' ' + k + '"><small>' + (i + 1) + '</small>' + (s == null ? h.par : s) + '</div>'; }).join('');
  };
  function load(i) { hole = i; trail = []; parts = []; H = createHole(HOLES[i]); drag = null; banner = HOLES[i].name + ' · Par ' + HOLES[i].par; bannerT = 1.6; paintHud(); }
  function finishCourse() {
    const strokes = total, diff = strokes - PAR_TOTAL, first = lsGet('pp3d_golf_day', '') !== dayKey();
    const xp = Math.max(10, Math.min(120, 40 + (-diff) * 6)) * (first ? 1 : .5) | 0; lsSet('pp3d_golf_day', dayKey());
    const nb = !best() || strokes < best(); if (nb) lsSet('pp3d_golf_best', strokes);
    sfx.win(); banner = '🏆 Course complete: ' + strokes + ' (' + (diff > 0 ? '+' : '') + diff + ') · +' + xp + ' XP'; bannerT = 99; paintHud();
    send({ t: 'golf', xp, strokes, par: PAR_TOTAL, best: Math.min(strokes, best() || strokes), first });
    document.getElementById('gnext').textContent = 'Play again'; document.getElementById('gnext').style.display = 'block';
  }
  const retry = () => { if (!H || H.moving || H.sunk) return; H.ball.x = H.last.x; H.ball.y = H.last.y; H.ball.vx = H.ball.vy = 0; if (H.strokes > 0) { H.strokes++; banner = '↩ Back to your last spot · +1 stroke'; } else { banner = 'Ball is on the tee'; } bannerT = 1.4; sfx.bell(); paintHud(); };
  const next = () => { document.getElementById('gnext').style.display = 'none'; if (hole + 1 >= HOLES.length && H && H.sunk) { total = 0; scores = []; load(0); return; } if (H && H.sunk) { load(hole + 1); } };
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(ox, oy); g.scale(S, S);
    const d = H.def, M = FIELD.m;
    g.fillStyle = '#0d2a1c'; g.fillRect(-ox / S, -oy / S, cv.width / S, cv.height / S);
    g.fillStyle = '#3e9b55'; g.fillRect(M - 2, M - 2, FIELD.w - 2 * M + 4, FIELD.h - 2 * M + 4);
    g.fillStyle = '#46a85e'; for (let y = M; y < FIELD.h - M; y += 16) g.fillRect(M, y, FIELD.w - 2 * M, 8);     // mown stripes
    d.sand.forEach((r) => { g.fillStyle = '#e8d49a'; g.fillRect(r.x, r.y, r.w, r.h); g.fillStyle = '#d9c07a'; for (let i = 0; i < 18; i++) g.fillRect(r.x + (i * 37 % r.w), r.y + (i * 53 % r.h), 1.2, 1.2); });
    d.water.forEach((r) => { g.fillStyle = '#2a7bd0'; g.fillRect(r.x, r.y, r.w, r.h); g.fillStyle = '#ffffff55'; for (let i = 0; i < 6; i++) g.fillRect(r.x + 3 + (i * 7 + H.t * 6) % (r.w - 6), r.y + 4 + i * (r.h / 6), 5, 1); });
    g.fillStyle = '#7a4a22'; g.strokeStyle = '#3a220e'; g.lineWidth = .8;
    [[0, 0, FIELD.w, M - 2], [0, FIELD.h - M + 2, FIELD.w, M - 2], [0, 0, M - 2, FIELD.h], [FIELD.w - M + 2, 0, M - 2, FIELD.h]].forEach(([x, y, w, h]) => { g.fillRect(x, y, w, h); });
    d.walls.forEach((r) => { g.fillStyle = '#a8673a'; g.fillRect(r.x, r.y, r.w, r.h); g.strokeRect(r.x, r.y, r.w, r.h); });
    d.bumpers.forEach((c) => { g.fillStyle = '#e23b6a'; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 6.283); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(c.x, c.y, c.r * .55, 0, 6.283); g.fill(); });
    d.blades.forEach((bl) => { const [x1, y1, x2, y2] = bladeEnds(bl, H.t); g.strokeStyle = '#f5ebd0'; g.lineWidth = bl.w * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.fillStyle = '#c23b3b'; g.beginPath(); g.arc(bl.cx, bl.cy, 3.4, 0, 6.283); g.fill(); });
    // cup + flag
    g.fillStyle = '#05080a'; g.beginPath(); g.arc(d.cup[0], d.cup[1], CUP_R, 0, 6.283); g.fill();
    g.strokeStyle = '#f5f5f5'; g.lineWidth = .9; g.beginPath(); g.moveTo(d.cup[0], d.cup[1]); g.lineTo(d.cup[0], d.cup[1] - 15); g.stroke(); g.fillStyle = '#ff3b5c'; g.beginPath(); g.moveTo(d.cup[0], d.cup[1] - 15); g.lineTo(d.cup[0] + 9, d.cup[1] - 11.5); g.lineTo(d.cup[0], d.cup[1] - 8); g.fill();
    // tee mat
    g.fillStyle = '#2d7a43'; g.beginPath(); g.arc(d.tee[0], d.tee[1], 6, 0, 6.283); g.fill();
    // aim: ghost path from the real physics + coloured power meter
    const b = H.ball; if (!drag && !H.moving && !H.sunk) { const k = (Math.sin(H.t * 4) + 1) / 2; g.strokeStyle = 'rgba(255,255,255,' + (.25 + k * .5) + ')'; g.lineWidth = .9; g.beginPath(); g.arc(b.x, b.y, BALL_R + 2 + k * 2.2, 0, 6.283); g.stroke(); }
    if (drag && !H.moving && !H.sunk) {
      const dx = drag.x - b.x, dy = drag.y - b.y, l = Math.hypot(dx, dy) || 1, p = Math.min(1, l / 42);
      if (l > 3) { const pts = preview(dx, dy, l); pts.forEach((q, n) => { if (n % 2) return; g.fillStyle = 'rgba(255,255,255,' + Math.max(.12, .9 - n / pts.length * .75) + ')'; g.beginPath(); g.arc(q[0], q[1], .75, 0, 6.283); g.fill(); }); if (pts.end === 'splash') { const q = pts[pts.length - 1]; g.fillStyle = '#6fd0ff'; g.font = '700 5px system-ui'; g.textAlign = 'center'; g.fillText('💦', q[0], q[1] - 3); } if (pts.end === 'sunk') { const q = pts[pts.length - 1]; g.font = '700 5px system-ui'; g.textAlign = 'center'; g.fillText('🎯', q[0], q[1] - 3); } }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .8; g.setLineDash([1.6, 2.2]); g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + dx * .9, b.y + dy * .9); g.stroke(); g.setLineDash([]);
      const col = p < .45 ? '#7aff9a' : p < .8 ? '#ffd24a' : '#ff6a4a'; g.fillStyle = '#0008'; g.fillRect(8, FIELD.h - 13, FIELD.w - 16, 5); g.fillStyle = col; g.fillRect(8, FIELD.h - 13, (FIELD.w - 16) * p, 5);
      g.fillStyle = '#fff'; g.font = '800 4.4px system-ui'; g.textAlign = 'center'; g.fillText(Math.round(p * 100) + '% power', FIELD.w / 2, FIELD.h - 15);
    }
    // trail + sink sparkles
    trail.forEach((p, i) => { g.fillStyle = 'rgba(255,255,255,' + (i / trail.length * .35) + ')'; g.beginPath(); g.arc(p[0], p[1], BALL_R * .7, 0, 6.283); g.fill(); });
    parts.forEach((p) => { g.fillStyle = p.c; g.globalAlpha = Math.max(0, p.l); g.fillRect(p.x, p.y, 1.6, 1.6); }); g.globalAlpha = 1;
    // ball
    const sc = H.sunk ? 1 - H.sink * .85 : 1; g.fillStyle = '#0006'; g.beginPath(); g.ellipse(b.x + .6, b.y + 1, BALL_R * sc, BALL_R * .75 * sc, 0, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y - .3, BALL_R * sc, 0, 6.283); g.fill();
    if (flash > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(255,240,170,' + flash * .45 + ')'; g.fillRect(0, 0, cv.width, cv.height); flash = Math.max(0, flash - .03); }
    if (bannerT > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b1026dd'; const w = Math.min(cv.width - 30, 640), x = (cv.width - w) / 2, y = cv.height * .12; g.beginPath(); g.roundRect(x, y, w, 64, 18); g.fill(); g.fillStyle = '#ffd978'; g.font = '800 ' + Math.round(cv.width / 20) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(banner, cv.width / 2, y + 33); }
  }
  function loop(now) {
    if (!open) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; bannerT -= dt;
    const ev = step(H, dt);
    if (H.moving) { trail.push([H.ball.x, H.ball.y]); if (trail.length > 14) trail.shift(); } else if (trail.length) trail.shift();
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.l -= dt * .9; } parts = parts.filter((p) => p.l > 0);
    if (ev.includes('hit') && !H._tick) { sfx.tock(Math.min(1, Math.hypot(H.ball.vx, H.ball.vy) / 160)); H._tick = .09; } if (H._tick) H._tick = Math.max(0, H._tick - dt);
    if (ev.includes('splash')) { sfx.splash(); buzz([40, 30, 40]); banner = H.msg; bannerT = 1.4; paintHud(); send({ t: 'golfres', k: 'splash', n: H.strokes, par: H.def.par }); }
    if (ev.includes('sunk')) {
      const big = H.strokes === 1 || H.strokes <= H.def.par - 2; flash = big ? 1 : .35; sfx.cup(); buzz(big ? [60, 40, 60, 40, 120] : 50);
      for (let i = 0; i < (big ? 130 : 46); i++) { const a = Math.random() * 6.283, s = 20 + Math.random() * 60; parts.push({ x: H.def.cup[0], y: H.def.cup[1], vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, l: 1, c: ['#ffd24a', '#ff7ab8', '#6fe0ff', '#b6ff6a', '#fff'][i % 5] }); }
      const v = verdict(H.strokes, H.def.par); total += H.strokes; scores[hole] = H.strokes; (big ? sfx.fanfare : sfx.win)(); send({ t: 'golfres', k: H.strokes === 1 ? 'ace' : H.strokes <= H.def.par - 2 ? 'eagle' : H.strokes === H.def.par - 1 ? 'birdie' : H.strokes === H.def.par ? 'par' : H.strokes === H.def.par + 1 ? 'bogey' : 'double', n: H.strokes, par: H.def.par }); banner = v + ' · ' + H.strokes + ' stroke' + (H.strokes > 1 ? 's' : ''); bannerT = 99; paintHud();
      if (hole + 1 >= HOLES.length) finishCourse(); else { const n = document.getElementById('gnext'); n.textContent = 'Next hole ▶'; n.style.display = 'block'; }
    }
    draw();
  }
  const down = (e) => { if (!H || H.moving || H.sunk || !document.getElementById('gstart').classList.contains('off')) return; e.preventDefault(); const [x, y] = toField(e); drag = { x, y }; cv.setPointerCapture(e.pointerId); };
  const move = (e) => { if (!drag) return; const [x, y] = toField(e); drag.x = x; drag.y = y; };
  const up = (e) => { if (!drag) return; const b = H.ball, dx = drag.x - b.x, dy = drag.y - b.y, l = Math.hypot(dx, dy); drag = null; if (l < 4) return; const p = Math.min(1, l / 42); shoot(H, -dx, -dy, power(l)); sfx.putt(p); buzz(18); paintHud(); bannerT = 0; };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
  document.getElementById('gtee').onclick = () => { document.getElementById('gstart').classList.add('off'); bannerT = 1.6; sfx.bell(); };
  document.getElementById('gnext').onclick = next; const rt = document.getElementById('gretry'); if (rt) rt.onclick = retry; document.getElementById('gx').onclick = () => api.close();
  addEventListener('resize', () => { if (open) fit(); });
  const api = {
    isOpen: () => open,
    open() { if (open) return; open = true; ov.classList.add('on'); fit(); total = 0; scores = []; document.getElementById('gnext').style.display = 'none'; load(0); document.getElementById('gspar').textContent = PAR_TOTAL; document.getElementById('gsbest').textContent = best() ? 'your best ' + best() : 'no score yet'; document.getElementById('gstart').classList.remove('off'); last = performance.now(); raf = requestAnimationFrame(loop); },
    close() { open = false; cancelAnimationFrame(raf); ov.classList.remove('on'); onClose && onClose(); },
  };
  return api;
}
