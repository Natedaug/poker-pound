/* ---------- v104: performance pass (ct95). Setting "Performance": Auto / High / Low, remembered (pp_perf). The 3D town's governor (lab-src/t3/core/renderer.js)
   owns tiers 0-2 with hysteresis; this block is the game-page side: the setting row, telling the lab (postMessage {t:'perfmode'}), a Low look for the page
   (decorative infinite animations off, flat table, reduced epic moments), following the lab's tier in Auto, and unloading the hidden town after a few idle minutes
   so a phone gets its GPU memory back. High never removes anything; Low and Auto only ever trade extras for smoothness. ---------- */
(function(){
 if(window.PERF95)return;
 const $=id=>document.getElementById(id),MODES=['auto','high','low'],LBL={auto:'Auto',high:'High',low:'Low'};
 let mode='auto';try{const m=localStorage.getItem('pp_perf');if(MODES.indexOf(m)>=0)mode=m}catch(e){}
 const S={mode,labTier:null,idleMs:150000,unloads:0};
 const st=document.createElement('style');st.textContent=
  'html.perf-low #tabbar button[data-t=play].on span{animation:tbpop .42s cubic-bezier(.3,1.6,.5,1) both!important}'+
  'html.perf-low #menu #heroplay::after,html.perf-low .pbud .bd,html.perf-low .pbud .eyes,html.perf-low .pbud.pop .peye,html.perf-low #tbduo i,html.perf-low #pphb.dot::before{animation:none!important}'+
  'html.perf-low #menu #heroplay::after{display:none}';
 st.textContent+='.pp-paused,.pp-paused *,.pp-paused::before,.pp-paused::after{animation-play-state:paused!important}';
 document.head.appendChild(st);
 /* decorative infinite animations (Pip's bob and blink are SVG transforms, which Chrome and Safari animate on the main thread) only run while on screen; off-screen ones forced a style recalc every frame */
 {const SEL='.pbud,#heroplay,#tbduo i,#pphb,#tabbar button[data-t=play] span';
  if(window.IntersectionObserver){const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('pp-paused',!e.isIntersecting)),{rootMargin:'30px'});
   const scan=()=>{try{document.querySelectorAll(SEL).forEach(el=>{if(!el.__pp95){el.__pp95=1;io.observe(el)}})}catch(e){}};scan();setInterval(scan,3000)}}
 function toLab(){try{if(typeof TW3!=='undefined'&&TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'perfmode',mode:S.mode},'*')}catch(e){}}
 /* the page's own look: Low (set by the player, or by the town's governor reaching its lowest tier in Auto) */
 function look(){const low=S.mode==='low'||(S.mode==='auto'&&S.labTier===0);document.documentElement.classList.toggle('perf-low',low);return low}
 let epicPrev=null;
 function apply(){
  const low=look();
  try{if(typeof GL3!=='undefined'&&GL3.ok){if(S.mode==='low'&&GL3.on){GL3.set(false);S.gl3Off=1}else if(S.mode==='high'&&!GL3.on){GL3.set(true);S.gl3Off=0}}}catch(e){}
  try{if(window.EPIC91){if(S.mode==='low'&&EPIC91.mode()==='full'){epicPrev='full';EPIC91.setMode('reduced')}else if(S.mode!=='low'&&epicPrev&&EPIC91.mode()==='reduced'){EPIC91.setMode(epicPrev);epicPrev=null}}}catch(e){}
  S.low=low;draw();
 }
 const NOTE={auto:'Performance: Auto. The game lowers effects by itself if your phone struggles.',high:'Performance: High. Full effects (uses more battery).',low:'Performance: Low. Simpler graphics, smoother and cooler.'};
 function set(m,quiet){if(MODES.indexOf(m)<0)return;S.mode=m;try{localStorage.setItem('pp_perf',m)}catch(e){}toLab();apply();if(!quiet)try{toast(NOTE[m])}catch(e){}}
 function btn(){return $('perfb')}
 function draw(){const b=btn();if(!b)return;b.textContent=LBL[S.mode]+(S.mode==='auto'&&S.labTier===0?' (low now)':'');b.classList.toggle('on',S.mode==='high');b.setAttribute('aria-label','Performance: '+LBL[S.mode])}
 function row(){if(btn())return true;const r=$('spd')&&$('spd').closest('.srow');if(!r)return false;
  const n=r.cloneNode(true);n.firstElementChild.textContent='Performance';const b=n.querySelector('button');b.id='perfb';b.className='tg';b.style.minHeight='44px';
  b.onclick=()=>set(MODES[(MODES.indexOf(S.mode)+1)%3]);r.after(n);draw();return true}
 {let n=0;if(!row()){const iv=setInterval(()=>{if(row()||++n>40)clearInterval(iv)},450)}}
 try{const _d=drawSettings;drawSettings=function(){const r=_d.apply(this,arguments);row();draw();return r}}catch(e){}
 /* the lab reports its tier; Auto follows it so the page and the town agree. A fresh lab also needs the saved mode. */
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='perf'){S.labTier=d.tier;if(S.mode==='auto')apply();else draw()}
  else if(d.t==='ready'){toLab()}});
 /* unload the town after it has been hidden for a while (frees GPU memory and timers; the next visit reloads it like any scene hop) */
 {let tm=0;const arm=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{if(typeof TW3==='undefined'||!TW3.fr||TW3.on||(typeof TW!=='undefined'&&TW.open))return;
   TW3.fr.src='about:blank';TW3.sc=null;TW3.ready=0;TW3.fr.style.opacity=0;S.unloads++}catch(e){}},S.idleMs)};
  try{const h=tw3Hide;tw3Hide=function(){const r=h.apply(this,arguments);arm();return r}}catch(e){}
  try{const s=tw3Show;tw3Show=function(){clearTimeout(tm);return s.apply(this,arguments)}}catch(e){}}
 apply();
 window.PERF95=S;S.set=set;S.apply=apply;
})();
