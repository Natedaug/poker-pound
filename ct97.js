/* ---------- v104: Bot AI and tables (ct97). Distinct, learnable opponent personalities (Rock, Maniac, Calling Station, Trickster, Solid Reg) layered over the existing bot();
   a difficulty ladder that adapts gently to the player; tournament polish (blind countdown, schedule sheet, bubble / final table / heads-up moments, ICM-aware late-game bots);
   bot banter in the bible's voice; and a headless simulation harness (BOTAI.sim / simTour / audit) used by t112_botsim.py.
   FAIR PLAY: a bot only ever sees what a player at that seat could see: its own hole cards, the board, bet sizes, stacks, blinds and the public actions of others. It never reads another
   seat's hand or the deck, results are never steered, and nothing here touches the shuffle, pots, payouts or poker rules. BOTAI.audit() proves it with trap objects and an invariance test.
   Difficulty only changes how noisy and how leaky a bot's own decisions are. Content: story/botai.json (embedded at build). State: PROG.botai. Hooks (wrapped, additive): bot, bsty, equity,
   newHand, endHand, tourCheck, updCamp, drawSettings. Persona and difficulty are off in the tutorial and campaign (their bosses keep their hand-tuned styles). ---------- */
(function(){
 const D=/*__BOTAI_DATA__*/null;if(!D)return;
 const AR=D.arch,MAPS=D.map,LV=D.levels,SK=D.skill,TR=D.tour,IC=TR.icm;
 const OWN={};D.own.forEach(k=>OWN[k]=1);
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const pick=a=>a[Math.random()*a.length|0];
 const rnd10=v=>Math.max(10,Math.round(v/10)*10);
 const RM=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
 let SIM=0;                       /* 1 while the harness drives the engine: no UI, no PROG writes */
 const TRK=new WeakMap(),PFA=new WeakMap();
 let CX=null;                     /* the decision currently being made: {i,p,a,e,done} */
 const AUD={on:0,viol:0,log:[]};  /* fair-play trap counters (BOTAI.audit) */
 /* ---------- persistent state ---------- */
 function S(){let b=PROG.botai;if(!b||typeof b!=='object'||Array.isArray(b))b=PROG.botai={};
  const z={mode:'auto',lv:0,ema:0,n:0,since:0,seen:{},intro:0,hands:0};
  for(const k in z){if(b[k]===undefined||(typeof z[k]==='object'?(typeof b[k]!=='object'||b[k]===null):typeof b[k]!==typeof z[k]))b[k]=z[k]}
  if(!b.lv)b.lv=(PROG.hands||0)>=SK.veteranHands?SK.startVeteran:SK.start;
  b.lv=Math.max(1,Math.min(5,b.lv|0));return b}
 const lvNow=p=>{if(SIM&&SIM.level){if(p&&SIM.lv){const k=SIM.lv[P.indexOf(p)];if(k)return k}return SIM.level}try{const b=S(),f=SK.fixed[b.mode];return f||b.lv}catch(e){return 3}};
 const lvCfg=p=>LV[lvNow(p)-1]||LV[2];
 /* ---------- who is who ---------- */
 const archId=p=>p&&p.bot&&!p.empty?(MAPS[p.sk]||null):null;
 const live_=()=>{try{return !!MP&&!MP.camp&&!MP.tut}catch(e){return false}};
 const persona=p=>live_()&&!(SIM&&SIM.base)?archId(p):null;
 /* a short label in the roster ("Rock: only plays strong hands...") so styles are learnable from the first hand */
 Object.keys(MAPS).forEach(sk=>{const s=STY[sk],a=AR[MAPS[sk]];if(s&&a&&!s.arch){s.arch=MAPS[sk];if(s.desc&&s.desc.indexOf(a.label)!==0)s.desc=a.label+': '+s.desc.charAt(0).toLowerCase()+s.desc.slice(1)}});
 /* give every mapped skill without table talk a voice, so each personality sounds like itself */
 try{Object.keys(MAPS).forEach(sk=>{if(!TALK[sk]){const q=D.say[MAPS[sk]];TALK[sk]={w:q.w,l:q.l,b:q.b}}})}catch(e){}
 /* ---------- tournament pressure (ICM-lite, public information only) ---------- */
 function tourState(){const T=MP&&MP.tour;if(!T||!T.go||T.done)return null;
  const al=P.filter(p=>!p.empty&&!p.out&&p.chips>0);let left,paid;
  if(T.field){left=T.V+al.length;paid=mttPaid(T.field)}else{const n=P.filter(p=>!p.empty).length;left=al.length;paid=n>=6?3:n>=3?2:1}
  const d=left-paid;let pr=0;
  if(d>0){if(T.field){const span=Math.max(2,Math.ceil(paid*TR.bubble.mttSpan));pr=d===1?TR.bubble.mtt[0]:d<=3?TR.bubble.mtt[1]:d<=span?TR.bubble.mtt[2]:0}
   else pr=d===1?TR.bubble.snd[0]:d===2?TR.bubble.snd[1]:d<=4?TR.bubble.snd[2]:0}
  const avg=al.length?al.reduce((s,p)=>s+p.chips,0)/al.length:1;
  return{T,al,left,paid,d,pr,avg,itm:d<=0,hu:left===2&&al.length===2}}
 const ts=()=>{try{return SIM&&SIM.noicm?null:tourState()}catch(e){return null}};
 /* ---------- the player model: public actions only ---------- */
 let lastSay=0;
 const OM={n:0,agg:0,call:0,fold:0};
 const humanAgg=()=>OM.n>=20?OM.agg/Math.max(1,OM.agg+OM.call):null;
 const humanFold=()=>OM.n>=20?OM.fold/OM.n:null;
 /* ---------- style overlay (generic skills blend toward their personality, named regulars keep their own numbers) ---------- */
 const NUM=['t','a','b','f','c','k','z','x'];
 function overlay(p,Sy){if(SIM&&SIM.base)return Sy;const a=persona(p),cf=lvCfg(p),ti=ts();let o=Sy;
  const own=()=>{if(o===Sy)o=Object.assign({},Sy);return o};
  if(a&&!OWN[p.sk]&&!SPECIAL[p.sk]){const t=AR[a].S,m=D.mix;const q=own();NUM.forEach(k=>{if(t[k]!=null&&Sy[k]!=null)q[k]=Sy[k]*(1-m)+t[k]*m})}
  if(live_()){const q=own();q.t=Math.max(.3,Math.min(.95,q.t+cf.t));
   if(cf.expl>0&&CX&&typeof DAGG!=='undefined'&&DAGG>=0&&P[DAGG]&&!P[DAGG].bot){const ha=humanAgg();if(ha!=null&&ha>.55)q.f=q.f*(1-.14*cf.expl);const hf=humanFold();if(hf!=null&&hf>.55)q.b=q.b+.05*cf.expl}}
  if(ti&&ti.pr>0&&p.bot){const q=own(),r=p.chips/Math.max(1,ti.avg),pr=ti.pr;
   if(r>IC.leaderHi){q.a=Math.min(.98,q.a+IC.bully*pr);q.b+=IC.bully*.8*pr;q.t-=.04*pr}
   else if(r>=IC.midLo){q.f*=1+IC.tighten*pr;q.k*=1-.5*pr;q.t+=.03*pr}
   else{q.t-=.04*pr;q.a=Math.min(.98,q.a+.05*pr)}}
  if(ti&&ti.hu){const q=own();q.a=Math.min(.98,q.a+.12);q.t-=.05;q.f*=.9}
  return o}
 const SPECIAL={ronnie:1,sady:1,louis:1,rita:1,drunk:1};
 {const _b=bsty;bsty=function(p){return overlay(p,_b.apply(this,arguments))}}
 /* ---------- equity wrapper: difficulty scales the number of simulated runouts (a noisier read, never a peek), and the decision's equity is captured for the persona ---------- */
 const MEMO={};let memoOn=0;
 {const _e=equity;equity=function(hole,bd,nOpp,ag,rng,nSims){
   if(!CX||rng||CX.done||hole!==CX.p.hand)return _e.apply(this,arguments);
   let n=nSims;
   if(n==null){const g=G_(),no=Math.max(1,Math.min(nOpp,g.om?3:4)),N0=g.om?(no>2?(g.hc>4?24:36):(g.hc>4?32:48)):(no>2?80:130);n=Math.max(12,Math.round(N0*(SIM&&SIM.sims?SIM.sims:lvCfg(CX.p).sims)))}
   let key=null;if(memoOn&&bd.length===0){const r=hole.map(c=>c.r).sort((x,y)=>y-x),su=hole.length===2&&hole[0].s===hole[1].s?'s':'o';key=G_().hc+':'+r.join(',')+su+':'+nOpp+':'+ag;if(MEMO[key]!=null){CX.e=MEMO[key];return CX.e}n=Math.max(n,360)}
   const v=_e.call(this,hole,bd,nOpp,ag,rng,n);if(key)MEMO[key]=v;CX.e=v;return v}}

 /* ---------- preflop: each personality plays a range (a share of all starting hands), ranked by the engine's own pre() strength guess; heads of the style are in story/botai.json ---------- */
 let PCT=null;
 function pctOf(h){if(!PCT){const a=[];for(let i=0;i<52;i++)for(let j=i+1;j<52;j++)a.push(pre([{r:2+(i>>2),s:i&3},{r:2+(j>>2),s:j&3}]));a.sort((x,y)=>x-y);PCT=a}
  const v=pre(h);let lo=0,hi=PCT.length;while(lo<hi){const m=(lo+hi)>>1;if(PCT[m]<v)lo=m+1;else hi=m}const l=lo;hi=PCT.length;while(lo<hi){const m=(lo+hi)>>1;if(PCT[m]<=v)lo=m+1;else hi=m}return(l+lo)/2/PCT.length}
 function prePol(id,p,need,pot,late,canR,sz,e){
  const q=AR[id].pre,pc=pctOf(p.hand),ad=late?q.late:0,faced=curBet>BB,big=curBet>BB*5.5,r=Math.random();
  const open=()=>{const u=Math.min(p.bet+p.chips,plCap(p)),to=Math.min(u,rnd10(BB*(2.3+Math.random()*.9)*q.size+(curBet>BB?curBet-BB:0)));return to>curBet?['raise',to]:['call',null]};
  const reraise=m=>{const u=Math.min(p.bet+p.chips,plCap(p)),to=Math.min(u,rnd10(curBet*(m||3)*q.size));return to>curBet&&canR?['raise',to]:['call',null]};
  if(!faced){
   if(pc>=q.open-ad&&r<q.openP&&canR){if(q.trap&&pc>=.96&&Math.random()<q.trap&&!need)return['call',null];if(q.trap&&pc>=.96&&Math.random()<q.trap)return['call',null];return open()}
   if(pc>=q.play-ad)return need===0?['call',null]:(id==='reg'&&canR&&Math.random()<.6?open():['call',null]);
   if(q.bluff3&&canR&&Math.random()<q.bluff3*.6)return open();
   return need===0?['call',null]:['fold',null]}
  if(!big){
   if(canR&&pc>=q.threeb-ad*.5&&r<q.threebP)return reraise(3);
   if(q.bluff3&&canR&&pc>=.5&&pc<.8&&r<q.bluff3)return reraise(3);
   if(pc>=q.call-ad)return['call',null];
   return need===0?['call',null]:['fold',null]}
  if(canR&&pc>=q.fourb&&r<.7)return reraise(2.4);
  if(pc>=q.call2-ad*.5)return['call',null];
  return need===0?['call',null]:['fold',null]}
 /* ---------- the persona: post-decision shaping of what a bot does with its own read ---------- */
 function shape(i,t,to){
  const c=CX,p=c.p,a=c.a?AR[c.a]:null,e=c.e,cf=lvCfg(p);
  if(e==null||G_().st||G_().dr)return[t,to];
  const need=Math.min(curBet-p.bet,p.chips),pot=potOf(),odds=need/(pot+need||1),pf=phase===0,facing=need>0?need/Math.max(pot,1):0,max=p.bet+p.chips,cap=Math.min(max,plCap(p)),N=P.length;
  const canR=!G_().lim&&cap>curBet&&p.chips>need,sz=f=>Math.min(cap,Math.max(curBet+minRaise,rnd10(curBet+(pot+need)*f)));
  const dp=(i-dealer+N)%N,late=dp===0||dp===N-1||(N>3&&dp===N-2);
  const r=Math.random(),o=a?a.x:null;let T=t,X=to;
  const tos=P.filter(q=>!q.fold&&q!==p).length;
  const toRaise=f=>{if(!canR)return false;T='raise';X=sz(f);return true},toCall=()=>{T='call';X=null};
  const id=c.a,g=G_();
  if(id&&pf&&g.hc===2&&!g.om&&!g.sd&&!g.lim&&!g.pa&&!g.ir&&p.chips>BB*8){const z=prePol(id,p,need,pot,late,canR,sz,e);T=z[0];X=z[1]}
  else if(id==='station'){
   if(T==='raise'&&!(e>=o.monster&&r<o.raiseMonster))toCall();
   else if(T==='fold'&&need>0&&e>=odds*o.stickyEq&&facing<o.overbet&&Math.random()<o.sticky)toCall();
   else if(T==='call'&&need===0&&canR&&e>.78&&r<.6)toRaise(.5)}
  else if(id==='rock'){
   if(T==='raise'&&e<o.monster&&Math.random()<o.passive)toCall();
   else if(T==='call'&&need>0&&e<odds*o.tightFold&&need>BB)T='fold'}
  else if(id==='maniac'){
   if(need===0&&T!=='raise'&&canR&&Math.random()<(pf?o.preAggr:o.aggr))toRaise(.5+Math.random()*.6);
   else if(need>0&&T==='fold'&&(facing<.45||pf&&curBet<=BB*3)&&Math.random()<o.cheap){if(canR&&Math.random()<.4)toRaise(.7+Math.random()*.5);else toCall()}
   else if(need>0&&T==='call'&&canR&&e>.25&&Math.random()<.22)toRaise(.8+Math.random()*.6)}
  else if(id==='trickster'){
   let k=TRK.get(p);if(!k){k={g:-1,ph:-1};TRK.set(p,k)}
   if(k.g!==G){k.g=G;k.ph=-1}
   if(need===0&&T==='raise'&&e>o.monster&&phase>=1&&phase<=2&&Math.random()<o.slow){k.ph=phase;toCall()}
   else if(need>0&&k.ph>=0&&k.ph<phase&&e>.62&&T!=='fold'&&Math.random()<o.checkRaise){toRaise(.9+Math.random()*.5);k.ph=-1}
   else if(need===0&&T!=='raise'&&phase>=1&&e<.38&&Math.random()<o.bluff*(late?1.4:.8)){toRaise(.55+Math.random()*.4)}
   else if(need>0&&T==='fold'&&phase>=1&&phase<3&&facing<.55&&e>.18&&Math.random()<o.float)toRaise(.8);
   else if(need===0&&T!=='raise'&&phase>=1&&e>.55&&Math.random()<.32)toRaise(.6)}
  else if(id==='reg'){
   if(need===0&&T!=='raise'&&phase>=1&&canR&&tos<=2&&PFA.get(p)===G&&Math.random()<o.cbet&&e>.3)toRaise(.5);
   if(pf&&late&&need<=BB&&T==='call'&&e>.34&&canR&&Math.random()<.45)toRaise(.9)}
  /* ICM caution: a medium stack facing a big all-in-ish call near the bubble wants a real edge */
  const ti=ts();
  if(ti&&ti.pr>0&&T==='call'&&need>0&&need>=p.chips*IC.callFrac&&p.chips/Math.max(1,ti.avg)>=IC.midLo&&p.chips/Math.max(1,ti.avg)<=IC.midHi&&e<odds+IC.premium*ti.pr+.1)T='fold';
  if(SIM&&SIM.stat){const tr=tourState();if(tr&&tr.pr>0&&need>0&&need>=p.chips*IC.callFrac){const rr=p.chips/tr.avg;if(rr>=IC.midLo&&rr<=IC.midHi){SIM.stat.sp++;if(T==='fold')SIM.stat.f++}}}
  /* leaks: lower difficulty makes the bot's own judgement less reliable. Only ever trades its own equity, never anyone's cards */
  if(cf.leak>0&&Math.random()<cf.leak){
   if(T==='fold'&&need>0&&(pf?need<=BB*3&&Math.random()<.5:e<odds))T='call';
   else if(T==='call'&&need>0&&e>odds+.08&&need<p.chips)T='fold';
   else if(T==='raise'&&e>.7){T='call';X=null}
   else if(T==='call'&&need===0&&canR&&e<.3&&!pf)toRaise(.5)}
  if(T==='raise'&&phase===0)PFA.set(p,G);
  return[T,X]}
 /* ---------- bot wrapper ---------- */
 {const _bot=bot;bot=function(i){
   const p=P[i];if(!p||!p.bot||!live_()&&!SIM||SIM&&SIM.base)return _bot.apply(this,arguments);
   const a=persona(p)||(SIM?archId(p):null);
   CX={i,p,a,e:null,done:0};
   const _act=act,c=CX;let _deck=null,_px=[];
   if(AUD.on){_deck=deck;deck=new Proxy(_deck,{get(t,k){AUD.viol++;AUD.log.push('deck.'+String(k));return t[k]}})}
   act=function(j,t,to,auto){
    if(j!==i||c.done)return _act.apply(this,arguments);
    c.done=1;let r;try{r=shape(i,t,to)}catch(x){r=[t,to]}
    return _act.call(this,j,r[0],r[1],auto)};
   try{return _bot.apply(this,arguments)}finally{act=_act;if(_deck)deck=_deck;CX=null}}}
 /* ---------- watch the human's public actions (for the Sharp/Expert reads) and score the player for Auto ---------- */
 {const _a=act;act=function(i,t,to,auto){try{const p=P[i];if(p&&!p.bot&&!p.empty&&phase>=1&&!auto&&!SIM){OM.n++;if(t==='raise')OM.agg++;else if(t==='call'&&curBet>p.bet)OM.call++;else if(t==='fold')OM.fold++}}catch(e){}return _a.apply(this,arguments)}}
 function feed(net){const b=S();net=Math.max(-SK.clampBB,Math.min(SK.clampBB,net));b.ema=b.ema*(1-SK.alpha)+net*SK.alpha;b.n++;b.since++;
  if(SK.fixed[b.mode])return 0;
  if(b.n>=SK.minHands&&b.since>=SK.gap){let d=0;if(b.ema>SK.up&&b.lv<5)d=1;else if(b.ema<SK.down&&b.lv>1)d=-1;
   if(d){b.lv+=d;b.since=0;b.ema*=.4;if(!SIM)saveProg();const L=SK.pip[d>0?'up':'down'];try{if(!SIM&&TIPS_ON!==false&&Date.now()-lastSay>600000){lastSay=Date.now();toast(pick(L))}}catch(e){}draw();return d}}
  return 0}
 function scoreHand(){try{const me=P[ME];if(SIM||!MP||MP.tour||MP.camp||MP.tut||!me||me.empty||!me.hand.length||SPEC)return;
  if(!P.some((q,k)=>k!==ME&&q.bot&&!q.empty))return;
  feed((me.chips-handStart)/BB)}catch(e){}}
 {const _h=endHand;endHand=function(){const r=_h.apply(this,arguments);scoreHand();return r}}
 /* ---------- new-hand hooks: level-up moments, style intro, banter ---------- */
 let lastLvl=-1,lastG=-1;
 {const _n=newHand;newHand=function(){const r=_n.apply(this,arguments);if(SIM)return r;try{hooks()}catch(e){}return r}}
 function hooks(){
  const T=MP&&MP.tour;
  if(T&&T.go&&!T.done){if(lastG!==MP.code){lastG=MP.code;lastLvl=-1}
   if(T.lvl!==lastLvl){const up=lastLvl>=0;lastLvl=T.lvl;if(up&&T.lvl>0){levelMoment(T);banterAny('up',.55)}}}
  else lastLvl=-1;
  if(live_()&&!T)intro()}
 function intro(){const b=S();if(MP.local===false&&!MP.isHost)return;
  const seen=P.filter(p=>persona(p)&&!b.seen[persona(p)]);if(!seen.length||b.intro>=3||TIPS_ON===false||(MP.hn||0)<2)return;
  const p=seen[0],a=persona(p);b.seen[a]=1;b.intro++;saveProg();
  setTimeout(()=>{try{if(MP&&P.includes(p))toast((b.intro===1?D.ticks.first+' ':'')+D.ticks.style.replace('{n}',p.n).replace('{a}',AR[a].label).replace('{tip}',AR[a].tip))}catch(e){}},2500)}
 /* ---------- banter ---------- */
 const lines=(p,k)=>{const nm=D.named[p.n];if(nm&&nm[k]&&Math.random()<.6)return nm[k];const a=persona(p),q=a?D.say[a]:null;return q&&q[k]||null};
 function say(i,k,pr){try{const p=P[i];if(SIM||!p||!p.bot||p.empty||!MP||!MP.isHost)return;const L=lines(p,k);if(!L||Math.random()>(pr==null?1:pr)||Date.now()-lastTalk<2500)return;lastTalk=Date.now();const text=pick(L);talkBubble(i,text);bcast({t:'talk',i,text})}catch(e){}}
 function banterAny(k,pr,who){try{const c=P.map((p,i)=>({p,i})).filter(x=>x.p.bot&&!x.p.empty&&!x.p.out&&(!who||who(x.p)));if(!c.length)return;const x=pick(c);setTimeout(()=>say(x.i,k,pr),700+Math.random()*900)}catch(e){}}
 /* ---------- tournament moments ---------- */
 let mel=null,mtm=0;
 function css(){if(document.getElementById('baicss'))return;const s=el('style');s.id='baicss';s.textContent=
  '#baim{position:fixed;left:50%;top:max(64px,calc(env(safe-area-inset-top) + 56px));transform:translate(-50%,-14px);z-index:40;pointer-events:none;opacity:0;transition:opacity .22s,transform .3s cubic-bezier(.2,.8,.2,1);width:min(92vw,360px);text-align:center;background:linear-gradient(180deg,#2c1a4a,#1b0f31);border:1px solid #e8b53a;border-radius:14px;padding:10px 14px;box-shadow:0 10px 30px #000a}'+
  '#baim.on{opacity:1;transform:translate(-50%,0)}#baim.rm{transition:opacity .15s;transform:translate(-50%,0)}'+
  '#baim .k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#e8b53a;font-weight:800}#baim b{display:block;font-size:19px;color:#f6e6b8;line-height:1.2;margin:2px 0}#baim small{display:block;font-size:13px;color:#d9d3ea;line-height:1.35}'+
  '#camp.baclk{cursor:pointer;min-height:44px;display:flex!important;align-items:center;justify-content:center;gap:6px;-webkit-tap-highlight-color:transparent}#camp.baclk:active{opacity:.7}'+
  '#bash{position:fixed;inset:0;z-index:55;display:none;align-items:flex-end;justify-content:center;background:#000a}#bash.on{display:flex}'+
  '#bash .sh{width:min(100%,460px);max-height:82vh;overflow:auto;background:#1b0f31;border:1px solid #4a3a72;border-bottom:0;border-radius:18px 18px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));color:#eee}'+
  '#bash h3{margin:0 0 4px;font-size:17px;color:#f6e6b8}#bash p{margin:4px 0 8px;font-size:13px;color:#cfc8e6;line-height:1.4}'+
  '#bash table{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0 10px}#bash td,#bash th{padding:7px 6px;text-align:left;border-bottom:1px solid #ffffff14}#bash tr.now td{background:#e8b53a22;color:#f6e6b8;font-weight:800}'+
  '#bash button{min-height:44px;min-width:44px;width:100%;border:0;border-radius:12px;background:#e8b53a;color:#241238;font-weight:800;font-size:16px}';
  document.head.appendChild(s)}
 function moment(kind,rep){if(SIM)return;css();const M=TR.moments[kind];if(!M)return;
  const t=M.t.replace(/\{(\w+)\}/g,(m,k)=>rep[k]!=null?rep[k]:'');
  if(!mel){mel=el('div');mel.id='baim';mel.setAttribute('role','status');mel.setAttribute('aria-live','polite');document.body.appendChild(mel)}
  mel.innerHTML='';mel.append(el('div','k',M.k),el('b','',t));if(M.pip)mel.append(el('small','',Math.random()<.7?M.pip:M.pop));
  const rm=RM()||(window.EPIC91&&EPIC91.mode&&EPIC91.mode()==='off');mel.classList.toggle('rm',!!rm);void mel.offsetWidth;mel.classList.add('on');
  try{sfx(kind==='final'||kind==='headsup'?'win':'chip');if(navigator.vibrate&&!rm)navigator.vibrate(kind==='bubble'?[12,40,12]:18)}catch(e){}
  clearTimeout(mtm);mtm=setTimeout(()=>mel&&mel.classList.remove('on'),Math.max(2200,3200*SPD))}
 function levelMoment(T){const bl=tourBlinds(T,T.lvl),k=T.every-((T.h-1)%T.every);
  const last=T.lvl>=(T.field?MTT_M.length-1:BLINDS.length-1);
  if(last){moment('level',{l:T.lvl+1,sb:bl[0],bb:bl[1],k:'-'});try{if(mel){mel.querySelector('b').textContent='Level '+(T.lvl+1)+': '+bl[0]+'/'+bl[1]+'. The last level: it only gets bigger from here'}}catch(e){}}
  else moment('level',{l:T.lvl+1,sb:bl[0],bb:bl[1],k})}
 {const _t=tourCheck;tourCheck=function(){
   const T=MP&&MP.tour,before=T?P.map(p=>p.out?1:0):null,r=_t.apply(this,arguments);
   if(SIM||!T)return r;
   try{const st=T.go?tourState():null;if(!T.bm)T.bm={};const bm=T.bm;
    if(before)P.forEach((p,i)=>{if(p.out&&!before[i]&&p.bot){say(i,'out',.8);const w=WIN?WIN.w.map(x=>x.i).filter(j=>P[j]&&P[j].bot&&j!==i):[];if(w.length)setTimeout(()=>say(pick(w),'knock',.5),1300)}});
    if(T.go&&!T.done){const al=P.filter(p=>!p.empty&&!p.out&&p.chips>0),left=T.field?T.V+al.length:al.length,paid=T.field?mttPaid(T.field):(P.filter(p=>!p.empty).length>=6?3:P.filter(p=>!p.empty).length>=3?2:1);
     const me=P[ME],alive=me&&!me.out&&me.chips>0;
     if(!bm.bub&&paid>=2&&left===paid+1&&alive){bm.bub=1;moment('bubble',{n:left,p:paid});banterAny('bubble',.9)}
     else if(!bm.itm&&left<=paid&&bm.bub&&alive){bm.itm=1;moment('burst',{p:paid});banterAny('burst',.8)}
     if(T.field&&!bm.fin&&T.V<=0&&al.length>1&&al.length<=9&&alive){bm.fin=1;moment('final',{n:al.length});banterAny('final',.9)}
     else if(!T.field&&!bm.three&&al.length===3&&paid<3){bm.three=1;moment('three',{})}
     if(!bm.hu&&al.length===2&&(!T.field||T.V<=0)&&alive){bm.hu=1;const [x,y]=al;moment('headsup',{a:x.n,b:y.n});banterAny('headsup',.9,p=>al.includes(p))}}
   }catch(e){}
   return r}}
 /* ---------- camp strip: blind countdown and a tap for the schedule ---------- */
 {const _u=updCamp;updCamp=function(){const r=_u.apply(this,arguments);if(SIM)return r;try{const e=$('camp'),T=MP&&MP.tour;if(!e)return r;
   if(T&&T.go&&!T.done){css();e.classList.add('baclk');const mx=T.field?MTT_M.length-1:BLINDS.length-1;
    if(T.lvl<mx){const k=T.every-((T.h-1)%T.every);e.textContent=e.textContent+' · up in '+k}
    e.textContent=e.textContent+' ▾';e.onclick=schedule;e.setAttribute('role','button');e.setAttribute('aria-label','Show the blind schedule')}
   else{e.classList.remove('baclk');e.onclick=null;e.removeAttribute('role');e.removeAttribute('aria-label')}}catch(x){}return r}}
 let shov=null;
 function schedule(){const T=MP&&MP.tour;if(!T)return;css();
  if(!shov){shov=el('div');shov.id='bash';shov.addEventListener('click',e=>{if(e.target===shov)closeSch()});document.body.appendChild(shov)}
  shov.innerHTML='';const sh=el('div','sh');sh.append(el('h3','','Blind schedule'));
  const st=ts(),mx=T.field?MTT_M.length-1:BLINDS.length-1;
  sh.append(el('p','',TR.everyBlurb.replace('{e}',T.every)+(st?' '+(st.itm?'You are in the money places.':(st.left+' left, top '+st.paid+' paid.')):'')));
  const tb=el('table'),th=el('tr');['Level','Blinds','Starts'].forEach(x=>th.append(el('th','',x)));tb.append(th);
  const from=Math.max(0,T.lvl-1),to=Math.min(mx,from+7);
  for(let l=from;l<=to;l++){const bl=tourBlinds(T,l),tr=el('tr',l===T.lvl?'now':'');tr.append(el('td','',(l+1)+(l===T.lvl?' (now)':'')),el('td','',bl[0]+' / '+bl[1]),el('td','',l===0?'Hand 1':'Hand '+(l*T.every+1)));tb.append(tr)}
  sh.append(tb);const x=el('button','','Got it');x.onclick=closeSch;sh.append(x);shov.append(sh);shov.classList.add('on')}
 function closeSch(){if(shov)shov.classList.remove('on')}
 /* ---------- settings row ---------- */
 const SL=D.settings;
 const btn=()=>document.getElementById('botaib');
 function draw(){const b=btn();if(!b)return;const s=S(),m=s.mode;b.textContent=m==='auto'?'Auto · '+LV[s.lv-1].n:SL[m];b.classList.toggle('on',m==='auto');b.setAttribute('aria-label',SL.label+': '+(m==='auto'?'Auto, currently '+LV[s.lv-1].n:SL[m]))}
 function setMode(m){S().mode=m;saveProg();draw()}
 function row(){if(btn())return true;const r=document.getElementById('spd')&&document.getElementById('spd').closest('.srow');if(!r)return false;
  const n=r.cloneNode(true);n.firstElementChild.textContent=SL.label;const b=n.querySelector('button');b.id='botaib';b.className='tg';b.style.minWidth='44px';b.style.minHeight='44px';
  b.onclick=()=>{const M=SK.modes,m=S().mode;setMode(M[(M.indexOf(m)+1)%M.length])};r.after(n);draw();return true}
 {let n=0;const iv=setInterval(()=>{if(row()||++n>40)clearInterval(iv)},450)}
 try{const _d=drawSettings;drawSettings=function(){const r=_d.apply(this,arguments);try{draw()}catch(e){}return r}}catch(e){}
 /* ==================================================================================================================
    SIMULATION HARNESS. A synchronous, UI-free hold'em engine that drives the REAL bot() / bsty() / equity() code (and this file's persona layer).
    Bots play bot-vs-bot in a seeded run. Used by t112_botsim.py, and handy from the console: BOTAI.sim({hands:500}).
    ================================================================================================================== */

 /* a fast 5-7 card evaluator used ONLY by the harness (hold'em): same ordering as hiLo's hi score, about 8x quicker. t112 checks agreement against the real evaluator. */
 function fastHi(cs){const rc=new Array(15).fill(0),sm=[0,0,0,0],sn=[0,0,0,0];
  for(let i=0;i<cs.length;i++){const c=cs[i];rc[c.r]++;sm[c.s]|=1<<c.r;sn[c.s]++}
  const str=m=>{if(m&16384)m|=2;for(let h=14;h>=5;h--){const nd=31<<(h-4);if((m&nd)===nd)return h}return 0};
  const enc=(cat,d)=>{let v=cat;for(let i=0;i<5;i++)v=v*15+(d[i]||0);return v};
  let fs=-1;for(let s=0;s<4;s++)if(sn[s]>=5)fs=s;
  if(fs>=0){const sh=str(sm[fs]);if(sh)return enc(8,[sh])}
  const q=[],t=[],pr=[],si=[];
  for(let r=14;r>=2;r--){const n=rc[r];if(n===4)q.push(r);else if(n===3)t.push(r);else if(n===2)pr.push(r);else if(n===1)si.push(r)}
  if(q.length){const o=[].concat(t,pr,si).sort((a,b)=>b-a).concat(q.slice(1));return enc(7,[q[0],o[0]])}
  if(t.length&&(t.length>1||pr.length))return enc(6,[t[0],t.length>1?Math.max(t[1],pr[0]||0):pr[0]]);
  if(fs>=0){const d=[];for(let r=14;r>=2&&d.length<5;r--)if(sm[fs]&(1<<r))d.push(r);return enc(5,d)}
  const sh=str(sm[0]|sm[1]|sm[2]|sm[3]);if(sh)return enc(4,[sh]);
  if(t.length)return enc(3,[t[0],si[0],si[1]]);
  if(pr.length>1)return enc(2,[pr[0],pr[1],Math.max(si[0]||0,pr[2]||0)]);
  if(pr.length)return enc(1,[pr[0],si[0],si[1],si[2]]);
  return enc(0,si)}
 const HI0=hiLo;
 function fastOn(on){if(!on){hiLo=HI0;return}hiLo=function(hole,bd){const g=G_();if(g.om||g.sd||g.st||g.lo||g.dr||g.pa||g.ir)return HI0.apply(this,arguments);return{hi:fastHi(hole.concat(bd)),lo:Infinity}}}
 function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const GL=['P','deck','board','dealer','cur','curBet','minRaise','phase','over','G','MP','DAGG','RC','WIN','SB','BB','START','act','msgs','HL','LH'];
 function save(){return{P,deck,board,dealer,cur,curBet,minRaise,phase,over,G,MP,DAGG,RC,WIN,SB,BB,START,act,msgs,HL,LH,rand:Math.random,st:typeof setTimeout==='function'?setTimeout:null}}
 function restore(s){P=s.P;deck=s.deck;board=s.board;dealer=s.dealer;cur=s.cur;curBet=s.curBet;minRaise=s.minRaise;phase=s.phase;over=s.over;G=s.G;MP=s.MP;DAGG=s.DAGG;RC=s.RC;WIN=s.WIN;SB=s.SB;BB=s.BB;START=s.START;act=s.act;msgs=s.msgs;HL=s.HL;LH=s.LH;Math.random=s.rand}
 function mkSeat(sk,i,nm){const r=nm?ROSTER.find(x=>x[0]===nm):ROSTER.find(x=>x[2]===sk);const q=mk(nm||(r?r[0]:'B'+i)+(nm?'':'#'+i),null,true,r?[r[0],r[1],r[2]]:['B'+i,'🙂',sk]);q.sk=r?r[2]:sk;return q}
 function newStats(){return{h:0,vpip:0,pfr:0,saw:0,wtsd:0,wsd:0,bets:0,calls:0,folds:0,facedBet:0,foldToBet:0,net:0,allin:0,cr:0,cbetOpp:0,cbet:0,threeb:0,threebOpp:0,sdw:0}}
 function simHand(o,ST,sc){
  const N=P.length,hc=G_().hc;
  deck=newDeck();board=[];phase=0;over=false;WIN=null;G++;do{dealer=(dealer+1)%N}while(P[dealer].empty||P[dealer].out);msgs=[];HL=[];MP.hn=(MP.hn||0)+1;
  P.forEach(p=>{p.hand=[];p.bet=p.tot=0;p.fold=p.empty||p.out;p.all=false;p.acted=false;p.show=false;p.chk=false;p._vp=0;p._pf=0;p._saw=0;p._r=0;p._tb=0;p._ck=0;if(!p.out&&!p.empty&&!o.tour&&p.chips<=0)p.chips=o.stack;if(!o.tour&&!p.out)p.chips=o.stack;p._c0=p.chips});
  P.forEach(p=>{if(!p.fold)for(let k=0;k<hc;k++)p.hand.push(deck.pop())});
  const nx=i=>{do{i=(i+1)%N}while(P[i].fold);return i};
  const alive=P.filter(p=>!p.fold).length,sbi=alive===2?dealer:nx(dealer),bbi=nx(sbi);
  pay(P[sbi],Math.min(SB,P[sbi].chips));pay(P[bbi],Math.min(BB,P[bbi].chips));curBet=BB;minRaise=BB;RC=1;DAGG=-1;cur=nx(bbi);
  let pfRaiser=-1,flopAggr=-1,acts=0,raises=0;
  P.forEach((p,i)=>{if(!p.fold)ST[i].h++});
  const simAct=(i,t,to)=>{
   const p=P[i],need=curBet-p.bet,s=ST[i],pf=phase===0;
   if(t==='fold'){p.fold=true;if(!pf&&need>0){s.facedBet++;s.foldToBet++}s.folds++}
   else{const target=t==='raise'?Math.min(to,p.bet+p.chips,plCap(p)):curBet;
    if(target>curBet){if(pf){if(!p._pf){p._pf=1;s.pfr++}if(!p._vp){p._vp=1;s.vpip++}if(raises>=1&&!p._tb){p._tb=1;s.threeb++}raises++;pfRaiser=i}else{s.bets++;flopAggr=i;if(need>0){s.facedBet++;if(p._ck)s.cr++}}
     if(target-curBet>=minRaise)minRaise=target-curBet;pay(p,target-p.bet);curBet=target;DAGG=i;P.forEach(q=>{if(q!==p){q.acted=false;q.chk=false}});if(p.all)s.allin++}
    else{const x=Math.min(need,p.chips);pay(p,x);if(!need){p.chk=true;p._ck=1}if(!pf){if(need>0){s.calls++;s.facedBet++}}else if(need>0&&!p._vp){p._vp=1;s.vpip++}if(p.all)s.allin++}}
   p.acted=true;cur=(i+1)%N;acts++;
   if(AUD.on&&0)void 0};
  const sa=function(i,t,to){return simAct(i,t,to)};
  act=sa;
  let guard=0;
  for(;;){
   if(++guard>600){sc.stuck++;break}
   const L=live(),A=L.filter(canAct);
   if(L.length===1){const w=L[0];w.chips+=potOf();sc.fold_wins++;break}
   if(A.length===0||(A.length===1&&A[0].bet>=curBet)||A.every(p=>p.acted&&p.bet===curBet)){
    P.forEach(p=>{p.bet=0;p.acted=false;p.chk=false;p._ck=0});curBet=0;minRaise=BB;RC=0;DAGG=-1;
    if(phase===3){showdown2(ST);break}
    phase++;for(let k=phase===1?3:1;k--;)board.push(deck.pop());
    if(phase===1)P.forEach((p,i)=>{if(!p.fold){ST[i].saw++;p._saw=1}});
    cur=dealer;do{cur=(cur+1)%N}while(!canAct(P[cur])&&P.some(canAct));continue}
   let w=0;while(!canAct(P[cur])||(P[cur].acted&&P[cur].bet===curBet)){cur=(cur+1)%N;if(++w>N+1)break}
   if(w>N+1){sc.stuck++;break}
   const i=cur,p=P[i];
   if(AUD.on)trapHands(i,true);
   try{bot(i)}finally{if(AUD.on)trapHands(i,false)}
   if(P[i].bot&&!P[i].acted){sc.noact++;simAct(i,curBet>P[i].bet?'fold':'call');}
  }
  over=true;
  P.forEach((p,i)=>{if(p.empty||p.out&&p._c0===0)return;ST[i].net+=p.chips-p._c0});
  return}
 function showdown2(ST){
  const L=live(),sc=new Map(L.map(p=>[p,hiLo(p.hand,board)])),lv=[...new Set(P.map(p=>p.tot).filter(x=>x>0))].sort((a,b)=>a-b);let prev=0;const wonSet=new Set();
  L.forEach(p=>ST[P.indexOf(p)].wtsd++);
  lv.forEach(l=>{const pot=P.reduce((s,p)=>s+Math.min(p.tot,l)-Math.min(p.tot,prev),0);let el2=L.filter(p=>p.tot>=l);if(!el2.length)el2=L;
   const top=Math.max.apply(null,el2.map(p=>sc.get(p).hi)),w=el2.filter(p=>sc.get(p).hi===top),sh=Math.floor(pot/w.length);
   w.forEach((p,k)=>{p.chips+=sh+(k===0?pot-sh*w.length:0);wonSet.add(p)});prev=l});
  wonSet.forEach(p=>ST[P.indexOf(p)].wsd++)}
 /* trap: while bot i decides, any read of another seat's hand is a violation */
 function trapHands(i,on){P.forEach((q,j)=>{
   if(on){if(j===i||q._trap)return;let v=q.hand;Object.defineProperty(q,'hand',{configurable:true,enumerable:true,get(){if(CX&&CX.i!==undefined&&CX.p!==q){AUD.viol++;AUD.log.push('hand of '+q.n+' read by '+CX.p.n)}return v},set(x){v=x}});q._trap=1}
  })}
 function untrap(){P.forEach(q=>{if(q._trap){const v=q.hand;delete q.hand;q.hand=v;q._trap=0}})}
 function report(ST,o,names){return ST.map((s,i)=>{const f=Math.max(1,s.h),pfp=s.bets+s.calls;return{seat:i,name:names[i],hands:s.h,
   vpip:+(100*s.vpip/f).toFixed(1),pfr:+(100*s.pfr/f).toFixed(1),af:+(s.bets/Math.max(1,s.calls)).toFixed(2),
   wtsd:+(100*s.wtsd/Math.max(1,s.saw)).toFixed(1),foldToBet:+(100*s.foldToBet/Math.max(1,s.facedBet)).toFixed(1),
   bb100:+(100*s.net/(o.bb)/f).toFixed(1),cr:+(100*s.cr/Math.max(1,s.saw)).toFixed(1),allin:+(100*s.allin/f).toFixed(1),threeb:+(100*s.threeb/f).toFixed(1)}})}
 /* BOTAI.sim({hands,sks,names,seed,level,stack,bb,fast}) : cash-style, stacks reset every hand, button rotates through the seats */
 function sim(o){
  o=Object.assign({hands:600,sks:['rock','lag','station','bluff','tag','bal'],names:null,seed:7,level:3,stack:2000,bb:20,fast:true},o||{});
  const sv=save(),prog=SIM===0?JSON.stringify(PROG):null;SIM={level:o.level,lv:o.levels||null,sims:o.simsScale||null,base:!!o.base};memoOn=o.fast?1:0;fastOn(o.fast!==false);
  const rng=mulberry(o.seed);Math.random=rng;
  try{
   SB=o.bb/2;BB=o.bb;START=o.stack;MP={code:'SIM',isHost:true,local:true,game:'holdem',hn:0,q:[],started:true,size:o.sks.length};
   P=o.sks.map((sk,i)=>mkSeat(sk,i,o.names&&o.names[i]));const N=P.length;dealer=-1;G=0;
   const ST=P.map(()=>newStats()),sc={stuck:0,noact:0,fold_wins:0,inv:0};
   const names=P.map(p=>p.n);
   for(let h=0;h<o.hands;h++){simHand(o,ST,sc);
    const tot=P.reduce((s,p)=>s+p.chips,0);if(tot!==o.stack*N){sc.inv++}}
   untrap();const rows=report(ST,o,names);
   const by={};rows.forEach((r,i)=>{const a=archId(P[i])||('sk:'+P[i].sk),k=o.names?r.name:a;const b=by[k]||(by[k]={n:0,hands:0,vpip:0,pfr:0,af:0,wtsd:0,foldToBet:0,bb100:0,allin:0,threeb:0,cr:0});b.n++;['hands','vpip','pfr','af','wtsd','foldToBet','bb100','allin','threeb','cr'].forEach(q=>b[q]+=r[q])});
   Object.keys(by).forEach(k=>{const b=by[k];['vpip','pfr','af','wtsd','foldToBet','bb100','allin','threeb','cr'].forEach(q=>b[q]=+(b[q]/b.n).toFixed(2))});
   return{rows,by,chips_ok:sc.inv===0,stuck:sc.stuck,noact:sc.noact,hands:o.hands,viol:AUD.viol,viol_log:AUD.log.slice(0,5)}
  }finally{untrap();restore(sv);fastOn(false);if(prog!==null)PROG=JSON.parse(prog);SIM=0;memoOn=0}}
 /* rotate seats so that every archetype sits in every position */
 function simRot(o){o=Object.assign({hands:600,seed:7,level:3,sks:['rock','lag','station','bluff','tag','bal'],rounds:null},o||{});const N=o.sks.length,rounds=o.rounds||N,per=Math.ceil(o.hands/rounds);
  const acc={};let viol=0,chips_ok=true,stuck=0;
  for(let r=0;r<rounds;r++){const sks=o.sks.slice(r).concat(o.sks.slice(0,r));const res=sim(Object.assign({},o,{sks,hands:per,seed:o.seed+r*101}));viol+=res.viol;chips_ok=chips_ok&&res.chips_ok;stuck+=res.stuck;
   Object.keys(res.by).forEach(k=>{const b=res.by[k],a=acc[k]||(acc[k]={w:0,vpip:0,pfr:0,af:0,wtsd:0,foldToBet:0,bb100:0,allin:0,threeb:0,cr:0});const w=b.hands;a.w+=w;['vpip','pfr','af','wtsd','foldToBet','bb100','allin','threeb','cr'].forEach(q=>a[q]+=b[q]*w)})}
  const by={};Object.keys(acc).forEach(k=>{const a=acc[k];by[k]={hands:a.w};['vpip','pfr','af','wtsd','foldToBet','bb100','allin','threeb','cr'].forEach(q=>by[k][q]=+(a[q]/a.w).toFixed(2))});
  return{by,chips_ok,stuck,viol,hands:per*rounds}}
 /* a whole Sit & Go with the real blind schedule and bubble logic: returns finishing places by archetype */
 function simTour(o){
  o=Object.assign({games:20,sks:["rock","lag","station","bluff","tag","bal"],seed:3,level:3,every:5,start:1500,icm:1,cap:400},o||{});
  const sv=save();SIM={level:o.level,noicm:!o.icm,stat:{sp:0,f:0}};memoOn=1;fastOn(true);Math.random=mulberry(o.seed);const prog=JSON.stringify(PROG);
  const bstat=SIM.stat,place={};let done=0,stuck=0;
  try{for(let g=0;g<o.games;g++){
   const sks=o.sks.slice(g%o.sks.length).concat(o.sks.slice(0,g%o.sks.length));
   MP={code:'SIMT',isHost:true,local:true,game:'holdem',hn:0,q:[],started:true,size:sks.length,tour:{buy:500,start:o.start,every:o.every,h:0,go:true,lvl:0,done:false}};
   P=sks.map((sk,i)=>mkSeat(sk,i));P.forEach(p=>{p.chips=o.start;p.out=false});dealer=-1;G=0;const names=P.map(p=>archId(p));let out=0,hands=0;
   const ST=P.map(()=>newStats()),sc={stuck:0,noact:0,fold_wins:0,inv:0};
   while(P.filter(p=>!p.out&&p.chips>0).length>1&&hands<o.cap){
    MP.tour.h++;const lv=Math.min(Math.floor((MP.tour.h-1)/MP.tour.every),BLINDS.length-1);MP.tour.lvl=lv;const bl=tourBlinds(MP.tour,lv);SB=bl[0];BB=bl[1];
    const al0=P.filter(p=>!p.out&&p.chips>0);P.forEach(p=>{if(p.chips<=0)p.out=true});
    simHand(Object.assign({},o,{tour:1,stack:o.start,bb:BB}),ST,sc);hands++;if(sc.stuck){stuck++;break}
    const bust=P.filter(p=>!p.out&&p.chips<=0);bust.forEach(p=>{p.out=true;p.place=P.filter(q=>!q.out&&q.chips>0).length+1;})}
   const wn=P.filter(p=>!p.out&&p.chips>0);wn.forEach(p=>p.place=1);P.forEach(p=>{if(!p.place)p.place=P.length});
   P.forEach((p,i)=>{const a=names[i]||p.sk;(place[a]||(place[a]=[])).push(p.place)});done++}
  }finally{untrap();restore(sv);fastOn(false);PROG=JSON.parse(prog);SIM=0;memoOn=0}
  const avg={};Object.keys(place).forEach(k=>{avg[k]=+(place[k].reduce((s,x)=>s+x,0)/place[k].length).toFixed(2)});return{games:done,avgPlace:avg,stuck,bubbleSpots:bstat.sp,bubbleFoldRate:+(bstat.f/Math.max(1,bstat.sp)).toFixed(3)}}
 /* ---------- fair-play audit ---------- */
 function randSpot(rng){const N=6,seed=[];const g=G_();
  const d=newDeck();P=['rock','lag','station','bluff','tag','bal'].map((sk,i)=>mkSeat(sk,i));
  P.forEach(p=>{p.chips=2000;p.hand=[];p.bet=p.tot=0;p.fold=false;p.all=false;p.acted=false});
  P.forEach(p=>{for(let k=0;k<g.hc;k++)p.hand.push(d.pop())});
  const ph=rng()*4|0;board=[];for(let k=0;k<(ph===0?0:ph+2);k++)board.push(d.pop());phase=ph;deck=d;dealer=rng()*N|0;
  SB=10;BB=20;curBet=rng()<.4?0:20*(1+(rng()*6|0));minRaise=BB;DAGG=-1;RC=0;
  P.forEach((p,i)=>{const b=curBet?(i===0?0:curBet):0;p.bet=b;p.tot=ph*40+b+20;p.chips=2000-p.tot;if(rng()<.2&&i!==0)p.fold=true});
  P[0].fold=false;P[0].bet=curBet>0&&rng()<.5?Math.min(curBet,20):0;P[0].tot=ph*40+P[0].bet+20;P[0].chips=2000-P[0].tot;cur=0;WIN=null;over=false}
 function decideOnce(i,seed){let out=null;const sa=act;act=function(j,t,to){out=[t,to&&Math.round(to)]};const r=Math.random;Math.random=mulberry(seed);
  try{bot(i)}finally{act=sa;Math.random=r}return out}
 function audit(o){o=Object.assign({spots:150,seed:11,level:3},o||{});const sv=save(),prog=JSON.stringify(PROG);SIM={level:o.level,sims:.4};memoOn=0;const rng=mulberry(o.seed);
  const res={spots:0,same:0,diff:0,viol:0,diffs:[]};AUD.on=1;AUD.viol=0;AUD.log=[];const eq0=equity;
  /* negative control: a deliberately peeking bot must be caught by both the trap and the invariance test */
  if(o.cheat)equity=function(hole,bd,n,ag,rng,ns){const q=P.find(z=>z.hand!==hole&&!z.fold&&z.hand&&z.hand.length);return eq0.apply(this,arguments)*.6+(q?q.hand[0].r/36:0)};
  try{MP={code:'AUD',isHost:true,local:true,game:'holdem',hn:3,q:[],started:true,size:6};
   for(let s=0;s<o.spots;s++){randSpot(rng);const i=s%P.length;P.forEach(p=>{if(p.fold)return});if(P[i].fold)continue;
    const seed=1000+s;trapHands(i,true);const a=decideOnce(i,seed);
    /* re-deal every OTHER seat's hole cards and the whole undealt deck from the unseen pool; the bot's own cards and the board stay fixed */
    const mine=P[i].hand.concat(board),used=new Set(mine.map(c=>c.r*4+c.s)),pool=[];for(let su=0;su<4;su++)for(let r=2;r<=14;r++)if(!used.has(r*4+su))pool.push({r,s:su});
    for(let k=pool.length-1;k>0;k--){const j=rng()*(k+1)|0;[pool[k],pool[j]]=[pool[j],pool[k]]}
    P.forEach((q,j)=>{if(j===i)return;const v=[];for(let k=0;k<G_().hc;k++)v.push(pool.pop());q._trap=0;delete q.hand;q.hand=v});deck=pool;
    trapHands(i,true);const b=decideOnce(i,seed);untrap();
    res.spots++;if(JSON.stringify(a)===JSON.stringify(b))res.same++;else{res.diff++;if(res.diffs.length<3)res.diffs.push({a,b})}}
   res.viol=AUD.viol;res.viol_log=AUD.log.slice(0,5)}
  finally{equity=eq0;AUD.on=0;untrap();restore(sv);PROG=JSON.parse(prog);SIM=0}
  return res}
 window.BOTAI={feed,S,fastHi,hiLo0:HI0,data:D,arch:archId,level:lvNow,levels:LV,setMode,mode:()=>S().mode,sim,simRot,simTour,audit,state:ts,schedule,moment:(k,r)=>moment(k,r||{}),say,shape:null,OM};
})();
