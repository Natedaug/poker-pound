/* ---------- v99: feel pass (ct82). Tactile CSS (raised controls, recessed inputs, full button states, switch thumbs), motion timing
   (sheets open with a soft spring and close faster), 16px input text (no iOS focus zoom), and finger-following bottom sheets that close by
   drag distance + speed (deal sheet, dialogue sheet, Pound panel, Codex). One CSS block + one IIFE, no game state touched. ---------- */
(function(){
 if(window.PPF)return;
 const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
 /* scopes where the raised look applies. :where() keeps specificity at zero so any existing button style still wins. */
 const SC=['#menu','#au','#lbpanel','#pf','#twpanel','#tmpov','#dlg','#codex','#tpanel','#chat'];
 const NX=':not(.gear):not(.link):not(#tclose):not(#aforgot):not(#lbclose):not(#pclose):not(#dlgx):not(#chatb)';/* transparent icon/link buttons: no raised lip */
 const WB=':where('+SC.map(s=>s+' button'+NX).join(',')+')';
 const PR=['#fold','#call','#raise','#ctl .q','#pf1','#pf2'];            /* poker action bar: press feedback only, no restyle */
 const BT=SC.map(s=>s+' button').concat(PR);
 const act=BT.map(s=>s+':active:not(:disabled):not(.off)').join(',');
 const fv=BT.concat(SC.map(s=>s+' a[href]'),SC.map(s=>s+' summary')).map(s=>s+':focus-visible').join(',');
 const hov=BT.map(s=>s+':hover:not(:disabled):not(.off)').join(',');
 const inp='input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=file])';
 const IN=['#menu','#au','#pf','#lbpanel','#twpanel','#chat'].map(s=>s+' '+inp).join(',');
 const INF=['#menu','#au','#pf','#lbpanel','#twpanel','#chat'].map(s=>s+' '+inp+':focus').join(',');
 const css=
 ':root{--ppf-spring:cubic-bezier(.34,1.45,.5,1);--ppf-ease:cubic-bezier(.2,.8,.2,1);--ppf-in:.27s;--ppf-out:.17s}'+
 /* raised controls: resting lip + highlight, spring on release, pressed = sunk */
 WB+'{transition:transform .16s var(--ppf-spring),box-shadow .16s var(--ppf-ease),filter .16s,background-color .16s;box-shadow:0 2px 0 #0006,0 5px 10px -5px #000b,inset 0 1px 0 #ffffff2e;-webkit-user-select:none;user-select:none}'+
 PR.join(',')+'{transition:transform .16s var(--ppf-spring),filter .16s}'+
 act+'{transform:translateY(2px) scale(.985);box-shadow:inset 0 2px 6px #0007!important;filter:brightness(.94);transition-duration:.05s}'+
 '@media(hover:hover){'+hov+'{filter:brightness(1.08)}}'+
 fv+'{outline:3px solid #ffd25a;outline-offset:2px}'+
 WB+':disabled,'+WB+'[aria-disabled=true]{opacity:.42;box-shadow:none;cursor:not-allowed;filter:saturate(.45)}'+
 /* loading: PPF.busy(btn,true) or class is-loading */
 'button.is-loading,button[aria-busy=true]{position:relative;color:transparent!important;pointer-events:none;text-shadow:none!important}'+
 'button.is-loading::after,button[aria-busy=true]::after{content:"";position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:3px solid #ffffff55;border-top-color:#fff;animation:ppfspin .7s linear infinite}'+
 '@keyframes ppfspin{to{transform:rotate(360deg)}}'+
 /* recessed inputs: sunk at rest, sunk deeper plus gold ring while typing; 16px stops iOS zoom */
 IN+'{background:#0000003a;border-color:#f5ebd02a;box-shadow:inset 0 2px 5px #000a,0 1px 0 #ffffff14;transition:box-shadow .2s var(--ppf-ease),border-color .2s,background-color .2s}'+
 INF+'{background:#00000058;border-color:#e3b23c;box-shadow:inset 0 4px 10px #000d,0 0 0 3px #e3b23c44;outline:none}'+
 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=file]),textarea,select{font-size:16px!important}'+
 /* switch: the two menu checkboxes become pill switches whose thumb travels and settles */
 '#menu .chk{min-height:44px}#menu .chk input[type=checkbox]{-webkit-appearance:none;appearance:none;flex:0 0 46px;width:46px;height:28px;margin:0;border-radius:14px;position:relative;background:#0000004d;border:2px solid #f5ebd033;box-shadow:inset 0 2px 4px #000a;transition:background-color .22s,border-color .22s;cursor:pointer}'+
 '#menu .chk input[type=checkbox]::before{content:"";position:absolute;left:2px;top:2px;width:20px;height:20px;border-radius:50%;background:linear-gradient(#fff,#d9cfb0);box-shadow:0 2px 3px #0008;transition:transform .3s var(--ppf-spring),width .15s}'+
 '#menu .chk input[type=checkbox]:checked{background:#2f8f6f;border-color:#58d68d}#menu .chk input[type=checkbox]:checked::before{transform:translateX(18px)}'+
 '#menu .chk input[type=checkbox]:active::before{width:25px}#menu .chk input[type=checkbox]:checked:active::before{transform:translateX(13px)}'+
 '#menu .chk input[type=checkbox]:focus-visible{outline:3px solid #ffd25a;outline-offset:2px}'+
 /* tap-target fixes for the sheet/panel close buttons */
 '#twpanel .ph button,#dlgx{min-width:44px!important;min-height:44px!important}#twpanel .ph button{width:44px!important;height:44px!important}'+
 /* sheet motion: open = soft spring, close = quicker (driven by .ppf-out) */
 '@keyframes ppfup{from{transform:translateY(34px);opacity:.2}to{transform:none;opacity:1}}@keyframes ppffade{from{opacity:0}to{opacity:1}}@keyframes ppfpop{from{transform:translateY(14px) scale(.98);opacity:0}to{transform:none;opacity:1}}'+
 '#tmpov .tpsh,#dlg #dlgb{animation:ppfup var(--ppf-in) var(--ppf-spring) backwards!important}#tmpov,#dlg{animation:ppffade .2s ease-out backwards}'+
 '#codex,#twpanel .pbox,#lbpanel .pbox,#pf .pbox{animation:ppfpop var(--ppf-in) var(--ppf-spring) backwards}'+
 '.ppf-out{transition:transform var(--ppf-out) cubic-bezier(.4,0,1,1),opacity var(--ppf-out) ease-in!important;transform:translateY(100%)!important;pointer-events:none}'+
 '.ppf-soft{transition:transform var(--ppf-out) ease-in,opacity var(--ppf-out) ease-in!important;transform:translateY(12px) scale(.98)!important;opacity:0!important;pointer-events:none}'+
 '.ppf-back{transition:transform .34s var(--ppf-spring)!important}'+
 '.ppf-fade{transition:opacity var(--ppf-out) ease-in!important;opacity:0!important}'+
 '#tmpov .tphd,#dlgh,#codex .ch,#twpanel .ph{touch-action:none}#tmpov .tpsh,#dlgb,#cxb,#twpanel{overscroll-behavior:contain}'+
 '@media(prefers-reduced-motion:reduce){'+WB+','+IN+',#menu .chk input::before,#menu .chk input{transition:none!important}#tmpov .tpsh,#dlg #dlgb,#tmpov,#dlg,#codex,#twpanel .pbox,#lbpanel .pbox,#pf .pbox{animation:none!important}button.is-loading::after,button[aria-busy=true]::after{animation-duration:2s}'+act+'{transform:none}}';
 const st=document.createElement('style');st.id='ppf-css';st.textContent=css;document.head.appendChild(st);

 /* ---- sheets ---- */
 const $=s=>document.querySelector(s);
 const SH=[
  {root:'#tmpov',sheet:'#tmpov .tpsh',scroll:'#tmpov .tpsh',handle:'.tphd',open:r=>r.style.display==='flex',close:()=>$('#tmpov').click(),req:t=>t.id==='tmpov'||t.closest('#tmpov .tpx'),drag:1,fadeRoot:1},
  {root:'#dlg',sheet:'#dlgb',scroll:'#dlgb',handle:'#dlgh',open:r=>r.classList.contains('on'),close:()=>$('#dlgx').click(),req:t=>t.id==='dlg'||t.closest('#dlgx'),drag:1,fadeRoot:1},
  {root:'#codex',sheet:'#codex',scroll:'#cxb',handle:'.ch',open:r=>r.style.display==='flex',close:()=>$('#codex .ch button').click(),req:t=>t.closest('#codex .ch button'),drag:1},
  {root:'#twpanel',sheet:'#twpanel',scroll:'#twpanel',handle:'.ph',open:r=>r.style.display==='flex',close:()=>$('#twpclose').click(),req:t=>t.closest('#twpclose'),drag:1},
  {root:'#lbpanel',sheet:'#lbpanel .pbox',open:r=>getComputedStyle(r).display!=='none',close:()=>$('#lbclose').click(),req:t=>t.closest('#lbclose'),soft:1},
  {root:'#pf',sheet:'#pf .pbox',open:r=>getComputedStyle(r).display!=='none',close:()=>$('#pclose').click(),req:t=>t.closest('#pclose'),soft:1}];
 const el=(s,r)=>s?(r||document).querySelector(s):null;
 let bypass=0,busy=null;
 const cfgOf=t=>{for(const c of SH){const r=el(c.root);if(r&&r.contains(t)&&c.open(r))return c}return null};
 function runOut(c,after,vy){
  const r=el(c.root),s=el(c.sheet);if(!r||!s||busy===c)return;busy=c;
  const done=()=>{if(busy!==c)return;try{bypass=1;after()}finally{bypass=0}
   [s,r].forEach(x=>{x.classList.remove('ppf-out','ppf-soft','ppf-fade','ppf-back');x.style.transform='';x.style.opacity='';x.style.transition=''});busy=null};
  if(RM()){done();return}
  if(c.soft)s.classList.add('ppf-soft');
  else{s.style.transition='';s.classList.add('ppf-out');if(c.fadeRoot)r.classList.add('ppf-fade')}
  setTimeout(done,190)};
 /* animated close for tap on the X or the backdrop (not for in-sheet buttons, which keep their own flow) */
 const intercept=e=>{if(bypass||busy)return;const t=e.target;if(!(t instanceof Element))return;const c=cfgOf(t);if(!c||!c.req(t))return;
  if(e.type==='pointerdown'&&t.id!=='dlg')return;if(e.type==='click'&&t.id==='dlg')return;
  e.preventDefault();e.stopImmediatePropagation();runOut(c,c.close)};
 document.addEventListener('click',intercept,true);document.addEventListener('pointerdown',intercept,true);
 /* drag: follow the finger, close on distance (1/3 of the sheet) or speed (flick), otherwise spring back */
 let D=null,noClick=0;
 document.addEventListener('touchstart',e=>{D=null;if(busy||e.touches.length!==1)return;const t=e.target,c=cfgOf(t);if(!c||!c.drag)return;
  if(t.closest('input,textarea,select,[data-nodrag]'))return;
  const sc=el(c.scroll),h=c.handle&&t.closest(c.handle),y=e.touches[0].clientY;
  D={c,s:el(c.sheet),r:el(c.root),sc,h:!!h,y0:y,x0:e.touches[0].clientX,on:0,hist:[[e.timeStamp,y]]}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!D)return;const y=e.touches[0].clientY,dy=y-D.y0;
  if(!D.on){if(Math.abs(dy)<6&&Math.abs(e.touches[0].clientX-D.x0)<6)return;
   if(dy<=0||Math.abs(e.touches[0].clientX-D.x0)>Math.abs(dy)||(!D.h&&D.sc&&D.sc.scrollTop>1)){D=null;return}
   D.on=1;D.s.classList.remove('ppf-back');D.s.style.transition='none'}
  if(e.cancelable)e.preventDefault();
  D.hist.push([e.timeStamp,y]);if(D.hist.length>6)D.hist.shift();
  const H=D.s.getBoundingClientRect().height||600,off=dy>0?dy:0;D.dy=off;D.s.style.transform='translateY('+off+'px)';
  if(D.c.fadeRoot)D.r.style.opacity=String(Math.max(.3,1-off/H*.9))},{passive:false});
 const end=()=>{const d=D;D=null;if(!d||!d.on)return;noClick=Date.now();
  const H=d.s.getBoundingClientRect().height||600,h=d.hist,b=h[h.length-1],a=h.find(q=>q!==b&&b[0]-q[0]<=100)||h[0],v=b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0]):0,off=d.dy||0;
  const go=off>H*.33||(v>.4&&off>24);
  if(go){busy=null;const s=d.s;s.style.transition='';s.style.transform='';if(d.c.fadeRoot)d.r.style.opacity='';
   /* continue from where the finger left it */
   s.style.transform='translateY('+off+'px)';void s.offsetHeight;runOut(d.c,d.c.close,v)}
  else{d.s.classList.add('ppf-back');d.s.style.transition='';d.s.style.transform='';if(d.c.fadeRoot){d.r.style.transition='opacity .2s';d.r.style.opacity=''}
   setTimeout(()=>{d.s.classList.remove('ppf-back');d.r.style.transition=''},360)}};
 document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true});
 document.addEventListener("click",e=>{if(!bypass&&noClick&&Date.now()-noClick<350){e.preventDefault();e.stopImmediatePropagation()}},true);
 /* escape closes with the same quick exit */
 window.PPF={busy:(b,on)=>{if(!b)return;b.classList.toggle('is-loading',!!on);if(on)b.setAttribute('aria-busy','true');else b.removeAttribute('aria-busy')},sheets:SH};
})();
