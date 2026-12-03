/* ---------- v110 (round 17): the cast. Every custom person (the creator's real poker friends plus the kept regulars) lives in story/cast.json, embedded below by pct110.py.
   This block reads it and wires each person into the game: a bot style (ROSTER row + STY preset, per-person skill bias and "swing" moods), table talk, a Table Tell, a profile
   bio, town chat lines that react to the story (chapter, decisions, tempter) and a few cross-referencing lines (spouses, siblings, crushes), plus Settings "Mature humor".
   R-rated lines carry r:1 and a tame fallback: with Mature humor off the tame line is used. NOTHING here touches poker rules, odds, payouts or the shuffle; bots only see public information.
   No names are hard-coded: change story/cast.json and rebuild. ---------- */
{(()=>{
 const C=/*__CAST_DATA__*/null;if(!C||!C.people)return;
 const PL=C.people,BY={},BYID={};PL.forEach(p=>{BY[p.name]=p;BYID[p.id]=p});
 const rd=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
 const mature=()=>true;
 const pick=a=>a[Math.random()*a.length|0];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const story=()=>{try{return{ch:window.ST&&ST.chapter?ST.chapter():(PROG.story&&PROG.story.chapter)||1,tm:window.ST&&ST.tempter?ST.tempter():(PROG.story&&PROG.story.tempter)||null,sd:window.ST&&ST.side?ST.side():(PROG.story&&PROG.story.side)||null}}catch(e){return{ch:1,tm:null,sd:null}}};
 /* ---- lines: plain strings, or {t, r?, tame?, when?, ref?}. `when` = {ch:min chapter, tempter, side, met:min times met} ---- */
 const txt=l=>typeof l==='string'?l:l.t;
 const okWhen=(l,p)=>{if(typeof l==='string'||!l.when)return true;const w=l.when,s=story();
  if(w.ch!=null&&s.ch<w.ch)return false;if(w.tempter&&s.tm!==w.tempter)return false;if(w.side&&s.sd!==w.side)return false;
  if(w.met!=null){let m=0;try{m=PROG.met[p.name]||0}catch(e){}if(m<w.met)return false}return true};
 const all=p=>(p.lines||[]).concat((p.custom&&p.custom.lines)||[]);
 function line(p){if(!p)return null;const L=all(p).filter(l=>okWhen(l,p));if(!L.length)return null;
  const hot=L.filter(l=>typeof l!=='string'&&l.when);const pool=hot.length&&Math.random()<.45?hot:L;return txt(pick(pool))}
 const bio=p=>(p.custom&&p.custom.bio)||p.bio||'';
 /* ---- bot styles: ROSTER rows, STY presets, table talk ---- */
 const SCN={town:'🏘 Poker Town',bay:'🌃 Neon Bay',port:'⚓ Port Meridian',fair:'🎪 Carnival Row',sov:'👑 Sovereign City',shack:'🐊 The Shack',shackin:'🐊 The Shack',rival:'🎯 Rival table'};
 const skOf=p=>p.style&&p.style.existing?null:'c_'+p.id;
 function sty(p){const s=p.style;if(!s)return;const sk=skOf(p);if(!sk)return;
  const base=Object.assign({},STY[s.base]||STY.bal);const o=s.S?Object.assign({},s.S):Object.assign(base,s.over||{});
  const d=(s.desc||base.desc||'');STY[sk]=Object.assign({},o,{desc:d,cast:p.id})}
 function reg(p){if(p.keep)return;sty(p);const sk=skOf(p)||'nit',em=p.look&&p.look.emoji||'🙂';
  let r=ROSTER.find(x=>x[0]===p.name);if(r){r[1]=em;if(skOf(p))r[2]=sk}else{ROSTER.push([p.name,em,sk])}
  const say=p.say||{};TALKN[p.name]={w:say.w||[],l:say.l||[],b:say.b||[]};
  try{TW_BIO[p.name]=bio(p)}catch(e){}
  try{if(TW_RES.indexOf(p.name)<0)TW_RES.push(p.name)}catch(e){}
  try{if(!TW_LOC[p.name]){const h=p.home||{};TW_LOC[p.name]=SCN[h.scene]||'🏘 Town resident'}}catch(e){}
  try{if(p.home&&p.home.scene==='bay'&&TW_BAY.indexOf(p.name)<0)TW_BAY.push(p.name)}catch(e){}}
 PL.forEach(reg);
 /* ---- keeper lines, hand-end talk (TALKN per person, TALK per bot style) and greetings: story/castx.json, fetched on idle so the first load stays light ---- */
 const X={done:0};
 function castx(){if(X.done)return;X.done=1;fetch('story/castx.json').then(r=>r.json()).then(x=>{
  (x.people||[]).forEach(q=>{const p=BY[q.name];if(!p)return;if(q.lines)p.lines=q.lines;
   if(q.say){const T=TALKN[q.name]||(TALKN[q.name]={w:[],l:[],b:[]});['w','l','b'].forEach(k=>{T[k]=(T[k]||[]).concat(q.say[k]||[])})}
   if(q.greet&&window.DLG_CHAR){const D=DLG_CHAR[q.name]||(DLG_CHAR[q.name]={g:{}});D.g=Object.assign(D.g||{},q.greet)}});
  Object.keys(x.talk||{}).forEach(s=>{if(TALK[s])['w','l','b'].forEach(k=>{TALK[s][k]=(TALK[s][k]||[]).concat(x.talk[s][k]||[])})});
  X.ok=1}).catch(()=>{X.done=0})}
 (window.requestIdleCallback||(f=>setTimeout(f,2500)))(castx,{timeout:6000});
 /* ---- Table Tells (ct85) and tournament banter (ct97) ---- */
 let tdone=0;
 function tells(){if(tdone)return true;if(!window.TELLS||!TELLS.data||!window.BOTAI||!BOTAI.data)return false;
  const T=TELLS.data(),N=BOTAI.data.named||(BOTAI.data.named={});
  PL.forEach(p=>{if(p.keep||!p.tell)return;const t=p.tell,g=a=>({g:a[0],s:a[1],t:a[2]});
   if(!T.regulars[p.name])T.regulars[p.name]={rel:t.rel||.78,sig:{strong:g(t.strong),weak:g(t.weak),bluff:g(t.bluff)},lines:t.l3?{'3':[p.name,t.l3]}:{}};
   const s=p.say||{};if(!N[p.name])N[p.name]={bubble:[s.b&&s.b[0]||p.catch],out:[s.l&&s.l[0]||''].filter(Boolean),knock:[s.w&&s.w[0]||''].filter(Boolean),final:[p.catch]}});
  tdone=1;return true}
 if(!tells()){let n=0;const iv=setInterval(()=>{if(tells()||++n>40)clearInterval(iv)},500)}
 /* ---- per-person skill bias and "swing" moods, applied only while that person decides ---- */
 {const _b=bot;bot=function(i){const p=P&&P[i],c=p&&p.bot&&BY[p.n];if(!c||!c.style)return _b.apply(this,arguments);
   let B=null,sv=null,ss=null,sk=null;
   try{B=window.BOTAI&&BOTAI.S&&BOTAI.S()}catch(e){}
   const live=(()=>{try{return !!MP&&!MP.camp&&!MP.tut}catch(e){return false}})();
   if(B&&live&&c.style.skill&&!(MP&&MP.rv2)){try{const cur=BOTAI.level(p),nl=clamp(cur+(c.style.skill-3),1,5);sv={m:B.mode,l:B.lv};B.mode='auto';B.lv=nl}catch(e){sv=null}}
   const sw=c.style.swing;sk=p.sk;
   if(sw&&STY[sk]){try{const live2=P.filter(q=>q&&!q.empty&&!q.out&&q.chips>0),avg=live2.reduce((s,q)=>s+q.chips,0)/Math.max(1,live2.length);
     if(p.chips>sw.up*avg){const S0=STY[sk];ss={};Object.keys(sw.d).forEach(k=>{if(S0[k]!=null){ss[k]=S0[k];S0[k]=clamp(+(S0[k]+sw.d[k]).toFixed(3),0,k==='f'?1.8:1)}})}}catch(e){ss=null}}
   try{return _b.apply(this,arguments)}finally{if(sv){B.mode=sv.m;B.lv=sv.l}if(ss){Object.keys(ss).forEach(k=>{STY[sk][k]=ss[k]})}}}}
 /* ---- town chat: cast people speak in their own voice (and sometimes mention each other) ---- */
 {const _t=twLine;twLine=function(n){const p=n&&BY[n.n];if(p){const l=line(p);if(l&&Math.random()<(p.keep&&!(p.lines&&p.lines.length>=10)?.22:(p.keep?.85:(C.defaults&&C.defaults.lineChance||.8))))return l}return _t(n)}}
 {const _g=window.tw3Talk;if(typeof _g==='function')window.tw3Talk=function(name){
   try{const have=(TW.npcs||[]).find(x=>x.n===name),p=BY[name];
    if(!have&&p&&(!p.keep||(p.lines&&p.lines.length>=10&&!(window.DLG_CHAR&&DLG_CHAR[name])))){const text=line(p)||p.catch;TW.chatT=TW.chatT||{};if(!(TW.clock-(TW.chatT[name]||-99)<20)){TW.chatT[name]=TW.clock;try{metBump(name,TW.sc==='hike'?2:1);saveProg(false)}catch(e){}}
     try{ctTalk({n:name})}catch(e){}
     if(TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'say',n:name,text},'*');return}}catch(e){console.error(e)}
   return _g.apply(this,arguments)}}
 /* ---- old saves: friendship and quest keys follow a placeholder's new name ---- */
 try{const mv=o=>{if(!o||typeof o!=='object')return;PL.forEach(p=>(p.was||[]).forEach(w=>{if(w!==p.name&&o[w]!==undefined&&o[p.name]===undefined){o[p.name]=o[w];delete o[w]}}))};
  mv(PROG.met);if(PROG.story){mv(PROG.story.friends);mv(PROG.story.q)}}catch(e){}
 const res=x=>typeof x==='string'?(BY[x]||BYID[x]):x;
 window.CAST={x:X,load:castx,data:C,by:BY,byId:BYID,line,mature,txt,bio,say:n=>line(res(n)),lines:p=>all(res(p)).map(txt),rated:()=>{let n=0;PL.forEach(p=>all(p).forEach(l=>{if(typeof l!=='string'&&l.r)n++}));return n},sty:p=>STY[skOf(res(p))]||null};
})()}
