/* ---------- v44: Pip, an original little poker-chip buddy who guides the tour and the tutorials ---------- */
const pipSvg=(cls)=>'<svg class="pbud '+(cls||'')+'" viewBox="0 0 64 74" aria-hidden="true"><g class="bd">'
 +'<ellipse cx="25" cy="66" rx="6.5" ry="3.6" fill="#3a2a1c"/><ellipse cx="39" cy="66" rx="6.5" ry="3.6" fill="#3a2a1c"/>'
 +'<g class="al"><ellipse cx="8.5" cy="44" rx="5" ry="3.4" fill="#d7263d" stroke="#8f1425" stroke-width="1" transform="rotate(25 8.5 44)"/></g><g class="ar"><ellipse cx="55.5" cy="44" rx="5" ry="3.4" fill="#d7263d" stroke="#8f1425" stroke-width="1" transform="rotate(-25 55.5 44)"/></g>'
 +'<circle cx="32" cy="41" r="24.5" fill="#d7263d" stroke="#8f1425" stroke-width="1.2"/><circle cx="32" cy="41" r="21.6" fill="none" stroke="#fff" stroke-width="5.4" stroke-dasharray="9.1 8.5" opacity=".96"/>'
 +'<circle cx="32" cy="41" r="15.6" fill="#fff3d6" stroke="#e8cf9a" stroke-width="1"/>'
 +'<g class="eyes"><g class="pg"><ellipse cx="26" cy="38.5" rx="3" ry="3.8" fill="#1b1b2b"/><ellipse cx="38" cy="38.5" rx="3" ry="3.8" fill="#1b1b2b"/><circle cx="27" cy="37" r="1.1" fill="#fff"/><circle cx="39" cy="37" r="1.1" fill="#fff"/></g></g>'
 +'<circle cx="21.6" cy="45" r="2.4" fill="#ff8fa5" opacity=".7"/><circle cx="42.4" cy="45" r="2.4" fill="#ff8fa5" opacity=".7"/>'
 +'<path class="mo" d="M27 45.4 Q32 50.8 37 45.4" fill="none" stroke="#3a2a1c" stroke-width="1.8" stroke-linecap="round"/><path d="M25.5 53.2 L32 56.2 L25.5 59.2z M38.5 53.2 L32 56.2 L38.5 59.2z" fill="#1b1b2b"/><circle cx="32" cy="56.2" r="1.6" fill="#ffd35a"/><g class="hat"><ellipse cx="32" cy="17.6" rx="15.5" ry="3.4" fill="#f1d9a0" stroke="#b8861a" stroke-width="1"/><path d="M23 17 V9.6 q0-2.4 2.4-2.4 h13.2 q2.4 0 2.4 2.4 V17z" fill="#f6e3b2" stroke="#b8861a" stroke-width="1"/><rect x="23" y="12.6" width="18" height="3" fill="#d7263d"/></g><g class="sp"><path d="M32 47 q-9 4 -17 -2 M32 47 q-1 8 -2 14 M32 47 q9 4 17 -2" fill="none" stroke="#7fd6ff" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="43" r="1.5" fill="#7fd6ff"/><circle cx="50" cy="43" r="1.5" fill="#7fd6ff"/></g><g class="jg"><circle class="j1" cx="32" cy="-4" r="3.4" fill="#e3b23c" stroke="#8a5f10" stroke-width=".8"/><circle class="j2" cx="32" cy="-4" r="3.4" fill="#2f8f6f" stroke="#145a40" stroke-width=".8"/><circle class="j3" cx="32" cy="-4" r="3.4" fill="#4a7ddf" stroke="#1b3f8f" stroke-width=".8"/></g></g></svg>';
{const st=document.createElement('style');st.textContent=`
.pbud{width:100%;height:auto;display:block;overflow:visible}
.pbud .bd{transform-origin:32px 66px;animation:pipbob 2.4s ease-in-out infinite}
.pbud .eyes{transform-origin:32px 38px;animation:pipblink 4.2s infinite}.pbud .pg{transition:transform .35s}
.pbud .mo{transform-origin:32px 46px}
.pbud.pspk .mo{animation:pipmo .28s ease-in-out infinite alternate}
.pbud.pwave .ar{transform-origin:52px 44px;animation:pipwave .45s ease-in-out infinite alternate}
.pbud.pcheer .bd{animation:pipjump .55s ease-out infinite}.pbud.pcheer .ar,.pbud.pcheer .al{animation:pipwave .3s ease-in-out infinite alternate;transform-origin:32px 44px}
@keyframes pipbob{50%{transform:translateY(-2.2px) scaleY(1.02)}}
@keyframes pipblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes pipmo{to{transform:scaleY(1.6)}}
@keyframes pipwave{from{transform:rotate(-8deg) translateY(0)}to{transform:rotate(-38deg) translateY(-6px)}}
@keyframes pipjump{0%,100%{transform:translateY(0) scale(1.02,.96)}50%{transform:translateY(-9px) scale(.97,1.04)}}
#gt .gtc{padding-left:16px}#gt .pipw{position:absolute;left:10px;top:-22px;width:60px;filter:drop-shadow(0 4px 6px #0008);pointer-events:none}
#gt .gtk,#gt h3,#gt p,#gt .gtok{margin-left:62px}#gt .gtk{min-height:30px}#gt h3{margin-top:0}#gt .gtem{display:none!important}
#gt .gtc{margin-top:0}
#welcome .pipbig{width:104px;margin:0 auto -4px;filter:drop-shadow(0 6px 10px #000a)}
#coach{padding-left:64px;position:fixed}#coach .pipc{position:absolute;left:8px;top:-14px;width:50px;filter:drop-shadow(0 3px 5px #0008);pointer-events:none}#coach #ctext{min-height:34px}

.pbud .sp,.pbud .jg{opacity:0}
.pbud .hat{transform-origin:32px 17px}
.pbud.g-tip .hat{animation:pgtip 1.6s ease-in-out}
.pbud.g-fall .bd{animation:pgfall 2.2s ease-in-out}
.pbud.g-take .bd{animation:pgtake 1.4s ease-in-out}.pbud.g-take .pg{transform:scale(1.35)}
.pbud.g-spit .sp{animation:pgspit 1.3s ease-out}.pbud.g-spit .bd{animation:pgshake .5s ease-in-out 2}
.pbud.g-juggle .jg{opacity:1}.pbud.g-juggle .j1{animation:pgj 1.2s linear infinite}.pbud.g-juggle .j2{animation:pgj 1.2s linear -.4s infinite}.pbud.g-juggle .j3{animation:pgj 1.2s linear -.8s infinite}
.pbud.g-bow .bd{animation:pgbow 1.8s ease-in-out}
@keyframes pgtip{0%,100%{transform:none}30%,70%{transform:translateY(-9px) rotate(-14deg)}}
@keyframes pgfall{0%{transform:none}22%{transform:rotate(-16deg)}45%{transform:rotate(-96deg) translate(-6px,10px)}78%{transform:rotate(-96deg) translate(-6px,10px)}100%{transform:none}}
@keyframes pgtake{0%{transform:none}20%{transform:translateX(-5px) scale(1.12)}40%{transform:translateX(5px) scale(1.18)}60%{transform:translateX(-3px) scale(1.12)}100%{transform:none}}
@keyframes pgspit{0%{opacity:0}15%{opacity:1}70%{opacity:.8}100%{opacity:0}}
@keyframes pgshake{50%{transform:translateX(3px) rotate(4deg)}}
@keyframes pgj{0%{transform:translate(-13px,10px)}25%{transform:translate(-9px,-4px)}50%{transform:translate(0,-9px)}75%{transform:translate(9px,-4px)}100%{transform:translate(13px,10px)}}
@keyframes pgbow{0%,100%{transform:none}40%,65%{transform:rotate(22deg) translateY(3px)}}
@media(prefers-reduced-motion:reduce){.pbud *{animation:none!important}}
`;document.head.append(st)}
/* the tour card */
{const c=document.querySelector('#gt .gtc');if(c){const w=document.createElement('div');w.className='pipw';w.innerHTML=pipSvg('pspk');c.prepend(w)}
 GTS[0].t='Hi, I’m Pip!';GTS[0].p='I’ll show you the games, the menu, and then we’ll walk around Poker Town together. Skip me any time, and find me again in ⚙ Settings.';
 const L=GTS[GTS.length-1];L.t='You’ve got this!';L.p='Explore, play, collect. Poker Town is all yours. I’m in ⚙ Settings if you ever want the tour again.';
 const pipEl=()=>document.querySelector('#gt .pipw .pbud');
 const _g=gtShow;gtShow=async function(i,d){const r=await _g.apply(this,arguments);try{const p=pipEl(),s=GTS[GT.i];if(!p||!s)return r;p.classList.remove('pwave','pcheer','pspk');
   p.classList.add(GT.i===0?'pwave':s.fin?'pcheer':'pspk');p.classList.add('pspk');if(!s.fin&&GT.i!==0)setTimeout(()=>{p.classList.remove('pspk')},1600);
   const h=document.querySelector('#gt .gth');let dx=0,dy=0;if(h&&h.style.opacity==='1'){const a=h.getBoundingClientRect(),b=p.getBoundingClientRect(),vx=a.left+a.width/2-(b.left+b.width/2),vy=a.top+a.height/2-(b.top+b.height/2),l=Math.hypot(vx,vy)||1;dx=vx/l*1.8;dy=vy/l*1.4}
   const g=p.querySelector('.pg');if(g)g.style.transform='translate('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px)'}catch(e){}return r}}
/* welcome screen */
{const ch=document.querySelector('#welcome .wch');if(ch){const h=ch.querySelector('.wh'),p=ch.querySelector('.wp'),fe=ch.querySelector('.wfe');if(fe)fe.remove();if(h)h.textContent='Hi, I’m Pip! 👋';if(p)p.textContent='I’ll be your guide to poker tables, tournaments, mini-games and a whole town to explore. How would you like to start?';
 const d=document.createElement('div');d.className='pipbig';d.innerHTML=pipSvg('pwave pspk');ch.prepend(d)}}
/* tutorial coach box */
{const co=$('coach');if(co){const d=document.createElement('div');d.className='pipc';d.innerHTML=pipSvg('pspk');co.prepend(d)}}
