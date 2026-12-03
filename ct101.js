/* ---------- v106: The second Rival ladder (ct101). Three recurring opponents for the Long Table / new chapters (and a plain "Rival table" in Poker Only): Hester Quill (a Rock who keeps a ledger),
   Dex Ocampo (a Maniac on a bike) and Verity Crane (a Trickster who performs). Each one is a real ct97 bot personality, with a tell to learn (registered into ct85's Table Tells as a named regular),
   a recurring-hand memory line (the biggest pot between you two is remembered and quoted back), a short defeat / respect arc and two cosmetic titles in the Wardrobe.
   A rival table is a 4-seat practice-chip match: you, the rival and two seeded fillers play 20-30 hands and whoever has more chips at the end wins (a bust ends it early).
   Rematches scale gently with your wins against that rival (and the Long Table chapter): the rival's own noise, leak and tell reliability change with the tier, a seeded "mood" nudges its style a little and
   picks the fillers, and an eased tier follows two losses in a row. FAIR PLAY: a rival is an ordinary bot() seat. It only ever sees what a player in its seat could see, nothing here touches the shuffle, pots, payouts
   or poker rules, and the match uses practice chips only (the player seat is not an account seat, so bankroll, cash-outs and the community season total are never touched). Rewards are XP and Wardrobe titles only.
   Content: story/rivals2.json (embedded at build). State: PROG.story.rv2 = { seed, day, dn, r:{id:{n,w,l,ls,arc,mem,t}} }. Hooks (all wrapped, additive): bot, newHand, endHand, handDone, after, updCamp.
   Public: window.RV2 { data, gen, cfg, state, avail, start, open, sim, simAll, fair }. In Poker Only the arc, intro and memory lines are left out: just a plain table, the rival's style, the tell and the result. ---------- */
(function(){
 const D=/*__RV2_DATA__*/null;if(!D)return;
 const RU=D.rules,RIV=D.rivals,QU=D.quirks,FIL=D.fillers,UI=D.ui;
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const hash=s=>{let h=2166136261>>>0;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0};
 const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
 const day=()=>new Date().toISOString().slice(0,10);
 const fill=(s,o)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);
 const byId={};RIV.forEach(r=>{byId[r.id]=r});
 const TITLE={};RIV.forEach(r=>r.titles.forEach((t,i)=>{TITLE[t.id]={rid:r.id,step:i+1,n:t.n,r:t.r}}));
 const plain=()=>{try{return !!(window.PS&&PS.poker&&PS.poker())}catch(e){return false}};
 const lvName=l=>{try{return BOTAI.levels[l-1].n}catch(e){return 'Level '+l}};
 const archLabel=id=>{try{return BOTAI.data.arch[id].label}catch(e){return id}};
 const BAL=()=>(typeof BB!=='undefined'?BB:RU.bb);
 /* ---------- state ---------- */
 function ST_(){try{if(window.ST&&ST.get)return ST.get()}catch(e){}if(!isO(PROG.story))PROG.story={};return PROG.story}
 function S2(){const S=ST_();let s=S.rv2;if(!isO(s))s=S.rv2={};
  if(typeof s.seed!=='number'||!s.seed)s.seed=(Math.random()*2147483646|0)+1;
  if(typeof s.day!=='string')s.day='';if(typeof s.dn!=='number')s.dn=0;if(!isO(s.r))s.r={};
  RIV.forEach(R=>{let r=s.r[R.id];if(!isO(r))r=s.r[R.id]={};['n','w','l','ls','arc'].forEach(k=>{if(typeof r[k]!=='number')r[k]=0});if(r.mem!==null&&!isO(r.mem))r.mem=null;if(!Array.isArray(r.t))r.t=[]});
  if(s.day!==day()){s.day=day();s.dn=0}return s}
 const sv=f=>{try{saveProg(!!f)}catch(e){}};
 const chap=()=>{try{return Math.max(1,LT.state().ch|0)}catch(e){return 1}};
 /* ---------- availability ---------- */
 function gate(){if(plain()){const h=PROG.hands|0;return h>=RU.unlockHands?{ok:true}:{ok:false,why:'Play '+(RU.unlockHands-h)+' more hand'+(RU.unlockHands-h===1?'':'s')+' to open the Rival table'}}
  try{const S=ST_(),u=(LT.data().unlockAct|0)||3;if((S.act|0)>=u||S.ending||chap()>1)return{ok:true};return{ok:false,why:'Opens in Act '+u+' of the story, or after the ending'}}catch(e){return{ok:true}}}
 function avail(id){const g=gate();if(!g.ok)return g;const i=RIV.findIndex(r=>r.id===id);if(i<0)return{ok:false,why:'Unknown rival'};
  if(i>0){const p=RIV[i-1],s=S2();if(s.r[p.id].w<1)return{ok:false,why:fill(UI.locked,{n:p.n}),lock:1}}return{ok:true}}
 const tierOf=id=>{const r=S2().r[id],t=(RU.base[id]|0)+r.w+(chap()-1)-(r.ls>=RU.easeAfter?1:0);return Math.max(0,Math.min(RU.tierMax,t))};
 const arcName=r=>r.w>=RU.respectWins?'Respect':r.w>=1?'Beaten once':r.n?'Met':'New';
 /* ---------- the pure, seeded generator ---------- */
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function styFor(R,qid){const q=QU.find(x=>x.id===qid)||QU[0],s=Object.assign({arch:R.arch},R.style);
  const lim={t:[.3,.95],a:[.1,.98],b:[0,.6],f:[.4,1.6]};Object.keys(q.d||{}).forEach(k=>{if(s[k]!=null)s[k]=clamp(+(s[k]+q.d[k]).toFixed(3),lim[k][0],lim[k][1])});return s}
 function gen(seed,rid,tier,nth){const R=byId[rid],r=rng(hash(seed+':'+rid+':'+nth+':'+tier)),q=QU[Math.floor(r()*QU.length)];
  const bad=sk=>{try{return BOTAI.data.map[sk]===R.arch}catch(e){return false}};
  const pool=FIL.filter(f=>!bad(f.sk));const a=pool.splice(Math.floor(r()*pool.length),1)[0],b=pool.splice(Math.floor(r()*pool.length),1)[0];
  return{rid,tier,H:RU.hands[tier],lv:clamp(RU.levels[tier]+(R.lvOff|0),1,5),quirk:q.id,fillers:[a,b],nth,seed}}
 function cfg(rid){const s=S2(),r=s.r[rid],t=tierOf(rid);return gen(s.seed,rid,t,r.n)}
 /* ---------- register the rivals with the rest of the game (styles, table talk, tells, titles) ---------- */
 let regd=0;
 function register(){if(regd)return true;if(!window.TELLS||!TELLS.data||!window.BOTAI||!BOTAI.data)return false;
  const T=TELLS.data(),M=BOTAI.data.map;
  RIV.forEach(R=>{if(R.style.desc.indexOf(archLabel(R.arch)+': ')!==0)R.style.desc=archLabel(R.arch)+': '+R.style.desc.charAt(0).toLowerCase()+R.style.desc.slice(1);
   STY[R.sk]=Object.assign({arch:R.arch},R.style);M[R.sk]=R.arch;TALK[R.sk]={w:R.say.w,l:R.say.l,b:R.say.b};TALKN[R.n]={w:R.say.w,l:R.say.l,b:R.say.b};
   T.regulars[R.n]={rel:R.tell.rel,sig:R.tell.sig,lines:R.tell.lines}});
  regd=1;return true}
 if(typeof cxAdd==='function'&&typeof cxGet==='function')Object.keys(TITLE).forEach(id=>{if(!cxGet('title',id))cxAdd('title',id,TITLE[id].n,TITLE[id].r,'rv2')});
 {const o=cxRule;cxRule=function(it){if(it&&it.how==='rv2'){const t=TITLE[it.id]||{},R=byId[t.rid]||{},own=(PROG.shop&&PROG.shop.own||[]).indexOf(it.k+':'+it.id)>=0;
   return{ok:own,txt:'Rivals: '+(t.step===2?'beat '+(R.n||'a rival')+' '+RU.respectWins+' times':'beat '+(R.n||'a rival')+' at the Rival table'),cur:0,max:0}}return o.apply(this,arguments)}}
 function grantTitle(id){const s=S2(),t=TITLE[id];if(!t)return null;const r=s.r[t.rid];if(r.t.indexOf(id)<0)r.t.push(id);
  PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];if(PROG.shop.own.indexOf('title:'+id)<0)PROG.shop.own.push('title:'+id);return t.n}
 /* ---------- hand names for the memory ---------- */
 const RN={14:'ace',13:'king',12:'queen',11:'jack',10:'ten',9:'nine',8:'eight',7:'seven',6:'six',5:'five',4:'four',3:'three',2:'two'};
 function holeName(h){try{const a=h[0].r>=h[1].r?h[0]:h[1],b=a===h[0]?h[1]:h[0];if(a.r===b.r)return 'pocket '+RN[a.r]+(a.r===6?'es':'s');return RN[a.r]+'-'+RN[b.r]+(a.s===b.s?' suited':'')}catch(e){return 'a hand'}}
 function madeName(p){try{const n=HN[cat(hiLo(p.hand,board).hi)].toLowerCase();return n==='high card'?'only a high card':n}catch(e){return 'a hand'}}
 const rivalIx=()=>P.findIndex(p=>p&&p.rv);
 /* ---------- starting a match ---------- */
 const busy=()=>{try{return !!MP&&!(MP.rv2&&MP.rv2.done)}catch(e){return true}};
 const inTown=()=>{try{return !!(typeof TW!=='undefined'&&TW.open)}catch(e){return false}};
 function applyCfg(R,c){register();STY[R.sk]=styFor(R,c.quirk);const T=TELLS.data().regulars[R.n];if(T)T.rel=Math.max(RU.tellRel.floor,+(R.tell.rel-RU.tellRel.drop*c.tier).toFixed(3))}
 function start(rid,o){o=o||{};const R=byId[rid];if(!R)return false;if(!o.again&&(busy()||inTown()))return false;if(!avail(rid).ok)return false;
  if(!register())return false;const c=cfg(rid);applyCfg(R,c);closeOv(1);
  try{const cx=document.getElementById('codex');if(cx)cx.style.display='none'}catch(e){}
  SB=RU.bb/2;BB=RU.bb;START=RU.stack;
  MP={code:'RIVAL',isHost:true,local:true,uid:Math.random().toString(36).slice(2,10),seen:{},gen:0,name:nick(),chat:[],seenChat:0,game:'holdem',size:RU.seats,q:[],started:true,
   rv2:{id:rid,tier:c.tier,H:c.H,h:0,lv:c.lv,quirk:c.quirk,fillers:c.fillers.map(f=>f.n),done:0,res:null,mem:null,lastG:-1,plain:plain()}};MP.hostUid=MP.uid;
  const me=mk(MP.name,MP.uid,false,null,ACC?{av:ACC.avatar,col:ACC.color,acct:false}:null);
  const rv=mk(R.n,null,true,[R.n,R.e,R.sk]);rv.rv=1;rv.rvLv=c.lv;
  const fs=c.fillers.map(f=>mk(f.n,null,true,ROSTER.find(x=>x[0]===f.n)||[f.n,f.e,f.sk]));
  P=[me,fs[0],rv,fs[1]];ME=0;dealer=-1;G++;WIN=null;resetFx();hideMenu();try{$('pf').style.display='none'}catch(e){}
  try{log('Rival table: '+R.n+' · '+(QU.find(q=>q.id===c.quirk)||{}).n,false)}catch(e){}
  newHand();return true}
 /* ---------- wrapped engine hooks ---------- */
 {const _b=bot;bot=function(i){const p=P[i];
   if(MP&&MP.rv2&&p&&p.rvLv&&window.BOTAI&&BOTAI.S){let b=null;try{b=BOTAI.S()}catch(e){}
    if(b){const m=b.mode,l=b.lv;b.mode='auto';b.lv=p.rvLv;try{return _b.apply(this,arguments)}finally{b.mode=m;b.lv=l}}}
   return _b.apply(this,arguments)}}
 {const _n=newHand;newHand=function(){const m=MP&&MP.rv2;if(m&&!m.done)m.h++;const r=_n.apply(this,arguments);
   try{if(m&&!m.done&&m.h===2&&!m.plain)setTimeout(()=>{try{if(MP&&MP.rv2===m&&!m.done){const R=byId[m.id],ix=rivalIx();if(ix>=0)talkBubble(ix,memLine(R))}}catch(e){}},1500)}catch(e){}return r}}
 {const _e=endHand;endHand=function(){let s=null;try{if(MP&&MP.rv2){const b=BOTAI.S();s={ema:b.ema,n:b.n,since:b.since,lv:b.lv}}}catch(e){}
   const r=_e.apply(this,arguments);try{if(s){const b=BOTAI.S();b.ema=s.ema;b.n=s.n;b.since=s.since;b.lv=s.lv}}catch(e){}return r}}
 {const _h=handDone;handDone=function(){let a=null;try{if(typeof szPend!=='undefined'&&MP&&MP.rv2)a=[szPend,szHands]}catch(e){}
   const r=_h.apply(this,arguments);try{if(a){szPend=a[0];szHands=a[1]}}catch(e){}try{if(MP&&MP.rv2)observe()}catch(e){}return r}}
 {const _a=after;after=function(){if(MP&&MP.rv2){const m=MP.rv2;if(m.done)return;if(check())return}return _a.apply(this,arguments)}}
 {const _u=updCamp;updCamp=function(){const r=_u.apply(this,arguments);try{const e=$('camp'),m=MP&&MP.rv2;if(!e||!m)return r;const R=byId[m.id],me=P[0],rv=P[rivalIx()];if(!me||!rv)return r;
   e.style.display='block';const n=x=>(x|0).toLocaleString('en-US');
   if(m.done){e.textContent=(plain()?UI.plain:R.n)+' · match over · tap for the result ▾';e.classList.add('rv2clk');e.onclick=()=>{if(m.res)viewResult(m.res)}}
   else{e.textContent=(m.plain?UI.plain+' · ':'Rival table · ')+R.n+' · Hand '+Math.min(m.h,m.H)+'/'+m.H+' · You '+n(me.chips)+' vs '+n(rv.chips);e.classList.remove('rv2clk');e.onclick=null}}catch(x){}return r}}
 /* ---------- what the rival remembers: the biggest pot between you two this match ---------- */
 function observe(){const m=MP.rv2;if(!m||m.done||m.lastG===G||!WIN||!WIN.w)return;m.lastG=G;
  const me=P[ME],ix=rivalIx(),rv=P[ix];if(!me||!rv||!me.hand||!me.hand.length)return;
  const pot=potOf(),bb=BAL(),need=RU.memBB*bb;if(pot<need)return;
  const unc=WIN.w[0]&&WIN.w[0].s==='Everyone else folded',meW=WIN.w.some(x=>x.i===ME),rvW=WIN.w.some(x=>x.i===ix);let e=null;
  if(!unc&&!me.fold&&!rv.fold){e=meW?{k:'sw',hand:madeName(me)}:rvW?{k:'sl',hand:madeName(me)}:null}
  else if(me.fold&&rvW&&unc)e={k:'fb',hand:holeName(me.hand)};
  else if(rv.fold&&meW&&unc)e={k:'rf',hand:holeName(me.hand)};
  if(e){e.pot=Math.round(pot/bb);if(!m.mem||e.pot>=m.mem.pot)m.mem=e}}
 function memLine(R){const s=S2(),r=s.r[R.id],m=r.mem&&R.mem[r.mem.k]?r.mem:null,L=m?R.mem[m.k]:R.mem.none;
  return fill(L[(r.n+s.seed)%L.length],m?{hand:m.hand,pot:m.pot,you:'you'}:{})}
 /* ---------- ending a match ---------- */
 function check(){const m=MP.rv2,me=P[0],rv=P[rivalIx()];if(!me||!rv)return false;
  if(m.h>=m.H||me.chips<=0||rv.chips<=0){m.done=1;setTimeout(()=>{try{finish()}catch(e){}},2400);return true}return false}
 function finish(){const m=MP&&MP.rv2;if(!m||m.res)return m&&m.res;const R=byId[m.id],s=S2(),r=s.r[R.id],me=P[0],rv=P[rivalIx()],f=plain();
  const win=me.chips>RU.stack&&me.chips>rv.chips,draw=!win&&me.chips>0&&me.chips===rv.chips,why=win?'':me.chips<=RU.stack&&me.chips>rv.chips?'under':me.chips<rv.chips?'behind':'level',res={rid:R.id,win,draw,why,you:me.chips,rv:rv.chips,H:m.h,tier:m.tier,xp:0,lines:[],scene:null,titles:[],plain:f,quirk:m.quirk};
  const wasW=r.w;r.n++;
  if(win){r.w++;r.ls=0}else if(!draw){r.l++;r.ls++}
  if(m.mem){r.mem={k:m.mem.k,hand:m.mem.hand,pot:m.mem.pot,t:Date.now()}}
  let xp=win?RU.xp.win:draw?0:RU.xp.loss;if(s.dn>=RU.xp.dayCap)xp=0;else s.dn++;
  if(win&&wasW<1){xp+=RU.xp.first;const t=grantTitle(R.titles[0].id);if(t)res.titles.push(t);if(!f){res.scene=R.defeat;r.arc=1}}
  else if(win&&wasW<RU.respectWins&&r.w>=RU.respectWins){xp+=RU.xp.respect;const t=grantTitle(R.titles[1].id);if(t)res.titles.push(t);if(!f){res.scene=R.respect;r.arc=2}}
  else if(win&&r.w>RU.respectWins&&!f)res.lines.push([R.n,R.peer[(r.w+s.seed)%R.peer.length]]);
  if(!f&&!res.scene&&!res.lines.length){const L=win?R.win:R.lose;res.lines.push([R.n,L[(r.n+s.seed)%L.length]])}
  res.xp=xp;if(xp>0){try{addXp(xp)}catch(e){}}
  m.res=res;sv(1);try{updCamp()}catch(e){}viewResult(res);return res}
 /* ---------- the sheet ---------- */
 let OV=null,cur=null;
 function css(){if(document.getElementById('rv2css'))return;const s=el('style');s.id='rv2css';s.textContent=
  '#rv2ov{position:fixed;inset:0;z-index:8800;display:none;align-items:flex-end;justify-content:center;background:#080610b8;-webkit-tap-highlight-color:transparent}'+
  '#rv2ov .rv2sh{width:100%;max-width:430px;max-height:90vh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-radius:22px 22px 0 0;background:linear-gradient(#2a1d44,#150e24);border-top:3px solid #e3b23c;color:#fff;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;box-shadow:0 -14px 40px #000a;box-sizing:border-box}'+
  '#rv2ov .rv2hd{display:flex;align-items:center;gap:10px;touch-action:none}#rv2ov .rv2hd .e{font-size:30px;line-height:1}#rv2ov .rv2hd div{flex:1;min-width:0}#rv2ov .rv2hd b{display:block;font-size:17px;color:#f6e6b8}#rv2ov .rv2hd small{display:block;font-size:12px;color:#cfc8e6}'+
  '#rv2ov .rv2x{min-width:44px;min-height:44px;border:0;border-radius:12px;background:#ffffff14;color:#fff;font-size:18px}'+
  '#rv2ov p{margin:0;font-size:14px;line-height:1.45;color:#e6e0f5}#rv2ov small.k{font-size:12px;color:#b9b0d4;line-height:1.4}#rv2ov .sec{font-size:11px;letter-spacing:.14em;color:#e3b23c;font-weight:800;margin-top:2px}'+
  '#rv2ov .rv2r{display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 10px;border-radius:14px;background:#ffffff10;border:1px solid #ffffff1c;color:#fff;text-align:left;width:100%;font:inherit;box-sizing:border-box}'+
  '#rv2ov .rv2r .e{font-size:26px}#rv2ov .rv2r div{flex:1;min-width:0}#rv2ov .rv2r b{display:block;font-size:15px}#rv2ov .rv2r small{display:block;font-size:12px;color:#cfc8e6;line-height:1.35}#rv2ov .rv2r.lk{opacity:.6}#rv2ov .rv2r .ar{font-size:20px;color:#e3b23c;flex:0 0 auto}'+
  '#rv2ov .rv2c{display:flex;flex-wrap:wrap;gap:6px}#rv2ov .rv2c span{padding:6px 10px;border-radius:99px;background:#ffffff14;border:1px solid #ffffff22;font-size:12.5px}'+
  '#rv2ov .rv2b{padding:8px 10px;border-radius:12px;background:#ffffff0d;border-left:3px solid #e3b23c;font-size:13.5px;line-height:1.4}#rv2ov .rv2b b{color:#f6e6b8}#rv2ov .rv2b.pp{border-left-color:#8de0b8}#rv2ov .rv2b.pq{border-left-color:#c9a0ff}'+
  '#rv2ov .rv2go{display:flex;gap:8px;flex-wrap:wrap;position:sticky;bottom:calc(-14px - env(safe-area-inset-bottom,0px));padding:10px 0 calc(14px + env(safe-area-inset-bottom,0px));margin-bottom:calc(-14px - env(safe-area-inset-bottom,0px));background:linear-gradient(#15102400,#150e24 38%)}#rv2ov .rv2go button{flex:1 1 140px;min-height:48px;border:0;border-radius:14px;background:#ffffff18;color:#fff;font-weight:800;font-size:15px}#rv2ov .rv2go button.g{background:#e3b23c;color:#241238}#rv2ov .rv2go button:disabled{opacity:.45}'+
  '#rv2ov .big{font-size:20px;font-weight:800;color:#f6e6b8}#rv2ov .vs{display:flex;gap:8px}#rv2ov .vs div{flex:1;padding:8px;border-radius:12px;background:#ffffff10;text-align:center}#rv2ov .vs b{display:block;font-size:18px}#rv2ov .vs span{font-size:12px;color:#cfc8e6}#rv2ov .vs .w{outline:2px solid #e3b23c}'+
  '#camp.rv2clk{cursor:pointer;min-height:44px;display:flex!important;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}'+
  '.rv2cx .rv2cr{display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 10px;margin:6px 0;border-radius:14px;background:#ffffff10;border:1px solid #ffffff1c;color:#fff;text-align:left;width:100%;font:inherit;box-sizing:border-box}'+
  '.rv2cx .rv2cr .e{font-size:26px}.rv2cx .rv2cr div{flex:1;min-width:0}.rv2cx .rv2cr b{display:block;font-size:14px}.rv2cx .rv2cr small{display:block;font-size:12px;opacity:.8;line-height:1.35}.rv2cx .rv2cr.lk{opacity:.6}';
  document.head.appendChild(s)}
 function ov(){css();if(OV)return OV;OV=el('div');OV.id='rv2ov';OV.addEventListener('click',e=>{if(e.target===OV)closeOv()});document.body.appendChild(OV);
  try{if(window.PPF&&PPF.sheets&&!PPF.sheets.some(c=>c.root==='#rv2ov'))PPF.sheets.push({root:'#rv2ov',sheet:'#rv2ov .rv2sh',scroll:'#rv2ov .rv2sh',handle:'.rv2hd',open:r=>r.style.display==='flex',close:()=>closeOv(),req:t=>t.id==='rv2ov'||t.closest('.rv2x'),drag:1,fadeRoot:1})}catch(e){}return OV}
 function closeOv(q){if(!OV)return;OV.style.display='none';OV.classList.remove('ppf-fade');OV.style.opacity='';const s=OV.querySelector('.rv2sh');if(s){s.style.transform='';s.classList.remove('ppf-out')}cur=null}
 function shell(title,sub,emoji){const o=ov();o.innerHTML='';const sh=el('div','rv2sh'),hd=el('div','rv2hd');hd.append(el('span','e',emoji||'♠'));const d=el('div');d.append(el('b','',title),el('small','',sub||''));
  const x=el('button','rv2x','✕');x.type='button';x.setAttribute('aria-label','Close');x.onclick=()=>closeOv();hd.append(d,x);sh.append(hd);o.append(sh);o.style.display='flex';return sh}
 const btn=(c,t,fn,dis)=>{const b=el('button',c,t);b.type='button';if(fn)b.onclick=fn;if(dis)b.disabled=true;return b};
 const bub=(who,txt)=>{const d=el('div','rv2b'+(who==='Pip'?' pp':who==='Pop'?' pq':''));d.append(el('b','',who+': '),document.createTextNode(txt));return d};
 function recOf(R){const r=S2().r[R.id];return r.n?(r.w+' won · '+r.l+' lost'):'Not met yet'}
 function rowFor(R,fn){const a=avail(R.id),r=S2().r[R.id],b=el('button','rv2r'+(a.ok?'':' lk'));b.type='button';b.append(el('span','e',a.ok?R.e:'🔒'));
  const d=el('div');d.append(el('b','',R.n+' · '+R.role),el('small','',a.ok?archLabel(R.arch)+' · '+recOf(R)+(r.w>=RU.respectWins?' · respect earned':''):a.why));b.append(d,el('span','ar','›'));
  if(a.ok||a.lock)b.onclick=fn;else b.onclick=null;return b}
 function viewList(){cur='list';const sh=shell(plain()?UI.plain:UI.head,UI.sub,'♠');
  RIV.forEach(R=>sh.append(rowFor(R,()=>viewRival(R.id))));
  sh.append(el('small','k',UI.after),el('small','k',UI.fair))}
 function tellLine(R){const t=(()=>{try{return TELLS.get()}catch(e){return null}})();if(!t)return UI.unreadTell;if(t.on===0)return UI.tellOff;
  const w=t.who&&t.who[R.n];if(w&&w.ok>=2){const g=R.tell.sig;return 'Tell: '+['strong','weak','bluff'].map(k=>g[k].g+' '+g[k].s+' = '+k).join(' · ')}return UI.unreadTell}
 function viewRival(id){const R=byId[id];if(!R)return viewList();cur=id;const a=avail(id),s=S2(),r=s.r[id],c=cfg(id),q=QU.find(x=>x.id===c.quirk)||QU[0],f=plain();
  const sh=shell(R.n,f?UI.plain+' · '+R.role:R.role+' · '+arcName(r),R.e);
  if(!f&&r.n===0){R.intro.forEach(l=>sh.append(bub(l[0],l[1])))}
  else if(!f){sh.append(bub(R.n,memLine(R)))}
  sh.append(el('p','',R.blurb));
  const ch=el('div','rv2c');ch.append(el('span','',archLabel(R.arch)),el('span','',c.H+' hands'),el('span','',lvName(c.lv)+' level'),el('span','',recOf(R)));sh.append(ch);
  sh.append(el('div','sec','HOW TO BEAT THEM'),el('p','',R.tip));
  if(!f){sh.append(bub('Pip',R.pip),bub('Pop',R.pop))}
  sh.append(el('div','sec','THEIR TELL'),el('p','',tellLine(R)));
  sh.append(el('div','sec','TONIGHT'),el('p','',f?'Mood: '+q.n+'.':q.say),el('small','k','Four seats: you, '+R.n+' and '+c.fillers.map(x=>x.n).join(' and ')+'. Practice chips, 100 big blinds each. To win, finish with more chips than '+R.n.split(' ')[0]+' and more than the '+RU.stack.toLocaleString('en-US')+' you started with.'));
  sh.append(el('div','sec','REWARDS'),el('small','k','First win: '+RV_T(R,0)+' + '+RU.xp.first+' XP. Win '+RU.respectWins+' times: '+RV_T(R,1)+' + '+RU.xp.respect+' XP. Every match: +'+RU.xp.win+' XP for a win, +'+RU.xp.loss+' for a loss (first '+RU.xp.dayCap+' a day). XP and Wardrobe titles only.'));
  sh.append(el('small','k',UI.fair));
  const g=el('div','rv2go');const why=busy()?'Leave your table first':inTown()?'Head back to the menu first':!a.ok?a.why:'';
  const go=btn('g',why?why:'♠ Sit down vs '+R.n.split(' ')[0],()=>start(id),!!why);g.append(go);g.append(btn('','‹ All rivals',viewList));sh.append(g)}
 const RV_T=(R,i)=>'title “'+R.titles[i].n+'”';
 function viewResult(res){cur='res';const R=byId[res.rid],sh=shell(res.win?'You finished ahead':res.draw?'Dead level':res.why==='under'?'Ahead of '+R.n.split(' ')[0]+', but under water':R.n.split(' ')[0]+' finished ahead',(plain()?UI.plain:'Rival table')+' · '+res.H+' hands · tier '+(res.tier+1),res.win?'🏆':R.e);
  const vs=el('div','vs'),a=el('div',res.win?'w':''),b=el('div',res.why==='behind'?'w':'');a.append(el('b','',(res.you|0).toLocaleString('en-US')),el('span','','You · started '+RU.stack.toLocaleString('en-US')));b.append(el('b','',(res.rv|0).toLocaleString('en-US')),el('span','',R.n));vs.append(a,b);sh.append(vs);
  if(res.xp>0)sh.append(el('div','big','+'+res.xp+' XP'));else sh.append(el('small','k','No XP this time: the daily limit for Rival tables is '+RU.xp.dayCap+' matches.'));
  res.titles.forEach(t=>sh.append(el('div','rv2b','🏷️ New title in your Wardrobe: '+t)));
  if(res.scene)res.scene.forEach(l=>sh.append(bub(l[0],l[1])));
  res.lines.forEach(l=>sh.append(bub(l[0],l[1])));
  {const ix=RIV.findIndex(x=>x.id===res.rid);if(res.win&&ix<RIV.length-1&&S2().r[res.rid].w===1)sh.append(el('small','k',RIV[ix+1].n+' has a seat open for you now.'))}
  const g=el('div','rv2go');g.append(btn('g','Rematch',()=>start(res.rid,{again:true})),btn('','Leave table',()=>{closeOv();try{exitTable()}catch(e){location.reload()}}),btn('','Keep playing',()=>closeOv()));sh.append(g)}
 /* ---------- the Codex card ---------- */
 function codexSec(){const c=document.getElementById('cxb');if(!c||c.querySelector('.rv2cx')||!gate().ok)return;css();
  const w=el('div','rv2cx');w.append(el('div','sec',(plain()?UI.plain:UI.head).toUpperCase()));
  RIV.forEach(R=>{const a=avail(R.id),r=S2().r[R.id],b=el('button','rv2cr'+(a.ok?'':' lk'));b.type='button';b.append(el('span','e',a.ok?R.e:'🔒'));
   const d=el('div');d.append(el('b','',R.n+' · '+R.role),el('small','',a.ok?archLabel(R.arch)+' · '+recOf(R)+(r.t.length?' · '+r.t.map(t=>TITLE[t].n).join(', '):''):a.why));b.append(d);b.onclick=()=>{if(a.ok||a.lock)viewRival(R.id)};w.append(b)});
  c.append(w)}
 {const watch=()=>{try{const c=document.getElementById('cxb');if(!c)return;if(!c._rv2o){c._rv2o=1;new MutationObserver(()=>{try{codexSec()}catch(e){}}).observe(c,{childList:true})}codexSec()}catch(e){}};
  new MutationObserver(watch).observe(document.body,{childList:true});setTimeout(watch,600)}
 /* ---------- other places the ladder shows up ---------- */
 function nextOffer(){if(!gate().ok||busy())return null;const s=S2();if(s.day===day()&&s.dn>0)return null;
  const R=RIV.find(x=>avail(x.id).ok&&s.r[x.id].w<RU.respectWins)||RIV.filter(x=>avail(x.id).ok)[0];if(!R)return null;const c=cfg(R.id);return{R,c}}
 function hook(){let ok=0;
  try{if(window.PS&&PS.goalSources&&!PS.__rv2){PS.__rv2=1;PS.goalSources.push(()=>{if(!plain())return null;const o=nextOffer();return o?{ic:o.R.e,t:'Rival table: '+o.R.n,s:archLabel(o.R.arch)+' · '+o.c.H+' hands · +'+RU.xp.win+' XP',fn:()=>viewRival(o.R.id)}:null})}ok++}catch(e){}
  try{if(window.LT&&LT.provide&&!LT.__rv2){LT.__rv2=1;LT.provide('rival2',()=>{if(plain())return [];const o=nextOffer();return o?[{icon:o.R.e,t:'Rival table: '+o.R.n,s:archLabel(o.R.arch)+' · '+o.c.H+' hands · new title on your first win',fn:()=>viewRival(o.R.id)}]:[]})}ok++}catch(e){}
  return ok}
 {let n=0;const iv=setInterval(()=>{try{register();const k=hook();if((regd&&k>=2)||++n>80)clearInterval(iv)}catch(e){if(++n>80)clearInterval(iv)}},500)}
 /* ==================================================================================================================
    SIMULATION. Plays the competent-baseline seat against the rival at every tier through BOTAI.sim (the real bot(), bsty(), equity() and the ct97 persona layer), one call per match,
    the way the game builds it: [baseline, filler, rival, filler], the rival's level from the tier table, its style nudged by the seeded mood. A match is won when the baseline finishes in profit and its chip net over the
    match is higher than the rival's (stacks are reset every hand inside BOTAI.sim, which makes this the same comparison as "more chips at the end" without carry-over).
    ================================================================================================================== */
 function simTier(rid,tier,o){o=Object.assign({matches:200,baseSk:'tag',baseLv:3,seed:101,fillLv:3,nth0:0,rule:'profit'},o||{});const R=byId[rid];register();const keep=STY[R.sk];
  let w=0,t=0,n=0,dn=0,hands=0;const by={};
  try{for(let m=0;m<o.matches;m++){const c=gen(o.seed,rid,tier,o.nth0+m);STY[R.sk]=styFor(R,c.quirk);if(o.H)c.H=o.H;
    const rr=BOTAI.sim({hands:c.H,sks:[o.baseSk,c.fillers[0].sk,R.sk,c.fillers[1].sk],levels:[o.baseLv,o.fillLv,c.lv,o.fillLv],level:o.fillLv,seed:o.seed*7+m*13+tier,stack:RU.stack,bb:RU.bb});
    const a=rr.rows[0].bb100,b=rr.rows[2].bb100;n++;hands+=c.H;let k=a>b?1:a===b?.5:0;if(o.rule==='profit'&&a<=0)k=0;/* the game's rule: finish ahead of the rival AND above your starting stack */w+=k;(by[c.quirk]||(by[c.quirk]={n:0,w:0}));by[c.quirk].n++;by[c.quirk].w+=k;if(!rr.chips_ok||rr.stuck)dn++}}
  finally{STY[R.sk]=keep}
  return{rid,tier,matches:n,win:+(100*w/Math.max(1,n)).toFixed(1),hands,bad:dn,quirks:Object.keys(by).map(k=>k+':'+Math.round(100*by[k].w/by[k].n)).join(' ')}}
 function simAll(o){const out=[];RIV.forEach(R=>{for(let t=0;t<=RU.tierMax;t++)out.push(simTier(R.id,t,o))});return out}
 /* the fairness proof for the rival seat: BOTAI.audit trap objects and invariance, with the rival's style and level loaded */
 function fair(){register();return BOTAI.audit({spots:120,level:3})}
 window.RV2={data:D,gen,cfg,styFor,state:S2,avail,gate,start,finish,open:viewList,sheet:viewRival,result:viewResult,tier:tierOf,sim:simTier,simAll,fair,memLine,holeName,register,titles:TITLE,_observe:observe,_check:check,_codex:codexSec};
})();
