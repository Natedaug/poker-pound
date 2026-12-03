/* Shuffleboard (Port Meridian + main menu). Full-screen canvas. Press near the shooter end to place your puck, pull DOWN and release to slide.
   Three dockside opponents (Easy / Normal / Hard), two modes (Quick 3 frames, Classic first to 15). Free, XP only. */
import { FIELD, R, EDGE, GUT, SHOOT_Y, PUCKS, FRAMES, TARGET, MAX_FRAMES, LINES, OPPS, MODES, newFrame, shootPuck, step, moving, scoreFrame, power, botShot, zoneOf } from './engine.js';
import { sfx } from '../audio.js';
import { castOf, rn } from '../../world/cast.js';

const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const $ = (id) => document.getElementById(id);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const KNOCK = ['💥 Knocked off!', '💥 Clean hit!', '💥 Right off the table!'], OOPS = ['Too hard, off the edge!', 'Overshot it!'], THEIRS = ['Ouch, they knocked you off', 'Knocked off the table!'], GOOD = ['Nice slide!', 'Sweet shot!', 'Right in the zone!'];

export function createShuffle({ send, onClose }) {
  OPPS.forEach((o) => { const p = castOf(o.n); if (p && p.look) { o.n = p.name; o.e = p.look.emoji; } else o.n = rn(o.n); });   // r17: opponents are the cast's people (story/cast.json)
  const ov = $('shuf'), cv = $('scv'), g = cv.getContext('2d'), hud = $('shud'), card = $('scard');
  let F = newFrame(), frame = 0, turn = 0, thrown = [0, 0], tot = [0, 0], res = [], open = false, raf = 0, last = 0, drag = null, S = 1, ox = 0, oy = 0, banner = '', bannerT = 0, phase = 'menu', wait = 0, first = 0, over = false, parts = [], shake = 0, flash = 0;
  let oppI = lsGet('pp3d_shuf_opp', 0), modeI = lsGet('pp3d_shuf_mode', 0), stats = { knock: 0, hang: 0, off: 0 }, hung = new Set(), pend = null, slow = 1;
  const opp = () => OPPS[oppI], mode = () => MODES[modeI].id;
  const beat = () => lsGet('pp3d_shuf_beat', []);
  const unlocked = (i) => i === 0 || beat().includes(OPPS[i - 1].id);
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1), w = ov.clientWidth, h = ov.clientHeight - 66 - 34 - 58; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; S = Math.min(w / FIELD.w, h / FIELD.h) * dpr; ox = (cv.width - FIELD.w * S) / 2; oy = (cv.height - FIELD.h * S) / 2; };
  const toField = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return [((e.clientX - r.left) * k - ox) / S, ((e.clientY - r.top) * k - oy) / S]; };
  const say = (t, s = 1.3) => { banner = t; bannerT = s; };
  const target = () => mode() === 'classic' ? TARGET : null;

  /* ---------- HUD ---------- */
  const paint = () => {
    const o = opp();
    hud.innerHTML = '<div class="gt sb"><span class="me">🙂 You <b>' + tot[0] + '</b></span><span class="vs">' + (target() ? 'first to ' + target() : 'frame ' + Math.min(frame + 1, FRAMES) + '/' + FRAMES) + '</span><span class="op"><b>' + tot[1] + '</b> ' + o.n + ' ' + o.e + '</span></div>';
    const n = mode() === 'classic' ? Math.max(res.length + (over ? 0 : 1), 3) : FRAMES;
    card.innerHTML = Array.from({ length: Math.min(n, MAX_FRAMES) }, (_, i) => { const r = res[i]; return '<div class="c ' + (i === frame && !over ? 'cur' : '') + ' ' + (r ? (r.lead === 0 ? 'u' : r.lead === 1 ? 'o' : 'p') : '') + '"><small>F' + (i + 1) + '</small>' + (r ? (r.lead < 0 ? '–' : (r.lead === 0 ? '+' : '−') + r.pts) : '·') + '</div>'; }).join('');
  };

  /* ---------- start + result panels ---------- */
  const paintStart = () => {
    $('sopps').innerHTML = OPPS.map((o, i) => { const ok = unlocked(i); return '<button class="so ' + (i === oppI ? 'sel' : '') + (ok ? '' : ' lock') + '" data-i="' + i + '"><span>' + (ok ? o.e : '🔒') + '</span><div><b>' + o.n + '</b><small>' + (ok ? o.lvl + ' · ' + o.quote : 'Beat ' + OPPS[i - 1].n + ' to unlock') + '</small></div>' + (beat().includes(o.id) ? '<i>✔</i>' : '') + '</button>'; }).join('');
    $('smodes').innerHTML = MODES.map((m, i) => '<button class="sm ' + (i === modeI ? 'sel' : '') + '" data-i="' + i + '"><b>' + m.n + '</b><small>' + m.d + '</small></button>').join('');
    $('sopps').querySelectorAll('button').forEach((b) => b.onclick = () => { const i = +b.dataset.i; if (!unlocked(i)) { sfx.oops(); return; } oppI = i; lsSet('pp3d_shuf_opp', i); sfx.bell(); paintStart(); });
    $('smodes').querySelectorAll('button').forEach((b) => b.onclick = () => { modeI = +b.dataset.i; lsSet('pp3d_shuf_mode', modeI); sfx.bell(); paintStart(); });
    const bw = lsGet('pp3d_shuf_best', 0); $('ssbest').textContent = bw ? 'best winning margin +' + bw : 'no wins yet';
  };

  function finish() {
    over = true; phase = 'done';
    const margin = tot[0] - tot[1], win = margin > 0, tie = margin === 0, o = opp(), firstDay = lsGet('pp3d_shuf_day', '') !== dayKey();
    const firstBeat = win && !beat().includes(o.id); if (firstBeat) lsSet('pp3d_shuf_beat', beat().concat(o.id));
    const base = Math.round((win ? 45 : tie ? 25 : 15) * o.xp), mb = Math.max(0, Math.min(20, margin * 2)), hb = Math.min(9, stats.hang * 3), kb = Math.min(8, stats.knock * 2), rb = firstBeat ? 40 : 0;
    const xp = Math.min(150, Math.round((base + mb + hb + kb) * (firstDay ? 1 : .5)) + rb); lsSet('pp3d_shuf_day', dayKey());
    const bw = lsGet('pp3d_shuf_best', 0); if (win && margin > bw) lsSet('pp3d_shuf_best', margin);
    (win ? sfx.fanfare : tie ? sfx.win : sfx.oops)(); buzz(win ? [60, 40, 60, 40, 120] : 40); flash = win ? 1 : 0;
    send({ t: 'shuffle', xp, you: tot[0], opp: tot[1], oppId: o.id, win, tie, first: firstDay, best: lsGet('pp3d_shuf_best', 0), hangs: stats.hang, knocks: stats.knock });
    const nx = OPPS[oppI + 1], nxOk = win && nx && unlocked(oppI + 1);
    const R_ = $('sres'); R_.classList.add('on');
    R_.innerHTML = '<div class="pp-card" id="srbox"><div id="srt">' + (win ? '🏆 You beat ' + o.n + '!' : tie ? '🤝 A draw with ' + o.n : o.n + ' wins this one') + '</div><div id="srs">' + tot[0] + ' – ' + tot[1] + '</div><div id="srq">“' + (win ? 'Fair play. Same table next time.' : o.quote) + '”<br><small>' + o.n + '</small></div>' +
      '<ul id="srl"><li>Frames played <b>' + res.length + '</b></li><li>Pucks knocked off <b>' + stats.knock + '</b></li><li>Hangs over the edge <b>' + stats.hang + '</b></li>' + (firstBeat ? '<li>🏅 First win over ' + o.n + ' <b>+40</b></li>' : '') + '</ul><div id="srx">+' + xp + ' XP' + (firstDay ? '' : ' <small>(half after the first game today)</small>') + '</div>' +
      '<button class="pp-btn" id="sr1">Rematch ▶</button>' + (nxOk ? '<button class="pp-btn alt" id="sr2">Next: ' + nx.n + ' ' + nx.e + '</button>' : '') + '<button class="pp-btn alt" id="sr3">Change opponent</button></div>';
    $('sr1').onclick = () => newMatch(); if ($('sr2')) $('sr2').onclick = () => { oppI++; lsSet('pp3d_shuf_opp', oppI); newMatch(); };
    $('sr3').onclick = () => { R_.classList.remove('on'); paintStart(); $('sstart').classList.remove('off'); phase = 'menu'; };
  }

  /* ---------- match flow ---------- */
  function newMatch() { $('sres').classList.remove('on'); $('sstart').classList.add('off'); frame = 0; tot = [0, 0]; res = []; over = false; stats = { knock: 0, hang: 0, off: 0 }; first = 0; startFrame(); }
  function startFrame() {
    F = newFrame(); thrown = [0, 0]; turn = 0; hung = new Set(); pend = null; parts = [];
    const prev = res[frame - 1]; first = frame === 0 ? 0 : prev && prev.lead >= 0 ? prev.lead : (first + 1) % 2;   // last frame's scorer slides first, so the other side gets the hammer
    phase = 'idle'; wait = .5; turn = 0; paint(); say('Frame ' + (frame + 1) + ' · ' + (first === 0 ? 'you slide first' : opp().n.split(' ')[0] + ' slides first'), 1.5); sfx.bell();
    nextTurn();
  }
  const nextTurn = () => {
    if (thrown[0] >= PUCKS && thrown[1] >= PUCKS) return endFrame();
    const who = (first + turn) % 2; turn++; paint();
    if (who === 0) { phase = 'you'; if (!lsGet('pp3d_shuf_tut', 0)) say('Press near the bottom, pull DOWN, release', 3); }
    else { phase = 'joy'; wait = .9 + Math.random() * .6; pend = botShot(F, 1, opp()); }
  };
  function endFrame() {
    const r = scoreFrame(F); res[frame] = r; if (r.lead === 0) tot[0] += r.pts; else if (r.lead === 1) tot[1] += r.pts; frame++; paint(); phase = 'frame';
    say(r.lead < 0 ? 'Nobody scores this frame' : (r.lead === 0 ? 'You score ' : opp().n.split(' ')[0] + ' scores ') + r.pts, 2.2);
    send({ t: 'shufres', k: r.lead === 0 ? (r.pts >= 7 ? 'big' : 'win') : r.lead === 1 ? 'lose' : 'none', pts: r.pts });
    if (r.lead === 0) { sfx.win(); flash = .35; } else if (r.lead === 1) sfx.oops();
    const t = target(), done = t ? (tot[0] >= t || tot[1] >= t || frame >= MAX_FRAMES) : frame >= FRAMES;
    wait = done ? 2.2 : 2.4; F._done = done;
  }
  function launch(side, x, vx, vy) { shootPuck(F, side, x, vx, vy); thrown[side]++; phase = 'run'; sfx.putt(Math.min(1, Math.hypot(vx, vy) / 200)); if (side === 0) { buzz(18); lsSet('pp3d_shuf_tut', 1); } paint(); }

  /* ---------- drawing ---------- */
  function puck(p, ghost) {
    const sc = p.fall > 0 ? 1 - p.fall * .8 : 1, a = (p.fall > 0 ? 1 - p.fall : 1) * (ghost ? .55 : 1), c = p.side === 0 ? ['#a8141f', '#e23447', '#ff9aa6'] : ['#173f8a', '#2f78e6', '#9cc4ff'];
    g.globalAlpha = a; g.fillStyle = '#0007'; g.beginPath(); g.ellipse(p.x + 1.1, p.y + 2.2, R * sc, R * .85 * sc, 0, 0, 6.283); g.fill();
    g.fillStyle = c[0]; g.beginPath(); g.arc(p.x, p.y + .9, R * sc, 0, 6.283); g.fill();                  // side wall (puck thickness)
    g.fillStyle = c[1]; g.beginPath(); g.arc(p.x, p.y - .2, R * sc, 0, 6.283); g.fill();
    g.strokeStyle = c[2]; g.lineWidth = .5; g.beginPath(); g.arc(p.x, p.y - .2, R * sc * .72, 0, 6.283); g.stroke();
    g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(p.x - R * .3, p.y - R * .45, R * .45 * sc, R * .22 * sc, -.5, 0, 6.283); g.fill(); g.globalAlpha = 1;
  }
  function rack(side, left) {          // remaining pucks, drawn in the margins beside the table
    const left_ = PUCKS - thrown[side]; const px = left ? ox * .5 : cv.width - ox * .5; if (ox < 26) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffffffaa'; g.font = '800 ' + Math.round(cv.width / 34) + 'px system-ui'; g.textAlign = 'center'; g.fillText(side === 0 ? 'YOU' : opp().n.split(' ')[0].toUpperCase(), px, cv.height - 26 - PUCKS * R * S * 2.6 - 4);
    for (let i = 0; i < PUCKS; i++) { g.save(); g.translate(px, cv.height - 26 - i * R * S * 2.6); g.scale(S, S); const on = i < left_; g.globalAlpha = on ? 1 : .18; puck({ x: 0, y: 0, side, fall: 0 }); g.restore(); }
    g.globalAlpha = 1;
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const sh = shake > 0 ? (Math.random() - .5) * 2.4 * S : 0; g.translate(ox + sh, oy + (shake > 0 ? (Math.random() - .5) * 2.4 * S : 0)); g.scale(S, S);
    const bgG = g.createLinearGradient(0, -oy / S, 0, (cv.height - oy) / S); bgG.addColorStop(0, '#2a1a0c'); bgG.addColorStop(1, '#120a05'); g.fillStyle = bgG; g.fillRect(-ox / S - 4, -oy / S - 4, cv.width / S + 8, cv.height / S + 8);
    g.fillStyle = '#3a2410'; g.fillRect(-3, -3, FIELD.w + 6, FIELD.h + 6);                                   // table frame
    const wood = g.createLinearGradient(0, 0, FIELD.w, 0); wood.addColorStop(0, '#6a3f1c'); wood.addColorStop(.5, '#8a5a2c'); wood.addColorStop(1, '#6a3f1c'); g.fillStyle = wood; g.fillRect(0, 0, FIELD.w, FIELD.h);
    const top = g.createLinearGradient(0, EDGE, 0, FIELD.h); top.addColorStop(0, '#e2b878'); top.addColorStop(.6, '#cf9c58'); top.addColorStop(1, '#b8823f'); g.fillStyle = top; g.fillRect(GUT, EDGE - 4, FIELD.w - 2 * GUT, FIELD.h - EDGE + 4);
    g.fillStyle = '#ffffff1c'; for (let y = EDGE; y < FIELD.h; y += 10) g.fillRect(GUT, y, FIELD.w - 2 * GUT, 4);   // plank sheen
    g.fillStyle = '#ffffff30'; for (let i = 0; i < 40; i++) g.fillRect(GUT + (i * 53) % (FIELD.w - 2 * GUT), EDGE + (i * 97) % (FIELD.h - EDGE), .8, .8);   // wax glints
    ZONES_DRAW(); g.fillStyle = '#1a0d04'; g.fillRect(GUT - 3, EDGE - 4, 3, FIELD.h - EDGE + 4); g.fillRect(FIELD.w - GUT, EDGE - 4, 3, FIELD.h - EDGE + 4);   // gutters
    g.fillStyle = '#0a0602'; g.fillRect(GUT, 0, FIELD.w - 2 * GUT, EDGE - 4);
    g.fillStyle = '#ffffff22'; g.fillRect(GUT, SHOOT_Y + 8, FIELD.w - 2 * GUT, 1.2);
    F.pucks.forEach((p) => puck(p));
    // opponent lining up
    if (phase === 'joy' && pend) { puck({ x: pend.x, y: SHOOT_Y, side: 1, fall: 0 }, true); g.fillStyle = '#9cc4ffcc'; g.font = '800 5px system-ui'; g.textAlign = 'center'; g.fillText(opp().n.split(' ')[0] + ' is lining up…', FIELD.w / 2, SHOOT_Y + 22); }
    // your aim
    if (phase === 'you') {
      if (drag) {
        const dx = drag.x - drag.sx, dy = drag.y - drag.sy, l = Math.hypot(dx, dy) || 1, p = Math.min(1, l / 40), px = drag.px;
        if (l > 3 && dy > 0) {
          const C = { pucks: F.pucks.map((q) => ({ ...q })), gone: [], t: F.t }, me = shootPuck(C, 0, px, -dx / l * power(l), -dy / l * power(l)); const pts = [];
          for (let i = 0; i < 100 && me.fall === 0 && Math.hypot(me.vx, me.vy) > 3; i++) { step(C, 1 / 40); pts.push([me.x, me.y]); }
          pts.forEach((q, n) => { if (n % 3) return; g.fillStyle = 'rgba(255,255,255,' + Math.max(.15, .9 - n / pts.length * .7) + ')'; g.beginPath(); g.arc(q[0], q[1], .8, 0, 6.283); g.fill(); });
          const q = pts[pts.length - 1]; if (q) { g.strokeStyle = '#fff'; g.lineWidth = .7; g.setLineDash([1.4, 1.4]); g.beginPath(); g.arc(q[0], q[1], R, 0, 6.283); g.stroke(); g.setLineDash([]); const z = zoneOf(q[1]); if (z) { g.fillStyle = '#fff'; g.font = '800 6px system-ui'; g.textAlign = 'center'; g.fillText('+' + z, q[0], q[1] + 2); } }
          const col = p < .45 ? '#7aff9a' : p < .8 ? '#ffd24a' : '#ff6a4a'; g.fillStyle = '#0008'; g.fillRect(GUT, FIELD.h - 9, FIELD.w - 2 * GUT, 4); g.fillStyle = col; g.fillRect(GUT, FIELD.h - 9, (FIELD.w - 2 * GUT) * p, 4);
        }
        puck({ x: px, y: SHOOT_Y, side: 0, fall: 0 });
      } else { const k = (Math.sin(performance.now() / 250) + 1) / 2; puck({ x: FIELD.w / 2, y: SHOOT_Y, side: 0, fall: 0 }, true); g.strokeStyle = 'rgba(255,255,255,' + (.3 + k * .5) + ')'; g.lineWidth = .9; g.beginPath(); g.arc(FIELD.w / 2, SHOOT_Y, R + 2 + k * 2, 0, 6.283); g.stroke(); }
    }
    parts.forEach((p) => { g.fillStyle = p.c; g.globalAlpha = Math.max(0, p.l); g.fillRect(p.x, p.y, 1.5, 1.5); }); g.globalAlpha = 1;
    rack(0, true); rack(1, false);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (phase === 'you' && !drag && bannerT <= 0) { g.fillStyle = '#ffd978'; g.font = '800 ' + Math.round(cv.width / 24) + 'px system-ui'; g.textAlign = 'center'; g.fillText('Your turn', cv.width / 2, cv.height * .07); }
    if (flash > 0) { g.fillStyle = 'rgba(255,240,170,' + flash * .4 + ')'; g.fillRect(0, 0, cv.width, cv.height); flash = Math.max(0, flash - .03); }
    if (bannerT > 0) { g.fillStyle = '#0b1026dd'; const w = Math.min(cv.width - 30, 640), x = (cv.width - w) / 2, y = cv.height * .1; g.beginPath(); g.roundRect(x, y, w, 56, 16); g.fill(); g.fillStyle = '#ffd978'; g.font = '800 ' + Math.round(cv.width / 22) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(banner, cv.width / 2, y + 29); g.textBaseline = 'alphabetic'; }
  }
  function ZONES_DRAW() {              // painted scoring zones
    const bands = [[EDGE, EDGE + 5, '#ffd24a55', '4'], [EDGE + 5, 38, '#e2384a44', '3'], [38, 58, '#3a7be244', '2'], [58, 78, '#3fb36a44', '1']];
    bands.forEach(([a, b, c, t]) => { g.fillStyle = c; g.fillRect(GUT, a, FIELD.w - 2 * GUT, b - a); g.fillStyle = '#4a240e99'; g.font = '900 ' + (t === '4' ? 6 : 10) + 'px system-ui'; g.textAlign = 'center'; g.fillText(t, FIELD.w / 2, (a + b) / 2 + (t === '4' ? 2 : 3.5)); });
    g.strokeStyle = '#8a1f1f'; g.lineWidth = 1; LINES.forEach((y) => { g.beginPath(); g.moveTo(GUT, y); g.lineTo(FIELD.w - GUT, y); g.stroke(); });
  }

  /* ---------- loop ---------- */
  function spark(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 15 + Math.random() * 50; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: .7 + Math.random() * .4, c: cols[i % cols.length] }); } }
  function loop(now) {
    if (!open) return; raf = requestAnimationFrame(loop); const dtR = Math.min(.05, (now - last) / 1000 || .016); last = now; bannerT -= dtR; shake = Math.max(0, shake - dtR);
    // slow motion when a fast puck is about to drop off the far edge
    slow = F.pucks.some((p) => p.fall === 0 && p.y < EDGE + 20 && p.vy < -25 && Math.abs(p.x - FIELD.w / 2) < 22) ? .4 : 1; const dt = dtR * slow;
    F.fell = null; const ev = step(F, dt);
    if (ev.includes('tock') && !F._tk) { sfx.tock(.7); F._tk = .08; if (F.hitAt) spark(F.hitAt[0], F.hitAt[1], 6, ['#fff', '#ffd24a']); }
    if (ev.includes('bash')) { sfx.tock(1); sfx.putt(1); shake = .22; buzz(25); if (F.hitAt) spark(F.hitAt[0], F.hitAt[1], 16, ['#fff', '#ffd24a', '#ff9a40']); }
    if (F._tk) F._tk = Math.max(0, F._tk - dt);
    if (ev.includes('fall') && F.fell) {
      sfx.splash(); const f = F.fell;
      if (f.side === 1 && f.by === 0) { stats.knock++; say(pick(KNOCK), 1.2); shake = .2; } else if (f.side === 0 && f.by === 1) say(pick(THEIRS), 1.2); else if (f.side === 0) { stats.off++; say(pick(OOPS), 1.1); } else say(opp().n.split(' ')[0] + ' went too far', 1.1);
    }
    for (const p of parts) { p.x += p.vx * dtR; p.y += p.vy * dtR; p.vy += 90 * dtR; p.l -= dtR; } parts = parts.filter((p) => p.l > 0);
    if (phase === 'run' && !moving(F)) {
      phase = 'idle'; wait = .55;
      F.pucks.forEach((p) => { if (p.fall === 0 && p.y >= EDGE && p.y < EDGE + 5 && !hung.has(p.id)) { hung.add(p.id); if (p.side === 0) stats.hang++; say(p.side === 0 ? '🎯 Hanging over the edge · 4!' : '😬 ' + opp().n.split(' ')[0] + ' is hanging over the edge', 1.4); sfx.cup(); spark(p.x, EDGE, 26, ['#ffd24a', '#fff', '#ff7ab8']); flash = .2; } });
      const last_ = F.pucks[F.pucks.length - 1]; if (last_ && last_.side === 0 && last_.fall === 0 && zoneOf(last_.y) >= 2 && !hung.has(last_.id) && bannerT <= 0) say(pick(GOOD), .9);
    }
    if (phase === 'idle') { wait -= dtR; if (wait <= 0) nextTurn(); }
    else if (phase === 'joy') { wait -= dtR; if (wait <= 0 && pend) { const s = pend; pend = null; launch(1, s.x, s.vx, s.vy); } }
    else if (phase === 'frame') { wait -= dtR; if (wait <= 0) { if (F._done) finish(); else startFrame(); } }
    draw();
  }

  /* ---------- input: press near the shooter end to place the puck, pull DOWN to aim, release to slide ---------- */
  const down = (e) => { if (phase !== 'you' || over) return; e.preventDefault(); const [x, y] = toField(e); drag = { sx: x, sy: y, x, y, px: Math.max(GUT + R + 1, Math.min(FIELD.w - GUT - R - 1, y > SHOOT_Y - 40 ? x : FIELD.w / 2)) }; cv.setPointerCapture(e.pointerId); };
  const move = (e) => { if (!drag) return; const [x, y] = toField(e); drag.x = x; drag.y = y; };
  const up = () => { if (!drag) return; const dx = drag.x - drag.sx, dy = drag.y - drag.sy, l = Math.hypot(dx, dy), px = drag.px; drag = null; if (l < 5 || dy <= 0) { say('Pull DOWN, then let go', 1.2); return; } launch(0, px, -dx / l * power(l), -dy / l * power(l)); bannerT = 0; };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
  $('stee').onclick = () => newMatch();
  $('sx').onclick = () => api.close();
  addEventListener('resize', () => { if (open) fit(); });
  const api = {
    isOpen: () => open,
    open() { if (open) return; open = true; ov.classList.add('on'); fit(); frame = 0; tot = [0, 0]; res = []; over = false; F = newFrame(); phase = 'menu'; $('sres').classList.remove('on'); $('sstart').classList.remove('off'); paintStart(); paint(); last = performance.now(); raf = requestAnimationFrame(loop); },
    close() { open = false; cancelAnimationFrame(raf); ov.classList.remove('on'); onClose && onClose(); },
  };
  return api;
}
