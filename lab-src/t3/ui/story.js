/* Story mirror for the lab: keeps the game's PROG.story summary ({act,frags,pound,mood,ending,intensity,sol}) and shows a Pound pill when the player is near the statue.
   Other lab modules read window.PPSTORY.state and subscribe with window.PPSTORY.sub((k, msg) => ...). Do NOT call bridge on('story') elsewhere: it keeps one handler per type. */
export function createStory({ on, send, near }) {
  const S = { state: { act: 1, frags: 0, pound: 0, mood: 'neutral', ending: null, intensity: 'standard', sol: 0 }, subs: [], sub(f) { S.subs.push(f); } };
  window.PPSTORY = S;
  const st = document.createElement('style');
  st.textContent = '#pd{position:fixed;right:12px;top:calc(150px + env(safe-area-inset-top));z-index:5;display:none;align-items:center;gap:8px;min-height:44px;padding:4px 14px;border-radius:999px;border:1px solid #ffd25a88;background:#0b1026e0;color:#ffe9a8;font:700 13px system-ui;cursor:pointer;pointer-events:auto}#pd.on{display:flex}#pd i{display:block;width:54px;height:8px;border-radius:5px;background:#ffffff22;overflow:hidden}#pd i b{display:block;height:100%;background:linear-gradient(90deg,#b8862a,#ffe28a)}body.emb #pd{top:calc(262px + env(safe-area-inset-top))}';
  st.textContent += '#pd.lean{background:#ffe28a;color:#241a05;border-color:#fff2b8;box-shadow:0 0 14px #ffd25a99}@media (prefers-reduced-motion:no-preference){#pd.lean{animation:pdp 1.6s ease-in-out infinite}}@keyframes pdp{50%{box-shadow:0 0 22px #ffd25add}}';
  document.head.appendChild(st);
  const pd = document.createElement('button'); pd.id = 'pd'; pd.setAttribute('aria-label', 'The Pound'); pd.innerHTML = '<span>\u{1FA99} Pound</span><i><b></b></i>';
  pd.onclick = () => send({ t: 'story', k: 'pound' }); document.body.appendChild(pd);
  const paint = () => { pd.querySelector('b').style.width = S.state.pound + '%'; pd.querySelector('span').textContent = S.state.lean ? '\u{1FA99} Draw' : '\u{1FA99} Pound'; pd.classList.toggle('lean', !!S.state.lean); pd.setAttribute('aria-label', 'The Pound, ' + S.state.pound + ' percent. ' + (S.state.lean ? 'Lean spell: tap to draw.' : 'Tap to top up.')); };
  on('story', (d) => { if (d.s) Object.assign(S.state, d.s); paint(); if (d.k === 'pound') { pd.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 450 }); } S.subs.forEach((f) => { try { f(d.k, d); } catch (e) {} }); });
  setInterval(() => { try { pd.classList.toggle('on', !!near()); } catch (e) {} }, 500);
  paint(); return S;
}
