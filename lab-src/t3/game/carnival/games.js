/* The midway games (the last two, Skee-Ball and Fortune Teller, live in games2.js). Each make(ctx) returns { init(W,H), update(dt), draw(g,W,H), down(x,y), done(), score(), hud() }.
   To add a game: push another { id, e, n, d, help, unit, xpRate, xpMax, make } entry to GAMES. */
import { EXTRA_GAMES } from './games2.js';
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const bg = (g, W, H, c0, c1) => { const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, c0); k.addColorStop(1, c1); g.fillStyle = k; g.fillRect(0, 0, W, H); };
const emo = (g, s, x, y, px, a = 1) => { g.save(); g.globalAlpha = a; g.font = px + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
const txt = (g, s, x, y, px, col = '#fff', al = 'center') => { g.fillStyle = col; g.font = '700 ' + px + 'px system-ui,sans-serif'; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const bunting = (g, W, t) => { for (let i = 0; i < 12; i++) { g.fillStyle = ['#ff5a8a', '#ffd24a', '#40d0ff', '#9a6bff'][i % 4]; const x = i * W / 11; g.beginPath(); g.moveTo(x - 14, 0); g.lineTo(x + 14, 0); g.lineTo(x, 26 + Math.sin(t * 2 + i) * 3); g.fill(); } };

/* ---------- Ring Toss: two taps (aim across, then distance). Bottles further away score more. ---------- */
function ringToss({ sfx, buzz }) {
  let W, H, t = 0, phase = 'x', ax = 0, ay = 0, rings = 6, sc = 0, fly = null, bottles = [], pops = [], wait = 0;
  return {
    init(w, h) { W = w; H = h; bottles = [[.2, .62, 10], [.5, .62, 10], [.8, .62, 10], [.35, .4, 25], [.65, .4, 25], [.5, .22, 50]].map(([x, y, v]) => ({ x: x * W, y: y * H, v, hit: 0 })); },
    update(dt) {
      t += dt; wait -= dt;
      if (phase === 'x') ax = W * (.5 + .46 * Math.sin(t * 2.1 * (1 + (6 - rings) * .08)));
      if (phase === 'y') ay = H * (.5 - .36 * Math.sin(t * 2.6 * (1 + (6 - rings) * .08)));
      if (fly) { fly.t += dt * 1.6; if (fly.t >= 1) { const b = bottles.find((o) => !o.hit && Math.hypot(o.x - fly.x, o.y - fly.y) < 26); if (b) { b.hit = 1; sc += b.v; pops.push({ x: b.x, y: b.y, s: '+' + b.v, a: 1 }); sfx.win(); buzz(30); } else { sfx.tock(.2); pops.push({ x: fly.x, y: fly.y, s: 'miss', a: 1 }); } fly = null; wait = .5; if (rings === 0) { phase = 'end'; wait = .8; } else phase = 'x'; } }
      pops.forEach((p) => { p.a -= dt; p.y -= 30 * dt; }); pops = pops.filter((p) => p.a > 0);
    },
    draw(g) {
      bg(g, W, H, '#3a1070', '#c43a8a'); bunting(g, W, t);
      g.fillStyle = '#6b3a1a'; g.fillRect(0, H * .75, W, H * .25); g.fillStyle = '#8a4e22'; g.fillRect(0, H * .75, W, 6);
      for (const b of bottles) { emo(g, b.hit ? '🍾' : '🍾', b.x, b.y, 44, b.hit ? .35 : 1); txt(g, b.v, b.x, b.y + 32, 13, '#ffd24a'); if (b.hit) emo(g, '⭕', b.x, b.y + 6, 34); }
      if (phase === 'x' || phase === 'y') { const x = ax, y = phase === 'x' ? H * .5 : ay; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke(); if (phase === 'y') { g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.setLineDash([]); } else { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } }
      if (fly) { const k = fly.t, x = W / 2 + (fly.x - W / 2) * k, y = H * .92 + (fly.y - H * .92) * k - Math.sin(k * Math.PI) * 90; emo(g, '⭕', x, y, 40 - k * 14); }
      for (const p of pops) txt(g, p.s, p.x, p.y, 20, '#ffe08a');
      for (let i = 0; i < rings; i++) emo(g, '⭕', 24 + i * 34, H - 26, 28);
      txt(g, phase === 'x' ? 'Tap to lock aim' : phase === 'y' ? 'Tap to set distance' : '', W / 2, H * .88, 15, '#fff');
    },
    down() { if (wait > 0) return; if (phase === 'x') { phase = 'y'; sfx.tock(.5); } else if (phase === 'y') { rings--; fly = { x: ax, y: ay, t: 0 }; phase = 'fly'; sfx.tock(.8); } },
    done() { return phase === 'end' && wait <= 0; }, score: () => sc, hud: () => sc + ' pts',
  };
}

/* ---------- Whack-a-Mole: 3x3 holes, 25 seconds, decoy hats cost points ---------- */
function whack({ sfx, buzz }) {
  let W, H, left = 25, holes = [], sc = 0, spawn = 0, pops = [], fin = 0;
  const cell = () => { const s = Math.min(W / 3.3, H / 3.9); return { s, x0: W / 2 - s * 1.5, y0: H / 2 - s * 1.5 + 6 }; };
  return {
    init(w, h) { W = w; H = h; holes = Array.from({ length: 9 }, () => ({ up: 0, kind: 0, hit: 0 })); },
    update(dt) {
      left -= dt; if (left <= 0) { left = 0; fin += dt; }
      spawn -= dt; if (left > 0 && spawn <= 0) { const free = holes.filter((h) => !h.up); if (free.length) { const h = free[(Math.random() * free.length) | 0]; h.up = rnd(.7, 1.25) * (left > 12 ? 1 : .75); h.kind = Math.random() < .2 ? 1 : 0; h.hit = 0; } spawn = rnd(.25, .6) * (left > 12 ? 1 : .7); }
      holes.forEach((h) => { if (h.up > 0) { h.up -= dt; if (h.up < 0) h.up = 0; } }); pops.forEach((p) => { p.a -= dt; p.y -= 40 * dt; }); pops = pops.filter((p) => p.a > 0);
    },
    draw(g) {
      bg(g, W, H, '#1d5a2a', '#3a9a3a'); const { s, x0, y0 } = cell();
      holes.forEach((h, i) => { const cx = x0 + (i % 3 + .5) * s, cy = y0 + (((i / 3) | 0) + .5) * s; g.fillStyle = '#3a2410'; g.beginPath(); g.ellipse(cx, cy + s * .18, s * .36, s * .16, 0, 0, 7); g.fill(); if (h.up > 0) { const k = Math.min(1, h.up * 6, 1); g.save(); g.beginPath(); g.rect(cx - s / 2, cy - s * .6, s, s * .78); g.clip(); emo(g, h.hit ? '💫' : h.kind ? '🎩' : '🐹', cx, cy + s * .2 - k * s * .4, s * .62); g.restore(); } g.fillStyle = '#5a3a1a'; g.beginPath(); g.ellipse(cx, cy + s * .2, s * .38, s * .12, 0, 0, Math.PI); g.fill(); });
      pops.forEach((p) => txt(g, p.s, p.x, p.y, 24, p.s[0] === '-' ? '#ff6a6a' : '#fff6a0'));
      txt(g, '⏱ ' + Math.ceil(left) + 's', W / 2, 24, 18);
    },
    down(x, y) { if (left <= 0) return; const { s, x0, y0 } = cell(); const c = Math.floor((x - x0) / s), r = Math.floor((y - y0) / s); if (c < 0 || c > 2 || r < 0 || r > 2) return; const h = holes[r * 3 + c]; if (h.up <= 0 || h.hit) return; h.hit = 1; h.up = .25; const px = x0 + (c + .5) * s, py = y0 + (r + .2) * s; if (h.kind) { sc = Math.max(0, sc - 3); pops.push({ x: px, y: py, s: '-3', a: .8 }); sfx.oops && sfx.oops(); buzz(60); } else { sc++; pops.push({ x: px, y: py, s: '+1', a: .8 }); sfx.pickup(Math.min(12, sc)); buzz(15); } },
    done() { return fin > .6; }, score: () => sc, hud: () => sc + ' whacks',
  };
}

/* ---------- Can Smash: aim sweeps left-right, then power; ball arcs into a can pyramid ---------- */
function cans({ sfx, buzz }) {
  let W, H, t = 0, phase = 'x', ax = .5, pw = 0, balls = 6, sc = 0, fly = null, stack = [], pops = [], wait = 0, racks = 0, bonus = 0;
  const build = () => { stack = []; const rows = [3, 2, 1]; rows.forEach((n, r) => { for (let i = 0; i < n; i++) stack.push({ x: .5 + (i - (n - 1) / 2) * .14, y: .56 - r * .085, down: 0, vx: 0, vy: 0, rot: 0 }); }); };
  return {
    init(w, h) { W = w; H = h; build(); },
    update(dt) {
      t += dt; wait -= dt;
      if (phase === 'x') ax = .5 + .4 * Math.sin(t * 2.2);
      if (phase === 'p') pw = .5 + .5 * Math.sin(t * 3.4 - 1.57);
      if (fly) { fly.t += dt * 1.7; if (fly.t >= 1) { let n = 0; const power = fly.p, ok = power > .62 && power < .98; stack.forEach((c) => { if (c.down) return; const d = Math.abs(c.x - fly.x); if (ok && d < .12 + (power > .8 ? .05 : 0) - (c.y < .5 ? .02 : 0)) { c.down = 1; c.vx = (c.x - fly.x) * 3 + rnd(-.3, .3); c.vy = -rnd(.6, 1.1); n++; } }); if (n) { sc += n; sfx.win(); buzz(40); pops.push({ x: fly.x * W, y: H * .45, s: '+' + n, a: 1 }); } else { sfx.tock(.2); pops.push({ x: fly.x * W, y: H * .5, s: ok ? 'miss' : power <= .62 ? 'too soft' : 'too hard', a: 1 }); } fly = null; wait = .7; if (stack.every((c) => c.down)) { sc += 3; bonus++; pops.push({ x: W / 2, y: H * .35, s: 'CLEAN SWEEP +3', a: 1.4 }); racks++; wait = 1.1; build(); } if (balls === 0 && wait > 0) phase = 'end'; else phase = 'x'; } }
      stack.forEach((c) => { if (c.down) { c.vy += 1.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vx * 8 * dt; } }); pops.forEach((p) => { p.a -= dt; p.y -= 28 * dt; }); pops = pops.filter((p) => p.a > 0);
    },
    draw(g) {
      bg(g, W, H, '#1a2a6a', '#5a3a9a'); bunting(g, W, t); g.fillStyle = '#7a4a22'; g.fillRect(0, H * .66, W, H * .34); g.fillStyle = '#4a2a10'; g.fillRect(W * .2, H * .64, W * .6, 8);
      stack.forEach((c) => { if (c.y > 1.2) return; g.save(); g.translate(c.x * W, c.y * H); g.rotate(c.rot); emo(g, '🥫', 0, 0, 42); g.restore(); });
      if (phase === 'x') { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax * W, H * .3); g.lineTo(ax * W, H * .66); g.stroke(); emo(g, '🎯', ax * W, H * .3, 30); }
      if (phase === 'p') { const bx = W / 2 - 110, by = H * .8; g.fillStyle = '#0006'; g.fillRect(bx, by, 220, 22); g.fillStyle = '#6aff8a66'; g.fillRect(bx + 220 * .62, by, 220 * .36, 22); g.fillStyle = '#ffd24a'; g.fillRect(bx + pw * 220 - 3, by - 6, 6, 34); txt(g, 'Stop in the green', W / 2, by - 18, 14); }
      if (fly) { const k = fly.t, x = (.5 + (fly.x - .5) * k) * W, y = H * .9 - (H * .9 - H * .55) * k - Math.sin(k * Math.PI) * 80 * (.5 + fly.p); emo(g, '⚾', x, y, 34 - k * 14); }
      pops.forEach((p) => txt(g, p.s, p.x, p.y, 20, '#ffe08a')); for (let i = 0; i < balls; i++) emo(g, '⚾', 22 + i * 30, H - 24, 24);
    },
    down() { if (wait > 0) return; if (phase === 'x') { phase = 'p'; sfx.tock(.5); } else if (phase === 'p') { balls--; fly = { x: ax, p: pw, t: 0 }; phase = 'fly'; sfx.tock(.8); } },
    done() { return phase === 'end' && wait <= 0; }, score: () => sc, hud: () => sc + ' cans',
  };
}

/* ---------- High Striker: a tilting power meter. Tap when it is high to swing the mallet. ---------- */
function striker({ sfx, buzz }) {
  let W, H, t = 0, tries = 3, sc = 0, best = 0, phase = 'meter', pow = 0, puck = 0, tgt = 0, wait = 0, speed = 1.9, msg = '';
  return {
    init(w, h) { W = w; H = h; }, update(dt) {
      t += dt; wait -= dt;
      if (phase === 'meter') pow = .5 + .5 * Math.sin(t * speed * 2.4 - 1.57);
      if (phase === 'rise') { puck += dt * 1.8 * (1.1 - puck * .6); if (puck >= tgt) { puck = tgt; phase = 'land'; wait = .9; const pct = Math.round(tgt * 100); best = Math.max(best, pct); sc = best; msg = pct >= 98 ? '🔔 DING! BELL!' : pct >= 80 ? 'Strong!' : pct >= 50 ? 'Not bad' : 'Weak…'; if (pct >= 98) { sfx.win(); buzz([40, 30, 80]); } else sfx.tock(tgt); } }
      if (phase === 'land' && wait <= 0) { if (tries === 0) phase = 'end'; else { phase = 'meter'; puck = 0; msg = ''; speed += .35; } }
    },
    draw(g) {
      bg(g, W, H, '#2a1260', '#a03a8a'); bunting(g, W, t); const tx = W / 2, top = 70, base = H - 110, hgt = base - top;
      g.fillStyle = '#e8d8b0'; g.fillRect(tx - 14, top, 28, hgt); g.fillStyle = '#b02a3a'; for (let i = 0; i < 10; i++) g.fillRect(tx - 14, top + i * hgt / 10, 28, 3);
      for (let i = 0; i <= 4; i++) txt(g, ['BELL', 'STRONG', 'GOOD', 'MEH', 'WEAK'][i], tx + 60, top + i * hgt / 4 + 8 - (i === 4 ? 14 : 0), 12, '#ffe08a', 'left'); emo(g, '🔔', tx, top - 12, 40 + (phase === 'land' && tgt >= .98 ? Math.sin(t * 40) * 6 : 0));
      emo(g, '🔴', tx, base - puck * hgt, 24); g.fillStyle = '#5a3a1a'; g.fillRect(tx - 60, base, 120, 14); emo(g, '🔨', tx - 52, base - 6, 36);
      if (phase === 'meter') { const bx = 20, bh = hgt, by = top; g.fillStyle = '#0006'; g.fillRect(bx, by, 24, bh); g.fillStyle = '#ffd24a'; g.fillRect(bx, by + bh * (1 - pow), 24, bh * pow); txt(g, 'TAP at the top!', W / 2, H - 70, 18); }
      txt(g, msg, W / 2, H - 70, 20, '#ffe08a'); txt(g, 'swings ' + tries, W - 14, 24, 14, '#fff', 'right');
    },
    down() { if (phase !== 'meter' || wait > 0) return; tries--; tgt = Math.min(1, pow * 1.04); if (pow > .94) tgt = 1; phase = 'rise'; sfx.tock(.9); },
    done() { return phase === 'end'; }, score: () => sc, hud: () => 'best ' + best + '%',
  };
}


/* ---------- Duck Pond: ducks drift across three lanes. Golden ducks are fast and pay 5. Rubber boots cost points. ---------- */
function duck({ sfx, buzz }) {
  let W, H, left = 22, items = [], sc = 0, spawn = 0, pops = [], t = 0, fin = 0;
  const lane = (i) => H * (.3 + i * .2);
  return {
    init(w, h) { W = w; H = h; },
    update(dt) {
      t += dt; left -= dt; if (left <= 0) { left = 0; fin += dt; }
      spawn -= dt; if (left > 0 && spawn <= 0) { const l = (Math.random() * 3) | 0, dir = l % 2 ? -1 : 1, r = Math.random(), kind = r < .14 ? 'g' : r < .3 ? 'b' : 'd'; items.push({ l, dir, x: dir > 0 ? -40 : W + 40, v: (70 + l * 25 + (kind === 'g' ? 120 : 0)) * dir, kind, hit: 0, ph: Math.random() * 6 }); spawn = rnd(.35, .7); }
      items.forEach((o) => { o.x += o.v * dt; if (o.hit) o.hit += dt; }); items = items.filter((o) => o.x > -60 && o.x < W + 60 && o.hit < .4); pops.forEach((p) => { p.a -= dt; p.y -= 36 * dt; }); pops = pops.filter((p) => p.a > 0);
    },
    draw(g) {
      bg(g, W, H, '#1a4a7a', '#2a9ad0'); for (let i = 0; i < 3; i++) { g.fillStyle = '#ffffff1c'; g.fillRect(0, lane(i) + 18, W, 5); }
      items.forEach((o) => { const y = lane(o.l) + Math.sin(t * 3 + o.ph) * 5; g.save(); g.translate(o.x, y); if (o.dir < 0) g.scale(-1, 1); if (o.hit) g.globalAlpha = 1 - o.hit * 2.5; emo(g, o.kind === 'b' ? '👢' : '🦆', 0, 0, o.kind === 'g' ? 52 : 46); if (o.kind === 'g') { g.globalCompositeOperation = 'lighter'; emo(g, '✨', 0, -26, 20); } g.restore(); });
      pops.forEach((p) => txt(g, p.s, p.x, p.y, 24, p.s[0] === '-' ? '#ff9a9a' : '#fff6a0')); txt(g, '⏱ ' + Math.ceil(left) + 's', W / 2, 24, 18); txt(g, '🌊', W / 2, H - 26, 26);
    },
    down(x, y) { if (left <= 0) return; let best = null, bd = 44; items.forEach((o) => { if (o.hit) return; const d = Math.hypot(o.x - x, lane(o.l) - y); if (d < bd) { bd = d; best = o; } }); if (!best) { sfx.tock(.1); return; } best.hit = .01; const v = best.kind === 'g' ? 5 : best.kind === 'b' ? -2 : 1; sc = Math.max(0, sc + v); pops.push({ x: best.x, y: lane(best.l) - 24, s: (v > 0 ? '+' : '') + v, a: .8 }); if (v > 0) { sfx.pickup(Math.min(12, sc)); buzz(15); } else sfx.oops(); },
    done() { return fin > .6; }, score: () => sc, hud: () => sc + ' pts',
  };
}

/* ---------- Balloon Darts: tap to pop rising balloons. Pops in quick succession build a combo multiplier. ---------- */
function darts({ sfx, buzz }) {
  let W, H, left = 20, bal = [], sc = 0, spawn = 0, pops = [], combo = 0, since = 9, fin = 0, hits = [];
  const COL = ['🎈', '🎈', '🎈', '🎉'];
  return {
    init(w, h) { W = w; H = h; },
    update(dt) {
      left -= dt; since += dt; if (since > 1.4) combo = 0; if (left <= 0) { left = 0; fin += dt; }
      spawn -= dt; if (left > 0 && spawn <= 0) { const big = Math.random() < .2; bal.push({ x: rnd(40, W - 40), y: H + 40, v: rnd(60, 130) * (left < 8 ? 1.4 : 1), r: big ? 40 : 28, pts: big ? 1 : 2, c: ['#ff5a8a', '#40d0ff', '#ffd24a', '#9a6bff', '#7aff9a'][(Math.random() * 5) | 0], w: Math.random() * 6 }); spawn = rnd(.2, .5); }
      bal.forEach((b) => { b.y -= b.v * dt; b.x += Math.sin(b.w + b.y / 40) * 18 * dt; }); bal = bal.filter((b) => b.y > -60); pops.forEach((p) => { p.a -= dt; p.y -= 32 * dt; }); pops = pops.filter((p) => p.a > 0); hits.forEach((h) => h.a -= dt * 3); hits = hits.filter((h) => h.a > 0);
    },
    draw(g) {
      bg(g, W, H, '#f0a0c8', '#ffe8a0'); bal.forEach((b) => { g.fillStyle = b.c; g.beginPath(); g.ellipse(b.x, b.y, b.r * .82, b.r, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff66'; g.beginPath(); g.ellipse(b.x - b.r * .3, b.y - b.r * .35, b.r * .16, b.r * .26, .5, 0, 7); g.fill(); g.strokeStyle = '#0003'; g.beginPath(); g.moveTo(b.x, b.y + b.r); g.quadraticCurveTo(b.x + 8, b.y + b.r + 14, b.x, b.y + b.r + 26); g.stroke(); });
      hits.forEach((h) => { g.strokeStyle = '#fff'; g.globalAlpha = h.a; g.lineWidth = 3; g.beginPath(); g.arc(h.x, h.y, 14 + (1 - h.a) * 26, 0, 7); g.stroke(); g.globalAlpha = 1; });
      pops.forEach((p) => txt(g, p.s, p.x, p.y, 24, '#b02a6a')); txt(g, '⏱ ' + Math.ceil(left) + 's', W / 2, 24, 18, '#7a2a5a'); if (combo > 1) txt(g, 'combo x' + Math.min(4, combo), W / 2, H - 28, 20, '#b02a6a');
    },
    down(x, y) { if (left <= 0) return; hits.push({ x, y, a: 1 }); let hit = null, bd = 99; bal.forEach((b) => { const d = Math.hypot(b.x - x, (b.y - y) * .8) - b.r; if (d < 14 && d < bd) { bd = d; hit = b; } }); if (!hit) { combo = 0; sfx.tock(.1); return; } bal.splice(bal.indexOf(hit), 1); combo++; since = 0; const v = hit.pts * Math.min(4, combo); sc += v; pops.push({ x: hit.x, y: hit.y, s: '+' + v, a: .8 }); sfx.pickup(Math.min(12, combo + 2)); buzz(12); },
    done() { return fin > .6; }, score: () => sc, hud: () => sc + ' pts',
  };
}

export const GAMES = [
  { id: 'duck', par: 14, tixRate: 1.2, e: '🦆', n: 'Duck Pond', d: 'Tap the ducks. Gold ones pay 5, skip the boots.', help: 'Tap ducks as they drift past. Golden ducks are fast and worth 5.', unit: 'points', xpRate: .9, xpMax: 25, make: duck },
  { id: 'darts', par: 20, tixRate: .9, e: '🎈', n: 'Balloon Darts', d: 'Pop balloons fast to build a combo.', help: 'Tap balloons to pop them. Quick pops build a combo.', unit: 'points', xpRate: .7, xpMax: 25, make: darts },
  { id: 'ring', par: 150, tixRate: 0.08, e: '⭕', n: 'Ring Toss', d: 'Lock aim, then distance. Far bottles pay more.', help: 'Two taps per ring: aim, then distance.', unit: 'points', xpRate: .12, xpMax: 25, make: ringToss },
  { id: 'whack', par: 14, tixRate: 1, e: '🐹', n: 'Whack-a-Mole', d: '25 seconds. Skip the top hats!', help: 'Tap the moles. Top hats cost points.', unit: 'whacks', xpRate: .9, xpMax: 25, make: whack },
  { id: 'cans', par: 9, tixRate: 1.5, e: '🥫', n: 'Can Smash', d: 'Aim, then stop the power in the green.', help: 'Tap to lock aim, tap again to stop the power meter.', unit: 'cans', xpRate: 1.8, xpMax: 25, make: cans },
  { id: 'striker', par: 85, tixRate: 0.15, e: '🔔', n: 'High Striker', d: 'Time the meter and ring the bell.', help: 'Tap when the meter is near the top. Each swing is faster.', unit: '% height', xpRate: .22, xpMax: 25, make: striker },
].concat(EXTRA_GAMES);
