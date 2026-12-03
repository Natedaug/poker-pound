/* Midway booths 7 and 8: Skee-Ball (swipe to roll) and the Fortune Teller (Pip and Pop poker trivia).
   Same contract as games.js: make(ctx) returns { init(W,H), update(dt), draw(g,W,H), down(x,y), move?, up?, done(), score(), hud() }.
   games.js appends EXTRA_GAMES to GAMES, so adding a booth here is one more entry plus a c:<id> POI in world/pois.js. */
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const bg = (g, W, H, c0, c1) => { const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, c0); k.addColorStop(1, c1); g.fillStyle = k; g.fillRect(0, 0, W, H); };
const emo = (g, s, x, y, px, a = 1) => { g.save(); g.globalAlpha = a; g.font = px + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
const txt = (g, s, x, y, px, col = '#fff', al = 'center') => { g.fillStyle = col; g.font = '700 ' + px + 'px system-ui,sans-serif'; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const mg = document.createElement('canvas').getContext('2d');          // off-screen context used only to measure text for wrapping
const wrapLines = (s, px, maxW, weight = 700) => { mg.font = weight + ' ' + px + 'px system-ui,sans-serif'; const out = []; let line = ''; for (const w of String(s).split(' ')) { const t = line ? line + ' ' + w : w; if (mg.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; };
const burst = (arr, x, y, n, cols, sp = 160) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (.3 + Math.random() * .7); arr.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .5, l: .7 + Math.random() * .6, c: cols[i % cols.length], s: 3 + Math.random() * 4 }); } };
const stepParts = (arr, dt) => { for (const p of arr) { p.l -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } return arr.filter((p) => p.l > 0); };
const drawParts = (g, arr) => { for (const p of arr) { g.globalAlpha = clamp(p.l * 2, 0, 1); g.fillStyle = p.c; g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } g.globalAlpha = 1; };

/* ---------- Skee-Ball: swipe up to roll. Length sets distance, sideways drift sets aim, a fast flick wobbles. ---------- */
function skee({ sfx, buzz }) {
  const SQ = .72, BALLS = 9;
  let W = 360, H = 540, t = 0, balls = BALLS, sc = 0, run = 0, fly = null, pops = [], parts = [], lands = [], wait = 0, drag = null, shake = 0, end = 0, hint = true, flash = null, said = '';
  const geo = () => { const k = Math.min(W, H * .62) / 360, cx = W / 2, cy = H * .27; return { k, cx, cy, R: [26, 52, 82, 112, 150].map((r) => r * k), y0: H * .9, holes: [-1, 1].map((s) => ({ x: cx + s * 128 * k, y: cy - 70 * k, r: 15 * k })) }; };
  /* where a swipe from (x0,y0) to (x1,y1) over ms would land, before the wobble is added */
  const aim = (d, x1, y1) => { const G = geo(), len = Math.max(0, d.y0 - y1), sx = clamp(d.x0, W * .2, W * .8); return { sx, x: clamp(sx + (x1 - d.x0) * .8, 12, W - 12), y: G.y0 - len * 1.15, len }; };
  const wob = (d, y1) => { const G = geo(), ms = Math.max(60, d.ms || performance.now() - d.t0), sp = Math.max(0, d.y0 - y1) / ms; return Math.max(7, clamp((sp - .7) * 16, 0, 44)) * G.k; };      // a little wobble is always there; a fast flick adds a lot
  const score = (x, y) => { const G = geo(); for (const h of G.holes) if (Math.hypot(x - h.x, y - h.y) < h.r * 1.1) return 100; const d = Math.hypot(x - G.cx, (y - G.cy) / SQ); for (let i = 0; i < 5; i++) if (d < G.R[i]) return [50, 40, 30, 20, 10][i]; return 0; };
  const release = (x1, y1) => {
    const d = drag; drag = null; if (!d || wait > 0 || balls <= 0) return; const a = aim(d, x1, y1), G = geo();
    if (a.len < 34) { said = 'Swipe UP to roll'; sfx.tock(.15); return; }
    hint = false; const w = wob(d, y1); let lx = a.x + rnd(-w, w), ly = a.y + rnd(-w, w) * .7; lx = clamp(lx, 14, W - 14);
    balls--; fly = { sx: a.sx, sy: G.y0, x: lx, y: ly, k: 0, dur: .5 + clamp(a.len / H, 0, .7) * .5 }; wait = fly.dur + .9; sfx.roll(fly.dur); sfx.swish(); buzz(8);
  };
  const land = () => {
    const f = fly, G = geo(); fly = null; let v = f.y < G.cy - 130 * G.k ? 0 : f.y > G.cy + 115 * G.k ? 0 : score(f.x, f.y), m = '';
    if (f.y < G.cy - 130 * G.k) m = 'flew off the back'; else if (f.y > G.cy + 115 * G.k) m = 'too short';
    lands.push({ x: f.x, y: f.y, a: 1.2 });
    if (v > 0) { run = v >= 30 ? run + 1 : 0; sc += v; flash = { v, a: 1 }; pops.push({ x: f.x, y: f.y - 10, s: '+' + v, a: 1.1, big: v >= 40 }); burst(parts, f.x, f.y, v >= 100 ? 46 : v >= 40 ? 24 : 10, v >= 40 ? ['#ffd24a', '#ff5a8a', '#40d0ff', '#7aff9a'] : ['#ffe08a', '#fff'], v >= 100 ? 260 : 170);
      if (v >= 100) { sfx.fanfare(); buzz([30, 40, 80]); shake = .5; } else if (v >= 40) { sfx.win(); buzz(35); shake = .25; } else if (v >= 30) { sfx.ding(); buzz(20); } else sfx.pickup(Math.round(v / 10));
      if (run >= 3) { run = 0; sc += 50; pops.push({ x: W / 2, y: H * .5, s: 'HOT STREAK +50', a: 1.5, big: true }); sfx.reveal(); burst(parts, W / 2, H * .5, 30, ['#ffd24a', '#ff9a40'], 220); } }
    else { run = 0; pops.push({ x: f.x, y: clamp(f.y, 40, H * .8), s: m || 'gutter', a: 1 }); sfx.tock(.2); }
    if (balls === 0) end = .001;
  };
  return {
    init(w, h) { W = w; H = h; },
    update(dt) {
      t += dt; wait -= dt; shake = Math.max(0, shake - dt);
      if (fly) { fly.k += dt / fly.dur; if (fly.k >= 1) land(); }
      pops.forEach((p) => { p.a -= dt; p.y -= 34 * dt; }); pops = pops.filter((p) => p.a > 0); parts = stepParts(parts, dt); lands.forEach((l) => { l.a -= dt; }); lands = lands.filter((l) => l.a > 0); if (flash) { flash.a -= dt * 2.2; if (flash.a <= 0) flash = null; }
      if (end > 0) end += dt;
    },
    draw(g, w, h) {
      W = w; H = h; const G = geo(), { k, cx, cy } = G; g.save(); if (shake > 0) g.translate(rnd(-1, 1) * shake * 14, rnd(-1, 1) * shake * 14);
      bg(g, W, H, '#240a4a', '#7a2a7a');
      for (let i = 0; i < 14; i++) { g.fillStyle = ['#ff5a8a', '#ffd24a', '#40d0ff', '#9a6bff'][i % 4]; const x = i * W / 13, y = 6 + Math.sin(t * 2 + i) * 3; g.beginPath(); g.moveTo(x - 12, 0); g.lineTo(x + 12, 0); g.lineTo(x, y + 20); g.fill(); }
      /* the lane: a wooden trapezoid running up to the target */
      g.fillStyle = '#6b3a1a'; g.beginPath(); g.moveTo(W * .2, H); g.lineTo(W * .8, H); g.lineTo(W * .98, cy + 120 * k); g.lineTo(W * .02, cy + 120 * k); g.closePath(); g.fill();
      g.strokeStyle = '#ffffff22'; g.lineWidth = 2; for (const f of [.33, .66]) { g.beginPath(); g.moveTo(W * (.2 + .6 * f), H); g.lineTo(W * (.02 + .96 * f), cy + 120 * k); g.stroke(); }
      /* target board: nested ellipses */
      g.fillStyle = '#1a0a30'; rr(g, W * .02, cy - 120 * k, W * .96, 250 * k, 18 * k); g.fill();
      const COL = ['#2a8a5a', '#2a6ab0', '#b0902a', '#b04a8a', '#d0402a'], LAB = [10, 20, 30, 40, 50];
      for (let i = 4; i >= 0; i--) { const lit = flash && flash.v === LAB[4 - i]; g.fillStyle = lit ? '#fff' : COL[4 - i]; g.beginPath(); g.ellipse(cx, cy, G.R[i], G.R[i] * SQ, 0, 0, 7); g.fill(); g.strokeStyle = '#0006'; g.lineWidth = 3; g.stroke(); }
      for (let i = 4; i >= 0; i--) { const r0 = i ? G.R[i - 1] : 0, mid = (r0 + G.R[i]) / 2; txt(g, LAB[4 - i], cx, cy + (i ? mid * SQ : 0) + (i ? 0 : 0), Math.max(11, 15 * k), '#fff'); }
      for (const h of G.holes) { g.fillStyle = flash && flash.v === 100 ? '#fff' : '#0a0418'; g.beginPath(); g.arc(h.x, h.y, h.r, 0, 7); g.fill(); g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.stroke(); txt(g, '100', h.x, h.y, Math.max(10, 12 * k), '#ffd24a'); }
      for (const l of lands) emo(g, '🟤', l.x, l.y, 22 * k + 6, clamp(l.a, 0, 1));
      /* aim preview while the finger is down */
      if (drag && !fly && wait <= 0) { const a = aim(drag, drag.cx, drag.cy), w = wob({ ...drag, ms: undefined }, drag.cy);
        if (a.len > 12) { g.setLineDash([7, 7]); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(a.sx, G.y0); g.lineTo(a.x, a.y); g.stroke(); g.setLineDash([]); g.strokeStyle = w > 13 * geo().k ? '#ff9a6a' : '#7aff9a'; g.lineWidth = 3; g.beginPath(); g.arc(a.x, a.y, Math.max(10, w), 0, 7); g.stroke(); txt(g, a.len < 34 ? 'swipe further' : w > 13 * geo().k ? 'too fast: wobbly' : 'steady', a.x, a.y - Math.max(10, w) - 12, 12, w > 13 * geo().k ? '#ffb08a' : '#9affb0'); } }
      if (fly) { const e = 1 - Math.pow(1 - fly.k, 2), x = fly.sx + (fly.x - fly.sx) * e, y = fly.sy + (fly.y - fly.sy) * e - Math.sin(Math.PI * fly.k) * 26 * k * (fly.k > .6 ? 1.6 : .3), s = (34 - e * 14) * (k * .6 + .4); g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x, y + s * .5, s * .45, s * .16, 0, 0, 7); g.fill(); emo(g, '🟤', x, y, s); }
      else if (balls > 0 && !drag) emo(g, '🟤', W / 2, G.y0, 34);
      drawParts(g, parts);
      pops.forEach((p) => { g.globalAlpha = clamp(p.a * 1.5, 0, 1); txt(g, p.s, p.x, p.y, p.big ? 26 : 20, '#ffe08a'); g.globalAlpha = 1; });
      for (let i = 0; i < balls; i++) emo(g, '🟤', 20 + i * 24, H - 18, 20);
      txt(g, sc + ' pts', W - 12, H - 18, 18, '#ffd24a', 'right');
      if (hint && !drag) { g.fillStyle = '#0008'; rr(g, W / 2 - 150, H * .66, 300, 52, 14); g.fill(); txt(g, 'SWIPE UP to roll the ball', W / 2, H * .66 + 17, 15); txt(g, 'slow and steady is accurate', W / 2, H * .66 + 37, 12, '#ffe08a'); emo(g, '👆', W / 2 + 128, H * .66 - 8 + Math.sin(t * 5) * 6, 26); }
      else if (said && !drag) txt(g, said, W / 2, H * .66, 15, '#ffe08a');
      if (run === 2) txt(g, 'one more 30+ for a streak bonus', W / 2, H * .6, 13, '#9affb0');
      g.restore();
    },
    down(x, y) { if (wait > 0 || balls <= 0 || fly) return; said = ''; drag = { x0: x, y0: y, cx: x, cy: y, t0: performance.now() }; sfx.tock(.3); },
    move(x, y) { if (drag) { drag.cx = x; drag.cy = y; } },
    up(x, y) { if (drag) { drag.ms = performance.now() - drag.t0; release(x, y); } },
    done() { return end > .9; }, score: () => sc, hud: () => balls + ' balls · ' + sc,
  };
}

/* ---------- Fortune Teller: Pop reads the question, Pip whispers the lesson. Five poker questions, tickets for right answers. ---------- */
/* d: 1 easy, 2 medium, 3 tricky. c: card rows [label, 'A♥ K♥']. o[0] is always the right answer in the data; options are shuffled at play time. */
const QS = [
  { id: 'fl_st', d: 1, q: 'Which hand is stronger?', o: ['A flush', 'A straight'], w: 'Five cards of one suit beat five cards in a row.' },
  { id: 'best', d: 1, q: 'What is the very best hand in poker?', o: ['Royal flush', 'Four aces', 'Full house, aces full', 'Straight flush, 9 high'], w: 'A royal flush is A K Q J 10, all one suit. It is the top of the ladder.' },
  { id: 'fh_fl', d: 1, q: 'Full house or flush: which wins?', o: ['Full house', 'Flush'], w: 'Ranking: straight, flush, full house, four of a kind, straight flush.' },
  { id: 'tp_p', d: 1, q: 'Two pair against one pair. Who wins?', o: ['Two pair', 'One pair', 'It is a tie'], w: 'Two pair outranks one pair, whatever the card values.' },
  { id: 'hole', d: 1, q: 'How many hole cards do you get in Texas Hold’em?', o: ['2', '4', '5', '3'], w: 'Two private cards, plus five shared on the board. Omaha deals four.' },
  { id: 'flop', d: 1, q: 'What is the flop?', o: ['The first three shared cards', 'Your two hole cards', 'The last shared card', 'A folded hand'], w: 'Flop is three cards, then the turn, then the river.' },
  { id: 'aces', d: 1, q: 'Which starting hand is best in Hold’em?', o: ['Pocket aces', 'Ace-king suited', 'Pocket kings', 'Seven-two suited'], w: 'A pair of aces is the strongest start. Seven-two is famously the worst.' },
  { id: 'nuts', d: 1, q: 'What are “the nuts”?', o: ['The best hand possible right now', 'A bluff', 'Your biggest bet', 'A pocket pair'], w: 'If nobody can beat you with the cards on the board, you hold the nuts.' },
  { id: 'wheel', d: 1, q: 'A-2-3-4-5 is a straight called…', o: ['The wheel', 'The ladder', 'The royal', 'The broadway'], w: 'The ace plays low in the wheel, the lowest straight. Broadway is 10 to A.' },
  { id: 'suited', d: 1, q: 'Two hole cards of the same suit are called…', o: ['Suited', 'Connected', 'Paired', 'Offsuit'], w: 'Suited cards can make a flush a little more often.' },
  { id: 'sf_4k', d: 1, q: 'Straight flush against four of a kind. Who wins?', o: ['Straight flush', 'Four of a kind'], w: 'A straight flush sits above quads in the ranking.' },
  { id: 'flushouts', d: 2, q: 'How many cards complete your flush?', c: [['You', 'A♥ K♥'], ['Flop', '7♥ 2♥ J♣']], o: ['9', '4', '13', '11'], w: 'Thirteen hearts in the deck, minus the four you can see (two yours, two on the flop) leaves 9 outs.' },
  { id: 'oesd', d: 2, q: 'How many cards complete your straight?', c: [['You', '8♣ 9♦'], ['Flop', '6♠ 7♥ K♣']], o: ['8', '4', '6', '12'], w: 'Any 5 or any 10 makes it: four of each, so 8 outs. That is an open-ended draw.' },
  { id: 'gut', d: 2, q: 'How many cards complete your straight?', c: [['You', '5♠ 6♠'], ['Flop', '8♦ 9♣ K♥']], o: ['4', '8', '2', '9'], w: 'Only a 7 fills the gap: four sevens, 4 outs. That is a gutshot, a weaker draw.' },
  { id: 'set', d: 2, q: 'You hold a pair of sevens. How many sevens are left in the deck?', o: ['2', '1', '3', '4'], w: 'Four sevens in the deck, you hold two, so two can still hit for three of a kind.' },
  { id: 'rule4', d: 2, q: 'Rule of 4: with 9 outs on the flop, about how often do you hit by the river?', o: ['About 36%', 'About 18%', 'About 9%', 'About 50%'], w: 'Two cards to come, so multiply outs by 4. 9 x 4 = 36%. The true figure is about 35%.' },
  { id: 'rule2', d: 2, q: 'Rule of 2: with 9 outs on the turn, about how often do you hit on the river?', o: ['About 18%', 'About 9%', 'About 36%', 'About 45%'], w: 'One card to come, so multiply outs by 2. 9 x 2 = 18%. The true figure is about 20%.' },
  { id: 'kicker', d: 2, q: 'Who wins the pot?', c: [['You', 'A♣ Q♦'], ['Them', 'A♠ J♦'], ['Board', 'A♥ 7♦ 4♣ 9♠ 2♣']], o: ['You, the Q kicker is higher', 'Them, the J kicker is higher', 'Split pot', 'Nobody has a pair'], w: 'Both have a pair of aces, so the next highest card (the kicker) decides. Q beats J.' },
  { id: 'chop', d: 2, q: 'The board is 5-6-7-8-9 of mixed suits and you both hold low cards. What happens?', o: ['Split pot', 'Highest hole card wins', 'Dealer wins', 'Redeal'], w: 'When the board is the best five-card hand for both players, they chop the pot.' },
  { id: 'sb', d: 2, q: 'Who posts the small blind?', o: ['The player left of the dealer button', 'The dealer button', 'The player right of the button', 'The big blind'], w: 'Blinds start left of the button: small blind, then big blind.' },
  { id: 'pos', d: 2, q: 'After the flop, which seat acts last and sees everyone else’s move first?', o: ['The dealer button', 'The small blind', 'The big blind', 'Under the gun'], w: 'Acting last is the strongest spot: you learn the most before you decide.' },
  { id: 'semi', d: 2, q: 'What is a semi-bluff?', o: ['Betting a draw that can still improve', 'Betting with the nuts', 'Folding a strong hand', 'Showing a card'], w: 'You might win right now if they fold, or later if your draw hits. Two ways to win.' },
  { id: 'fe', d: 2, q: 'What is “fold equity”?', o: ['The chance your bet makes them fold', 'Chips in the pot', 'Your fold count', 'A tournament prize'], w: 'Betting can win the pot with no showdown. That is the extra value of aggression.' },
  { id: 'potodds', d: 3, q: 'The pot is 60 chips including their bet, and you must call 20. How often must you win to break even?', o: ['25%', '10%', '33%', '50%'], w: '20 to win 80 chips total: 20 / 80 = 25%, or 3 to 1 pot odds.' },
  { id: 'pp', d: 3, q: 'How often are you dealt a pocket pair?', o: ['About 1 in 17', 'About 1 in 5', 'About 1 in 50', 'About 1 in 220'], w: 'There are 78 pairs out of 1,326 two-card hands: about 6%, or 1 in 17.' },
  { id: 'aa', d: 3, q: 'How often are you dealt pocket aces?', o: ['About 1 in 220', 'About 1 in 17', 'About 1 in 50', 'About 1 in 1000'], w: 'Six ways to hold two aces out of 1,326 hands: 1 in 221.' },
  { id: 'tilt', d: 2, q: 'What does “tilt” mean?', o: ['Playing badly because you are upset', 'A very tight style', 'A table limit', 'A kind of bluff'], w: 'Tilt is emotional play. A short break beats chasing losses.' },
  { id: 'omaha', d: 3, q: 'In Omaha you hold four cards. How many must you use at showdown?', o: ['Exactly two', 'Any number', 'At least one', 'All four'], w: 'Exactly two hole cards plus exactly three from the board. It surprises everyone once.' },
  { id: 'odds2', d: 3, q: 'Nut flush draw plus an open-ended straight draw: roughly how many outs?', o: ['About 15', 'About 9', 'About 4', 'About 25'], w: 'Flush 9 + straight 8, minus the 2 cards counted twice, gives about 15 outs: a monster draw.' },
];
const mixPick = (n = 5) => {
  let seen = []; try { seen = JSON.parse(localStorage.getItem('pp3d_fort_seen') || '[]'); } catch (e) {}
  const pool = (d) => QS.filter((q) => q.d === d && seen.indexOf(q.id) < 0), pickFrom = (list, c) => { const a = list.slice(), out = []; while (out.length < c && a.length) out.push(a.splice((Math.random() * a.length) | 0, 1)[0]); return out; };
  let pick = [].concat(pickFrom(pool(1), 2), pickFrom(pool(2), 2), pickFrom(pool(3), 1));
  if (pick.length < n) pick = pick.concat(pickFrom(QS.filter((q) => pick.indexOf(q) < 0), n - pick.length));      // run out of unseen questions: allow repeats
  pick.sort((a, b) => a.d - b.d); try { localStorage.setItem('pp3d_fort_seen', JSON.stringify(seen.concat(pick.map((q) => q.id)).slice(-16))); } catch (e) {}
  return dealt(pick);
};
const dealt = (list) => list.map((q) => { const idx = q.o.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [idx[i], idx[j]] = [idx[j], idx[i]]; } return { q, order: idx }; });
const OK = ['Spot on!', 'Correct!', 'Nailed it!', 'You read the cards well!', 'Yes!'], NO = ['Not quite.', 'Close one.', 'The cards say otherwise.', 'Ah, a classic trap.'];

function fortune({ sfx, buzz, ids }) {      // ids (tests only): play exactly these question ids
  const N = ids ? ids.length : 5; let W = 360, H = 540, t = 0, deck = ids ? dealt(ids.map((id) => QS.find((q) => q.id === id))) : mixPick(N), i = 0, sel = -1, right = 0, streak = 0, parts = [], shake = 0, fin = 0, said = '', started = false;
  const L = () => {                                                       // layout shared by draw() and down()
    const cur = deck[i], q = cur.q, px = W < 340 ? 15 : 16, lines = wrapLines(q.q, px, W - 52), cards = q.c ? 1 : 0, pad = wrapLines('You read the cards well! ' + q.w, 14, W - 52, 600), ex = sel >= 0 ? wrapLines(said, 14, W - 52, 600) : pad;
    const top = 58, cardH = cards ? 50 : 0, textH = Math.max(lines.length, 1) * (px + 6), pb = top + 14 + cardH + Math.max(textH, pad.length * 19 + 8) + 8;
    const n = q.o.length, nextH = 46, y0 = Math.max(pb + 6, H * .36), bh = clamp(Math.floor((H - y0 - nextH - 20) / n) - 7, 44, 58);
    return { cur, q, px, lines, ex, cards, cardH, panel: { x: 14, y: top, w: W - 28, h: pb - top }, btns: cur.order.map((oi, k) => ({ x: 18, y: y0 + k * (bh + 7), w: W - 36, h: bh, oi })), next: { x: 18, y: H - nextH - 10, w: W - 36, h: nextH } };
  };
  const card = (g, s, x, y, w, h) => { g.fillStyle = '#fffdf4'; rr(g, x, y, w, h, 4); g.fill(); g.strokeStyle = '#0003'; g.lineWidth = 1; g.stroke(); const red = /[♥♦]/.test(s); txt(g, s.slice(0, -1), x + w / 2, y + h * .36, Math.round(w * .5), red ? '#c01a2a' : '#111'); txt(g, s.slice(-1), x + w / 2, y + h * .72, Math.round(w * .55), red ? '#c01a2a' : '#111'); };
  return {
    init(w, h) { W = w; H = h; },
    update(dt) { t += dt; shake = Math.max(0, shake - dt); parts = stepParts(parts, dt); if (fin > 0) fin += dt; },
    draw(g, w, h) {
      W = w; H = h; const a = L(); g.save(); if (shake > 0) g.translate(rnd(-1, 1) * shake * 12, 0);
      bg(g, W, H, '#2a0a50', '#6a1a7a');
      for (let s = 0; s < 18; s++) { g.globalAlpha = .35 + .35 * Math.sin(t * 2 + s * 1.7); g.fillStyle = '#ffe9a8'; g.fillRect((s * 97 % W), (s * 53 % (H * .5)) + 30, 2, 2); } g.globalAlpha = 1;
      for (let s = 0; s < 7; s++) { g.fillStyle = s % 2 ? '#8a2a6a' : '#b03a7a'; g.beginPath(); g.moveTo(s * W / 7, 0); g.lineTo((s + 1) * W / 7, 0); g.lineTo((s + .5) * W / 7, 34 + Math.sin(t * 1.6 + s) * 2); g.fill(); }
      emo(g, '🎲', 34, 46, 38); emo(g, '🎩', 34, 28, 22); emo(g, '🪙', W - 34, 46, 38); emo(g, '👒', W - 34, 27, 22);
      g.save(); g.shadowColor = '#c08aff'; g.shadowBlur = 14 + Math.sin(t * 3) * 6; emo(g, '🔮', W / 2, 38, 44 + Math.sin(t * 2) * 2); g.restore();
      txt(g, 'Pop asks, Pip explains', W / 2, 12, 11, '#ffe9a8');
      /* speech panel */
      g.fillStyle = '#fffdf2'; rr(g, a.panel.x, a.panel.y, a.panel.w, a.panel.h, 14); g.fill(); g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.stroke();
      let y = a.panel.y + 14;
      if (a.cards) { const rows = a.q.c, n = rows.reduce((s, r) => s + r[1].split(' ').length, 0), gap = 10, cw = Math.min(30, (W - 52 - (rows.length - 1) * gap - rows.length * 2) / n), ch = cw * 1.3; let x = a.panel.x + (a.panel.w - (n * (cw + 2) + (rows.length - 1) * gap)) / 2;
        for (const r of rows) { const cs = r[1].split(' '); txt(g, r[0], x + cs.length * (cw + 2) / 2, y - 1, 10, '#6a3a8a'); cs.forEach((c, k) => card(g, c, x + k * (cw + 2), y + 6, cw, ch)); x += cs.length * (cw + 2) + gap; } y += a.cardH - 4; }
      if (sel < 0) { a.lines.forEach((l, k) => txt(g, l, W / 2, y + 10 + k * (a.px + 6), a.px, '#2a1248')); }
      else a.ex.forEach((l, k) => txt(g, l, W / 2, y + 8 + k * 19, 14, sel === 0 ? '#14683a' : '#7a2a2a'));
      /* answers */
      a.btns.forEach((b) => {
        const chosen = sel === b.oi, isRight = b.oi === 0, show = sel >= 0;
        g.fillStyle = show ? (isRight ? '#2e9a4a' : chosen ? '#b03a3a' : '#3a1c6655') : '#3a1c66'; rr(g, b.x, b.y, b.w, b.h, 12); g.fill(); g.strokeStyle = show && isRight ? '#9affb0' : '#ffd24a88'; g.lineWidth = 2; g.stroke();
        const lab = wrapLines(a.q.o[b.oi], 15, b.w - 24); const lh = 18; lab.slice(0, 3).forEach((l, k) => txt(g, l, b.x + b.w / 2, b.y + b.h / 2 + (k - (Math.min(3, lab.length) - 1) / 2) * lh, 15, show && !isRight && !chosen ? '#ffffff88' : '#fff'));
        if (show && (isRight || chosen)) txt(g, isRight ? '✓' : '✗', b.x + b.w - 16, b.y + b.h / 2, 20, '#fff');
      });
      if (sel >= 0) { const n = a.next; g.fillStyle = '#ffd24a'; rr(g, n.x, n.y, n.w, n.h, 14); g.fill(); txt(g, i === N - 1 ? 'See my fortune ▶' : 'Next question ▶', n.x + n.w / 2, n.y + n.h / 2, 18, '#2a1248'); }
      else { for (let k = 0; k < N; k++) { g.fillStyle = k < i ? '#ffd24a' : k === i ? '#fff' : '#ffffff44'; g.beginPath(); g.arc(W / 2 + (k - 2) * 20, H - 22, 6, 0, 7); g.fill(); } if (!started) txt(g, 'Tap an answer', W / 2, H - 44, 13, '#ffe9a8'); }
      drawParts(g, parts); g.restore();
    },
    down(x, y) {
      if (fin > 0) return; const a = L();
      if (sel < 0) { const b = a.btns.find((o) => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h); if (!b) return; started = true; sel = b.oi;
        if (sel === 0) { right++; streak++; said = OK[(Math.random() * OK.length) | 0] + ' ' + a.q.w; sfx.pickup(streak + 2); if (streak >= 2) sfx.win(); buzz(25); burst(parts, b.x + b.w / 2, b.y + b.h / 2, 26, ['#ffd24a', '#7aff9a', '#fff', '#ff5a8a'], 220); }
        else { streak = 0; said = NO[(Math.random() * NO.length) | 0] + ' ' + a.q.w; sfx.oops(); buzz(60); shake = .3; }
        sfx.reveal(); }
      else { const n = a.next; if (x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h) { sfx.tock(.6); if (i === N - 1) fin = .001; else { i++; sel = -1; said = ''; } } }
    },
    _L: L,      // layout probe for tests
    done() { return fin > .5; }, score: () => right, hud: () => 'Q' + Math.min(N, i + 1) + '/' + N + ' · ' + right + ' ✓',
  };
}

export const EXTRA_GAMES = [
  { id: 'skee', par: 220, tixRate: .068, e: '🟤', n: 'Skee-Ball', d: 'Swipe up to roll. Slow and steady hits the 50.', help: 'Swipe up to roll. Longer swipe = further. Fast swipes wobble. Corner holes pay 100.', unit: 'points', xpRate: .07, xpMax: 25, make: skee },
  { id: 'fortune', par: 4, tixRate: 3.8, e: '🔮', n: 'Fortune Teller', d: 'Pip and Pop quiz you on poker. Tickets for right answers.', help: 'Five poker questions. Tap the right answer, then read Pip’s tip.', unit: 'correct of 5', xpRate: 3.6, xpMax: 20, make: fortune },
];
