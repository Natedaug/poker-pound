/* ---------- v52: Pip & Pop pop out over the normal layout (compact, smooth in and out) and get yanked off stage by a vaudeville hook ---------- */
{const st=document.createElement('style');st.textContent=`
/* tour: light touch, compact card, small mascots peeking over its edge */
#gt .gtb{background:rgba(4,12,9,.3)}
#gt .gth{box-shadow:0 0 0 9999px rgba(4,12,9,.42),0 0 0 3px var(--gold,#e3b23c),0 0 22px 5px #e3b23c77!important}
#gt .gtc{max-width:480px;padding:12px 16px 12px;border-radius:18px;box-shadow:0 8px 26px #000a}
#gt .gtc.mid{top:auto;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:none;max-height:calc(100vh - 96px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 96px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))}#gt .gtc.top,#gt .gtc.bot{max-height:min(60vh,calc(100vh - 96px));max-height:min(60dvh,calc(100dvh - 96px))}#gt .gtc.top{top:calc(48px + env(safe-area-inset-top,0px))}
#gt .gtc.stepin{animation:gtpop .42s cubic-bezier(.2,1.4,.4,1)}
@keyframes gtpop{from{opacity:0;translate:0 26px;scale:.93}to{opacity:1;translate:0 0;scale:1}}
#gt h3{font-size:23px;margin:0 0 6px}#gt p{font-size:17.5px;line-height:1.5}
#gt .gtk{font-size:13px;min-height:26px!important}
#gt .gtn{margin-top:10px}#gt .gtn button{min-height:50px;padding:0 20px;font-size:17px}#gt .gtbar{margin-top:7px}
#gt .pipw{width:46px!important}#gt .popw{width:48px!important}
#gt .gtk,#gt h3,#gt p,#gt .gtok{margin-left:0!important}#gt .gtk button{margin-right:0!important}
#gt .gtq{font-size:15.5px;padding:8px 11px;margin-top:8px}
/* welcome: a friendly sheet over the menu instead of a full screen */
#welcome{background:rgba(3,10,8,.55)!important;align-items:flex-end!important;padding:0 12px calc(16px + env(safe-area-inset-bottom,0px))!important;overflow:visible}
#welcome .abox{width:100%;max-width:380px;margin:0 auto;background:linear-gradient(180deg,#17382d,#0f2620);border:1px solid #ffffff2a;border-radius:20px;padding:34px 14px 12px;box-shadow:0 14px 40px #000c;animation:gtpop .45s cubic-bezier(.2,1.4,.4,1)}
#welcome .abox .logo{display:none}
#welcome .pduo{margin:-82px auto 4px!important;pointer-events:none}#welcome .pduo .pipbig{width:64px!important}#welcome .pduo .popbig{width:56px!important}
#welcome .wch .wh{font-size:18px}#welcome .wch .wp{font-size:13px;line-height:1.4}#welcome .pipjoke,#welcome .pipjoke2{font-size:12px;margin:2px auto}
#welcome .wch{gap:7px}#welcome .wch button{min-height:44px;font-size:14.5px}
.ppclone svg{width:100%;height:auto;display:block;overflow:visible}
#pphook{position:fixed;left:0;z-index:121;pointer-events:none;will-change:transform;filter:drop-shadow(0 3px 4px #0008)}
@media(prefers-reduced-motion:reduce){#gt .gtc.stepin,#welcome .abox{animation:none}}`;document.head.append(st)}
/* the off-stage hook */
function ppOff(srcEls,done){
 try{if(matchMedia('(prefers-reduced-motion:reduce)').matches){done&&done();return}}catch(e){}
 const W=innerWidth,cl=[];
 srcEls.forEach(e=>{try{const r=e.getBoundingClientRect();if(r.width<14||r.height<14||r.bottom<0||r.top>innerHeight)return;const c=document.createElement('div');c.className='ppclone';c.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;z-index:120;pointer-events:none;filter:drop-shadow(0 4px 6px #0009);transform-origin:50% 100%';c.innerHTML=e.innerHTML;document.body.append(c);cl.push({c,r})}catch(er){}});
 if(!cl.length){done&&done();return}
 const cy=cl.reduce((s,o)=>s+o.r.top+o.r.height*.38,0)/cl.length,mr=Math.max(...cl.map(o=>o.r.right));
 const h=document.createElement('div');h.id='pphook';h.style.top=(cy-32)+'px';
 h.innerHTML='<svg width="340" height="64" viewBox="0 0 340 64"><path d="M340 32H64" stroke="#5a3a12" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M340 32H64" stroke="#e3b23c" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="M340 30H70" stroke="#fff4c8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><path d="M64 32C26 32 10 10 30 7C52 4 56 38 36 44" stroke="#5a3a12" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M64 32C26 32 10 10 30 7C52 4 56 38 36 44" stroke="#e3b23c" stroke-width="5.5" stroke-linecap="round" fill="none"/><circle cx="330" cy="32" r="7" fill="#d7263d" stroke="#5a3a12" stroke-width="2"/></svg>';
 document.body.append(h);const hx=mr-34,ease1='cubic-bezier(.2,.9,.3,1)',ease2='cubic-bezier(.6,0,.9,.5)';
 const clean=()=>{h.remove();cl.forEach(o=>o.c.remove());done&&done()};const fail=setTimeout(clean,2800);
 const a=h.animate([{transform:'translateX('+(W+20)+'px)'},{transform:'translateX('+hx+'px)'}],{duration:380,easing:ease1,fill:'forwards'});
 a.onfinish=()=>{
  cl.forEach((o,i)=>o.c.animate([{transform:'none'},{transform:'scale(1.12,.82)'},{transform:'scale(.94,1.1)'},{transform:'none'}],{duration:260,delay:i*40}));
  try{if(typeof popWah==='function')setTimeout(popWah,60);if(typeof duoChirp==='function')setTimeout(()=>duoChirp('p'),160)}catch(e){}
  setTimeout(()=>{const dur=520,out=W+hx+60;
   h.animate([{transform:'translateX('+hx+'px)'},{transform:'translateX('+(hx+out)+'px)'}],{duration:dur,easing:ease2,fill:'forwards'});
   let n=0;cl.forEach((o,i)=>{const dx=W-o.r.left+140;o.c.animate([{transform:'none'},{transform:'translateX('+(dx*.3)+'px) rotate(-10deg)',offset:.3},{transform:'translateX('+dx+'px) rotate(-18deg)'}],{duration:dur,delay:i*55,easing:ease2,fill:'forwards'}).onfinish=()=>{if(++n===cl.length){clearTimeout(fail);clean()}}})
  },300)}}
/* tour: restart the pop-in at every step, and hook the mascots off stage at the end */
{const _g=gtShow;gtShow=async function(){const r=await _g.apply(this,arguments);try{const c=document.querySelector('#gt .gtc');if(c){c.classList.remove('stepin');void c.offsetWidth;c.classList.add('stepin')}}catch(e){}return r}}
{const _e=gtEnd;gtEnd=function(done){try{if(GT.on){const c=document.querySelector('#gt .gtc');if(c&&c.getBoundingClientRect().height>20){const r=c.getBoundingClientRect(),k=c.cloneNode(true);k.querySelectorAll('.pipw,.popw').forEach(x=>x.remove());k.className='gtc';k.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;margin:0;z-index:119;pointer-events:none;transform:none;right:auto;bottom:auto';const g=document.createElement('div');g.id='gt';g.style.cssText='display:block;position:fixed;inset:0;z-index:119;pointer-events:none';g.append(k);document.body.append(g);k.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(22px) scale(.94)'}],{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=()=>g.remove();
   ppOff([...document.querySelectorAll('#gt .pipw,#gt .popw')].filter(e=>{const q=e.getBoundingClientRect();return q.width>18&&getComputedStyle(e).opacity!=='0'}))}}}catch(e){}return _e.apply(this,arguments)}}
/* cameo duo: same exit */
{const _h=duoHide;duoHide=function(){try{if(duoEl.classList.contains('on')&&!duoEl.classList.contains('out')){const av=[...duoEl.querySelectorAll('.dav')];ppOff(av);av.forEach(a=>a.style.visibility='hidden');setTimeout(()=>av.forEach(a=>a.style.visibility=''),420)}}catch(e){}return _h.apply(this,arguments)}
 duoEl.onclick=()=>duoHide()}
/* vaudeville all through the tutorial: the hook keeps yanking one of them off mid-step, and they sneak back in */
{const st=document.createElement('style');st.textContent=`.ppsay{position:fixed;z-index:122;max-width:190px;background:#fffdf5;color:#15171a;font-weight:800;font-size:12.5px;line-height:1.25;padding:6px 10px;border-radius:12px 12px 12px 3px;box-shadow:0 6px 16px #000a;pointer-events:none;animation:dlin .25s cubic-bezier(.3,1.6,.5,1)}.ppsay.o{border-radius:12px 12px 3px 12px;background:#e6efff}.ppsay.out{opacity:0;transition:opacity .25s}`;document.head.append(st)}
function ppSay(el,txt,ms,cls){try{const r=el.getBoundingClientRect();const b=document.createElement('div');b.className='ppsay '+(cls||'');b.textContent=txt;b.style.left=Math.max(8,Math.min(innerWidth-200,r.left-70))+'px';b.style.top=Math.max(8,r.top-46)+'px';document.body.append(b);setTimeout(()=>b.classList.add('out'),ms);setTimeout(()=>b.remove(),ms+300)}catch(e){}}
const PPG={2:'p',4:'o',6:'p',8:'o',10:'p'};
function ppGag(who){const q=s=>document.querySelector('#gt '+s),el=q(who==='p'?'.pipw':'.popw'),ot=q(who==='p'?'.popw':'.pipw');if(!el)return;const r=el.getBoundingClientRect();if(r.width<18||getComputedStyle(el).opacity==='0')return;
 ppSay(el,who==='p'?'Not the hook again!':'Pip. PIP. Don’t you dare—',1000,who==='o'?'o':'');
 setTimeout(()=>{if(!GT.on)return;ppOff([el]);el.style.visibility='hidden'},560);
 setTimeout(()=>{try{if(ot&&ot.getBoundingClientRect().width>18&&getComputedStyle(ot).opacity!=='0')ppSay(ot,who==='p'?'Told you, Pip.':'Nope! Wasn’t me!',1500,who==='p'?'o':'');if(typeof pipRim==='function')pipRim()}catch(e){}},1700);
 setTimeout(()=>{el.style.visibility='';try{el.animate([{transform:'translateX(-110px) rotate(-24deg)',opacity:0},{transform:'translateX(8px) rotate(5deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:560,easing:'cubic-bezier(.2,1.4,.4,1)'})}catch(e){}if(GT.on)ppSay(el,who==='p'?'I’m fine! I’m fine!':'I will remember this.',1700,who==='o'?'o':'')},3000)}
{const _g=gtShow;gtShow=async function(i){const r=await _g.apply(this,arguments);try{const idx=GT.i;if(idx===0)GT.gd={};GT.gd=GT.gd||{};clearTimeout(GT.gagT);const w=PPG[idx];if(w&&!GT.gd[idx]){GT.gagT=setTimeout(()=>{if(GT.on&&GT.i===idx){GT.gd[idx]=1;ppGag(w)}},3800)}}catch(e){}return r}}
{const _e=gtEnd;gtEnd=function(){clearTimeout(GT.gagT);document.querySelectorAll('#gt .pipw,#gt .popw').forEach(e=>e.style.visibility='');return _e.apply(this,arguments)}}
