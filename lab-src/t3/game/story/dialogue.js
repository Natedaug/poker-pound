/* Story dialogue / cutscene UI. A bottom sheet with a speaker portrait, typewriter text, tappable choices and a Skip button.
   Mobile first: the whole screen is the "next" target, every button is 44px+, no hover. Scripts are plain data:
     { s:'pip', t:'text' }                          a spoken line (speaker key looked up in the speaker table)
     { n:'text' }                                   a short stage direction (neutral, italic)
     { ch:[{ t:'label', then:[...nodes] }, ...] }   a choice; the picked branch plays, then the script carries on
   Any node may carry lv:'std' (standard and deep) or lv:'deep' (deep only). play() resolves { skipped, picks:[index...] }. */
import { state } from '../../core/config.js';
import { sfx } from '../audio.js';

const CSS = `
#sd{position:fixed;inset:0;z-index:20;display:none;flex-direction:column;justify-content:flex-end;background:linear-gradient(180deg,#0000 0%,#0000 38%,#05081cb3 100%);-webkit-user-select:none;user-select:none;touch-action:manipulation}
#sd.on{display:flex}
#sd .sd-skip{position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top));min-height:44px;min-width:44px;padding:10px 16px;border-radius:999px;border:1px solid #ffffff44;background:#0b1026dd;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer}
body.emb #sd .sd-skip{top:calc(104px + env(safe-area-inset-top))}
#sd .sd-box{position:relative;margin:0 auto calc(10px + env(safe-area-inset-bottom));width:min(560px,calc(100vw - 16px));min-height:132px;padding:14px 16px 12px;border-radius:20px;background:#0b1026f2;border:1px solid #ffd25a77;box-shadow:0 10px 32px #000b,inset 0 1px 0 #ffffff1f;display:flex;gap:12px;align-items:flex-start;color:#fff;animation:sdup .22s ease-out}
body.emb #sd .sd-box{margin-bottom:calc(84px + env(safe-area-inset-bottom))}
#sd .sd-box.r{flex-direction:row-reverse}
#sd .sd-por{flex:0 0 52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;border:3px solid #ffd25a;background:#222;box-shadow:0 3px 10px #0008}
#sd .sd-box.n .sd-por{display:none}
#sd .sd-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
#sd .sd-name{font:800 13px/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#ffd25a}
#sd .sd-box.r .sd-name{text-align:right}
#sd .sd-txt{font:600 17px/1.4 system-ui,-apple-system,sans-serif;color:#fff6e4;min-height:48px;white-space:pre-wrap}
#sd .sd-box.n .sd-txt{font-style:italic;color:#d9cfb4}
#sd .sd-ch{display:flex;flex-direction:column;gap:8px;margin-top:4px}
#sd .sd-ch button{min-height:48px;padding:10px 14px;border-radius:14px;background:#ffd25a;color:#1a1020;font:800 15px/1.2 system-ui,sans-serif;text-align:left;box-shadow:0 4px 12px #0008;cursor:pointer}
#sd .sd-ch button:active{transform:scale(.97)}
#sd .sd-hint{align-self:flex-end;font:600 12px system-ui,sans-serif;color:#ffffff99;animation:sdblink 1.2s infinite}
@keyframes sdup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes sdblink{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){#sd .sd-box{animation:none}#sd .sd-hint{animation:none}}
@media (max-width:360px){#sd .sd-txt{font-size:16px}#sd .sd-por{flex-basis:44px;height:44px;font-size:25px}}
`;

export function createDialogue() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = document.createElement('div'); root.id = 'sd'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Story');
  root.innerHTML = '<button class="sd-skip" aria-label="Skip this scene">Skip ⏭</button><div class="sd-box"><div class="sd-por"></div><div class="sd-main"><div class="sd-name"></div><div class="sd-txt" aria-live="polite"></div><div class="sd-ch"></div><div class="sd-hint">tap to continue ▾</div></div></div>';
  document.body.appendChild(root);
  const $ = (c) => root.querySelector(c), box = $('.sd-box'), por = $('.sd-por'), nm = $('.sd-name'), tx = $('.sd-txt'), chs = $('.sd-ch'), hint = $('.sd-hint'), skipB = $('.sd-skip');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SP = {}; let intensity = 'standard', isOpen = false, wake = null, typing = null, skipAll = false, choosing = null, prevPaused = false;
  const lvOk = (n) => !n.lv || (n.lv === 'std' ? intensity !== 'light' : intensity === 'deep');
  const finishTyping = () => { if (typing) { clearInterval(typing.iv); tx.textContent = typing.full; typing = null; return true; } return false; };
  const advance = () => { if (choosing) return; if (finishTyping()) return; if (wake) { const w = wake; wake = null; w(); } };
  const skip = () => { skipAll = true; finishTyping(); if (choosing) { const c = choosing; choosing = null; c(-1); } if (wake) { const w = wake; wake = null; w(); } };
  root.addEventListener('click', (e) => { if (e.target.closest('.sd-skip') || e.target.closest('.sd-ch')) return; advance(); });
  skipB.onclick = skip;
  addEventListener('keydown', (e) => { if (!isOpen) return; if (e.code === 'Enter' || e.code === 'Space' || e.code === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); advance(); } else if (e.code === 'Escape') { e.preventDefault(); skip(); } }, true);

  const show = (node) => new Promise((res) => {
    chs.innerHTML = ''; hint.style.display = '';
    const narr = node.n != null, sp = narr ? null : (SP[node.s] || { n: node.s, e: '✨', c: '#555' });
    box.classList.toggle('n', narr); box.classList.toggle('r', !!(sp && sp.right));
    if (sp) { por.textContent = sp.e; por.style.background = sp.c; nm.textContent = sp.n; } else nm.textContent = '';
    const full = String(narr ? node.n : node.t); tx.textContent = '';
    if (!narr) sfx.tock(.55 + (sp && sp.right ? -.25 : 0));
    wake = res;
    if (reduce) { tx.textContent = full; } else { let i = 0; typing = { full, iv: setInterval(() => { i += 2; tx.textContent = full.slice(0, i); if (i >= full.length) finishTyping(); }, 24) }; }
  });
  const choose = (opts) => new Promise((res) => {
    chs.innerHTML = ''; hint.style.display = 'none'; choosing = res;
    opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = o.t; b.onclick = () => { if (!choosing) return; choosing = null; sfx.tock(.8); res(i); }; chs.appendChild(b); });
  });

  async function play(nodes, opts = {}) {
    if (isOpen) return { skipped: true, picks: [] };
    intensity = opts.intensity || intensity; isOpen = true; skipAll = false; prevPaused = state.paused; state.paused = true;
    root.classList.add('on'); skipB.style.display = opts.noSkip ? 'none' : '';
    const q = nodes.filter(lvOk), picks = [];
    for (let i = 0; i < q.length && !skipAll; i++) {
      const n = q[i];
      if (n.ch) { const idx = await choose(n.ch); if (idx < 0) break; picks.push(idx); const sub = (n.ch[idx].then || []).filter(lvOk); q.splice(i + 1, 0, ...sub); continue; }
      await show(n);
    }
    const skipped = skipAll; finishTyping(); chs.innerHTML = ''; root.classList.remove('on'); isOpen = false; state.paused = prevPaused;
    return { skipped, picks };
  }
  return { play, setSpeakers(m) { Object.assign(SP, m); }, setIntensity(v) { if (v) intensity = v; }, get open() { return isOpen; } };
}
