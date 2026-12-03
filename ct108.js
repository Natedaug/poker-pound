/* ---------- v108 (round 16, tasks3d): town tasks in the 3D lab, game-page half. The chapter engine (ct104, story/acts.json) owns the tasks; this block mirrors them to the lab and takes the lab's emissions.
   Data: story/tasks3d.json (embedded): how each task is emitted in town (talk / tempter / derived), per-task lines, chapter-done lines, UI strings.
   Game -> lab: {t:'tasks', on, chapter, scene, title, list:[{id,t,hint,done,go}], finale:{stage,name,open}, side, cfg?} on ready/ask and after any change (cfg = the data above, only on ready/ask).
     on=false in Poker Only (the briefing replaces tasks), after the chapter's finale is won, and after the ending.
   Lab -> game: {t:'task', id} (a town task happened; accepted only for the CURRENT chapter and only for emitter kinds, once, XP only),
     {t:'tasks', k:'ask'} (resend), {t:'chapter', k:'side'} (open the Dennis-or-Wildman sheet; only in the chapter whose data marks a task open:'side', i.e. chapter 2).
   Completion of a task is still decided by story/acts.json (met, friend, frag, pilg, flag, side...) so the menu and the town always agree; the `task_<id>` flag only adds the emitted ones.
   Rewards are XP only (never bankroll). ---------- */
(function(){
 if(!window.ST||!ST.data||!ST.chapter||!ST.openSide)return;
 const T=/*__T3D_DATA__*/null;if(!T)return;
 const TK=T.tasks||{};
 const acts=()=>ST.data().acts,AC=c=>acts().find(a=>a.id===c)||acts()[acts().length-1];
 const PO=()=>{try{return !!(window.PS&&PS.poker())}catch(e){return false}};
 const S=()=>ST.get(),F=()=>{const s=S();return s.flags||(s.flags={})};
 const bOf=(a,id)=>a.beats.find(x=>x.id===id)||null;
 const stageName=st=>{try{return CAMP[st-1].n}catch(e){return 'stage '+st}};
 const heard=id=>{const k=TK[id];return !!(k&&k.kind==='tempter'&&S().deals.some(d=>k.ids.indexOf(String(d&&d.id||d).split(':')[0])>=0))};   /* you already settled that encounter earlier: it counts as heard */
 const emits=id=>{const k=TK[id];return !!k&&(k.kind==='talk'||k.kind==='tempter')};
 /* tk_<id> is this block's own flag (ct104 also writes task_<id> for any id of the chapter, so that one proves nothing). ST.cond is wrapped so the menu (Next Up, story card) and the town chip agree: an emitted task counts for its beat. */
 const WM=new WeakMap();acts().forEach(a=>a.beats.forEach(b=>{if(b.when&&emits(b.id))WM.set(b.when,b.id)}));
 {const c0=ST.cond;ST.cond=function(w){return c0.apply(this,arguments)||(!!w&&WM.has(w)&&!!F()['tk_'+WM.get(w)])}}
 const done=(a,id)=>{const b=bOf(a,id);return !!b&&(ST.cond(b.when)||(emits(id)&&heard(id)))};
 function snap(cfg){const c=ST.chapter(),a=AC(c),s=S(),fin=a.finale,dec=s.decisions||{};
  const on=!PO()&&!s.ending&&c>=1&&c<=5&&!ST.won(fin)&&!dec['c'+c];
  const m={pp3d:1,t:'tasks',on,chapter:c,scene:a.scene,title:a.title,
   list:on?a.tasks.map(id=>{const b=bOf(a,id)||{};return{id,t:b.t||id,hint:b.hint||'',done:done(a,id),go:b.go||null}}):[],
   finale:{stage:fin,name:stageName(fin),open:!!ST.campaignOpen(fin)},side:ST.side()};
  if(cfg)m.cfg=T;return m}
 /* an encounter settled earlier counts: mirror it into the flag the beat reads (c4_offer, c5_offers), quietly */
 function mirror(){try{const c=ST.chapter(),a=AC(c);a.tasks.forEach(id=>{if(heard(id)){const f=F(),b=bOf(a,id);if(!f['tk_'+id]){f['tk_'+id]=1;if(b&&b.when&&typeof b.when.flag==='string')f[b.when.flag]=1;try{saveProg()}catch(e){}}}})}catch(e){}}
 const labWin=()=>{try{return TW3&&TW3.fr&&TW3.fr.contentWindow}catch(e){return null}};
 let last='',needCfg=1;
 function push(force){try{const w=labWin();if(!w)return;mirror();const m=snap(!!force&&needCfg),j=JSON.stringify(m.cfg?Object.assign({},m,{cfg:1}):m);if(!force&&j===last)return;last=j;if(m.cfg)needCfg=0;w.postMessage(m,'*')}catch(e){}}
 function onTask(id){if(PO())return;const c=ST.chapter(),a=AC(c),k=TK[id];
  if(!emits(id)||a.tasks.indexOf(id)<0)return false;   /* only the current chapter's emitter tasks */
  const f=F();if(f['tk_'+id])return false;f['tk_'+id]=1;f['task_'+id]=1;const b=bOf(a,id);if(b&&b.when&&typeof b.when.flag==='string'&&Object.keys(b.when).length===1)f[b.when.flag]=1;
  if(k.xp){try{addXp(k.xp);toast('📖 '+(b&&b.t||'Task done')+' · +'+k.xp+' XP')}catch(e){}}
  try{saveProg(true)}catch(e){}try{ST.check()}catch(e){}push();try{ST.draw()}catch(e){}return true}
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='ready'||d.t==='guideok'||(d.t==='tasks'&&d.k==='ask')){needCfg=1;setTimeout(()=>push(1),150)}
  else if(d.t==='task'&&typeof d.id==='string')onTask(d.id);
  else if(d.t==='chapter'&&d.k==='side'){try{if(AC(ST.chapter()).tasks.some(id=>(TK[id]||{}).open==='side')&&!ST.side()&&!PO())ST.openSide()}catch(x){}}});
 setInterval(()=>{try{if(TW3&&TW3.on)push(0)}catch(e){}},1000);
 window.T3D108={snap,onTask,push:()=>push(1),data:T};
})();
