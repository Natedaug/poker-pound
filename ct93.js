/* ---------- v103: UI/UX pass (ct93). Additive only: design tokens, global focus rings, calmer toasts (merge duplicates, bounded queue,
   never block taps), one overlay manager so Back and Escape close every sheet, offline banner, plain-language errors with a way out,
   empty states, reduced motion, safe-area padding, Pip never sits on top of an open sheet. No game state is touched. ---------- */
(function(){
 if(window.PPUX)return;
 const $=id=>document.getElementById(id),Q=s=>document.querySelector(s);
 const vis=e=>!!e&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
 const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
 const PANELS='#au,#pf,#lbpanel,#shoppanel,#progpanel,#hpanel,#rpanel,#hotdpanel,#twpanel,#cmsheet,#codex,#tpanel';
 /* ---------- CSS: tokens + rules ---------- */
 const css=
 ':root{--ux-s1:4px;--ux-s2:8px;--ux-s3:12px;--ux-s4:16px;--ux-s5:24px;--ux-r1:8px;--ux-r2:12px;--ux-r3:16px;'+
  '--ux-e1:0 1px 2px #0006;--ux-e2:0 4px 12px -4px #000b;--ux-e3:0 12px 32px -8px #000c;--ux-t1:12px;--ux-t2:13px;--ux-t3:15px;--ux-t4:18px;'+
  '--ux-focus:#ffd25a;--ux-muted:#d8d2bd;--ux-nav:66px}'+
 /* focus: every interactive thing gets one clear ring (zero specificity so existing rings still win) */
 ':where(a,button,input,select,textarea,summary,[tabindex],[role=button],[onclick]):focus-visible{outline:3px solid var(--ux-focus);outline-offset:2px}'+
 ':where(input,select,textarea):focus-visible{outline-offset:1px}'+
 /* placeholders and hint text: readable, not ghostly */
 '::placeholder{color:#b9bfae!important;opacity:1!important}'+
 ':where(#menu,#au,#pf,#lbpanel,#shoppanel,#progpanel,#hpanel,#rpanel,#tpanel,#twpanel,#codex) :where(small,.dim,.sec,.sh){min-height:0}'+
 '.dim{color:var(--ux-muted)}'+
 /* safe areas for notched phones in landscape */
 '#au,#pf,#hpanel,#rpanel,#progpanel,#shoppanel,#lbpanel,#hotdpanel,#twpanel{padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-bottom:max(18px,env(safe-area-inset-bottom,0px))}'+
 /* panels: header stays reachable while the list scrolls; extra room at the end so Pip never hides the last row */
 ':where(#pf,#hpanel,#rpanel,#progpanel,#shoppanel,#lbpanel,#hotdpanel,#twpanel) .ph{position:sticky;top:-18px;z-index:3;margin:-18px 0 0;padding:18px 0 8px;background:color-mix(in srgb,var(--bg) 96%,transparent);min-height:44px}'+
 ':where(#pf,#hpanel,#rpanel,#progpanel,#shoppanel,#lbpanel,#hotdpanel,#twpanel) .ph button{min-width:44px;min-height:44px;border-radius:var(--ux-r2)}'+
 ':where(#pf,#hpanel,#rpanel,#progpanel,#shoppanel,#lbpanel,#hotdpanel,#twpanel,#au) :is(.pbox,.abox){padding-bottom:76px}'+
 /* the settings sheet sits above the tab bar, not under it */
 'body.tbon #tpanel{bottom:calc(var(--ux-nav) + env(safe-area-inset-bottom,0px));max-height:calc(100dvh - var(--ux-nav) - 56px - env(safe-area-inset-bottom,0px))}'+
 '#tpanel{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}body.tbon #tpanel{padding-bottom:16px}'+
 /* Pip steps behind an open sheet instead of covering its buttons */
 'body.ux-sheet #pphb,body.ux-sheet #phxn{z-index:2!important;opacity:0!important;pointer-events:none!important}'+
 /* long words, big text: wrap, never clip */
 ':where(#menu,#au,#pf,#lbpanel,#shoppanel,#progpanel,#hpanel,#rpanel,#tpanel,#twpanel,#codex) :where(button,b,span,p,div){overflow-wrap:anywhere}'+
 ':where(#menu,#au,#pf,#lbpanel,#shoppanel,#progpanel,#hpanel,#rpanel,#tpanel,#twpanel,#codex) button{min-height:44px;height:auto;line-height:1.25}'+
 '#tpanel button,#pf button,#au button{min-height:44px}#tpanel .row button,#tpanel [id]{min-height:44px}'+
 '#pf1,#pf2{min-height:44px}'+
 '.lbrow{flex-wrap:wrap}.lbrow>button{min-width:44px;min-height:44px}'+
 /* toast: above the tab bar and sheets, readable, never takes a tap, error variant, repeat counter */
 '#toast{z-index:25;max-width:min(92vw,440px);width:max-content;line-height:1.35;font-size:var(--ux-t2);padding:10px 16px;border-radius:var(--ux-r2);box-shadow:var(--ux-e3);pointer-events:none;top:calc(10px + env(safe-area-inset-top,0px))}'+
 'body.ux-off #toast{top:calc(78px + env(safe-area-inset-top,0px))}'+
 '#toast.err{border-color:#ff8a92;background:color-mix(in srgb,#3a0d12 88%,#000)}'+
 '#toast .ux-x{display:inline-block;margin-left:8px;padding:0 7px;border-radius:10px;background:var(--gold);color:#111;font-size:11px;font-weight:800}'+
 /* offline banner */
 '#uxoff{display:none;position:fixed;left:0;right:0;top:0;z-index:24;align-items:center;justify-content:center;gap:10px;padding:calc(6px + env(safe-area-inset-top,0px)) 12px 6px;background:#5b2a2a;color:#fff;font-size:var(--ux-t2);font-weight:700;text-align:left;line-height:1.3;box-shadow:var(--ux-e2)}'+
 '#uxoff.on{display:flex}#uxoff button{flex:0 0 auto;min-width:72px;min-height:44px;padding:0 14px;border-radius:var(--ux-r2);background:var(--cream);color:#111;font-size:var(--ux-t2)}'+
 'body.ux-off #app{padding-top:calc(52px + env(safe-area-inset-top,0px))}'+
 /* retry + empty states */
 '.ux-retry{align-self:center;min-height:44px;min-width:120px;padding:0 18px;margin:6px auto 0;border-radius:var(--ux-r2);background:var(--gold);color:#111;font-weight:800;display:block}'+
 '.ux-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 12px;border-radius:var(--ux-r3);background:#0000004d;border:1px dashed #f5ebd033;text-align:center;font-size:var(--ux-t2);line-height:1.45;color:var(--ux-muted)}'+
 '.ux-empty b{color:var(--cream);font-size:var(--ux-t3)}.ux-empty .ux-retry{margin:2px 0 0}'+
 '#aerr,#perr,#lberr,#shoperr{line-height:1.4;font-size:var(--ux-t2)}'+
 /* motion: honour the system setting everywhere outside the poker table */
 '@media(prefers-reduced-motion:reduce){:where(#menu,#au,#pf,#lbpanel,#shoppanel,#progpanel,#hpanel,#rpanel,#tpanel,#twpanel,#codex,#tabbar,#toast,#uxoff,#phx,#pphb,#tmpov,#dlg) *,#toast,#uxoff{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}}';
 const st=document.createElement('style');st.id='ux-css';st.textContent=css;document.head.appendChild(st);

 /* ---------- toasts: merge duplicates, bounded queue, errors jump the line, time scales with length ---------- */
 (function(){
  const el=$('toast');if(!el||typeof toastQ==='undefined')return;
  el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.setAttribute('aria-atomic','true');
  const ERR=/couldn['’]?t|could not|can['’]?t reach|failed|error|offline|not enough|try again|went wrong/i,MAXQ=4;
  const cnt=new Map();let cur=null,curN=1,timer=null;
  const paint=()=>{el.textContent=cur;if(curN>1){const x=document.createElement('span');x.className='ux-x';x.textContent='×'+curN;el.appendChild(x)}};
  const dur=t=>Math.min(4400,1700+String(t).length*45)*(toastQ.length>1?.6:1);
  const hide=()=>{el.className='';cur=null;curN=1;setTimeout(()=>{if(typeof nextToast==='function')nextToast()},RM()?0:240)};
  const _push=Array.prototype.push;
  toastQ.push=function(t){
   t=String(t);
   if(t===cur){curN++;paint();clearTimeout(timer);timer=setTimeout(hide,dur(t));return toastQ.length}
   const i=toastQ.indexOf(t);if(i>=0){cnt.set(t,(cnt.get(t)||0)+1);return toastQ.length}
   if(ERR.test(t)&&toastQ.length){toastQ.unshift(t);return toastQ.length}
   while(toastQ.length>=MAXQ){const d=toastQ.shift();cnt.delete(d)}
   return _push.call(toastQ,t)};
  nextToast=function(){
   const t=toastQ.shift();
   if(t==null){toasting=false;cur=null;return}
   toasting=true;cur=t;curN=1+(cnt.get(t)||0);cnt.delete(t);paint();
   el.className='show'+(ERR.test(t)?' err':'');
   clearTimeout(timer);timer=setTimeout(hide,dur(t))};
 })();

 /* ---------- overlay manager: Back button and Escape close the top sheet; opening one adds a history step ---------- */
 const REG=[
  ['au','#au',e=>vis(e),()=>Q('#aguest')&&Q('#aguest').click()],
  ['pf','#pf',e=>vis(e),()=>Q('#pclose')&&Q('#pclose').click()],
  ['lb','#lbpanel',e=>vis(e),()=>Q('#lbclose')&&Q('#lbclose').click()],
  ['shop','#shoppanel',e=>vis(e),()=>Q('#shopclose')&&Q('#shopclose').click()],
  ['prog','#progpanel',e=>vis(e),()=>Q('#pgclose')&&Q('#pgclose').click()],
  ['hist','#hpanel',e=>vis(e),()=>Q('#hclose')&&Q('#hclose').click()],
  ['rules','#rpanel',e=>vis(e),()=>Q('#rclose')&&Q('#rclose').click()],
  ['hotd','#hotdpanel',e=>vis(e),()=>Q('#hdclose')&&Q('#hdclose').click()],
  ['tw','#twpanel',e=>vis(e),()=>Q('#twpclose')&&Q('#twpclose').click()],
  ['cm','#cmsheet',e=>vis(e),()=>Q('#cmx')&&Q('#cmx').click()],
  ['cx','#codex',e=>vis(e),()=>{try{codex(0)}catch(x){const b=Q('#codex .ch button');b&&b.click()}}],
  ['set','#tpanel',e=>vis(e),()=>Q('#tclose')&&Q('#tclose').click()],
  ['tmp','#tmpov',e=>e.style.display==='flex',()=>Q('#tmpov').click()],
  ['dlg','#dlg',e=>e.classList.contains('on'),()=>Q('#dlgx')&&Q('#dlgx').click()],
  ['phx','#phx',e=>e.classList.contains('on'),()=>{try{phxHideAll()}catch(x){}}]
 ];
 const BY={};REG.forEach(r=>BY[r[0]]=r);
 let stack=[],depth=0,busy=false;const popClosing=new Set();
 const isOpen=id=>{const r=BY[id],e=Q(r[1]);return !!e&&r[2](e)};
 function closeTop(){const id=stack[stack.length-1];if(!id)return false;const r=BY[id];
  try{r[3]()}catch(e){}
  setTimeout(()=>{if(isOpen(id)){const e=Q(r[1]);if(e){e.style.display='none';e.classList.remove('on')}sync()}},60);return true}
 function sync(){
  if(busy)return;
  const now=REG.map(r=>r[0]).filter(isOpen);
  const opened=now.filter(id=>stack.indexOf(id)<0),closed=stack.filter(id=>now.indexOf(id)<0);
  stack=stack.filter(id=>now.indexOf(id)>=0);
  document.body.classList.toggle('ux-sheet',now.some(id=>id!=='phx'));
  if(!opened.length&&!closed.length)return;
  let back=0;closed.forEach(id=>{if(popClosing.has(id))popClosing.delete(id);else back++});
  back=Math.min(back,depth);
  opened.forEach(id=>{stack.push(id);
   if(back>0){back--;try{history.replaceState({ux:id},'')}catch(e){}}   /* one closed while another opened: reuse the step */
   else{try{history.pushState({ux:id},'');depth++}catch(e){}}});
  if(back>0){depth-=back;busy=true;try{history.go(-back)}catch(e){busy=false}}
  /* the sticky 'busy' is released by the popstate that go() fires; a timeout covers browsers that skip it */
  if(busy)setTimeout(()=>{if(busy){busy=false;sync()}},400)};
 addEventListener('popstate',()=>{
  if(busy){busy=false;sync();return}
  if(depth>0)depth--;
  const top=stack[stack.length-1];if(!top)return;
  popClosing.add(top);closeTop();setTimeout(()=>{popClosing.delete(top);sync()},120)});
 addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||!stack.length)return;
  /* the town mini-games own Escape while they are open */
  const own=['fzov','gtov','hlov'].some(i=>{const x=$(i);return x&&x.style.display==='flex'});if(own)return;
  if(closeTop())e.preventDefault()});
 let pend=0;const kick=()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;sync()})};
 const mo=new MutationObserver(kick);
 const seen=new WeakSet();
 function attach(){REG.forEach(r=>{const e=Q(r[1]);if(e&&!seen.has(e)){seen.add(e);mo.observe(e,{attributes:true,attributeFilter:['style','class']})}});kick()}
 new MutationObserver(attach).observe(document.body,{childList:true});
 attach();

 /* ---------- offline banner ---------- */
 const off=document.createElement('div');off.id='uxoff';off.setAttribute('role','alert');
 off.innerHTML='<span>You are offline. Solo tables still work; online features will return when you reconnect.</span>';
 const rb=document.createElement('button');rb.textContent='Retry';rb.setAttribute('aria-label','Check connection again');off.appendChild(rb);document.body.appendChild(off);
 let wasOff=false;
 function setOff(v){if(v===wasOff)return;wasOff=v;off.classList.toggle('on',v);document.body.classList.toggle('ux-off',v);if(!v&&typeof toast==='function')toast('Back online')}
 async function probe(){rb.classList.add('is-loading');try{const r=await fetch(location.pathname+'?ux='+Date.now(),{method:'HEAD',cache:'no-store'});setOff(!r.ok&&r.status===0)}catch(e){setOff(true)}rb.classList.remove('is-loading')}
 rb.onclick=probe;addEventListener('offline',()=>setOff(true));addEventListener('online',()=>setOff(false));
 if(navigator.onLine===false)setOff(true);

 /* ---------- plain-language errors, each with a way out ---------- */
 const FRIENDLY=[
  [/failed to fetch|networkerror|network request failed|load failed|fetch failed|timeout/i,'Can’t reach the server. Check your connection, then try again.'],
  [/invalid login|invalid credentials|invalid email or password/i,'That email and password don’t match. Check them and try again.'],
  [/supabase-update|did you run/i,'Couldn’t load this right now. Please try again in a moment.'],
  [/rate limit|too many/i,'Too many tries. Wait a minute, then try again.']
 ];
 const RETRY={lberr:()=>{try{drawLb()}catch(e){}},shoperr:()=>{try{drawShop()}catch(e){}},perr:()=>{try{loadBoard();drawProfile()}catch(e){}}};
 function polishErr(e){
  if(!e||e.__ux)return;const t=(e.textContent||'').trim();if(!t){const b=e.parentNode&&e.parentNode.querySelector('.ux-retry[data-for="'+e.id+'"]');if(b)b.remove();return}
  let o=t;for(const f of FRIENDLY)if(f[0].test(t)){o=f[1];break}
  const bad=o!==t||(e.id==='lberr'&&/^could/i.test(t));
  if(o!==t){e.__ux=1;e.textContent=o;e.__ux=0}
  e.setAttribute('role','alert');
  if(RETRY[e.id]&&bad&&!e.parentNode.querySelector('.ux-retry[data-for="'+e.id+'"]')){
   const b=document.createElement('button');b.className='ux-retry';b.dataset.for=e.id;b.textContent='Try again';b.onclick=()=>{b.remove();e.textContent='';RETRY[e.id]()};e.after(b)}}
 ['aerr','perr','lberr','shoperr','err'].forEach(id=>{const e=$(id);if(!e)return;polishErr(e);new MutationObserver(()=>{if(!e.__ux)polishErr(e)}).observe(e,{childList:true,characterData:true,subtree:true})});

 /* ---------- empty states: say what is missing and what to do ---------- */
 function empties(){
  const l=$('lblist');if(!l||l.__uxE===l.innerHTML)return;
  const d=l.querySelector(':scope>.dim');if(!d||l.children.length!==1)return;
  const t=d.textContent.trim();
  if(/^Sign in to see/i.test(t)){d.className='ux-empty';d.innerHTML='<b>Sign in to see the boards</b><span>Leaderboards and friends need an account. Playing as a guest is fine for everything else.</span>';const b=document.createElement('button');b.className='ux-retry';b.textContent='Sign in';b.onclick=()=>{const a=$('au');if(a){$('aerr')&&($('aerr').textContent='');a.style.display='flex'}};d.append(b)}
  else if(/^Nobody here yet/i.test(t)){d.className='ux-empty';d.innerHTML='<b>Nobody here yet</b><span>'+(lbTabNow()==='friends'?'Add a friend by their username above to compare stacks.':'Play a few hands and you will show up here.')+'</span>'}
  l.__uxE=l.innerHTML};
 const lbTabNow=()=>{try{return lbTab}catch(e){return ''}};
 const lbl=$('lblist');if(lbl)new MutationObserver(()=>setTimeout(empties,0)).observe(lbl,{childList:true});

 /* ---------- labels: inputs and icon buttons always have an accessible name; dialogs announce themselves ---------- */
 function label(){
  document.querySelectorAll('input:not([aria-label]),textarea:not([aria-label]),select:not([aria-label])').forEach(e=>{if(e.type==='hidden'||e.type==='checkbox'||e.type==='radio')return;if(e.labels&&e.labels.length)return;const n=({pun:'Username',nick:'Nickname'})[e.id]||e.placeholder||e.title||e.name||e.id;if(n)e.setAttribute('aria-label',String(n).replace(/[_-]+/g,' '))});
  document.querySelectorAll('button:not([aria-label])').forEach(b=>{const t=(b.textContent||'').trim();if(t==='✕'||t==='×'||t==='✖')b.setAttribute('aria-label','Close');else if(t==='＋'||t==='+')b.setAttribute('aria-label','Add');else if(t==='－'||t==='−')b.setAttribute('aria-label','Remove')});
  document.querySelectorAll(PANELS).forEach(p=>{if(!p.getAttribute('role')){p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');const h=p.querySelector('.ph span,.ch span,.logo,b');if(h&&!p.getAttribute('aria-label'))p.setAttribute('aria-label',(h.textContent||'').replace(/[^\w &'’-]/g,'').trim()||'Panel')}})};
 label();let lt=0;new MutationObserver(()=>{if(lt)return;lt=setTimeout(()=>{lt=0;label()},900)}).observe(document.body,{childList:true,subtree:true});

 window.PPUX={stack:()=>stack.slice(),depth:()=>depth,closeTop,sync,probe};
})();
