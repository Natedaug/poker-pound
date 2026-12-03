/* ---------- v65: UI polish — compact coach tips that never bury the table ---------- */
{const st=document.createElement('style');st.id='uipolish';st.textContent=
 '#coach{top:calc(56px + env(safe-area-inset-top,0px))!important;font-size:13.5px!important;line-height:1.4!important;padding:9px 12px 9px 56px!important;max-width:min(92vw,400px)!important;border-radius:14px!important;max-height:none!important;overflow:visible!important}'+
 '#coach #ctext{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}'+
 '.big #coach{font-size:15px!important}#coach button{min-height:34px}';
 st.textContent+='body.ten #coach{top:calc(48px + env(safe-area-inset-top,0px))!important;font-size:12px!important;padding:5px 8px 5px 46px!important;line-height:1.3!important}body.ten #coach #ctext{-webkit-line-clamp:2!important;min-height:0!important}body.ten #coach .crow{margin-top:4px!important;gap:6px!important}body.ten #coach button{min-height:28px!important;padding:3px 10px!important;font-size:12px!important}body.ten #coach .pipc{width:36px!important;top:-8px!important}';
 document.head.appendChild(st);
 /* 8+ seat tables: keep the top row of seats clear of tips */
 setInterval(()=>{try{document.body.classList.toggle('ten',document.querySelectorAll('#seats .seat').length>=8)}catch(e){}},600)}

/* ---------- v66: three.js town (default; ?e=2 switches back to the classic town, ?e=3 back to 3D). Poker stays the source of truth: the town only reports XP-only chip laps. ---------- */
{const on=()=>{try{if(/[?&]e=3\b/.test(location.search))localStorage.removeItem('pp_engine');if(/[?&]e=2\b/.test(location.search))localStorage.setItem('pp_engine','2');return localStorage.getItem('pp_engine')!=='2'}catch(e){return true}};
 const _u=tw3Url;tw3Url=function(sc){let u=_u(sc);if((sc==='town'||sc==='sov'||sc==='bay'||sc==='shack'||sc==='port'||sc==='fair')&&on())u=u.replace('lab3d/town.html','lab3d/town3.html');return u};
 const fmt=ms=>{const t=Math.round(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
 const paintRow=()=>{try{const h=PROG.hunt;const sm=document.querySelector('#menu .townrow small');if(!sm)return;
  if(!sm.dataset.o)sm.dataset.o=sm.textContent;sm.textContent=h&&h.laps?'Chip Hunt · best '+fmt(h.best||0)+' · '+h.laps+' lap'+(h.laps>1?'s':'')+(h.streak>1?' · 🔥 '+h.streak+'-day streak':'')+' · new chips every lap':sm.dataset.o}catch(e){}};
 setInterval(paintRow,2500);
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='chips')return;
  try{const xp=Math.max(0,Math.min(250,+d.xp||0));if(xp)addXp(xp);const h=PROG.hunt=PROG.hunt||{laps:0,best:0};h.laps=(h.laps||0)+1;if(d.ms&&(!h.best||d.ms<h.best))h.best=d.ms;if(d.streak)h.streak=d.streak;saveProg();paintRow()}catch(x){}})}

/* v71: secrets found in the 3D towns pay XP once each (the town sends the amount; the game applies it) */
addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='disc')return;try{const xp=Math.max(0,Math.min(100,+d.xp||0));if(xp)addXp(xp);const D=PROG.disc=PROG.disc||{};D[d.sc]=d.n;saveProg();toast(d.all?'🧭 Explorer! Every secret in this town found · +'+xp+' XP':'🔍 Secret found · +'+xp+' XP')}catch(x){}});
/* v71: the 3D town's map has a World map button; open the game's own world map */
addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='worldmap')return;try{twMap()}catch(x){}});
/* v71: Mini Golf in Poker Town pays XP only */
addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='golf')return;try{const xp=Math.max(0,Math.min(150,+d.xp||0));if(xp)addXp(xp);const G=PROG.golf=PROG.golf||{};G.rounds=(G.rounds||0)+1;if(!G.best||d.strokes<G.best)G.best=d.strokes;saveProg();toast('⛳ Course complete · '+d.strokes+' strokes (par '+d.par+') · +'+xp+' XP')}catch(x){}});
