/* DOM overlay: toast, fade, bike button, recenter chip, fps. Mobile first: 44px+ targets, safe areas. */
const $ = (id) => document.getElementById(id);
// write textContent only when it changed (no per-frame DOM mutation)
const txt = (e, v) => { v = String(v); if (e._t !== v) { e._t = v; e.textContent = v; } };
export const hud = {
  toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(hud._h); hud._h = setTimeout(() => t.classList.remove('on'), 2800); },
  fade(cb) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { cb(); setTimeout(() => f.classList.remove('on'), 120); }, 260); },
  bike(label, dim, onTap) { const b = $('rb'); if (b.textContent !== label) b.textContent = label; const o = dim ? '0.6' : '1'; if (b._o !== o) { b._o = o; b.style.opacity = o; } if (onTap) b.onclick = onTap; },
  recenter(show, onTap) { const b = $('rc'); b.classList.toggle('on', !!show); if (onTap) b.onclick = onTap; },
  hop(show, onTap) { const b = $('hb'); b.classList.toggle('on', !!show); if (onTap) b.onclick = onTap; },
  jet(label, state, onTap) { const b = $('jb'); if (b.textContent !== label) b.textContent = label; if (b.dataset.s !== state) b.dataset.s = state; if (onTap) b.onclick = onTap; },
  disc(n, tot) { const e = $('disc'); if (e) txt(e, '🔍 Secrets ' + n + '/' + tot); },
  tour(n, tot) { const e = $('tour'); if (e) txt(e, n == null ? '' : n >= tot ? '📮 Tour complete!' : '📮 Stamps ' + n + '/' + tot); },
  fps(t) { const e = $('fps'); if (e) txt(e, t); },
  quest(count, combo, best) { txt($('qc'), count); const qc = $('qcombo'); txt(qc, combo); txt($('qbest'), best); const on = !!combo; if (qc._on !== on) { qc._on = on; qc.classList.toggle('on', on); } },
  pop(text) { const e = $('pop'); e.textContent = text; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  compass(rad, dist) { const c = $('cmp'); if (rad == null) { c._on = 0; c.classList.remove('on'); return; } if (!c._on) { c._on = 1; c.classList.add('on'); } const a = $('cmpa'), r = 'rotate(' + rad.toFixed(2) + 'rad)'; if (a._r !== r) { a._r = r; a.style.transform = r; } txt($('cmpd'), Math.round(dist) + ' m'); },
  noGL() { $('nogl').style.display = 'flex'; },
};
