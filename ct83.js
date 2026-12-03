/* ---------- v83: Pip's poker lessons and skill quests. One concept per lesson (position, pot odds, the brave fold, bluffing, reading opponents),
   tracked automatically from real hold'em-style hands by observing act() and handDone() (no engine edits). Content is DATA (story/lessons.json).
   State: PROG.story.ls = { prog:{id:{ev:n}}, done:{id:1}, passed:{id:1}, hs:{id:hintsShown}, focus:id|null }.
   Rewards are XP only (never bankroll). "Pass it on" (a voluntary tap) feeds Solidarity by +1 once per lesson: helping a struggling regular, not hoarding the skill.
   Hints fade: at most 4 per lesson, 2 once you have shown the skill once, none when it is learned, and they obey the Tips setting and the Pip and Pop mode. ---------- */
(function(){
 const D=/*__LSN_DATA__*/null;if(!D||!D.lessons)return;
 const LS=D.lessons,XP_STEP=6,XP_DONE=30,TIGHT={rock:1,nit:1,raymond:1,ronnie:1,tag:1},LOOSE={lag:1,marty:1,bluff:1,gambler:1,wildman:1};
 const S0=()=>{try{return ST.get()}catch(e){return null}};
 const st=()=>{const S=S0();if(!S)return {prog:{},done:{},passed:{},hs:{},focus:null};const o=S.ls;if(!o||typeof o!=='object'||Array.isArray(o))S.ls={};const l=S.ls;
  ['prog','done','passed','hs'].forEach(k=>{if(!l[k]||typeof l[k]!=='object'||Array.isArray(l[k]))l[k]={}});if(typeof l.focus!=='string')l.focus=null;return l};
 const byId=id=>LS.find(l=>l.id===id);
 const unlocked=l=>{try{return ST.cond?ST.cond(l.when):(PROG.hands||0)>=((l.when&&l.when.hands)||0)}catch(e){return true}};
 const isDone=l=>!!st().done[l.id],isPass=l=>!!st().passed[l.id];
 const open_=()=>LS.filter(l=>unlocked(l)&&(!isDone(l)||!isPass(l)));
 const focus=()=>{const s=st(),a=open_();return a.find(l=>l.id===s.focus)||a.find(l=>!isDone(l))||a[0]||null};
 const cnt=(l,s)=>Math.min(s.n,(st().prog[l.id]||{})[s.ev]|0);
 const tot=l=>l.steps.reduce((a,s)=>a+cnt(l,s),0),need=l=>l.steps.reduce((a,s)=>a+s.n,0);
 const intens=()=>{try{return ST.intensity()}catch(e){return 'standard'}};
 const sv=f=>{try{saveProg(!!f)}catch(e){}};
 const say=(p,o,big)=>{try{if(typeof ppsOk==='function'&&ppsOk()&&PPS.mode!=='off'&&TIPS_ON!==false)ppsPush({big:!!big,tip:!big,ttl:9000,l:[['p',p],['o',o]]},true)}catch(e){}};
 /* ---------- table observation (hold'em style games only; stud, draw, omaha and pineapple are left alone) ---------- */
 let H={g:-1},lastG={};
 const elig=()=>{try{const g=G_(),me=P[ME];return !SPEC&&me&&!me.empty&&me.hand&&me.hand.length===2&&g.hc===2&&!g.st&&!g.dr&&!g.om&&!g.pa&&!g.ir}catch(e){return false}};
 const seats=()=>{const o=[],N=P.length;for(let k=1;k<=N;k++){const q=P[(dealer+k)%N];if(q&&!q.empty&&q.hand&&q.hand.length)o.push(q)}return o};
 const posOf=()=>{const me=P[ME],o=seats(),n=o.length,k=o.indexOf(me);return{early:n>=5&&k>=2&&k<=n-3,late:n>=4&&k>=0&&(me===P[dealer]||k===n-2),n,k}};
 const made=()=>{const me=P[ME],h=me.hand;if(h[0].r===h[1].r)return true;if(board.length<3)return false;if(board.some(b=>h.some(c=>c.r===b.r)))return true;try{return cat(hiLo(h,board).hi)>=2}catch(e){return false}};
 const nOpp=()=>P.filter((q,k)=>k!==ME&&!q.fold&&!q.empty).length;
 const bettor=()=>{const b=(typeof DAGG==='number'&&DAGG>=0&&DAGG!==ME)?P[DAGG]:null;return b&&b.bot&&!b.fold?b:null};
 const toCall=()=>Math.max(0,Math.min(curBet-P[ME].bet,P[ME].chips));
 function hs(){if(H.g!==G)H={g:G,late:false,vol:false,bluff:false,seen:false};return H}
 function ev(name){const g=G;if(lastG[name]===g)return;lastG[name]=g;const s=st();let hit=null;
  LS.forEach(l=>{if(isDone(l)||!unlocked(l))return;const stp=l.steps.find(x=>x.ev===name);if(!stp)return;const p=s.prog[l.id]||(s.prog[l.id]={}),o=p[name]|0;if(o>=stp.n)return;p[name]=o+1;hit=hit||{l,stp,first:o+1>=stp.n};
   if(o+1>=stp.n){addXp(XP_STEP);toast('🎓 '+l.title+': '+stp.label.split(' (')[0]+' · +'+XP_STEP+' XP')}
   else toast('🎓 '+l.title+': '+(o+1)+'/'+stp.n)});
  if(!hit)return;const l=hit.l;let fin=false;
  if(tot(l)>=need(l)&&!s.done[l.id]){s.done[l.id]=Date.now();addXp(XP_DONE);fin=true;toast('🏅 Lesson learned: '+l.title+' · +'+XP_DONE+' XP');if(!s.focus||s.focus===l.id){const n=open_().find(x=>!isDone(x));s.focus=n?n.id:null}}
  sv(fin);try{draw()}catch(e){}
  setTimeout(()=>{const t=fin?l.done:l.win;say(t.p,t.o,true)},1500)}
 {const a=act;act=function(i,t,to,auto){try{if(i===ME&&!auto&&elig()&&!over){const h=hs(),me=P[ME],pos=posOf(),pre=board.length===0,nd=toCall();
   if(!h.seen){h.seen=true;h.late=pos.late}
   if(t==='raise'||(t==='call'&&nd>0))h.vol=true;
   if(pre&&t==='fold'&&pos.early&&nd>0){const c=ppsHole();if(c==='trash'||c==='meh')setTimeout(()=>ev('pos_early_fold'),0)}
   if(!pre&&board.length>=3){const mh=made(),op=Math.max(1,nOpp()),pot=potOf();
    if(t==='raise'&&!mh)h.bluff=true;
    if(nd>0&&(t==='call'||t==='fold')){const eq=equity(me.hand,board,op,1,null,160),pr=nd/(pot+nd);
     if(t==='call'&&eq>=pr)setTimeout(()=>ev('odds_call_ok'),0);
     if(t==='fold'&&eq<pr-.04){setTimeout(()=>ev('odds_fold_ok'),0);if(mh&&nd>=.5*pot)setTimeout(()=>ev('fold_strong'),0)}
     const b=bettor();if(b){if(t==='fold'&&TIGHT[b.sk]&&!mh)setTimeout(()=>ev('read_tight_fold'),0);if(t==='call'&&LOOSE[b.sk]&&mh)setTimeout(()=>ev('read_loose_call'),0)}}}}}catch(e){}return a.apply(this,arguments)}}
 {const hd=handDone;handDone=function(){const g0=doneG,r=hd.apply(this,arguments);try{if(g0!==G&&doneG===G&&H.g===G&&elig0()){const w=WIN&&WIN.w.find(x=>x.i===ME);
   if(w&&H.late&&H.vol)ev('pos_late_win');if(w&&H.bluff&&w.s==='Everyone else folded')ev('bluff_win')}}catch(e){}return r}}
 function elig0(){try{return !SPEC&&P[ME]&&!P[ME].empty}catch(e){return false}}
 /* ---------- fading hints, on your turn ---------- */
 let lastHintG=-99;
 function ctxOf(l){const me=P[ME],pre=board.length===0,nd=toCall(),pos=posOf();
  if(l.id==='position'){if(!pre)return null;return pos.early&&nd>0?'early':pos.late?'late':null}
  if(pre||board.length<3)return null;
  if(l.id==='odds')return nd>0?'facing':null;
  if(l.id==='fold')return nd>0&&nd>=.5*potOf()&&made()?'bigbet':null;
  if(l.id==='bluff')return nd===0&&!made()?'weak':null;
  if(l.id==='tells'){const b=nd>0&&bettor();return b?(TIGHT[b.sk]?'tight':LOOSE[b.sk]?'loose':null):null}
  return null}
 function tryHint(){try{if(TIPS_ON===false||!elig()||over||cur!==ME||G-lastHintG<3||typeof ppsOk!=='function'||!ppsOk()||PPS.mode==='off'||Date.now()-PPS.last<9000)return;
  const s=st(),f=focus(),order=(f?[f]:[]).concat(open_().filter(x=>x!==f));
  for(const l of order){if(isDone(l)||!unlocked(l))continue;const shown=s.hs[l.id]|0,cap=tot(l)>0?2:4;if(shown>=cap)continue;
   const c=ctxOf(l),h=c&&l.hints.find(x=>x.ctx===c);if(!h)continue;
   s.hs[l.id]=shown+1;lastHintG=G;sv(0);say(h.p,h.o,false);return}}catch(e){}}
 {const lp=loop;loop=function(){const r=lp.apply(this,arguments);try{if(!over&&cur===ME){const g=G,sp=step;setTimeout(()=>{if(g===G&&sp===step&&cur===ME&&!over)tryHint()},900)}}catch(e){}return r}}
 /* ---------- pass it on ---------- */
 function pass(l){const s=st();if(!isDone(l)||s.passed[l.id])return false;s.passed[l.id]=1;try{ST.sol(1);ST.flag('lesson_'+l.id,true)}catch(e){}toast('🤝 '+l.pass.toast);sv(1);say(l.pass.p,l.pass.o,true);
  const n=open_().find(x=>!isDone(x));if(s.focus===l.id)s.focus=n?n.id:null;try{draw()}catch(e){}return true}
 /* ---------- UI: Next Up row, lessons sheet ---------- */
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 {const sy=document.createElement('style');sy.textContent=
  '#lsn{display:none;position:fixed;inset:0;z-index:12;background:var(--bg);color:var(--cream);flex-direction:column;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)}'+
  '#lsn .ch{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #e3b23c55;font-weight:800;letter-spacing:.1em;color:var(--gold)}#lsn .ch button{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff1a;color:var(--cream);font-size:18px}'+
  '#lsn .cb{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;max-width:520px;width:100%;margin:0 auto;box-sizing:border-box}'+
  '#lsn .ls{border-radius:14px;border:1px solid #ffffff22;background:#ffffff0d;padding:12px;text-align:left;display:flex;flex-direction:column;gap:6px}#lsn .ls.lk{opacity:.55;border-style:dashed}#lsn .ls.fc{border-color:#e3b23c99}'+
  '#lsn .ls b{font-size:15px}#lsn .ls small{font-size:11.5px;opacity:.72;letter-spacing:.05em}#lsn .ls p{margin:0;font-size:13.5px;line-height:1.45}'+
  '#lsn .ls .sp{display:flex;gap:6px;align-items:flex-start;font-size:13px;line-height:1.4}#lsn .ls .sp i{font-style:normal;flex:0 0 22px;text-align:center}'+
  '#lsn .ls .vo{border-radius:10px;padding:6px 9px;font-size:12.5px;line-height:1.35;background:#0f2620;border:1px solid #ffffff22}#lsn .ls .vo.p{border-color:#e3b23c88}#lsn .ls .vo.o{border-color:#9fc4ff88;color:#e6efff}#lsn .ls .vo em{font-style:normal;font-weight:800;font-size:10px;letter-spacing:.06em;margin-right:5px;color:#e3b23c}#lsn .ls .vo.o em{color:#9fc4ff}'+
  '#lsn .ls button.ac{min-height:44px;border-radius:12px;background:var(--gold);color:#111;font-weight:700;font-size:13.5px;padding:8px 12px}#lsn .ls button.ac.g{background:#ffffff1f;color:var(--cream);border:1px solid #ffffff2e}'+
  '#lsn .nt{font-size:12px;opacity:.75;text-align:left;margin:0}';
  document.head.appendChild(sy)}
 function sheet(){let c=document.getElementById('lsn');if(c)return c;c=el('div');c.id='lsn';c.setAttribute('role','dialog');c.setAttribute('aria-label','Pip’s lessons');
  const h=el('div','ch');h.append(el('span','','🎓 PIP’S LESSONS'));const x=el('button','','✕');x.setAttribute('aria-label','Close lessons');x.onclick=()=>show(0);h.append(x);
  const b=el('div','cb');b.id='lsnb';c.append(h,b);document.body.appendChild(c);return c}
 function drawSheet(){const c=document.getElementById('lsn');if(!c||c.style.display!=='flex')return;const b=document.getElementById('lsnb'),s=st(),f=focus(),lv=intens();b.innerHTML='';
  b.append(el('p','nt','One idea at a time. They are tracked from your real hands at the table, and they only ever pay XP, never bankroll. Pip believes in you. Pop has notes.'));
  LS.forEach(l=>{const un=unlocked(l),dn=isDone(l),d=el('div','ls'+(un?'':' lk')+(f&&f.id===l.id?' fc':''));
   d.append(el('b','',l.icon+' '+l.title+(dn?' ✅':'')),el('small','',l.concept+(un?'':' · unlocks after '+((l.when&&l.when.hands)||0)+' hands')));
   if(!un){b.append(d);return}
   d.append(el('p','',l.blurb));
   l.steps.forEach(x=>{const n=cnt(l,x),r=el('div','sp');r.append(el('i','',n>=x.n?'✅':'⬜'),el('span','',x.label+(x.n>1?' · '+n+'/'+x.n:'')));d.append(r)});
   const h=l.hints[0],vp=el('div','vo p'),vo=el('div','vo o');vp.append(el('em','','PIP'),document.createTextNode(dn?l.done.p:h.p));vo.append(el('em','','POP'),document.createTextNode(dn?l.done.o:h.o));d.append(vp,vo);
   if(lv!=='light'){d.append(el('small','','For '+l.for));d.append(el('p','',l.why));if(lv==='deep')d.append(el('p','',l.why_deep))}
   if(!dn&&!(f&&f.id===l.id)){const q=el('button','ac g','Make this my focus');q.onclick=()=>{s.focus=l.id;sv(0);draw()};d.append(q)}
   if(dn&&!s.passed[l.id]){const q=el('button','ac',l.pass.label);q.onclick=()=>pass(l);d.append(q)}
   else if(dn)d.append(el('small','','You passed this on.'));
   b.append(d)})}
 function show(on){const c=sheet();c.style.display=on?'flex':'none';if(on){drawSheet();const b=document.getElementById('lsnb');if(b)b.scrollTop=0}}
 function qLesson(){const l=focus();if(!l)return null;const dn=isDone(l),b=el('button','nr lsr');b.append(el('span','',l.icon));const d=el('div');
  if(dn){d.append(el('b','','Pass it on: '+l.title),el('small','',l.pass.label+' · feeds the town'))}
  else{const nx=l.steps.find(x=>cnt(l,x)<x.n)||l.steps[0];d.append(el('b','','Pip’s lesson: '+l.title),el('small','',l.concept+' · '+tot(l)+'/'+need(l)+' · '+nx.label.split(' (')[0]+' · +'+XP_STEP+' XP'))}
  b.append(d);b.onclick=()=>show(1);return b}
 let busy=false,OBS=null;
 function draw(){const n=document.getElementById('nextup');if(!n||busy)return;const rows=n.querySelectorAll('button.nr');if(rows.length<3)return;
  let dailyDone=false;try{dailyDone=dcList().every(x=>PROG.dc.done.indexOf(x.id)>=0)}catch(e){}
  const ltRow=/Begin Chapter|Skyline awaits/.test((rows[2]&&rows[2].textContent)||''),idx=(dailyDone||ltRow)?1:2,q=qLesson();if(!q)return;busy=true;try{const ex=n.querySelector('.lsr');(ex||rows[idx]).replaceWith(q)}finally{busy=false;try{OBS&&OBS.takeRecords()}catch(e){}}drawSheet()}
 try{const n=()=>document.getElementById('nextup');let tries=0;const iv=setInterval(()=>{const e=n();if(e){clearInterval(iv);OBS=new MutationObserver(()=>{if(!busy&&!e.querySelector('.lsr'))draw()});OBS.observe(e,{childList:true});draw()}else if(++tries>60)clearInterval(iv)},400)}catch(e){}
 window.LSN={data:()=>D,state:st,ev,pass:id=>pass(byId(id)),open:()=>show(1),focus:()=>{const f=focus();return f&&f.id},tryHint,draw};
})();
