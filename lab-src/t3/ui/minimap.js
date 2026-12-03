/* Map: a small always-visible minimap; tap it for the full town map (every place, chips, found secrets, bikes). Tap a place on the big map to travel there. */
import { kindOf, doorOf, TAG } from '../world/doors.js';
const $ = (id) => document.getElementById(id);
const COL = { path: '#c9b890', grass: '#2f6b3e', water: '#2a6fb0', bld: '#7a5a3a', me: '#ff4d8d', chip: '#ffd24a', sec: '#7ae6ff', bike: '#ffffff', door: '#ffe9a0' };

export function createMap(D, { goto, worldMap, peekTo, pos }) {
  const mm = $('mm'), ov = $('mapov'), big = $('mmbig'), W = D.w, H = D.h;
  const base = document.createElement('canvas'), K = 16; base.width = W * K; base.height = H * K;                     // static layer: ground, water, buildings (drawn once)
  { const g = base.getContext('2d'); g.fillStyle = COL.grass; g.fillRect(0, 0, base.width, base.height);
    for (let z = 0; z < H * 2; z++) for (let x = 0; x < W * 2; x++) if (D.bg && D.bg[z] && D.bg[z][x] === '1') { g.fillStyle = COL.water; g.fillRect(x * K / 2, z * K / 2, K / 2 + 1, K / 2 + 1); }
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (D.path[z * W + x] === 1) { g.fillStyle = COL.path; g.fillRect(x * K, z * K, K, K); }
    D.poi.forEach((p) => { if (p.sp || !p.tex) return; g.fillStyle = p.c || COL.bld; g.fillRect(p.x * K, p.y * K, p.w * K, p.h * K); g.strokeStyle = '#0006'; g.lineWidth = 2; g.strokeRect(p.x * K, p.y * K, p.w * K, p.h * K); }); }
  const places = D.poi.filter((p) => p.n && !p.id.startsWith('col:') && !p.id.startsWith('g:'));
  let open = false, hitBoxes = [];
  const draw = (cv, S, labels) => {
    const g = cv.getContext('2d'), u = Math.min(cv.width / W, cv.height / H), sx = u, sz = u, ox = (cv.width - W * u) / 2, oz = (cv.height - H * u) / 2; g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate(ox, oz); g.drawImage(base, 0, 0, W * u, H * u);
    const dot = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x * sx, z * sz, r, 0, 6.283); g.fill(); };
    const R = labels ? 1.6 : 1;
    S.chips.forEach((c) => { if (c.on && !c.air) dot(c.x, c.z, (c.big ? 5 : 3.4) * R, COL.chip); });
    S.chips.forEach((c) => { if (c.on && c.air) { dot(c.x, c.z, 4 * R, '#7ae6ff'); } });
    S.secrets.forEach((s) => dot(s.x, s.z, 3.6 * R, COL.sec));
    if (labels) { S.bikes.forEach((b) => dot(b.x, b.z, 3, COL.bike)); hitBoxes = []; g.font = '700 ' + Math.max(11, sx * .62) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
      places.forEach((p) => { const cx = (p.x + p.w / 2) * sx, cz = (p.y + p.h / 2) * sz, t = (p.e || '') + ' ' + p.n; const m = g.measureText(t); g.fillStyle = '#000b'; g.fillRect(cx - m.width / 2 - 5, cz - 10, m.width + 10, 20); g.fillStyle = '#fff'; g.fillText(t, cx, cz + 1); hitBoxes.push({ id: p.id, x: cx - m.width / 2 - 5, y: cz - 10, w: m.width + 10, h: 20 }); }); }
    if (!labels) { g.font = '9px system-ui,"Apple Color Emoji","Segoe UI Emoji"'; g.textAlign = 'center'; g.textBaseline = 'middle'; places.forEach((p) => { if (kindOf(p) === 'find') return; const cx = (p.x + p.w / 2) * sx, cz = (p.y + p.h / 2) * sz; g.fillStyle = '#000a'; g.beginPath(); g.arc(cx, cz, 6, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.fillText(p.e || '•', cx, cz + .5); }); }
    g.save(); g.translate(S.x * sx, S.z * sz); g.rotate(-S.face + Math.PI); g.fillStyle = COL.me; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9 * R); g.lineTo(6 * R, 7 * R); g.lineTo(0, 3 * R); g.lineTo(-6 * R, 7 * R); g.closePath(); g.fill(); g.stroke(); g.restore(); g.restore();
  };
  /* Town map list: the explicit, optional lookup. Tap a place: the camera peeks at it and a tap-marker route leads you there. */
  const list = $('mmlist'), key = '<div class="mk">Walk up to a door and the Enter button appears. A soft glint over a door or a person means something to try.</div>';
  let journalHtml = '';   // hook for the coming Town Journal (chips, secrets, Ribbon Run, regulars, stamps): the sheet shows whatever html is set here under the places
  const fillList = (S) => { if (!list) return; const rows = places.filter((p) => kindOf(p) !== 'find').map((p) => { const [ax, az] = doorOf(p); return { p, d: Math.hypot(S.x - ax, S.z - az) }; }).sort((a, b) => a.d - b.d);
    list.innerHTML = key + rows.map((r) => '<button type="button" class="mr" data-id="' + String(r.p.id).replace(/"/g, '') + '"><span class="me">' + (r.p.e || '•') + '</span><span class="mn">' + String(r.p.n).replace(/</g, '&lt;') + '<small>' + TAG[kindOf(r.p)] + '</small></span><span class="md">' + Math.round(r.d) + ' m</span></button>').join('') + '<div id="mmj" class="mj" hidden></div>'; if (journalHtml) { const j = list.querySelector('#mmj'); j.innerHTML = journalHtml; j.hidden = false; }
    list.querySelectorAll('.mr').forEach((b) => { b.onclick = () => { open = false; ov.classList.remove('on'); listOn(false); if (peekTo) peekTo(b.dataset.id); }; }); };
  let lastS = null; const listOn = (v) => { if (!list) return; list.classList.toggle('on', v); big.style.display = v ? 'none' : ''; const b = $('mmp'); if (b) b.textContent = v ? '🗺️ Map' : '📍 Places'; if (v) fillList(lastS || pos()); };
  { const b = $('mmp'); if (b) b.onclick = () => listOn(!list.classList.contains('on')); }
  mm.onclick = () => { open = true; ov.classList.add('on'); listOn(false); sizeBig(); };
  $('mmx').onclick = () => { open = false; ov.classList.remove('on'); listOn(false); };
  $('mmw').onclick = () => { open = false; ov.classList.remove('on'); worldMap(); };
  const sizeBig = () => { const mw = Math.min(innerWidth - 24, 560), s = Math.min(mw / W, (innerHeight - 170) / H); big.width = Math.round(W * s); big.height = Math.round(H * s); big.style.width = big.width + 'px'; big.style.height = big.height + 'px'; };
  addEventListener('resize', () => { if (open) sizeBig(); });
  big.onclick = (e) => { const r = big.getBoundingClientRect(), x = (e.clientX - r.left) * big.width / r.width, y = (e.clientY - r.top) * big.height / r.height; const h = hitBoxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); if (h) { open = false; ov.classList.remove('on'); goto(h.id); } };
  let acc = 0;
  return { journal: { set(html) { journalHtml = String(html || ''); } }, isOpen: () => open, update(dt, S) { lastS = S; acc += dt; if (acc < (open ? .08 : .2)) return; acc = 0; draw(open ? big : mm, S, open); } };
}
