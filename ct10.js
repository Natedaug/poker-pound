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
/* ===== v10b: collection, story, rival, daily board hub, fast travel, quick enter ===== */
const COLL=[{id:'ace',sc:'town',e:'🂡',n:'Lucky Ace'},{id:'chip',sc:'town',e:'🪙',n:'Brass Chip'},{id:'die',sc:'town',e:'🎲',n:'Loaded Die'},
 {id:'pearl',sc:'bay',e:'🦪',n:'Neon Pearl'},{id:'orb',sc:'bay',e:'🔮',n:'Fortune Orb'},{id:'anchor',sc:'port',e:'⚓',n:'Brass Anchor'},{id:'shell',sc:'port',e:'🐚',n:'Whisper Shell'},
 {id:'ticket',sc:'fair',e:'🎟️',n:'Golden Ticket'},{id:'mask',sc:'fair',e:'🎭',n:'Dealer’s Mask'},{id:'crown',sc:'sov',e:'👑',n:'Tin Crown'},{id:'gem',sc:'sov',e:'💎',n:'Cut Diamond'},{id:'gator',sc:'shack',e:'🐊',n:'Gator Tooth'}];
const ZCOLLRW={3:['felt:slate','Slate felt'],6:['back:violet','Violet card back'],9:['frame:neon','Neon avatar frame'],12:['felt:gold','Gold rush felt']};
function zSpot(c){const W=TW_WAY;if(!W||W.length<4)return null;const bad=w=>TW_POI.some(p=>Math.hypot(p.dx-w[0],p.dy-w[1])<1.7);let i=zHash(c.id)%W.length;for(let k=0;k<W.length;k++,i=(i+1)%W.length)if(!bad(W[i]))return W[i];return null}
function zPlaceColl(){COLL.forEach(c=>{if(c.sc!==TW.sc||Z().coll.indexOf(c.id)>=0||TW_POI.some(p=>p.id==='col:'+c.id))return;const s=zSpot(c);if(!s)return;
 TW_POI.push({id:'col:'+c.id,n:c.n,e:c.e,x:s[0]-.4,y:s[1]-.6,w:.8,h:.8,dx:s[0],dy:s[1],ns:1,a:'A lucky find',btn:'✨ Pick up the '+c.n,draw:(cx,p,night,t)=>{const X=p.x*TT+p.w*TT/2,Y=p.y*TT+p.h*TT/2;cx.save();cx.globalAlpha=.28+.25*Math.sin(t*4);cx.fillStyle='#ffe28a';cx.beginPath();cx.arc(X,Y,9,0,7);cx.fill();cx.restore();twText(cx,c.e,X,Y+Math.sin(t*3)*1.5,9)}})})}
{const _ts=twScene;twScene=function(n,f){_ts(n,f);zPlaceColl()}}
function zGetColl(id){const c=COLL.find(x=>x.id===id),z=Z();if(!c||z.coll.indexOf(id)>=0)return;z.coll.push(id);for(let i=TW_POI.length-1;i>=0;i--)if(TW_POI[i].id==='col:'+id)TW_POI.splice(i,1);TW.near=null;$('twgo').style.display='none';
 addXp(25);toast('✨ Found the '+c.n+' ('+z.coll.length+'/'+COLL.length+') +25 XP');const rw=ZCOLLRW[z.coll.length];if(rw)zUnlock(rw[0],rw[1]);saveProg(true);zCheck()}
/* story drip */
const ZSTORY=['Dennis taps his glass twice before every big hand. Nobody asks why. Nobody has to.','A letter with a Sovereign City stamp is pinned under the board. Someone tore the name off the front.','Vega has never lost a heads-up match in public. Dennis has never played her in public. Those facts are related.','Rita swears Dennis used to dress sharper and sit taller. “Before the Gilded Highway,” she says, and goes quiet.','Sady found a poker chip with a V engraved on it. Dennis took it from her hand and pocketed it without a word.','At the Bay, a dealer admits Vega tips in hundred-dollar chips and asks one question: “Is he still in Poker Town?”','Ronnie’s tractor radio picked up a late-night broadcast. Two voices. One of them was Dennis, years younger.','The Hall of Fame has a blank spot where a plaque used to hang. The brass screws are still there.','Wildman says he saw them once, back to back, on the road at midnight. Neither turned around.','The next page has not been written yet. Keep playing. Something is coming north.'];
function zStoryPanel(){const z=Z();twPanel('📖 The Rumor Mill',b=>{const n=Math.min(z.story,ZSTORY.length);
 if(z.storyDay!==zDay()&&z.story<ZSTORY.length){z.storyDay=zDay();z.story++;addXp(20);saveProg(true);toast('📖 A new page. +20 XP')}
 const k=Math.min(z.story,ZSTORY.length);for(let i=k-1;i>=0;i--)twNote(b,'Page '+(i+1),ZSTORY[i]);if(!k)twNote(b,'Nothing yet','Check back.')})}
/* rival of the week */
function zRival(){const z=Z(),wk=zWeek();if(!z.rival||z.rival.wk!==wk){const n=ZRES[zHash('rv'+wk)%ZRES.length];z.rival={wk,n,w:0,l:0,done:0,acc:0};saveProg(false)}return z.rival}
/* daily board hub */
function zHub(){const z=Z(),r=zRun();zCheck();twPanel('📋 Daily Board',b=>{
 const st=zStreak(),nx=Object.keys(ZSTREAK).map(Number).find(k=>k>st);
 twNote(b,'🔥 Streak: '+st+' day'+(st===1?'':'s'),nx?'Finish the daily run each day. Day '+nx+' unlocks the '+ZSTREAK[nx][1]+'.':'You have unlocked every streak prize. Keep it alive.');
 const dn=r.ids.filter(i=>r.done[i]).length;twNote(b,'📋 Today’s run · '+dn+'/'+r.ids.length,'Everything here is open to you right now. Finish all three for a 150 XP chest and a streak day.');
 r.ids.forEach(id=>{const j=ZJOBS.find(x=>x.id===id);if(!j)return;const v=Math.min(j.g,j.m(r.base));twNote(b,(r.done[id]?'✅ ':'⬜ ')+j.t,j.g>1?v+' / '+j.g+' · +60 XP':'+60 XP')});
 twNote(b,'🔥 Hot regular: '+zHot(),'Find '+zHot()+' in Poker Town. Chat for 30 XP, then beat them at a Penny or Standard table for 50 XP.');
 twNote(b,'⭐ Daily special: '+(GAMES[zSpecial()]?GAMES[zSpecial()].n:zSpecial()),'Double XP on every hand of this game today, from the classic menu or the world.');
 const rv=zRival();twNote(b,'⚔️ Rival of the week: '+rv.n,rv.done===1?'You won the week. Well played.':rv.done===2?rv.n+' took the week. Next one starts Monday.':rv.acc?'Win 3 hands with '+rv.n+' at the table before they win 3. Score: you '+rv.w+' · '+rv.n+' '+rv.l:'Accept to start. Win 3 hands with them at the table (Penny or Standard) before they win 3. Prize: 300 XP and the Gold avatar frame.',rv.acc||rv.done?null:'Accept',()=>{rv.acc=1;saveProg(true);zHub()});
 const g=document.createElement('div');g.className='twnote';g.innerHTML='<b>🧿 Lucky chips · '+z.coll.length+'/'+COLL.length+'</b><p>Hidden in every town. Prizes at 3, 6, 9 and 12.</p>';const w=document.createElement('div');w.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';
 COLL.forEach(c=>{const has=z.coll.indexOf(c.id)>=0,s=document.createElement('span');s.style.cssText='width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;background:'+(has?'#e3b23c33':'#ffffff10')+';border:1px solid '+(has?'#e3b23c':'#ffffff22');s.textContent=has?c.e:'?';s.title=has?c.n:c.sc==='town'||zLegit(c.sc)?'Not found yet':'Locked';if(!has&&c.sc!=='town'&&!zLegit(c.sc))s.style.opacity='.35';w.append(s)});g.append(w);b.append(g);
 twNote(b,'📖 The Rumor Mill',z.story+' of '+ZSTORY.length+' pages. One new page every day.','Read',zStoryPanel);
 twNote(b,'📌 Town bulletin board','The regular notices.','Open',()=>twAct('board_orig'))})}
{const _t=twAct;twAct=async function(id){
 if(id==='board'&&TW.sc==='town'&&!TW.zorig)return zHub();
 if(id==='board_orig'){TW.zorig=1;try{return await _t('board')}finally{TW.zorig=0}}
 if(id.indexOf('col:')===0)return zGetColl(id.slice(4));
 return _t(id)}}
/* chips */
function zChips(){let c=$('zchips');if(!c){c=document.createElement('div');c.id='zchips';c.style.cssText='position:fixed;top:132px;right:10px;z-index:6;display:none;flex-direction:column;align-items:flex-end;gap:6px';
 c.innerHTML='<button id="zdaily" style="background:#000b;border:1px solid var(--gold);color:var(--gold);border-radius:12px;padding:4px 10px;font-size:12px"></button><div id="zkey" style="display:none;background:#000b;border:1px solid var(--gold);color:var(--gold);border-radius:12px;padding:3px 9px;font-size:11px;font-weight:800"></div>';document.body.append(c);$('zdaily').onclick=zHub}
 const show=TW.open&&!MP&&$('twpanel').style.display!=='flex'&&!TW.hold&&TW.sc!=='hike';c.style.display=show?'flex':'none';if(!show)return;
 const r=zRun(),dn=r.ids.filter(i=>r.done[i]).length;$('zdaily').textContent='📋 '+dn+'/'+r.ids.length+(zStreak()?' · 🔥'+zStreak():'');
 const q=ctQ(),z=Z(),k=$('zkey');if(q.v.mk&&z.mkUntil>Date.now()){const s=Math.max(0,Math.round((z.mkUntil-Date.now())/1000));k.style.display='block';k.textContent='🗝️ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}else k.style.display='none'}
setInterval(()=>{try{zKeyTick();zCheck();zChips()}catch(e){}},2000);
/* fast travel + quick enter */
const ZTRAVEL=[['town','🏘️','Poker Town'],['bay','🌃','Neon Bay'],['port','⚓','Port Meridian'],['fair','🎪','Carnival Row'],['sov','👑','Sovereign City'],['shack','🐊','The Shack']];
{const _m=twMap;twMap=function(){_m();const b=$('twpbody');if(!b)return;const l=ZTRAVEL.filter(t=>t[0]!==TW.sc&&(t[0]==='town'||(zLegit(t[0])&&ctSeen(t[0]))||(hasKey()&&ctSeen(t[0]))));
 if(!l.length)return;const h=document.createElement('div');h.className='twnote';h.innerHTML='<b>⚡ Fast travel</b><p>Towns you have unlocked and visited.</p>';b.append(h);
 l.forEach(t=>twNote(b,t[1]+' '+t[2],'',  'Go',()=>{$('twpanel').style.display='none';twFade(()=>twScene(t[0]))}))}}
{let first=1;const _o=openTown;openTown=function(){const was=TW.open;_o.apply(this,arguments);if(first&&!was&&TW.open){first=0;let s=null;try{s=localStorage.getItem('pp_lastsc')}catch(e){}if(s&&s!=='town'&&ZTRAVEL.some(t=>t[0]===s)&&(zLegit(s)||hasKey())&&ctSeen(s))twScene(s)}}}
function zEnterLabel(){let s=null;try{s=localStorage.getItem('pp_lastsc')}catch(e){}const t=ZTRAVEL.find(x=>x[0]===s);const b=$('twenter');if(b)b.textContent=t&&s!=='town'?'Resume · '+t[2]:'Enter'}
zEnterLabel();setInterval(zEnterLabel,5000);
/* ===== v10c: street events, weather, darts, arm wrestling, back alley ===== */
const ZCAP=(k,n)=>{const y=ctQ().y;if(!y[k]||y[k].d!==zDay())y[k]={d:zDay(),n:0};return y[k].n<n?(y[k].n++,true):false};
/* bar sit counts for the daily run */
{const _sb=sitBar;sitBar=function(){_sb();Z().bar++;saveProg(false);zCheck()}}
/* street events */
const ZEV=['hustler','charm','wallet','peddler','stranger'];
function zSlot(){return Math.floor(Date.now()/36e5)}
function zRollEvent(){const sc=TW.sc,z=Z();if(['town','bay','port','fair','sov','shack'].indexOf(sc)<0||TW_POI.some(p=>p.id.indexOf('ev:')===0))return;
 const key=sc+':'+zSlot();if(z.ev[key])return;z.ev[key]=1;const r=zRnd(key+zDay()),forced=zRun().ids.indexOf('ev')>=0&&!zRun().done.ev;
 if(!forced&&r()>.4)return;const w=zWeather(sc),night=twNight();let pool=['hustler','charm','wallet'];if(w!=='clear')pool.push('peddler','peddler');if(night)pool.push('stranger','stranger');
 const k=pool[Math.floor(r()*pool.length)],E={hustler:['🧢','Street hustler'],charm:['🎩','Travelling dealer'],wallet:['👛','Dropped wallet'],peddler:['☂️','Umbrella peddler'],stranger:['🕴️','Whispering stranger']}[k];
 const W=TW_WAY;if(!W||!W.length)return;const bad=p=>TW_POI.some(q=>Math.hypot(q.dx-p[0],q.dy-p[1])<1.7);let i=Math.floor(r()*W.length),s=null;for(let n=0;n<W.length;n++,i=(i+1)%W.length)if(!bad(W[i])){s=W[i];break}if(!s)return;
 TW_POI.push({id:'ev:'+k,n:E[1],e:E[0],x:s[0]-.5,y:s[1]-.8,w:1,h:1,dx:s[0],dy:s[1],ns:1,a:E[1],btn:E[0]+' Talk to the '+E[1].toLowerCase(),draw:(c,p,nt,t)=>{const X=p.x*TT+p.w*TT/2,Y=p.y*TT+p.h*TT/2;c.save();c.globalAlpha=.2+.15*Math.sin(t*4);c.fillStyle='#ff9bd0';c.beginPath();c.arc(X,Y+3,10,0,7);c.fill();c.restore();twText(c,E[0],X,Y+Math.sin(t*3)*1.5,12);twText(c,'❗',X+8,Y-9+Math.sin(t*5),7)}});
 toast(E[0]+' '+E[1]+' nearby!')}
function zEvDone(){for(let i=TW_POI.length-1;i>=0;i--)if(TW_POI[i].id.indexOf('ev:')===0)TW_POI.splice(i,1);TW.near=null;$('twgo').style.display='none';Z().evN++;saveProg(true);zCheck()}
function zEvent(k){const z=Z();
 if(k==='hustler')return twPanel('🧢 Street hustler',b=>{twNote(b,'“Heads or tails, friend?”','Bet 30 XP. Win and I pay 60 back. Lose and the 30 is mine.');
  const room=PROG.xp-lvlBase(lvl())>=30;[['🪙 Heads',0],['🌑 Tails',1]].forEach(o=>twNote(b,o[0],room?'Flip it.':'You need 30 XP past your current level to bet.',room?'Bet 30':null,()=>{const win=Math.random()<.5;if(win){addXp(60);toast('🪙 You win! +60 XP')}else{PROG.xp-=30;updName();drawHomeProg();toast('🌑 Lost 30 XP. The hustler grins.')}$('twpanel').style.display='none';zEvDone()}));
  twNote(b,'Walk away','No hard feelings.','Leave',()=>{$('twpanel').style.display='none';zEvDone()})});
 if(k==='charm'){BAR.perk={n:'Lucky charm',e:'🍀',mul:1.5,until:Date.now()+10*6e4};addXp(15);toast('🍀 The dealer slips you a lucky charm: +50% XP for 10 minutes. +15 XP');return zEvDone()}
 if(k==='wallet'){addXp(40);toast('👛 A fat wallet. You return it for a tip. +40 XP');return zEvDone()}
 if(k==='peddler'){BAR.perk={n:'Lucky umbrella',e:'☂️',mul:1.25,until:Date.now()+10*6e4};toast('☂️ A free umbrella and a good-luck rhyme: +25% XP for 10 minutes');return zEvDone()}
 if(k==='stranger'){const c=COLL.filter(x=>z.coll.indexOf(x.id)<0&&(x.sc==='town'||zLegit(x.sc)));const t=c.find(x=>x.sc===TW.sc)||c[0];toast(t?'🕴️ “Look for the '+t.e+' '+t.n+' in '+(ZTRAVEL.find(z=>z[0]===t.sc)||[0,0,t.sc])[2]+'.”':'🕴️ “You have found everything I know about.”');return zEvDone()}}
{const _a=twAct;twAct=async function(id){if(id.indexOf('ev:')===0)return zEvent(id.slice(3));return _a(id)}}
{const _ts=twScene;twScene=function(n,f){_ts(n,f);zRollEvent();zWx()}}
/* weather: rain or fog overlays that change by scene and time */
const zWeather=sc=>{const r=zRnd(sc+':'+Math.floor(Date.now()/108e5)+zDay())();return r<.2?'rain':r<.32?'fog':'clear'};
let zwx={raf:0,drops:[]};
function zWx(){let cv=$('zwx');if(!cv){cv=document.createElement('canvas');cv.id='zwx';cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;display:none';document.body.append(cv)}
 const w=['town','bay','port','fair','sov','shack'].indexOf(TW.sc)>=0?zWeather(TW.sc):'clear';cancelAnimationFrame(zwx.raf);zwx.raf=0;
 if(w==='clear'){cv.style.display='none';return}cv.style.display='block';if(zwx.sc!==TW.sc){zwx.sc=TW.sc;toast(w==='rain'?'🌧️ Rain in '+((ZTRAVEL.find(t=>t[0]===TW.sc)||[0,0,''])[2]):'🌫️ Fog rolls in')}
 const W=cv.width=Math.min(innerWidth,720),H=cv.height=Math.min(innerHeight,1280),c=cv.getContext('2d');zwx.drops=Array.from({length:70},()=>[Math.random()*W,Math.random()*H,6+Math.random()*8]);let last=0;
 const f=ts=>{zwx.raf=requestAnimationFrame(f);if(!TW.open||TW.hold||cv.style.display==='none'||ts-last<33)return;last=ts;c.clearRect(0,0,W,H);
  if(w==='rain'){c.fillStyle='rgba(20,40,70,.16)';c.fillRect(0,0,W,H);c.strokeStyle='rgba(190,215,255,.5)';c.lineWidth=1;c.beginPath();zwx.drops.forEach(d=>{c.moveTo(d[0],d[1]);c.lineTo(d[0]-2,d[1]+d[2]);d[1]+=d[2]*1.6;d[0]-=.6;if(d[1]>H){d[1]=-10;d[0]=Math.random()*W}});c.stroke()}
  else{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(210,220,230,.22)');g.addColorStop(1,'rgba(210,220,230,.08)');c.fillStyle=g;c.fillRect(0,0,W,H)}};zwx.raf=requestAnimationFrame(f)}
{const _h=hideTown;hideTown=function(){const cv=$('zwx');if(cv)cv.style.display='none';cancelAnimationFrame(zwx.raf);return _h.apply(this,arguments)}}
/* back alley (night only) */
{const _ts=twScene;twScene=function(n,f){_ts(n,f);ctQ().z&&(Z().alley=0);if(n==='town'&&!TW_POI.some(p=>p.id==='alley'))TW_POI.push({id:'alley',n:'Back Alley',e:'🌙',x:6.2,y:21.1,w:1.7,h:1.7,dx:7.05,dy:23.3,a:'Open after dark',btn:twNight()?'🌙 Knock on the back door':'🌙 The back door (after dark)',draw:(c,p,night,t)=>{const X=p.x*TT,Y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='#14101c';c.fillRect(X,Y,w,h);c.fillStyle=twNight()?'#2a1a3a':'#1d1826';c.fillRect(X+w*.25,Y+h*.25,w*.5,h*.75);if(twNight()){c.save();c.globalAlpha=.4+.3*Math.sin(t*3);c.fillStyle='#ff4fa0';c.fillRect(X+w*.2,Y+2,w*.6,3);c.restore()}twText(c,'🌙',X+w/2,Y+h*.18,9);twText(c,'BACK ALLEY',X+w/2,Y+h*.95,3.6,twNight()?'#ff9bd0':'#8a7aa0')}})}}
{const _a=twAct;twAct=async function(id){if(id!=='alley')return _a(id);if(!twNight()){toast('🔒 The back door only opens after dark.');return}
 let idx=0;STAKES.forEach((s,i)=>{if(lvl()>=s.lvl&&i<=3)idx=i});const st=STAKES[idx];
 twPanel('🌙 The Back Alley',b=>{twNote(b,'Hustlers’ table','Night only. Three seats, '+st.n+' stakes, the best your level allows. Every pot you win pays an extra 120 XP.');twNote(b,'🃏 Hold’em · '+st.sb+'/'+st.bb,'Buy-in '+st.buy.toLocaleString()+'. Tough crowd.','Sit down',async()=>{$('twpanel').style.display='none';Z().alley=1;TW.fromTown=1;hideTown();$('tour').checked=false;$('err').textContent='';await createTable('holdem',3,idx)})})}}
/* ===== v11: Arcade. Six wager mini-games spread across the towns, tied to the bankroll ===== */
const zCap=()=>25000+5000*lvl();
const ZGAMES={
 shuffle:{n:'Shuffleboard',e:'🏒',sc:'town',host:'Wildman',st:[50,250,1000],txt:'Slide four pucks each. Pucks that stop in a scoring zone count, and you can knock theirs away. Pays 2x.'},
 darts:{n:'Darts',e:'🎯',sc:'bay',host:'Mimi',st:[100,500,2500],txt:'Hold to aim, let go to throw. Three rounds of three darts. Higher total wins. Pays 2x.'},
 shell:{n:'Shell Game',e:'🥤',sc:'port',host:'Slick Eddie',st:[100,500,2500],txt:'Follow the ball. Pick the right cup and it pays 2.7x. Eddie gets faster at higher stakes.'},
 bell:{n:'High Striker',e:'🔔',sc:'fair',host:'The Barker',st:[100,500,2500],txt:'One swing. Time the meter at the top and ring the bell. Pays up to 5x.'},
 tower:{n:'Chip Tower',e:'🪙',sc:'sov',host:'Mr. Monocle',st:[500,2500,10000],txt:'Stack chips as high as you dare. Every level pays more. Cash out any time, but one miss loses it all.'},
 arm:{n:'Arm Wrestling',e:'💪',sc:'shackin',host:'Pete',st:[100,500,2500],txt:'Mash PUSH, but brace when the surge warning flashes. Manage your stamina. Pays 2x.'}};
const ZMT=n=>'£'+Math.round(n).toLocaleString();
const zBank=()=>ACC?(+ACC.bankroll||0):0;
const zNetToday=()=>{const z=Z();return z.netD===zDay()?(z.netV||0):0};
function zAddNet(n){const z=Z();if(z.netD!==zDay()){z.netD=zDay();z.netV=0}z.netV+=n}
const ZG={stop:null};
function zOverlay(title,build){let o=$('zgov');if(!o){o=document.createElement('div');o.id='zgov';o.style.cssText='font-size:15px;position:fixed;inset:0;z-index:90;background:radial-gradient(ellipse at 50% 0,#12392f,#0A1F1A 72%);display:none;flex-direction:column;touch-action:manipulation;user-select:none;-webkit-user-select:none;padding:calc(10px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px))';document.body.append(o)}
 o.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding-bottom:8px;border-bottom:1px solid #e3b23c55"><button id="zback" style="background:#ffffff1f;color:var(--cream);padding:8px 12px;font-size:13px">← Back</button><div id="zttl" style="flex:1;text-align:center;font-weight:800;letter-spacing:.06em;color:var(--gold);font-size:16px"></div><div id="zbal" style="background:#000a;border:1px solid #e3b23c66;border-radius:12px;padding:5px 10px;font-weight:800;font-size:12px;color:var(--gold);min-width:70px;text-align:center"></div></div><div id="zmain" style="flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding-top:10px;overflow-y:auto"></div>';
 $('zttl').textContent=title;$('zback').onclick=zClose;zBal();o.style.display='flex';if(TW.open){TW.hold=1;cancelAnimationFrame(TW.raf)}const m=$('zmain');build(m);return m}
function zBal(){const e=$('zbal');if(e)e.textContent=ACC?ZMT(zBank()+(Z().pend||0)):'Guest'}
function zClose(){if(ZG.stop){ZG.stop();ZG.stop=null}const o=$('zgov');if(o)o.style.display='none';TW.hold=0;if(TW.open){TW.last=0;cancelAnimationFrame(TW.raf);TW.raf=requestAnimationFrame(twFrame)}}
const zB=(t,f,pri,st)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='width:100%;max-width:380px;padding:14px;font-size:16px;'+(pri?'background:var(--gold);color:#111;':'')+(st||'');b.onclick=f;return b};
function zCanvas(b,LW,LH){const dpr=Math.min(devicePixelRatio||1,2),mh=Math.max(240,innerHeight-210),mw=Math.min(innerWidth-24,460);let w=Math.min(mw,mh*LW/LH);w=Math.max(220,w);const h=w*LH/LW,cv=document.createElement('canvas');cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.cssText='width:'+w+'px;height:'+h+'px;border-radius:14px;touch-action:none;display:block;box-shadow:0 8px 24px #0009;flex:0 0 auto';
 const c=cv.getContext('2d');c.setTransform(cv.width/LW,0,0,cv.height/LH,0,0);ZS=w/LW;b.append(cv);return{cv,c,W:LW,H:LH,pt:e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*LW/r.width,(e.clientY-r.top)*LH/r.height]}}}
function zLoop(fn){if(ZG.stop)ZG.stop();let run=1,last=0,raf=0;const f=ts=>{if(!run)return;raf=requestAnimationFrame(f);const dt=Math.min(.033,last?(ts-last)/1000:.016);last=ts;fn(dt,ts/1000)};raf=requestAnimationFrame(f);ZG.stop=()=>{run=0;cancelAnimationFrame(raf)}}
let ZS=1;const zTxt=(c,t,x,y,sz,col,al,w)=>{sz=Math.max(sz,13/ZS)*(document.body.classList.contains('big')?1.2:1);c.font=(w||'800')+' '+sz+'px Poppins,system-ui,sans-serif';c.textAlign=al||'center';c.textBaseline='middle';c.fillStyle=col||'#fff';c.fillText(t,x,y)};
const zRR=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
/* payouts */
async function zFlush(){if(zFlush.on)return;zFlush.on=1;try{const z=Z();while(z.pend>0&&ACC){const a=Math.min(z.pend,5e6);try{ACC.bankroll=+await rpc('award',{amount:a,reason:'game'});z.pend-=a;saveProg(true);drawAcct();zBal()}catch(e){break}}}finally{zFlush.on=0}}
setInterval(()=>{try{if(Z().pend>0)zFlush()}catch(e){}},6000);
function zAward(n){const z=Z();z.pend=(z.pend||0)+n;saveProg(true);zFlush()}
/* stake screen and round flow */
function zStake(id,b,sel){const g=ZGAMES[id];b.innerHTML='';const left=zCap()-zNetToday(),bank=zBank(),aff=g.st.filter(s=>bank>=s);
 const card=document.createElement('div');card.className='twnote';card.style.cssText='width:100%;max-width:380px';card.innerHTML='<b>'+g.e+' '+g.n+' · '+g.host+'</b><p>'+g.txt+'</p>';b.append(card);
 const block=(t,btn,fn)=>{const d=document.createElement('div');d.className='twnote';d.style.cssText='width:100%;max-width:380px';d.innerHTML='<b>No bet, no game</b><p>'+t+'</p>';b.append(d);if(btn)b.append(zB(btn,fn,1))};
 if(!ACC)return block('Every game here is played for real money. Sign in or quick start to get a bankroll.','Quick start',()=>{zClose();quickStart()});
 if(left<=0)return block('The house is tapped out for today. Daily winnings are limited to '+ZMT(zCap())+' at your level, and it rises as you level up. Come back tomorrow.');
 if(!aff.length)return block('You need at least '+ZMT(g.st[0])+' to sit down here. Your bankroll is '+ZMT(bank)+'. Claim your top-up or win some back at a poker table.','Open profile',()=>{zClose();openProfile()});
 if(sel==null||aff.indexOf(sel)<0)sel=aff[Math.min(1,aff.length-1)];
 const lbl=document.createElement('div');lbl.style.cssText='font-size:.8em;opacity:.75;letter-spacing:.08em;font-weight:700';lbl.textContent='CHOOSE YOUR STAKE';b.append(lbl);
 const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;width:100%;max-width:380px';
 g.st.forEach(s=>{const ok=bank>=s,bt=document.createElement('button');bt.textContent=ZMT(s);bt.disabled=!ok;bt.style.cssText='flex:1;padding:14px 6px;font-size:1em;'+(s===sel?'background:var(--gold);color:#111;box-shadow:0 0 0 2px #fff6':'background:#ffffff1f;color:var(--cream)');bt.onclick=()=>zStake(id,b,s);row.append(bt)});b.append(row);
 const st=Z().g&&Z().g[id],nt=document.createElement('small');nt.style.cssText='display:block;max-width:380px;text-align:center';nt.textContent=(st?'Your record: '+st.w+' won · '+st.p+' played · ':'')+'Daily win limit '+ZMT(zCap())+' (used '+ZMT(Math.max(0,zNetToday()))+')';b.append(nt);
 b.append(zB('Wager '+ZMT(sel)+' and play',()=>zRound(id,b,sel),1))}
async function zRound(id,b,stake){if(stake>0){try{ACC.bankroll=+await rpc('spend',{amount:stake,item:'game:'+id});drawAcct();zBal()}catch(e){toast('Not enough bankroll for that stake');return zStake(id,b)}}
 b.innerHTML='';ZGF[id](b,stake,(mult,msg)=>zResult(id,b,stake,mult,msg))}
function zResult(id,b,stake,mult,msg){const g=ZGAMES[id],z=Z();z.g=z.g||{};const s=z.g[id]||(z.g[id]={p:0,w:0});s.p++;z.gp=(z.gp||0)+1;const pay=Math.round(stake*mult),win=mult>1,push=mult===1;if(win){s.w++;z.gw=(z.gw||0)+1}
 if(stake>0){zAddNet(pay-stake);if(pay>0)zAward(pay)}addXp(win?35:10);saveProg(true);zCheck();zBal();
 if(ZG.stop){ZG.stop();ZG.stop=null}b.innerHTML='';
 const card=document.createElement('div');card.style.cssText='width:100%;max-width:380px;text-align:center;background:#0006;border:1px solid #f5ebd022;border-radius:16px;padding:22px 16px;animation:twpop .3s ease-out';
 const net=pay-stake,big=win?'+'+ZMT(net):push?'Stake back':'-'+ZMT(stake-pay);
 card.innerHTML='<div style="font-size:54px">'+(win?'🏆':push?'🤝':'😬')+'</div><div style="font-size:30px;font-weight:800;color:'+(win?'var(--gold)':push?'var(--cream)':'#ff8a92')+';margin:6px 0">'+big+'</div><div style="font-size:14px;opacity:.85;line-height:1.5">'+msg+'</div><div style="font-size:12px;opacity:.65;margin-top:8px">'+'Paid '+ZMT(pay)+' on a '+ZMT(stake)+' stake'+' · +'+(win?35:10)+' XP</div>';b.append(card);
 b.append(zB('Play again',()=>zStake(id,b,stake),1),zB('Done',zClose,0,'background:#ffffff1f;color:var(--cream)'))}
function zPlay(id){const g=ZGAMES[id];(Z().seen=Z().seen||{})[id]=1;zOverlay(g.e+' '+g.n,b=>zStake(id,b,0))}
/* arcade list: reachable from the main menu and the world */
function zArcade(){zOverlay('🎮 Arcade',b=>{const z=Z();b.style.justifyContent='flex-start';const intro=document.createElement('div');intro.className='twnote';intro.style.cssText='width:100%;max-width:380px';intro.innerHTML='<b>Mini-games from around the world</b><p>Find them in each town. Every game is a wager on your bankroll. Daily winnings are limited, and the limit grows with your level.</p>';b.append(intro);
 Object.keys(ZGAMES).forEach(id=>{const g=ZGAMES[id],seen=(z.seen||{})[id]||id==='shuffle',card=document.createElement('div');card.className='twnote';card.style.cssText='width:100%;max-width:380px;display:flex;align-items:center;gap:12px';const st=z.g&&z.g[id];const tn=(ZTRAVEL.find(t=>t[0]===g.sc)||[0,0,'The Shack'])[2];
  card.innerHTML='<div style="flex:1;min-width:0"><b>'+(seen?g.e+' '+g.n:'🔒 '+g.n)+'</b><p>'+(seen?(st?st.w+' won · '+st.p+' played':'Not played yet'):'Find it in '+tn+'.')+'</p></div>';
  if(seen){const bt=document.createElement('button');bt.textContent='Play';bt.onclick=()=>zPlay(id);bt.style.flex='none';card.append(bt)}b.append(card)})})}
/* placement in the towns */
function zFreeSpot(w,h,seed){const sc=TW.sc,ok=(x,y)=>{for(let i=x-.15;i<=x+w+.15;i+=.3)for(let j=y-.15;j<=y+h+.15;j+=.3)if(twBlocked(i,j,.2))return false;return true},near=(x,y)=>TW_POI.some(p=>(x+w>p.x-.5&&x<p.x+p.w+.5&&y+h>p.y-.5&&y<p.y+p.h+.5)||Math.hypot(p.dx-(x+w/2),p.dy-(y+h+.6))<1.5);
 const C=[];for(let x=1.5;x<=TWW-w-1.5;x+=.5)for(let y=3.5;y<=TWH-h-3.5;y+=.5)C.push([x,y,zHash(seed+x+'/'+y)]);C.sort((a,b)=>a[2]-b[2]);
 for(const c of C){if(!ok(c[0],c[1])||near(c[0],c[1]))continue;const ax=c[0]+w/2,ay=c[1]+h+.6;if(twBlocked(ax,ay,.3))continue;const p=twPath(TW.px,TW.py,ax,ay);if(!p||!p.length)continue;return[c[0],c[1]]}return null}
const ZSIZE={shuffle:[3,1.3],darts:[1.7,1.5],shell:[2.4,1.4],bell:[1.7,3.2],tower:[2.4,1.6]};
const ZDRAW={
 shuffle:(c,p,n,t)=>{const X=p.x*TT,Y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='#00000040';c.fillRect(X+2,Y+h*.75,w,6);c.fillStyle='#8a5a2c';zRR(c,X,Y+h*.18,w,h*.62,4);c.fill();c.fillStyle='#d9a860';c.fillRect(X+4,Y+h*.28,w-8,h*.4);c.fillStyle='#fff6';for(let i=1;i<4;i++)c.fillRect(X+w*i/4,Y+h*.3,1,h*.36);c.fillStyle='#e3b23c';c.beginPath();c.arc(X+w*.78,Y+h*.48,3.5,0,7);c.fill();c.fillStyle='#c8202d';c.beginPath();c.arc(X+w*.22,Y+h*.48,3.5,0,7);c.fill();twText(c,'🏒',X+w/2,Y+h*.05+Math.sin(t*2)*1,10)},
 darts:(c,p,n,t)=>{const X=p.x*TT+p.w*TT/2,Y=p.y*TT+p.h*TT*.45,R=p.h*TT*.38;c.fillStyle='#4a3320';c.fillRect(X-R-3,Y-R-3,R*2+6,R*2+6);[[R,'#1d1d1d'],[R*.8,'#e8dcc0'],[R*.6,'#c8202d'],[R*.38,'#1b7a35'],[R*.16,'#c8202d']].forEach(r=>{c.fillStyle=r[1];c.beginPath();c.arc(X,Y,r[0],0,7);c.fill()});twText(c,'🎯',X,Y-R-8+Math.sin(t*2)*1,9)},
 shell:(c,p,n,t)=>{const X=p.x*TT,Y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='#5a3322';zRR(c,X,Y+h*.5,w,h*.35,3);c.fill();c.fillStyle='#8a5a3c';c.fillRect(X+2,Y+h*.52,w-4,4);[0,1,2].forEach(i=>{const cx=X+w*(.2+i*.3),by=Math.sin(t*3+i*2)*(i===1?1.5:0);twText(c,'🥤',cx,Y+h*.38+by,11)});twText(c,'🥥',X+w*.5,Y+h*.62,7)},
 bell:(c,p,n,t)=>{const X=p.x*TT+p.w*TT/2,Y=p.y*TT,h=p.h*TT;c.fillStyle='#7a1a1a';c.fillRect(X-4,Y+10,8,h-14);c.fillStyle='#e3b23c';for(let i=0;i<7;i++)c.fillRect(X-8,Y+16+i*(h-34)/7,16,2);c.fillStyle='#4a3320';zRR(c,X-p.w*TT/2,Y+h-8,p.w*TT,8,3);c.fill();twText(c,'🔔',X,Y+6+Math.sin(t*5)*2,12);twText(c,'🔨',X+13,Y+h-6,9)},
 tower:(c,p,n,t)=>{const X=p.x*TT,Y=p.y*TT,w=p.w*TT,h=p.h*TT,cols=['#c8202d','#1b5fb8','#1b7a35','#111','#e3b23c'];c.fillStyle='#2a1a33';zRR(c,X,Y+h*.62,w,h*.3,4);c.fill();for(let i=0;i<6;i++){const sx=X+w*.5+Math.sin(t*2+i)*(i*.6),yy=Y+h*.6-i*5.5;c.fillStyle=cols[i%5];c.beginPath();c.ellipse(sx,yy,12-i*.3,4.2,0,0,7);c.fill();c.strokeStyle='#fff8';c.lineWidth=.8;c.stroke()}twText(c,'🪙',X+w*.5,Y+h*.02+Math.sin(t*3)*1.5,10)}};
function zPlaceGames(){Object.keys(ZGAMES).forEach(id=>{const g=ZGAMES[id];if(g.sc!==TW.sc||id==='arm'||TW_POI.some(p=>p.id==='g:'+id))return;const sz=ZSIZE[id];if(!sz)return;const s=zFreeSpot(sz[0],sz[1],id);if(!s)return;
 TW_SOL.push({x:s[0]+.1,y:s[1]+sz[1]*.3,w:sz[0]-.2,h:sz[1]*.62});
 TW_POI.push({id:'g:'+id,n:g.n,e:g.e,x:s[0],y:s[1],w:sz[0],h:sz[1],dx:s[0]+sz[0]/2,dy:s[1]+sz[1]+.6,a:g.n,btn:g.e+' '+g.n+' · '+g.host,draw:ZDRAW[id]});(Z().seen=Z().seen||{})[id]=1})}
{const _ts=twScene;twScene=function(n,f){_ts(n,f);zPlaceGames()}}
/* shack: arm wrestling table */
{const _s=siS;siS=function(){const s=_s();if(!s.poi.some(p=>p.id==='g:arm')){s.poi.push({id:'g:arm',n:'Arm wrestling',e:'💪',x:13.3,y:6.1,w:1.6,h:.9,dx:14.1,dy:7.6,a:'Arm wrestling',btn:'💪 Arm wrestling · Pete',draw:(c,p,night,t)=>{const X=p.x*TT,Y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='#5a3d22';c.fillRect(X,Y+4,w,h-4);c.fillStyle='#7a5530';c.fillRect(X,Y+2,w,6);twText(c,'💪',X+w/2,Y+h/2+1+Math.sin(t*3),11)}});s.sol.push({x:13.3,y:6.3,w:1.6,h:.7})}return s}}
{const _a=twAct;twAct=async function(id){if(id.indexOf('g:')===0)return zPlay(id.slice(2));return _a(id)}}
{const r=document.querySelector('.townrow');if(r&&!$('arcrow')){const d=document.createElement('div');d.className='trow';d.id='arcrow';d.innerHTML='<div><b>🎮 Arcade</b><small>Mini-games you have found in the world. Every game is a wager</small></div><button id="arcbtn">Open</button>';r.after(d);$('arcbtn').onclick=zArcade}}
{const st=document.createElement('style');st.textContent='#zgov{font-size:clamp(14px,2.2vh,17px)}.big #zgov{font-size:clamp(17px,2.8vh,21px)}#zgov .twnote b{font-size:1.05em}#zgov .twnote p{font-size:.92em}#zgov button{font-size:1em}#zgov small{font-size:.8em;opacity:.8}#zgov #zttl{font-size:1.1em}';document.head.append(st)}
/* ===== v11b: the six games ===== */
const ZGF={};
const zTier=s=>s>=2500?3:s>=500?2:s>0?1:0;
const zGauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
/* ---- Shuffleboard ---- */
ZGF.shuffle=(b,stake,done)=>{const LW=300,LH=500,{cv,c,pt}=zCanvas(b,LW,LH),R=14,K=1.7,SX=150,SY=452,sig=[.24,.19,.15,.12][zTier(stake)];
 const hint=document.createElement('div');hint.style.cssText='font-weight:700;font-size:13px;opacity:.9;min-height:20px';b.append(hint);
 let pk=[],turn=0,state='aim',cur=null,drag=null,wait=0,fin=0;
 const zone=p=>p.y<8?-1:p.y<26?4:p.y<90?3:p.y<150?2:p.y<210?1:0,pts=o=>pk.filter(p=>p.o===o&&!p.out).reduce((a,p)=>a+Math.max(0,zone(p)),0);
 const next=()=>{if(turn>=8){state='end';wait=1.2;return}cur={x:SX,y:SY,vx:0,vy:0,o:turn%2,out:0,live:1};pk.push(cur);if(cur.o===0){state='aim';hint.textContent='Drag back from your puck and let go to slide it'}else{state='ai';wait=.9;hint.textContent='Wildman lines one up…'}};
 const shoot=(vx,vy)=>{cur.vx=vx;cur.vy=vy;state='slide'};
 const aiShot=()=>{const mine=pk.filter(p=>p.o===0&&!p.out&&p!==cur&&zone(p)>=2);let tx=SX+(Math.random()-.5)*80,ty=[55,120,180][Math.random()*3|0],boost=1;
  if(mine.length&&Math.random()<.45){const m=mine[0];tx=m.x;ty=m.y;boost=1.12}
  const dx=tx-SX,dy=SY-ty,d=Math.hypot(dx,dy),v0=(dy*K)*boost*(1+zGauss()*sig),ang=Math.atan2(dx,dy)+zGauss()*sig*.35;shoot(Math.sin(ang)*v0,-Math.cos(ang)*v0)};
 const step=dt=>{const n=2,h=dt/n;for(let s=0;s<n;s++){pk.forEach(p=>{if(p.out)return;p.x+=p.vx*h;p.y+=p.vy*h;const f=Math.exp(-K*h);p.vx*=f;p.vy*=f;if(p.x<R+6){p.x=R+6;p.vx=Math.abs(p.vx)*.6}if(p.x>LW-R-6){p.x=LW-R-6;p.vx=-Math.abs(p.vx)*.6}if(p.y<4){p.out=1;p.vx=p.vy=0}if(p.y>LH-R){p.y=LH-R;p.vy=-Math.abs(p.vy)*.4}if(Math.hypot(p.vx,p.vy)<6){p.vx=p.vy=0}});
  for(let i=0;i<pk.length;i++)for(let j=i+1;j<pk.length;j++){const a=pk[i],q=pk[j];if(a.out||q.out)continue;const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy);if(d<R*2&&d>.01){const nx=dx/d,ny=dy/d,ov=R*2-d;a.x-=nx*ov/2;a.y-=ny*ov/2;q.x+=nx*ov/2;q.y+=ny*ov/2;const rv=(a.vx-q.vx)*nx+(a.vy-q.vy)*ny;if(rv>0){a.vx-=rv*nx*.95;a.vy-=rv*ny*.95;q.vx+=rv*nx*.95;q.vy+=rv*ny*.95}}}}};
 const still=()=>pk.every(p=>p.out||(p.vx===0&&p.vy===0));
 cv.onpointerdown=e=>{if(state!=='aim')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}drag={s:pt(e),c:pt(e)}};
 cv.onpointermove=e=>{if(drag)drag.c=pt(e)};
 cv.onpointerup=e=>{if(!drag)return;const dx=drag.s[0]-drag.c[0],dy=drag.s[1]-drag.c[1],L=Math.hypot(dx,dy),d=Math.min(150,L);drag=null;if(d<14||dy>=0)return;const v=d*6.2;shoot(dx/L*v,dy/L*v)};
 const draw=t=>{c.fillStyle='#0b0804';c.fillRect(0,0,LW,LH);c.fillStyle='#b8793a';c.fillRect(0,0,LW,LH);const g=c.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#e4b672');g.addColorStop(1,'#c68a47');c.fillStyle=g;c.fillRect(10,0,LW-20,LH);
  c.fillStyle='#00000030';c.fillRect(0,0,10,LH);c.fillRect(LW-10,0,10,LH);
  [[8,26,'4'],[26,90,'3'],[90,150,'2'],[150,210,'1']].forEach((z,i)=>{c.fillStyle='rgba(120,60,10,'+(.1+i*.04)+')';c.fillRect(10,z[0],LW-20,z[1]-z[0]);c.strokeStyle='#7a4a1a';c.lineWidth=2;c.beginPath();c.moveTo(10,z[1]);c.lineTo(LW-10,z[1]);c.stroke();zTxt(c,z[2],LW-30,(z[0]+z[1])/2,z[2]==='4'?12:26,'#7a4a1a66')});
  c.setLineDash([6,5]);c.strokeStyle='#c8202d';c.beginPath();c.moveTo(10,8);c.lineTo(LW-10,8);c.stroke();c.setLineDash([]);
  pk.forEach(p=>{if(p.out)return;c.fillStyle='#0005';c.beginPath();c.arc(p.x+2,p.y+3,R,0,7);c.fill();const col=p.o===0?['#e3b23c','#a8801c']:['#d83a48','#8a111b'];c.fillStyle=col[1];c.beginPath();c.arc(p.x,p.y,R,0,7);c.fill();c.fillStyle=col[0];c.beginPath();c.arc(p.x,p.y-1.5,R-2.5,0,7);c.fill();c.fillStyle='#fff5';c.beginPath();c.arc(p.x-4,p.y-6,3,0,7);c.fill()});
  if(drag&&state==='aim'){const dx=drag.s[0]-drag.c[0],dy=drag.s[1]-drag.c[1],L=Math.hypot(dx,dy),d=Math.min(150,L);if(L>4){const ux=dx/L,uy=dy/L;c.strokeStyle='#ffffffaa';c.lineWidth=2.5;c.setLineDash([3,7]);c.beginPath();c.moveTo(SX,SY);c.lineTo(SX+ux*d*3,SY+uy*d*3);c.stroke();c.setLineDash([]);c.strokeStyle='#e3b23c';c.lineWidth=4;c.beginPath();c.moveTo(SX,SY);c.lineTo(SX-ux*d*.5,SY-uy*d*.5);c.stroke();c.fillStyle='hsl('+(120-d/150*120)+',80%,55%)';zRR(c,20,LH-24,(LW-40)*d/150,8,4);c.fill()}}
  zTxt(c,'You '+pts(0)+'   ·   Wildman '+pts(1),LW/2,LH-60+34,12,'#3a2208');zTxt(c,'Puck '+Math.min(8,turn+1)+' of 8',LW/2,LH-86,11,'#3a2208')};
 zLoop((dt,t)=>{if(fin)return;if(state==='slide'||state==='ai'&&wait<=0){step(dt);if(state==='slide'&&still()){turn++;state='settle';wait=.35}}
  if(state==='ai'){wait-=dt;if(wait<=0&&cur&&cur.vx===0&&cur.vy===0&&!cur.live2){cur.live2=1;aiShot()}}
  if(state==='settle'){wait-=dt;if(wait<=0)next()}
  if(state==='end'){wait-=dt;if(wait<=0){fin=1;const a=pts(0),o=pts(1);done(a>o?2:a===o?1:0,a>o?'You '+a+', Wildman '+o+'. Nicely slid.':a===o?'Dead even at '+a+'. Stake back.':'Wildman wins '+o+' to '+a+'. Knock his pucks out next time.')}}
  draw(t)});next()};
/* ---- Darts ---- */
ZGF.darts=(b,stake,done)=>{const LW=300,LH=420,{cv,c,pt}=zCanvas(b,LW,LH),BX=150,BY=170,BR=132,tier=zTier(stake),sig=[.22,.19,.16,.13][tier],SEC=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
 const score=(x,y)=>{const dx=(x-BX)/BR,dy=(y-BY)/BR,r=Math.hypot(dx,dy);if(r<.04)return 50;if(r<.09)return 25;if(r>1)return 0;const a=(Math.atan2(dx,-dy)+Math.PI*2+Math.PI/20)%(Math.PI*2),v=SEC[Math.floor(a/(Math.PI/10))%20];return r>.93?v*2:r>.55&&r<.62?v*3:v};
 const ai=()=>{let s=0;for(let i=0;i<3;i++){const x=BX+(zGauss()*sig)*BR,y=BY-BR*.585+zGauss()*sig*BR;s+=score(x,y)}return s};
 let rd=0,dn=0,mine=[],my=0,opT=0,aiS=[],darts=[],hold=null,fly=null,t0=0,fin=0,msg='Press and hold to aim. Release to throw.';
 cv.onpointerdown=e=>{if(fly||fin)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}hold={p:pt(e),t:performance.now()}};
 cv.onpointermove=e=>{if(hold)hold.p=pt(e)};
 const sway=()=>{const s=(performance.now()-hold.t)/1000,a=s<.9?28-s*21:s<2.2?9:9+(s-2.2)*7,T=performance.now()/1000;return[Math.sin(T*2.3)*a,Math.cos(T*1.8)*a*.8]};
 const aimAt=()=>{const sw=sway();return[Math.max(8,Math.min(LW-8,hold.p[0]+sw[0])),Math.max(8,Math.min(LH-8,hold.p[1]-62+sw[1]))]};
 cv.onpointerup=e=>{if(!hold||fly)return;const a=aimAt();hold=null;fly={x:a[0],y:a[1],t:0}};
 const draw=t=>{c.fillStyle='#2a1810';c.fillRect(0,0,LW,LH);c.fillStyle='#3a2316';c.fillRect(0,0,LW,LH*.74);
  c.fillStyle='#1d1d1d';c.beginPath();c.arc(BX,BY,BR+10,0,7);c.fill();
  for(let i=0;i<20;i++){const a0=-Math.PI/2-Math.PI/20+i*Math.PI/10,a1=a0+Math.PI/10,dk=i%2===0;const ring=(r0,r1,col)=>{c.fillStyle=col;c.beginPath();c.arc(BX,BY,BR*r1,a0,a1);c.arc(BX,BY,BR*r0,a1,a0,true);c.closePath();c.fill()};ring(.09,.55,dk?'#161616':'#e8dcc0');ring(.55,.62,dk?'#1b7a35':'#c8202d');ring(.62,.93,dk?'#161616':'#e8dcc0');ring(.93,1,dk?'#1b7a35':'#c8202d');zTxt(c,SEC[i],BX+Math.cos(a0+Math.PI/20)*(BR+5),BY+Math.sin(a0+Math.PI/20)*(BR+5),9,'#e8dcc0')}
  c.fillStyle='#1b7a35';c.beginPath();c.arc(BX,BY,BR*.09,0,7);c.fill();c.fillStyle='#c8202d';c.beginPath();c.arc(BX,BY,BR*.04,0,7);c.fill();
  darts.forEach(d=>{c.strokeStyle='#e8e8e8';c.lineWidth=2;c.beginPath();c.moveTo(d.x,d.y);c.lineTo(d.x+7,d.y+22);c.stroke();c.fillStyle='#e3b23c';c.beginPath();c.arc(d.x,d.y,2.5,0,7);c.fill();c.fillStyle='#c8202d';c.beginPath();c.moveTo(d.x+7,d.y+22);c.lineTo(d.x+2,d.y+31);c.lineTo(d.x+13,d.y+29);c.fill()});
  if(hold&&!fly){const a=aimAt(),sw=sway(),rr=Math.hypot(sw[0],sw[1])*0+(28-Math.min(.9,(performance.now()-hold.t)/1000)*21);c.strokeStyle='#ffd24a';c.lineWidth=2;c.beginPath();c.arc(a[0],a[1],12,0,7);c.moveTo(a[0]-19,a[1]);c.lineTo(a[0]+19,a[1]);c.moveTo(a[0],a[1]-19);c.lineTo(a[0],a[1]+19);c.stroke();c.strokeStyle='#ffd24a55';c.beginPath();c.arc(a[0],a[1],Math.max(9,rr*.9),0,7);c.stroke()}
  if(fly){const k=Math.min(1,fly.t/.22),s=1+(1-k)*1.3,x=fly.x+(1-k)*6,y=fly.y+(1-k)*60;c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#e8e8e8';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(5,18);c.stroke();c.restore()}
  c.fillStyle='#0008';zRR(c,10,LH-96,LW-20,86,12);c.fill();zTxt(c,'Round '+Math.min(3,rd+1)+' of 3 · Dart '+Math.min(3,dn+1),LW/2,LH-80,12,'#ffd24a');zTxt(c,'You '+my+'   ·   '+(ZGAMES.darts.host==='Mimi'?'Mimi':'AI')+' '+opT,LW/2,LH-58,17,'#fff');zTxt(c,msg,LW/2,LH-30,11,'#e8dcc0','center','700')};
 zLoop((dt,t)=>{if(fly){fly.t+=dt;if(fly.t>=.22){const s=score(fly.x,fly.y);darts.push({x:fly.x,y:fly.y});mine.push(s);my+=s;dn++;msg='Dart: '+s+(s===50?' BULL!':s>=40?' nice!':'');fly=null;
   if(dn===3){rd++;dn=0;const a=ai();opT+=a;msg='Round '+rd+': you '+mine.slice(-3).reduce((x,y)=>x+y,0)+', Mimi '+a;darts=[];if(rd===3){fin=1;setTimeout(()=>{const w=my>opT;done(w?2:my===opT?1:0,w?'You '+my+' to Mimi’s '+opT+'. Sharp throwing.':my===opT?'A tie at '+my+'. Stake back.':'Mimi takes it '+opT+' to '+my+'. Steady hands next time.')},900)}}}}
  draw(t)})};
/* ---- Shell game ---- */
ZGF.shell=(b,stake,done)=>{const LW=300,LH=300,{cv,c,pt}=zCanvas(b,LW,LH),tier=zTier(stake),X=[60,150,240],Y=170,swaps=7+tier*2,dur=Math.max(.22,.55-.1*tier);
 const slot=[0,1,2],ball=Math.floor(Math.random()*3);let ph='show',t=0,sw=null,n=0,pick=-1,cupLift=[0,0,0],msg='Watch the ball…',fin=0;
 const cx=i=>X[slot[i]];const pos=[0,1,2].map(i=>({x:X[i],y:Y}));
 cv.onpointerdown=e=>{if(ph!=='pick')return;e.preventDefault();const p=pt(e);let k=-1;for(let i=0;i<3;i++)if(Math.abs(p[0]-pos[i].x)<42&&p[1]>Y-90&&p[1]<Y+50)k=i;if(k<0)return;pick=k;ph='reveal';t=0};
 const cup=(x,y,lift)=>{c.save();c.translate(x,y-lift);c.fillStyle='#0004';c.beginPath();c.ellipse(0,38+lift,28,7,0,0,7);c.fill();const g=c.createLinearGradient(-28,0,28,0);g.addColorStop(0,'#a82431');g.addColorStop(.5,'#e8505e');g.addColorStop(1,'#8a1c28');c.fillStyle=g;c.beginPath();c.moveTo(-20,-42);c.lineTo(20,-42);c.lineTo(28,36);c.lineTo(-28,36);c.closePath();c.fill();c.fillStyle='#fff3';c.fillRect(-20,-30,40,3);c.fillStyle='#0003';c.beginPath();c.ellipse(0,-42,20,5,0,0,7);c.fill();c.restore()};
 zLoop(dt=>{t+=dt;c.fillStyle='#2a1a33';c.fillRect(0,0,LW,LH);const g=c.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#3b2347');g.addColorStop(1,'#1a0f22');c.fillStyle=g;c.fillRect(0,0,LW,LH);c.fillStyle='#5a3322';zRR(c,10,Y+36,LW-20,70,10);c.fill();c.fillStyle='#7a4a30';c.fillRect(14,Y+40,LW-28,6);
  if(ph==='show'){if(t>1.3){ph='shuffle';t=0}}
  if(ph==='shuffle'){if(!sw){if(n>=swaps){ph='pick';msg='Which cup hides the ball?'}else{let a=Math.floor(Math.random()*3),bb=(a+1+Math.floor(Math.random()*2))%3;sw={a,b:bb,t:0};n++}}
   if(sw){sw.t+=dt/dur;const k=Math.min(1,sw.t),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const ia=slot.indexOf(sw.a),ib=slot.indexOf(sw.b);pos[ia].x=X[sw.a]+(X[sw.b]-X[sw.a])*e;pos[ia].y=Y+Math.sin(e*Math.PI)*-22;pos[ib].x=X[sw.b]+(X[sw.a]-X[sw.b])*e;pos[ib].y=Y+Math.sin(e*Math.PI)*22;if(k>=1){const tmp=slot[ia];slot[ia]=slot[ib];slot[ib]=tmp;pos[ia].x=X[slot[ia]];pos[ia].y=Y;pos[ib].x=X[slot[ib]];pos[ib].y=Y;sw=null}}}
  if(ph==='reveal'&&t>1.1&&!fin){fin=1;const ok=pick===ball;done(ok?2.7:0,ok?'You tracked it. Slick Eddie scowls.':'Wrong cup. Eddie pockets your stake with a grin.')}
  const ballCup=ball;
  [0,1,2].forEach(i=>{let lift=0;if(ph==='show'&&i===ball)lift=Math.min(50,t*140,(1.3-t)*140+0);if(ph==='reveal'&&(i===pick||i===ball))lift=Math.min(54,t*160);if(ph==='show'&&i===ball)lift=Math.max(0,Math.min(50,t<1?t*150:(1.3-t)*160));
   if((ph==='show'&&i===ball&&lift>6)||(ph==='reveal'&&i===ball&&lift>6)){c.fillStyle='#f5ebd0';c.beginPath();c.arc(pos[i].x,Y+30,10,0,7);c.fill();c.fillStyle='#fff8';c.beginPath();c.arc(pos[i].x-3,Y+26,3,0,7);c.fill()}cup(pos[i].x,pos[i].y,lift)});
  zTxt(c,msg,LW/2,26,14,'#ffd24a');if(ph==='reveal')zTxt(c,pick===ball?'✔ Nailed it':'✘ It was under cup '+(ball+1),LW/2,LH-26,14,pick===ball?'#7be39a':'#ff8a92')})};
/* ---- High striker ---- */
ZGF.bell=(b,stake,done)=>{const LW=240,LH=460,{cv,c}=zCanvas(b,LW,LH),tier=zTier(stake),sp=3.1+tier*.45;let ph='meter',t=0,h=0,v=0,fin=0,msg='Tap SWING at the peak';
 const val=()=>.5+.5*Math.sin(t*sp-Math.PI/2);const go=()=>{if(ph!=='meter')return;v=val();ph='rise';t=0};
 cv.onpointerdown=e=>{e.preventDefault();go()};b.append(zB('🔨 SWING',go,1));const key=e=>{if(e.code==='Space'){e.preventDefault();go()}};addEventListener('keydown',key);const st0=ZG.stop;
 const mult=x=>x>=.985?5:x>=.9?1.6:x>=.75?.8:x>=.55?.3:0;
 zLoop(dt=>{t+=dt;c.fillStyle='#1b0f2a';c.fillRect(0,0,LW,LH);const g=c.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#3a1d5e');g.addColorStop(1,'#140a22');c.fillStyle=g;c.fillRect(0,0,LW,LH);
  const TX=80,T0=390,T1=70;c.fillStyle='#5a1414';zRR(c,TX-9,T1-8,18,T0-T1+14,6);c.fill();c.fillStyle='#e3b23c';[0,.2,.4,.6,.75,.9,1].forEach((p,i)=>{const y=T0-p*(T0-T1);c.fillRect(TX-14,y-1,28,3);zTxt(c,['','','','','','',''][i],TX+26,y,9,'#fff')});
  [[.985,'BELL','#ffd24a'],[.9,'5x','#e8e0cf'],[.75,'','']].forEach(()=>{});zTxt(c,'🔔',TX,T1-20+(ph==='done'&&v>=.985?Math.sin(t*40)*3:0),28);
  const ry=T0-(ph==='rise'||ph==='done'?Math.min(1,t/.8)*(2-Math.min(1,t/.8))*v:0)*(T0-T1);c.fillStyle='#e8505e';c.beginPath();c.arc(TX,ry,10,0,7);c.fill();c.fillStyle='#fff6';c.beginPath();c.arc(TX-3,ry-3,3,0,7);c.fill();
  c.fillStyle='#ffffff14';zRR(c,150,T1-8,26,T0-T1+14,10);c.fill();const mv=ph==='meter'?val():v,my2=T0-mv*(T0-T1);const gr=c.createLinearGradient(0,T1,0,T0);gr.addColorStop(0,'#ff4f6a');gr.addColorStop(.15,'#ffd24a');gr.addColorStop(.5,'#7be39a');gr.addColorStop(1,'#2f8f6f');c.fillStyle=gr;zRR(c,153,my2,20,T0-my2+2,8);c.fill();c.fillStyle='#fff';c.fillRect(145,my2-2,36,4);
  [['5x',.985],['1.6x',.9],['0.8x',.75],['0.3x',.55]].forEach(m=>{const y=T0-m[1]*(T0-T1);c.fillStyle='#fff4';c.fillRect(176,y,8,1);zTxt(c,m[0],205,y,10,'#e8dcc0','center','700')});
  if(ph==='rise'&&t>.85){ph='done';t=0;msg=v>=.985?'DING! Bell!':v>=.9?'Just short':v>=.75?'Decent swing':v>=.55?'Weak swing':'Barely a tap'}
  if(ph==='done'&&t>1.3&&!fin){fin=1;removeEventListener('keydown',key);const m=mult(v);done(m,msg+'. Hit '+Math.round(v*100)+'%.')}
  zTxt(c,msg,LW/2,LH-22,13,'#ffd24a')});
 const _s=ZG.stop;ZG.stop=()=>{removeEventListener('keydown',key);_s()}};
/* ---- Chip tower ---- */
ZGF.tower=(b,stake,done)=>{const LW=300,LH=460,{cv,c}=zCanvas(b,LW,LH),CH=22,cols=['#c8202d','#1b5fb8','#1b7a35','#222','#e3b23c','#7b4bb3'],M=l=>Math.round(Math.pow(1.25,l)*100)/100,MAXL=12;
 let st=[{x:75,w:150,y:0}],cur={x:20,w:150,d:1,y:1},lv=0,cam=0,fall=[],over=0,fin=0,flash=0,sp=130;const base=LH-70;
 const drop=()=>{if(over||fin)return;const top=st[st.length-1],a=Math.max(cur.x,top.x),e=Math.min(cur.x+cur.w,top.x+top.w),ov=e-a;if(ov<5){fall.push({x:cur.x,w:cur.w,y:cur.y,vy:0,col:(lv+1)%6});over=1;cur=null;return}
  const perfect=Math.abs(cur.x-top.x)<4;const nx=perfect?top.x:a,nw=perfect?top.w:ov;if(!perfect){if(cur.x<top.x)fall.push({x:cur.x,w:top.x-cur.x,y:st.length,vy:0,col:(lv+1)%6,l:1});else fall.push({x:top.x+top.w,w:cur.x+cur.w-top.x-top.w,y:st.length,vy:0,col:(lv+1)%6,l:1})}else flash=.5;
  st.push({x:nx,w:nw,y:st.length});lv++;sp=130+lv*12;if(lv>=MAXL){fin=1;cur=null;setTimeout(()=>done(M(MAXL),'Twelve chips high. Mr. Monocle tips his hat.'),500);return}cur={x:nx<20?20:20,w:nw,d:1,y:st.length+1}};
 cv.onpointerdown=e=>{e.preventDefault();drop()};const key=e=>{if(e.code==='Space'){e.preventDefault();drop()}};addEventListener('keydown',key);
 const cash=zB('Cash out',()=>{if(lv<1||over||fin)return;fin=1;done(M(lv),'You walked away at '+lv+' high with '+M(lv)+'x.')},0,'background:#2f8f6f;color:#fff');b.append(cash);
 zLoop((dt,tm)=>{if(cur){cur.x+=cur.d*sp*dt;if(cur.x<8){cur.x=8;cur.d=1}if(cur.x+cur.w>LW-8){cur.x=LW-8-cur.w;cur.d=-1}}
  const tgt=Math.max(0,(st.length-6))*CH;cam+=(tgt-cam)*Math.min(1,dt*5);flash=Math.max(0,flash-dt);
  c.fillStyle='#1a0f22';c.fillRect(0,0,LW,LH);const g=c.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#2a1a40');g.addColorStop(1,'#0e0816');c.fillStyle=g;c.fillRect(0,0,LW,LH);c.fillStyle='#3a2450';c.fillRect(0,base+CH,LW,LH);
  const Y=y=>base-y*CH+cam,chip=(x,w,y,col)=>{c.fillStyle='#0005';c.fillRect(x+2,y+3,w,CH-2);c.fillStyle=col;zRR(c,x,y,w,CH-2,6);c.fill();c.fillStyle='#fff7';for(let i=x+6;i<x+w-6;i+=12)c.fillRect(i,y+2,6,3);c.strokeStyle='#ffffff55';c.lineWidth=1;zRR(c,x,y,w,CH-2,6);c.stroke()};
  st.forEach((s,i)=>chip(s.x,s.w,Y(s.y),cols[i%6]));if(cur)chip(cur.x,cur.w,Y(cur.y),cols[(lv+1)%6]);
  fall.forEach(f=>{f.vy+=900*dt;f.y-=f.vy*dt/CH;chip(f.x,f.w,Y(f.y),cols[f.col])});fall=fall.filter(f=>Y(f.y)<LH+40);
  if(flash>0)zTxt(c,'PERFECT',LW/2,60,22,'rgba(255,226,138,'+Math.min(1,flash*3)+')');
  c.fillStyle='#0008';zRR(c,10,8,LW-20,40,10);c.fill();zTxt(c,'Level '+lv+' of '+MAXL,60,28,13,'#fff');zTxt(c,M(lv)+'x  ·  '+ZMT(stake*M(lv)),LW-86,28,15,'#ffd24a');
  if(over&&!fin&&!fall.length&&!over.d){over={d:1};fin=1;removeEventListener('keydown',key);setTimeout(()=>done(0,'The tower topples at level '+lv+'. Everything goes with it.'),400)}
  cash.style.opacity=lv>=1&&!over&&!fin?1:.35});
 {const _s=ZG.stop;ZG.stop=()=>{removeEventListener('keydown',key);_s()}}};
/* ---- Arm wrestling ---- */
ZGF.arm=(b,stake,done)=>{const LW=320,LH=240,{cv,c}=zCanvas(b,LW,LH),tier=zTier(stake),S=.1+.035*tier;
 let p=.5,sta=1,tm=0,sur=0,warn=0,nextS=2.5+Math.random()*1.5,pushing=0,tapAt=-9,brace=0,fin=0,msg='Mash PUSH. Brace when SURGE flashes.';
 const push=()=>{if(fin)return;p+=sta>.08?.045:.015;sta=Math.max(0,sta-.075);tapAt=tm};
 const row=document.createElement('div');row.style.cssText='display:flex;gap:10px;width:100%;max-width:380px';const bb=zB('🛡 BRACE',()=>{},0,'flex:1;background:#1b5fb8;color:#fff;padding:26px 6px;touch-action:none'),pb=zB('💪 PUSH',()=>{},1,'flex:1.4;padding:26px 6px;touch-action:none');row.append(bb,pb);b.append(row);
 pb.onpointerdown=e=>{e.preventDefault();push()};bb.onpointerdown=e=>{e.preventDefault();brace=1};bb.onpointerup=bb.onpointerleave=bb.onpointercancel=()=>{brace=0};
 const kd=e=>{if(e.repeat)return;if(e.code==='Space'){e.preventDefault();push()}if(e.code==='ShiftLeft'||e.code==='KeyB')brace=1},ku=e=>{if(e.code==='ShiftLeft'||e.code==='KeyB')brace=0};addEventListener('keydown',kd);addEventListener('keyup',ku);
 zLoop(dt=>{tm+=dt;if(!fin){nextS-=dt;if(nextS<=0&&!warn&&!sur){warn=.7}if(warn>0){warn-=dt;if(warn<=0){sur=1;nextS=3+Math.random()*1.5}}if(sur>0&&sur<2.2)sur+=dt;
   if(sur>=1.9)sur=0;let force=S*(1+.4*Math.sin(tm*3));if(sur>0)force*=3.3;if(brace){force*=sur>0?.18:.7;sta=Math.max(0,sta-.24*dt)}else if(tm-tapAt>.25)sta=Math.min(1,sta+.22*dt);
   p-=force*dt;if(p>=1||p<=0||tm>28){fin=1;removeEventListener('keydown',kd);removeEventListener('keyup',ku);const w=p>=1||(tm>28&&p>.5);setTimeout(()=>done(w?2:0,w?'You slam it down. Pete shakes out his wrist.':'Pete pins you. Time to brace earlier.'),700)}}
  c.fillStyle='#1b1008';c.fillRect(0,0,LW,LH);const g=c.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#3a2412');g.addColorStop(1,'#1b1008');c.fillStyle=g;c.fillRect(0,0,LW,LH);c.fillStyle='#6b4524';zRR(c,20,150,LW-40,50,10);c.fill();c.fillStyle='#8a5a30';c.fillRect(24,154,LW-48,8);
  const ang=(p-.5)*1.5,cx=LW/2,cy=150;c.save();c.lineCap='round';c.strokeStyle='#e0a878';c.lineWidth=26;c.beginPath();c.moveTo(48,176);c.lineTo(cx+Math.sin(ang)*8-4,cy-18+ang*-30);c.stroke();c.strokeStyle='#d98a8a';c.beginPath();c.moveTo(LW-48,176);c.lineTo(cx+Math.sin(ang)*8+4,cy-18+ang*-30);c.stroke();c.fillStyle='#fff';c.restore();
  twTextSafe(c,'😤',48,120);twTextSafe(c,'😎',LW-48,120);zTxt(c,'You',48,214,11,'#e8dcc0');zTxt(c,'Pete',LW-48,214,11,'#e8dcc0');
  c.fillStyle='#ffffff18';zRR(c,20,16,LW-40,16,8);c.fill();c.fillStyle=p>.5?'#7be39a':'#ff8a92';zRR(c,20,16,(LW-40)*Math.max(.02,p),16,8);c.fill();zTxt(c,'win',LW-34,24,9,'#fff8');zTxt(c,'lose',34,24,9,'#fff8');
  c.fillStyle='#ffffff18';zRR(c,20,42,LW-40,8,4);c.fill();c.fillStyle=sta>.3?'#e3b23c':'#ff4f6a';zRR(c,20,42,(LW-40)*sta,8,4);c.fill();zTxt(c,'stamina',LW/2,58,9,'#fff8');
  if(warn>0)zTxt(c,'⚠ SURGE! BRACE!',LW/2,86,22,'rgba(255,90,100,'+(.6+.4*Math.sin(tm*30))+')');else if(sur>0)zTxt(c,brace?'Holding firm':'Hold on…',LW/2,86,16,brace?'#7be39a':'#ff8a92');else zTxt(c,msg,LW/2,86,12,'#e8dcc0','center','700')});
 const _s=ZG.stop;ZG.stop=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);_s()}};
function twTextSafe(c,t,x,y){c.font='34px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
