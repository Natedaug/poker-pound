/* ---------- v99 (round 13b): Pip and Pop in the 3D town as a modal guide card, not bubbles over the view ----------
   While the 3D town is on screen, the cameo bubbles (#duo) are routed to the lab's guide mode (lab-src/t3/ui/guide.js): a bottom card over a muted scrim, the town paused,
   the camera panning to whatever they point at. The lab announces itself with {pp3d:1,t:'guideok'}; anything else (2D town, no WebGL) keeps the classic #duo bubbles.
   Guidance level (Settings, "Pip & Pop guidance"): full | key | off, pp_guide in localStorage + PROG.pgm, default key in Poker Only. Full = everything; Key = story beats, first-time guides, endings, deals; Off = only must-see beats.
   Lab -> game: guidestep {who} (chirp), guidedone. Game -> lab: {t:'guide', steps:[{who:'pip'|'pop',text,poi?}], id?}. window.G103.say(steps,opts) lets any block use it. */
{let ok=null;
 const pgGet=()=>{let v=null;try{v=localStorage.getItem('pp_guide')}catch(e){}if(!v&&typeof PROG!=='undefined'&&PROG)v=PROG.pgm;return v==='full'||v==='key'||v==='off'?v:null};
 const pgMode=()=>pgGet()||(()=>{try{return window.PS&&PS.poker()?'key':'full'}catch(e){return 'full'}})();
 const pushMode=()=>{try{if(TW3&&TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'guidemode',m:pgMode()},'*')}catch(e){}};
 let pgLab=null;
 const pgSet=m=>{try{localStorage.setItem('pp_guide',m)}catch(e){}try{PROG.pgm=m;saveProg&&saveProg()}catch(e){}pushMode();pgLab&&pgLab();try{if(m!=='full'&&typeof duoHide==='function')duoHide();if(m==='off'&&PPS){PPS.q=[]}}catch(e){}};
 window.PPGUIDE={get:pgMode,set:pgSet,allows:(kind)=>{const m=pgMode();return m==='full'||(m==='key'&&kind==='key')}};
 {const b=document.createElement('button');b.id='pgb';pgLab=()=>{b.textContent='🧭 Pip & Pop guidance: '+({full:'Full',key:'Key moments only',off:'Off'}[pgMode()])};pgLab();
  const anchor=document.getElementById('ppsb')||document.getElementById('duob')||document.getElementById('fxb')||document.getElementById('tutb');if(anchor)anchor.before(b);
  b.onclick=()=>{pgSet({full:'key',key:'off',off:'full'}[pgMode()]);try{toast({full:'Pip & Pop guidance: Full',key:'Pip & Pop guidance: key moments only',off:'Pip & Pop guidance: off. Tap the help button any time to ask them.'}[pgMode()])}catch(e){}}}
 const live=()=>{try{return !!(TW3&&TW3.fr&&TW3.on&&TW3.ready&&ok&&ok===TW3.sc&&typeof TW!=='undefined'&&TW.open)}catch(e){return false}};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='guideok'){ok=d.sc||TW3.sc;pushMode()}
  else if(d.t==='guidestep'){try{duoChirp(d.who==='pop'?'o':'p')}catch(x){}}});
 {const hd=()=>{try{if(typeof duoHide==='function'&&document.getElementById('duo').classList.contains('on'))duoHide()}catch(e){}};const o=twScene;twScene=function(){ok=null;hd();return o.apply(this,arguments)};const ot=openTown;openTown=function(){hd();return ot.apply(this,arguments)}}   /* a menu cameo that was already up must not sit over the town as a second card */
 const send=(steps,opts)=>{try{TW3.fr.contentWindow.postMessage(Object.assign({t:'guide',steps},opts||{}),'*');return true}catch(e){return false}};
 window.G103={live,say:(steps,opts)=>live()&&send(steps.map(s=>({who:s[0]==='o'||s[0]==='pop'?'pop':'pip',text:s[1],poi:s[2]})),opts)};
 {const o=duoPlay;duoPlay=function(ctx,force,_n){
   try{const m=pgMode();if(m==='off'||(m==='key'&&!/^g_/.test(String(ctx)))){if(/^g_/.test(String(ctx))){try{localStorage.removeItem('pp_gs_'+String(ctx).slice(2))}catch(e){}}return}}catch(e){}
   try{if(!live()&&TW.open&&TW3.on&&TW3.fr&&(_n||0)<10&&!document.getElementById('duo').classList.contains('on')){setTimeout(()=>duoPlay(ctx,force,(_n||0)+1),900);return}}catch(e){}   /* the 3D town is still loading: hold the cameo a moment instead of flashing a bubble over it */
   try{if(live()){
     if(!force&&(!DUO.on||GT.on||Date.now()-DUO.last<140000||DUO.n>=10))return;
     const bank=DUOB[ctx];if(!bank)return;const sk=bank[(Math.random()*bank.length)|0];DUO.last=Date.now();DUO.n++;
     if(send(sk.map(l=>({who:l[0]==='o'?'pop':'pip',text:String(l[1]),poi:null})),{id:'duo:'+ctx,key:/^g_/.test(String(ctx))}))return}}catch(e){}
   return o.apply(this,arguments)}}
 {const o=ppsPush;ppsPush=function(ev,force){const m=pgMode();if(m==='off'||(m==='key'&&!(ev&&ev.key)))return;return o.apply(this,arguments)}}}
