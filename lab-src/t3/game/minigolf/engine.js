/* Mini golf physics: circle ball vs rects / circles / spinning blades, sand drag, water penalty, cup capture. Pure logic, no DOM. */
export const BALL_R = 1.7, CUP_R = 3.4, FIELD = { w: 100, h: 160, m: 7 };
const hypot = Math.hypot;

export function createHole(def) {
  const H = { def, ball: { x: def.tee[0], y: def.tee[1], vx: 0, vy: 0 }, last: { x: def.tee[0], y: def.tee[1] }, strokes: 0, sunk: false, sink: 0, moving: false, t: 0, msg: '' };
  return H;
}
export function shoot(H, dx, dy, power) { const l = hypot(dx, dy) || 1; H.ball.vx = dx / l * power; H.ball.vy = dy / l * power; H.last = { x: H.ball.x, y: H.ball.y }; H.strokes++; H.moving = true; }

const inRect = (p, r) => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;
function bounceRect(b, r, rest = .82) {
  const cx = Math.max(r.x, Math.min(b.x, r.x + r.w)), cy = Math.max(r.y, Math.min(b.y, r.y + r.h)), dx = b.x - cx, dy = b.y - cy, d = hypot(dx, dy);
  if (d >= BALL_R) return false;
  if (d === 0) { b.y = r.y - BALL_R; b.vy = -Math.abs(b.vy) * rest; return true; }
  const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = cx + nx * BALL_R; b.y = cy + ny * BALL_R;
  if (vn < 0) { b.vx -= (1 + rest) * vn * nx; b.vy -= (1 + rest) * vn * ny; } return true;
}
function bladeSeg(bl, t) { const a = t * bl.speed, ex = Math.cos(a) * bl.len, ey = Math.sin(a) * bl.len; return [bl.cx - ex, bl.cy - ey, bl.cx + ex, bl.cy + ey]; }
function bounceSeg(b, [x1, y1, x2, y2], w, rest = .9) {
  const sx = x2 - x1, sy = y2 - y1, L2 = sx * sx + sy * sy, t = Math.max(0, Math.min(1, ((b.x - x1) * sx + (b.y - y1) * sy) / L2)), cx = x1 + sx * t, cy = y1 + sy * t, dx = b.x - cx, dy = b.y - cy, d = hypot(dx, dy), R = BALL_R + w;
  if (d >= R || d === 0) return false; const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = cx + nx * R; b.y = cy + ny * R; if (vn < 0) { b.vx -= (1 + rest) * vn * nx + ny * 0; b.vy -= (1 + rest) * vn * ny; } b.vx += nx * 12; b.vy += ny * 12; return true;
}
export const bladeEnds = bladeSeg;

/** advance one hole by dt seconds; returns events: 'hit' (wall tick), 'splash', 'sunk' */
export function step(H, dt) {
  const ev = [], d = H.def, b = H.ball; H.t += dt;
  if (H.sunk) { H.sink = Math.min(1, H.sink + dt * 3); return ev; }
  if (!H.moving) return ev;
  const N = 4, h = dt / N;
  for (let i = 0; i < N; i++) {
    b.x += b.vx * h; b.y += b.vy * h; let hit = false;
    const M = FIELD.m; if (b.x < M) { b.x = M; b.vx = Math.abs(b.vx) * .85; hit = true; } if (b.x > FIELD.w - M) { b.x = FIELD.w - M; b.vx = -Math.abs(b.vx) * .85; hit = true; }
    if (b.y < M) { b.y = M; b.vy = Math.abs(b.vy) * .85; hit = true; } if (b.y > FIELD.h - M) { b.y = FIELD.h - M; b.vy = -Math.abs(b.vy) * .85; hit = true; }
    for (const r of d.walls) if (bounceRect(b, r)) hit = true;
    for (const c of d.bumpers) { const dx = b.x - c.x, dy = b.y - c.y, dist = hypot(dx, dy), R = c.r + BALL_R; if (dist < R && dist > 0) { const nx = dx / dist, ny = dy / dist, vn = b.vx * nx + b.vy * ny; b.x = c.x + nx * R; b.y = c.y + ny * R; if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; } b.vx += nx * 22; b.vy += ny * 22; hit = true; } }
    for (const bl of d.blades) if (bounceSeg(b, bladeSeg(bl, H.t), bl.w)) hit = true;
    if (hit) ev.push('hit');
  }
  const sand = d.sand.some((r) => inRect(b, r)), sp = hypot(b.vx, b.vy), drag = Math.exp(-(sand ? 4.2 : 1.05) * dt); b.vx *= drag; b.vy *= drag;
  if (d.water.some((r) => inRect(b, r))) { ev.push('splash'); b.x = H.last.x; b.y = H.last.y; b.vx = b.vy = 0; H.moving = false; H.strokes++; H.msg = '💦 Splash! +1 stroke'; return ev; }
  const cd = hypot(b.x - d.cup[0], b.y - d.cup[1]);
  if (cd < CUP_R && sp < 95) { H.sunk = true; H.moving = false; b.x = d.cup[0]; b.y = d.cup[1]; b.vx = b.vy = 0; ev.push('sunk'); return ev; }
  if (cd < CUP_R + 4 && sp < 120) { const k = 1.6 * dt; b.vx += (d.cup[0] - b.x) * k * 6; b.vy += (d.cup[1] - b.y) * k * 6; }
  if (sp < 4) { b.vx = b.vy = 0; H.moving = false; }
  return ev;
}
export const verdict = (strokes, par) => strokes === 1 ? '🎯 Hole in one!' : strokes <= par - 2 ? '🦅 Eagle!' : strokes === par - 1 ? '🐦 Birdie' : strokes === par ? '⛳ Par' : strokes === par + 1 ? 'Bogey' : 'Double bogey+';
