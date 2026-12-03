/* Carnival Row midway: eight booths (skill games and a poker-trivia Fortune Teller) in one full-screen overlay (Ring Toss, Whack-a-Mole, Can Smash, High Striker).
   Mobile-first single-tap controls. Free to play: rewards are XP only (small, capped per day) and are reported to the game page. */
import { GAMES } from './games.js';
import { sfx } from '../audio.js';

const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const day = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const dayHash = () => { const d = new Date(); return (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) | 0; };
const DAILY_CAP = 120, TIX_CAP = 120;   // a casual session (about 5 plays) is roughly 75 tickets and 70 XP; the caps stop at about 8 plays a day
/* Ticket prizes: cosmetic wardrobe items only, never bankroll. [id, wardrobe category, name, emoji, cost]. Every id exists in data/outfits.json under that category.
   Prices assume ~75 tickets for a casual session: a tee is about a day, a cardigan or hat 2 to 3 days, the fancy hats about a week. */
const CATS = [['tee', '👕 Tees'], ['cardi', '🧶 Cardis'], ['head', '🎩 Hats'], ['neck', '🧣 Neck']];
const PRIZES = [
  ['tee_ramen', 'tee', 'Cheap Ramen Co. Tee', '🍜', 60], ['tee_sailor', 'tee', 'Sailor Stripe Tee', '⚓', 60], ['tee_picnic', 'tee', 'Picnic Check Tee', '🧺', 60],
  ['tee_cola', 'tee', 'Pound Cola Tee', '🥤', 70], ['tee_cherry', 'tee', 'Cherry Dots Tee', '🍒', 70], ['tee_daisy', 'tee', 'Daisy Chain Tee', '🌼', 70], ['tee_tide', 'tee', 'Tide Pool Tee', '🌊', 70],
  ['tee_sweet', 'tee', 'Sweetheart Tee', '💕', 70], ['tee_fold', 'tee', 'Have a Nice Fold Tee', '🃏', 80], ['tee_pelicans', 'tee', 'Meridian Pelicans Tee', '🐦', 90], ['tee_rovers', 'tee', 'Riverboat Rovers FC Tee', '⚽', 90],
  ['tee_dunk', 'tee', 'Dust Bowl Dunkers Tee', '🏀', 100], ['tee_lucky', 'tee', 'Lucky Stars Tee', '⭐', 110], ['tee_zoom', 'tee', 'Zoom Athletics Tee', '👟', 130], ['tee_n23', 'tee', 'Number 23 Tee', '🏅', 130],
  ['tee_bang', 'tee', 'Bang Bang Comedy Hour Tee', '🎭', 150], ['tee_chip', 'tee', 'Gold Chip Casino Tee', '🪙', 180],
  ['cd_oat', 'cardi', 'Oatmeal Cardigan', '🧶', 140], ['cd_sage', 'cardi', 'Sage Cardigan', '🌿', 140], ['cd_rose', 'cardi', 'Rosewater Cardigan', '🌹', 150], ['cd_prep', 'cardi', 'Prep Stripe Cardigan', '🎓', 150],
  ['cd_mustard', 'cardi', 'Mustard Cardigan', '🌻', 150], ['cd_lav', 'cardi', 'Lavender Dots Cardigan', '💜', 170], ['cd_check', 'cardi', 'Checker Cardigan', '♟️', 200], ['cd_argyle', 'cardi', 'Argyle Cardigan', '🔷', 220],
  ['cd_heart', 'cardi', 'Heart Cardigan', '💖', 260], ['cd_star', 'cardi', 'Starry Cardigan', '🌟', 300],
  ['rag', 'head', 'Rag Bandana', '🧵', 90], ['beanie', 'head', 'Watch Cap', '🧢', 110], ['floppy', 'head', 'Floppy Straw Hat', '👒', 130], ['newsboy', 'head', 'Newsboy Cap', '🧢', 170],
  ['boater', 'head', 'Boater (Pip\u2019s favourite)', '👒', 240], ['cowboy', 'head', 'Poker Stetson', '🤠', 380], ['fedora', 'head', 'Fedora', '🕴️', 450], ['tophat', 'head', 'Top Hat', '🎩', 650],
  ['kerchief', 'neck', 'Neckerchief', '🧣', 80], ['wool', 'neck', 'Wool Scarf', '🧣', 120], ['varsity', 'neck', 'Varsity Scarf', '🏈', 150], ['bow', 'neck', 'Bow Tie', '🎀', 240], ['string', 'neck', 'String Tie', '🤠', 270], ['cravat', 'neck', 'Silk Cravat', '💎', 500],
].map(([id, k, n, e, cost]) => ({ id, k, n, e, cost }));
export const tickets = () => lsGet('pp3d_tix', 0);

const CSS = `#cvl{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;background:#1a0a2e;color:#fff;font-family:system-ui,sans-serif;touch-action:none;user-select:none}
#cvl.on{display:flex}#cvl .hd{display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 14px 8px;background:#2a1248}
#cvl .hd b{flex:1;font-size:17px}#cvl .hd button{background:#ffffff1f;border:0;color:#fff;border-radius:10px;font-size:18px;width:44px;height:44px}
#cvl canvas{flex:1;width:100%;min-height:0;display:block}#cvl .ft{padding:8px 14px max(10px,env(safe-area-inset-bottom));background:#2a1248;font-size:13px;text-align:center;opacity:.9}
#cvl .pn{position:absolute;inset:calc(max(10px,env(safe-area-inset-top)) + 52px) 0 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:10px;padding:18px;background:#1a0a2e;overflow:auto}#cvl .pn>:first-child{margin-top:auto}#cvl .pn>:last-child{margin-bottom:auto}
#cvl .pn h2{margin:0;font-size:26px}#cvl .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:380px}
#cvl .gc{background:#3a1c66;border:2px solid #ffd24a55;border-radius:16px;padding:12px 8px;color:#fff;font-size:14px;display:flex;flex-direction:column;align-items:center;gap:4px}
#cvl .gc span{font-size:34px}#cvl .gc small{opacity:.75;font-size:11px;text-align:center}#cvl .bt{background:#ffd24a;color:#2a1248;border:0;border-radius:14px;font-size:16px;font-weight:700;padding:12px 22px}
#cvl .bt.g{background:#ffffff22;color:#fff}#cvl .tb{display:flex;gap:6px;width:100%;max-width:380px}#cvl .tb button{flex:1;min-height:44px;border-radius:12px;border:2px solid #ffd24a44;background:#2a1248;color:#fff;font-size:13px;font-weight:700;padding:0 2px}#cvl .tb button.on{background:#ffd24a;color:#2a1248}#cvl .gc{min-height:44px}`;

export function createCarnival({ send, onClose }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const ov = document.createElement('div'); ov.id = 'cvl';
  ov.innerHTML = '<div class="hd"><button id="cvb" aria-label="Back">‹</button><b id="cvt">Carnival</b><span id="cvs"></span><button id="cvx" aria-label="Close">✕</button></div><canvas id="cvc"></canvas><div class="ft" id="cvf"></div><div class="pn" id="cvp"></div>';
  document.body.appendChild(ov);
  const $ = (i) => document.getElementById(i), cv = $('cvc'), g = cv.getContext('2d'), pn = $('cvp');
  let cur = null, raf = 0, last = 0, W = 0, H = 0, open = false, over = false;
  const daily = () => GAMES[dayHash() % GAMES.length];
  const best = () => lsGet('pp3d_carn_best', {}), won = () => lsGet('pp3d_prizes', []);
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height); cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  const menu = () => { sfx.booth && sfx.booth();
    cancelAnimationFrame(raf); cur = null; over = false; $('cvt').textContent = '🎪 Carnival Row'; $('cvs').textContent = ''; $('cvf').textContent = 'Pick a booth. Free to play, XP prizes only.';
    const b = best(), dl = daily(), done = lsGet('pp3d_daily_done', '') === day();
    pn.style.display = 'flex'; pn.innerHTML = '<h2>🎪 The Midway</h2><div class="gc" style="width:100%;max-width:380px;flex-direction:row;gap:12px;border-color:#ffd24a"><span>⭐</span><div><b>Daily Challenge</b><small style="display:block;text-align:left">' + (done ? '✅ Done today. Back tomorrow!' : dl.e + ' ' + dl.n + ': score ' + dl.par + '+ for +20 🎟️ and +10 XP') + '</small></div></div><div class="gr">' + GAMES.map((x) => '<button class="gc" data-id="' + x.id + '"><span>' + x.e + '</span><b>' + x.n + '</b><small>' + x.d + '</small><small>best ' + (b[x.id] || 0) + '</small></button>').join('') + '<button class="gc" data-id="_prizes"><span>🎁</span><b>Prize Counter</b><small>Tees, cardis, hats, scarves</small><small>🎟️ ' + tickets() + '</small></button></div>';
    pn.querySelectorAll('.gc').forEach((el) => el.onclick = () => { sfx.bell(); if (el.dataset.id === '_prizes') prizes(); else start(el.dataset.id); });
  };
  let pcat = 'tee';
  const prizes = (cat) => {
    if (typeof cat === 'string') pcat = cat; cancelAnimationFrame(raf); cur = null; $('cvt').textContent = '🎁 Prize Counter'; $('cvs').textContent = '🎟️ ' + tickets(); $('cvf').textContent = 'Win tickets at the booths. Prizes are outfits only.'; pn.style.display = 'flex';
    const list = PRIZES.filter((p) => p.k === pcat).sort((a, b) => a.cost - b.cost), nOwn = (c) => PRIZES.filter((p) => p.k === c && won().includes(p.id)).length;
    pn.innerHTML = '<h2>🎁 Prize Counter</h2><div style="opacity:.85">You have <b>🎟️ ' + tickets() + '</b> tickets</div><div class="tb">' + CATS.map((c) => '<button data-c="' + c[0] + '" class="' + (c[0] === pcat ? 'on' : '') + '">' + c[1] + '<br><small>' + nOwn(c[0]) + '/' + PRIZES.filter((p) => p.k === c[0]).length + '</small></button>').join('') + '</div><div class="gr">' + list.map((p) => { const own = won().includes(p.id); return '<button class="gc" data-id="' + p.id + '" style="' + (own ? 'opacity:.5' : tickets() < p.cost ? 'opacity:.75' : '') + '"><span>' + p.e + '</span><b>' + p.n + '</b><small>' + (own ? '✅ Won' : '🎟️ ' + p.cost) + '</small></button>'; }).join('') + '</div><button class="bt g" id="cvm">Back</button>';
    $('cvm').onclick = menu; pn.querySelectorAll('.tb button').forEach((el) => el.onclick = () => { sfx.tock(.5); prizes(el.dataset.c); });
    pn.querySelectorAll('.gc').forEach((el) => el.onclick = () => { const p = PRIZES.find((q) => q.id === el.dataset.id); if (won().includes(p.id)) return; if (tickets() < p.cost) { sfx.oops(); $('cvf').textContent = 'Need ' + (p.cost - tickets()) + ' more tickets for that one.'; return; } lsSet('pp3d_tix', tickets() - p.cost); lsSet('pp3d_prizes', won().concat(p.id)); send({ t: 'prize', id: p.id, k: p.k, n: p.n }); sfx.win(); prizes(); });
  };
  const start = (id, quiet) => {
    const def = GAMES.find((x) => x.id === id); if (!def) { menu(); return; } sfx.booth && sfx.booth(def.id); cur = def.make({ sfx, buzz: (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} } }); cur.def = def; over = false;
    $('cvt').textContent = def.e + ' ' + def.n; $('cvf').textContent = def.help; pn.style.display = 'none'; fit(); cur.init(W, H); last = performance.now(); cancelAnimationFrame(raf); loop(last);   // cancel first: a replay used to stack a second rAF chain
  };
  const finish = () => {
    over = true; const sc = cur.score(), def = cur.def, bb = best(), isBest = sc > (bb[def.id] || 0); if (isBest) { bb[def.id] = sc; lsSet('pp3d_carn_best', bb); }
    const td = lsGet('pp3d_carn_day', { d: day(), xp: 0 }); if (td.d !== day()) { td.d = day(); td.xp = 0; }
    let xp = Math.min(def.xpMax, Math.round(sc * def.xpRate)); if (!td.p) td.p = []; if (td.p.indexOf(def.id) < 0 && sc > 0) { xp += 5; td.p.push(def.id); }
    xp = Math.max(0, Math.min(xp, DAILY_CAP - td.xp)); td.xp += xp; lsSet('pp3d_carn_day', td);
    let tx = Math.max(sc > 0 ? 1 : 0, Math.round(sc * def.tixRate)); const tt = lsGet('pp3d_tix_day', { d: day(), n: 0 }); if (tt.d !== day()) { tt.d = day(); tt.n = 0; } tx = Math.max(0, Math.min(tx, TIX_CAP - tt.n)); tt.n += tx; lsSet('pp3d_tix_day', tt); lsSet('pp3d_tix', tickets() + tx);
    let dbl = 0; if (sc >= def.par && def.id === daily().id && lsGet('pp3d_daily_done', '') !== day()) { lsSet('pp3d_daily_done', day()); dbl = 1; xp += 10; tx += 20; lsSet('pp3d_tix', tickets() + 20); }
    send({ t: 'carnival', g: def.id, score: sc, xp, best: isBest });
    const run = cur;
    setTimeout(() => {
      if (!open || cur !== run) return;
      pn.style.display = 'flex'; pn.innerHTML = '<h2>' + (isBest && sc ? '🏆 New best!' : sc ? '🎉 Nice!' : 'So close!') + '</h2><div style="font-size:44px;font-weight:800">' + sc + '</div><div>' + def.unit + ' · +' + xp + ' XP · +' + tx + ' 🎟️' + (dbl ? '<br>⭐ Daily Challenge complete!' : '') + (xp === 0 && td.xp >= DAILY_CAP ? ' (daily prize limit reached)' : '') + '</div><button class="bt" id="cva">Play again</button><button class="bt g" id="cvm">Other booths</button>' + (tickets() >= 60 ? '<button class="bt g" id="cvz">🎁 Prize Counter (' + tickets() + ')</button>' : '');
      if ($('cvz')) $('cvz').onclick = () => prizes();
      $('cva').onclick = () => start(def.id); $('cvm').onclick = menu; sfx.bell();
    }, 700);
  };
  const loop = (now) => {
    raf = requestAnimationFrame(loop); if (!open || !cur) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
    cur.update(dt); g.clearRect(0, 0, W, H); cur.draw(g, W, H); $('cvs').textContent = cur.hud ? cur.hud() : '';
    if (!over && cur.done()) finish();
  };
  cv.addEventListener('pointerdown', (e) => { if (cur && !over) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const [x, y] = pos(e); cur.down(x, y); } });
  cv.addEventListener('pointerup', (e) => { if (cur && !over && cur.up) { const [x, y] = pos(e); cur.up(x, y); } });
  cv.addEventListener('pointermove', (e) => { if (cur && !over && cur.move) { const [x, y] = pos(e); cur.move(x, y); } });
  const close = () => { sfx.booth && sfx.booth(); open = false; cancelAnimationFrame(raf); ov.classList.remove('on'); onClose && onClose(); };
  $('cvx').onclick = close; $('cvb').onclick = () => { sfx.booth && sfx.booth(); if (cur) menu(); else close(); };
  addEventListener('resize', () => { if (open && cur) { fit(); cur.init && cur.resize && cur.resize(W, H); } });
  return { open(id) { open = true; ov.classList.add('on'); fit(); if (id === 'prizes') prizes(); else if (id) start(id); else menu(); }, get isOpen() { return open; } };
}
