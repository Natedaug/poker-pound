/* ===== v10: comeback loop. Daily Run, streak, rumor, special, temporary key, fast travel ===== */
const KEY_MIN=30;
const Z=()=>{const q=ctQ();if(!q.z)q.z={};const z=q.z;z.streak=z.streak||0;if(!Array.isArray(z.coll))z.coll=[];if(!z.rv)z.rv={};if(!z.ev)z.ev={};z.bar=z.bar||0;z.fw=z.fw||0;z.dart=z.dart||0;z.arm=z.arm||0;z.evN=z.evN||0;z.mkUntil=z.mkUntil||0;z.story=z.story||0;return z};
const zDay=()=>new Date().toDateString(),zYest=()=>new Date(Date.now()-864e5).toDateString();
const zHash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const zRnd=seed=>{let s=zHash(seed)||1;return()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/4294967296}};
const zWeek=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/(7*864e5));
function zLegit(d){const g=GATES[d];if(!g)return true;return (PROG.camp||0)>=g.camp&&(!g.story||(PROG.story.ch||1)>=g.story)}
const zGateOf={bay:'bay',hall_bay:'bay',port:'port',hall_port:'port',fair:'fair',hall_fair:'fair',sov:'sov',hall_sov:'sov',shack:'shack',shackin:'shack'};
function zLocked(sc){const o=[];if(zGateOf[sc])o.push(zGateOf[sc]);if(RS[sc])[RS[sc].hi,RS[sc].lo].forEach(d=>{if(GATES[d])o.push(d)});return o.some(d=>!zLegit(d))}
function zUnlock(key,label){if(!PROG.shop)return;PROG.shop.own=PROG.shop.own||[];if(PROG.shop.own.indexOf(key)<0){PROG.shop.own.push(key);toast('🎁 Unlocked '+label+'. Equip it in the Shop.');saveProg(true)}}
/* roads only open by real progress, or while the temporary key lasts */
{const _rg=roadGate;roadGate=function(d){if(hasKey())return null;const g=GATES[d];if(g&&!zLegit(d)){const n=PROG.camp||0;if(n<g.camp){const pg=PAGES.find(p=>g.camp-1>=p.from&&g.camp-1<=p.to);return'🔒 The checkpoint is shut. Clear '+pg.n+' (campaign stage '+g.camp+') to open the '+g.road+'. You have cleared '+n+'.'}return'👑 Sovereign City is invitation only. Finish Act II first.'}return _rg(d)}}
/* ----- temporary master key ----- */
{const _t=twAct;twAct=async function(id){if(id==='masterkey'){const z=Z();z.mkUntil=Date.now()+KEY_MIN*6e4;z.mkDay=zDay()}return _t(id)}}
function zKeyTick(){const q=ctQ(),z=Z();if(q.v.mk&&!z.mkUntil){q.v.mk=0;saveProg(false)}
 if(q.v.mk&&Date.now()>z.mkUntil&&TW.open&&!MP){q.v.mk=0;z.mkUntil=0;saveProg(true);toast('🗝️ The master key crumbles to dust.');
  if(zLocked(TW.sc)){toast('The road home is the only one still open.');twFade(()=>twScene('town'))}}}
{const _ts=twScene;twScene=function(n,f){_ts(n,f);const q=ctQ(),z=Z();
 if(n==='town'&&!q.v.mk&&z.mkDay!==zDay()&&!TW_POI.some(p=>p.id==='masterkey')){const k=TWN.poi.find(p=>p.id==='masterkey');if(k)TW_POI.push(k)}
 if(n==='bay'){zRun();Z().run.c.bay=1}
 try{if(['town','bay','port','fair','sov','shack'].indexOf(n)>=0)localStorage.setItem('pp_lastsc',n)}catch(e){}}}
/* ----- daily run ----- */
const metSum=()=>Object.values(PROG.met||{}).reduce((a,b)=>a+b,0);
const zSpecialList=()=>[...$('gsel').options].map(o=>o.value).filter(v=>GAMES[v]&&v!=='holdem');
const zSpecial=()=>{const l=zSpecialList();return l.length?l[zHash(zDay()+'sp')%l.length]:'holdem'};
const ZRES=['Wildman','Sady','Dennis','Ronnie'],zHot=()=>ZRES[zHash(zDay()+'hot')%ZRES.length];
function zSnap(){const z=Z();return{hands:PROG.hands,wins:PROG.wins,met:metSum(),camp:PROG.camp||0,col:z.coll.length,bar:z.bar,gp:z.gp||0,gw:z.gw||0,ev:z.evN}}
const zColLeft=()=>COLL.some(c=>Z().coll.indexOf(c.id)<0&&(c.sc==='town'||zLegit(c.sc)));
const ZJOBS=[
 {id:'play',t:'Play 5 hands',g:5,m:s=>PROG.hands-s.hands,ok:()=>true},
 {id:'win',t:'Win 2 hands',g:2,m:s=>PROG.wins-s.wins,ok:()=>true},
 {id:'chat',t:'Chat with 3 people in town',g:3,m:s=>metSum()-s.met,ok:()=>true},
 {id:'find',t:'Find a lucky chip',g:1,m:s=>Z().coll.length-s.col,ok:()=>zColLeft()},
 {id:'rum',t:'Talk to today’s hot regular 🔥',g:1,m:()=>Z().run.c.rum||0,ok:()=>true},
 {id:'spec',t:'Play 3 hands of the daily special',g:3,m:()=>Z().run.c.sp||0,ok:()=>true},
 {id:'camp',t:'Clear a campaign stage',g:1,m:s=>(PROG.camp||0)-s.camp,ok:()=>(PROG.camp||0)<CAMP.length},
 {id:'bar',t:'Sit down at a bar',g:1,m:s=>Z().bar-s.bar,ok:()=>zLegit('port')||zLegit('shack')},
 {id:'game',t:'Play a mini-game',g:1,m:s=>(Z().gp||0)-s.gp,ok:()=>true},
 {id:'gwin',t:'Win a mini-game',g:1,m:s=>(Z().gw||0)-s.gw,ok:()=>true},
 {id:'bay',t:'Visit Neon Bay',g:1,m:()=>Z().run.c.bay||0,ok:()=>zLegit('bay')},
 {id:'ev',t:'Meet someone on the street',g:1,m:s=>Z().evN-s.ev,ok:()=>true}];
function zRun(){const z=Z();if(z.run&&z.run.d===zDay())return z.run;const r=zRnd(zDay()+'run'),av=ZJOBS.filter(j=>j.ok()).map(j=>[r(),j]).sort((a,b)=>a[0]-b[0]).map(x=>x[1].id).slice(0,3);
 z.run={d:zDay(),ids:av,base:zSnap(),c:{},done:{},claimed:0};saveProg(false);return z.run}
const zStreak=()=>{const z=Z();return z.last===zDay()||z.last===zYest()?z.streak:0};
const ZSTREAK={3:['back:green','Forest card back'],7:['felt:blue','Midnight blue felt'],14:['frame:ice','Ice avatar frame'],30:['back:black','Black & gold card back']};
function zCheck(){if(typeof PROG==='undefined'||!PROG.shop)return;const z=Z(),r=zRun();let ch=0;
 r.ids.forEach(id=>{const j=ZJOBS.find(x=>x.id===id);if(!j||r.done[id])return;if(j.m(r.base)>=j.g){r.done[id]=1;ch=1;addXp(60);toast('📋 Daily run: '+j.t+' (+60 XP)')}});
 if(!r.claimed&&r.ids.every(id=>r.done[id])){r.claimed=1;ch=1;z.streak=z.last===zYest()?z.streak+1:1;z.last=zDay();addXp(150);toast('🎁 Daily run complete! +150 XP · streak '+z.streak+' 🔥');const rw=ZSTREAK[z.streak];if(rw)zUnlock(rw[0],rw[1])}
 if(ch)saveProg(true);zChips()}
function zOnHand(won,game,opp,winners){const z=Z(),r=zRun();
 if(game===zSpecial()){r.c.sp=(r.c.sp||0)+1;addXp(won?40:10);if(!z.spTold||z.spTold!==zDay()){z.spTold=zDay();toast('⭐ Daily special: double XP on '+(GAMES[game]?GAMES[game].n:game))}}
 const hot=zHot();if(won&&opp.indexOf(hot)>=0&&z.rumorWin!==zDay()){z.rumorWin=zDay();addXp(50);toast('🔥 You beat today’s hot regular, '+hot+'! +50 XP')}
 opp.forEach(n=>{const v=z.rv[n]||(z.rv[n]={w:0,l:0});if(won)v.w++;else if(winners.indexOf(n)>=0)v.l++});
 const rv=z.rival;if(rv&&rv.acc&&rv.wk===zWeek()&&!rv.done&&opp.indexOf(rv.n)>=0){if(won)rv.w++;else if(winners.indexOf(rv.n)>=0)rv.l++;
  if(rv.w>=3){rv.done=1;addXp(300);toast('🏆 You beat your rival '+rv.n+'! +300 XP');zUnlock('frame:gold','Gold avatar frame')}else if(rv.l>=3){rv.done=2;toast('😤 '+rv.n+' took the week. A new rival comes next week.')}}
 if(z.alley&&won){addXp(120);toast('🌙 Back Alley winnings: +120 XP')}
 saveProg(false);zCheck()}
{const _hd=handDone;handDone=function(){const h0=PROG.hands,w0=PROG.wins;_hd.apply(this,arguments);if(PROG.hands>h0){try{const won=PROG.wins>w0;const opp=P.filter((q,i)=>i!==ME&&q.bot&&!q.empty).map(q=>q.n),wn=(WIN&&WIN.w||[]).map(x=>P[x.i]&&P[x.i].n);zOnHand(won,(MP&&MP.game)||'holdem',opp,wn)}catch(e){}}}}
/* ----- rumor and regular memory ----- */
function zMemLine(n){const z=Z(),v=z.rv[n];const L=[];
 if(v&&v.w>=3)L.push('Still sore about those '+v.w+' pots you took off me.');
 if(v&&v.l>=3)L.push('Good week against you. '+v.l+' pots mine and counting.');
 if(v&&v.w+v.l>0)L.push('We have tangled '+(v.w+v.l)+' times now. Rematch?');
 if(zStreak()>=3)L.push('Saw you at the board '+zStreak()+' days running. Dedication.');
 if((PROG.camp||0)>=14)L.push('Word is you are making a name out on the road.');
 return L.length?L[Math.random()*L.length|0]:null}
{const _t=ctTalk;ctTalk=function(n){_t(n);const z=Z();
 if(TW.bub&&TW.bub.who===n&&Math.random()<.55){const l=zMemLine(n.n);if(l)TW.bub.text=l}
 if(n.n===zHot()&&z.rumor!==zDay()){z.rumor=zDay();zRun().c.rum=1;addXp(30);toast('🔥 '+n.n+' is on a hot streak today. Beat them at a table for +50 XP.');if(TW.bub&&TW.bub.who===n)TW.bub.text='Feeling lucky today. Sit at a table with me and find out.';saveProg(true);zCheck()}}}
{const _tc=twChar;twChar=function(c,o,e,name,t,mv){_tc(c,o,e,name,t,mv);if(name&&TW.sc==='town'&&name===zHot())twText(c,'🔥',o.x*TT-9,o.y*TT-15+Math.sin(t*6),8)}}
