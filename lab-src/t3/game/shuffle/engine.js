/* Shuffleboard physics, scoring and opponents. Pure logic, no DOM.
   Table: FIELD.w x FIELD.h units, the far (drop-off) edge is at the top (small y). Pucks slide with exponential friction, collide elastically,
   fall into the side gutters or off the far edge. The AI plans by simulating candidate shots on a copy of the table. */
export const FIELD = { w: 60, h: 170 };
export const R = 4.2, EDGE = 14, GUT = 7, SHOOT_Y = 152, FRICTION = 0.95, PUCKS = 4, FRAMES = 3, TARGET = 15, MAX_FRAMES = 10;
/* score zones by puck centre y: [min,max,points] (hang over the edge = 4) */
export const ZONES = [[EDGE, EDGE + 5, 4], [EDGE + 5, 38, 3], [38, 58, 2], [58, 78, 1]];
export const LINES = [EDGE + 5, 38, 58, 78];
export const zoneOf = (y) => { for (const [a, b, p] of ZONES) if (y >= a && y < b) return p; return 0; };

/* opponents: err = aim/power noise, att = how often they go for your lead puck, xp = reward multiplier */
export const OPPS = [
  { id: 'joy', n: 'Skipper Joy', e: '🧑‍✈️', lvl: 'Easy', err: .085, att: .4, xp: 1, quote: 'Mind the gulls, they cheat.' },
  { id: 'dmitri', n: 'Dockhand Dmitri', e: '🧔', lvl: 'Normal', err: .045, att: .6, xp: 1.35, quote: 'Union rules: one table, same pucks.' },
  { id: 'vega', n: 'Admiral Vega', e: '🎖️', lvl: 'Hard', err: .02, att: .8, xp: 1.8, quote: 'I have never lost on this table.' },
];
export const MODES = [{ id: 'quick', n: 'Quick', d: '3 frames, most points wins' }, { id: 'classic', n: 'Classic', d: `First to ${TARGET} points` }];

export const newFrame = () => ({ pucks: [], gone: [], t: 0 });
export const cloneFrame = (F) => ({ pucks: F.pucks.map((p) => ({ ...p })), gone: F.gone.map((p) => ({ ...p })), t: F.t });
export function shootPuck(F, side, x, vx, vy) { const p = { x, y: SHOOT_Y, vx, vy, side, fall: 0, id: F.pucks.length + F.gone.length }; F.pucks.push(p); return p; }
export const moving = (F) => F.pucks.some((p) => Math.hypot(p.vx, p.vy) > 3 || (p.fall > 0 && p.fall < 1));

/** advance by dt; returns events: 'tock' (puck hit puck), 'bash' (a hard hit), 'fall' (a puck left the table) */
export function step(F, dt) {
  const ev = [], N = 3, h = dt / N; F.t += dt;
  for (let s = 0; s < N; s++) {
    for (const p of F.pucks) {
      if (p.fall > 0) { p.fall = Math.min(1, p.fall + h * 2.2); continue; }
      p.x += p.vx * h; p.y += p.vy * h;
      if (p.y < EDGE - 1) { p.fall = .001; F.fell = { side: p.side, by: p.lastSide, edge: 1 }; ev.push('fall'); p.vx *= .4; p.vy = Math.max(p.vy, -60); }
      else if (p.x < GUT || p.x > FIELD.w - GUT) { p.fall = .001; F.fell = { side: p.side, by: p.lastSide, edge: 0 }; ev.push('fall'); }
      else if (p.y > FIELD.h - R) { p.y = FIELD.h - R; p.vy = -Math.abs(p.vy) * .4; }
    }
    const a = F.pucks.filter((p) => p.fall === 0);
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      const A = a[i], B = a[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), m = R * 2;
      if (d < m && d > 0) {
        const nx = dx / d, ny = dy / d, ov = (m - d) / 2; A.x -= nx * ov; A.y -= ny * ov; B.x += nx * ov; B.y += ny * ov;
        const vn = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny;
        if (vn > 0) { const k = vn * .96; A.vx -= k * nx; A.vy -= k * ny; B.vx += k * nx; B.vy += k * ny; F.hitAt = [(A.x + B.x) / 2, (A.y + B.y) / 2]; ev.push(vn > 110 ? 'bash' : 'tock'); A.last = B.id; B.last = A.id; A.lastSide = B.side; B.lastSide = A.side; }
      }
    }
  }
  const drag = Math.exp(-FRICTION * dt);
  for (const p of F.pucks) { if (p.fall > 0) continue; p.vx *= drag; p.vy *= drag; if (Math.hypot(p.vx, p.vy) < 3) { p.vx = p.vy = 0; } }
  F.pucks = F.pucks.filter((p) => { if (p.fall >= 1) { F.gone.push(p); return false; } return true; });
  return ev;
}
/** run a copy of the table to rest; returns the settled copy */
export function settle(F, maxT = 6) { const C = cloneFrame(F); for (let t = 0; t < maxT && moving(C); t += 1 / 30) step(C, 1 / 30); return C; }

/** classic scoring: only the side with the farthest puck scores, and only pucks beyond the other side's best */
export function scoreFrame(F) {
  const live = F.pucks.filter((p) => p.fall === 0 && zoneOf(p.y) > 0);
  const best = (side) => live.filter((p) => p.side === side).reduce((m, p) => Math.min(m, p.y), 1e9);
  const b0 = best(0), b1 = best(1);
  if (b0 === 1e9 && b1 === 1e9) return { lead: -1, pts: 0 };
  const lead = b0 < b1 ? 0 : b1 < b0 ? 1 : -1; if (lead < 0) return { lead: -1, pts: 0 };
  const other = lead === 0 ? b1 : b0;
  const pts = live.filter((p) => p.side === lead && p.y < other).reduce((s, p) => s + zoneOf(p.y), 0);
  return { lead, pts };
}
/* the speed a flick needs: speed = FRICTION * distance (exponential slide) */
export const speedFor = (dist) => FRICTION * dist;
export const power = (l) => { const p = Math.min(1, l / 40); return 30 + 190 * p * p; };

/* net score from `side`'s point of view if the frame ended now, with small tie-breakers */
function value(F, side) {
  const r = scoreFrame(F); let v = r.lead < 0 ? 0 : (r.lead === side ? r.pts : -r.pts);
  const mine = F.pucks.filter((p) => p.side === side && p.fall === 0 && zoneOf(p.y) > 0), foes = F.pucks.filter((p) => p.side !== side && p.fall === 0 && zoneOf(p.y) > 0);
  v += mine.reduce((s, p) => s + (90 - p.y) * .004, 0) - foes.reduce((s, p) => s + (90 - p.y) * .004, 0);
  return v;
}
/** AI: simulate a set of candidate shots, pick the best, then add human-like error */
export function botShot(F, side, opp = OPPS[0]) {
  const cands = [], xs = [FIELD.w / 2 - 11, FIELD.w / 2, FIELD.w / 2 + 11];
  for (const x of xs) for (const ty of [16, 24, 32, 44, 60]) { const dx = FIELD.w / 2 - x, dy = ty - SHOOT_Y, l = Math.hypot(dx * .15, dy), v = speedFor(SHOOT_Y - ty); cands.push({ x, vx: dx * .15 / l * v, vy: dy / l * v }); }
  const foes = F.pucks.filter((p) => p.side !== side && p.fall === 0 && zoneOf(p.y) > 0 && p.y > 8);
  for (const f of foes) for (const x of xs) for (const m of [1.6, 2.1]) { const dx = f.x - x, dy = f.y - SHOOT_Y, l = Math.hypot(dx, dy), v = speedFor(SHOOT_Y - f.y) * m; cands.push({ x, vx: dx / l * v, vy: dy / l * v, atk: 1 }); }
  let best = null, bv = -1e9;
  for (const c of cands) {
    const C = cloneFrame(F); shootPuck(C, side, c.x, c.vx, c.vy); const S = settle(C, 5);
    let v = value(S, side); if (c.atk) v += (opp.att - .5) * .5;                           // personality: aggressive players prefer attacks
    v += Math.random() * .25;                                                              // a little variety
    if (v > bv) { bv = v; best = c; }
  }
  const sp = Math.hypot(best.vx, best.vy), ang = Math.atan2(best.vy, best.vx) + (Math.random() - .5) * 2 * opp.err * .7, pw = sp * (1 + (Math.random() - .5) * 2 * opp.err);
  return { x: best.x, vx: Math.cos(ang) * pw, vy: Math.sin(ang) * pw, atk: !!best.atk };
}
