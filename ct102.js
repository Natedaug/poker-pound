/* ---------- v106 (round 12, town3d): Pip's lessons and Table Tells in the 3D town. The card rooms in the lab (casino-kind interiors) have a lesson board with Pip and seated regulars who give off tells.
   This block is the game-page half of the {pp3d:1,t:'c3d'} protocol (see lab-src/t3/game/cardroom.js). It owns the truth: the lab only ever sees the gesture that was SHOWN, then the verdict.
   Ledger = the same PROG.story.tells as the poker-table Read button (ct85): XP only (never bankroll), the same daily cap, trust with the named regular (a small +1), the same unlock lines. Wrong reads cost nothing.
   Needs TELLS (ct85) for data and state and LSN (ct83) for lessons; both are optional, the block just goes quiet without them. Pure additions: no engine functions are wrapped. ---------- */
(function(){
 const FLIP={strong:'weak',weak:'strong',bluff:'strong'},EM={Dennis:'🤵',Ronnie:'🧔',Sady:'🤘',Wildman:'👴',Marty:'🤠',Raymond:'🧐',Gramps:'🧓'};
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
 const pick=a=>a[Math.random()*a.length|0],day=()=>new Date().toISOString().slice(0,10);
 const TD=()=>{try{return window.TELLS&&TELLS.data()}catch(e){return null}};
 const tOn=()=>{try{return TELLS.get().on!==0}catch(e){return false}};
 const REVEAL={strong:['Cards up: a monster.','Turns over a hand that was never in doubt.'],weak:['Mucks a hand with nothing to say.','Cards up: air, with a straight face.'],bluff:['Admits the bet was pure air.','Cards up: it was all brave talk.']};
 const HANDS=new Map();let HID=0;
 const reply=(src,o)=>{try{src.postMessage(Object.assign({t:'c3d'},o),'*')}catch(x){}};
 /* ---- the cast: 4 regulars, stable for a room on a given day ---- */
 function cast(rid,sc){const D=TD();if(!D)return[];return Object.keys(D.regulars).filter(n=>EM[n]).sort((a,b)=>hash(day()+(sc||'')+rid+a)-hash(day()+(sc||'')+rid+b)).slice(0,4).map(n=>({n,em:EM[n]}))}
 /* ---- focus lesson, as the board shows it ---- */
 function lessonInfo(){try{if(!window.LSN)return{all:1};const D=LSN.data(),s=LSN.state(),id=LSN.focus(),l=D.lessons.find(x=>x.id===id);if(!l)return{all:1};
  const have=l.steps.reduce((a,st)=>a+Math.min(st.n,((s.prog[l.id]||{})[st.ev])|0),0),need=l.steps.reduce((a,st)=>a+st.n,0),dn=!!s.done[l.id],t=dn?l.done:l.hints[0];
  return{icon:l.icon,title:l.title,concept:l.concept,have,need,done:dn,p:String(t.p||'').replace(/^Pip: /,'')}}catch(e){return{all:1}}}
 /* ---- one deal: the truth stays here; the lab gets only the gesture shown ---- */
 function dealOne(n){const D=TD(),R=D.rules,r=D.regulars[n],rel=r?r.rel:R.rel,roll=Math.random();
  const truth=roll<.34?'strong':roll<.7?'weak':'bluff';let shown=truth,g;
  if(Math.random()>rel)shown=FLIP[truth];
  if(Math.random()<R.idle){shown='idle';g=pick(D.gestures.idle)}
  else{g=(r&&r.sig[shown])||D.gestures[shown][hash(n+'|'+shown)%D.gestures[shown].length]}
  const hid=++HID;HANDS.set(hid,{n,truth,shown,done:0});if(HANDS.size>16)HANDS.delete(HANDS.keys().next().value);
  return{n,hid,g:g.g,s:g.s,t:String(g.t||'').replace('{n}',n)}}
 /* ---- the verdict ---- */
 function judge(src,d){const D=TD(),h=HANDS.get(d.hid);if(!D||!h||h.done||h.n!==d.n||['strong','weak','bluff'].indexOf(d.k)<0)return;h.done=1;
  const R=D.rules,T=TELLS.get(),ok=h.truth===d.k;T.n++;const w=T.who[h.n]||(T.who[h.n]={n:0,ok:0});w.n++;let xp=0;
  if(ok){T.ok++;T.streak++;T.best=Math.max(T.best,T.streak);w.ok++;
   if(T.xpToday<R.dayCap){xp=(h.truth==='bluff'?R.xpBluff:R.xpRight)+R.xpStreak*Math.min(T.streak-1,R.streakCap);T.xpToday++;try{addXp(xp)}catch(e){}}
   if(D.regulars[h.n]){try{metBump(h.n,1)}catch(e){}}}
  else T.streak=0;
  let lines=[];try{lines=TELLS.unlock()||[]}catch(e){}
  try{saveProg(true)}catch(e){}
  const L=Math.random()<.3?D.pop:D.pip,v=pick(ok?L.right:L.wrong);
  try{document.dispatchEvent(new CustomEvent('pp:tell',{detail:{k:'read',src:'town3d',n:h.n,ok,truth:h.truth}}))}catch(e){}
  reply(src,{op:'res',hid:d.hid,n:h.n,k:d.k,truth:h.truth,ok,xp,streak:T.streak,voice:v,reveal:pick(REVEAL[h.truth]),lines:lines.map(q=>[q[0],q[1]])});
  if(lines.length)setTimeout(()=>{try{toast('📓 '+lines[0][0]+' has something to say. See your Table Tells notebook.')}catch(e){}},1200)}
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='c3d')return;
  try{const src=e.source,D=TD();
   if(d.op==='lessons'){if(window.LSN)LSN.open();return}
   if(!D||!window.TELLS)return;
   if(d.op==='peek'){reply(src,{op:'state',rid:d.rid,on:tOn(),cast:cast(String(d.rid||''),String(d.sc||'')),cl:D.classes,lesson:lessonInfo()});return}
   if(d.op==='deal'){if(!tOn())return;const names=(Array.isArray(d.names)?d.names:[]).filter(n=>D.regulars[n]&&EM[n]).slice(0,4);reply(src,{op:'hands',rid:d.rid,hands:names.map(dealOne)});return}
   if(d.op==='call'){judge(src,d)}
  }catch(x){}});
 window.C3D={cast,lessonInfo,deal:dealOne,hands:HANDS,judge};
})();
