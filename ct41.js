/* ---------- v41: the Grand Tour. Menu, games, then Poker Town, shown on the real screens ---------- */
const GT={on:0,i:0,raf:0,tok:0,mv:null};
const gtSleep=ms=>new Promise(r=>setTimeout(r,ms));
const gtWR=(x,y,w,h)=>{const r=$('twcv').getBoundingClientRect(),k=TW.S*TT;return{left:r.left+TW.ox+x*k,top:r.top+TW.oy+y*k,width:w*k,height:h*k}};
const gtPoi=id=>(typeof TW_POI!=='undefined'?TW_POI:[]).find(p=>p.id===id);
function gtTown(){try{if(!TW.open)menuTab('town');else{const tp=$('twpanel');if(tp)tp.style.display='none'}if(TW.sc!=='town')twScene('town');TW.zt=0;TW.z=Math.min(TW.z||0,.2)}catch(e){}}
const gtGames=()=>'<div class="gtg2"><b>Poker, your way</b><span>Hold’em · Omaha · Courchevel · Stud · Razz · Draw · Short-Deck · Irish · Big O · H.O.R.S.E. · Dealer’s Choice</span></div><div class="gtg2"><b>Arcade, hidden in the towns</b><div class="gtar"><i>🏒<small>Shuffleboard</small></i><i>🎯<small>Darts</small></i><i>🥤<small>Shell Game</small></i><i>🔔<small>High Striker</small></i><i>🪙<small>Chip Tower</small></i><i>💪<small>Arm Wrestling</small></i></div></div>';
const GTS=[
 {e:'🎰',t:'Welcome to Poker Pound',p:'A one-minute look at the games, the menu, then a walk around Poker Town. Skip any time, and replay it later from ⚙ Settings.',pre:()=>{try{menuTab('play')}catch(e){}}},
 {sel:'#hero',t:'Play now',p:'One tap and you are at a Hold’em table with friendly bots. The fastest way into a game, and the chips are free.'},
 {sel:'#campcard',t:'The Campaign',p:'Beat characters stage by stage. Each stage is a different poker variant, and clearing them opens roads to new towns.'},
 {e:'🃏',t:'So many games',p:'Pick a variant at any table. The arcade games are hidden around the towns, and every one is a wager.',x:gtGames},
 {pre:()=>{try{menuTab('weekly')}catch(e){}},sel:'#wkrow',t:'Weekly Showdown',p:'A free tournament everyone plays any time this week. Top finishers win prizes. The Community feed and leaderboards live here too.'},
 {pre:()=>{try{menuTab('coll')}catch(e){}},sel:'#shoplist .cxhero',t:'Collection',p:'Felts, card backs, chips and frames. Earn them by playing, exploring and winning, and try any of them on first.',scroll:false,after:()=>{try{menuTab('play')}catch(e){}}},
 {pre:gtTown,nodim:1,e:'🏘',t:'Poker Town',p:'This is the walkable side of the game. Buildings are tables, tournaments and shops. People are real characters with their own stories.',wait:700},
 {nodim:1,pass:1,t:'Tap to walk',p:'Tap the glowing spot, or anywhere on the ground, and your character walks there. Try it!',world:()=>{const p=gtPoi('casino')||(TW_POI&&TW_POI[0]);return p?gtWR(p.dx-1.3,p.dy-1.3,2.6,2.6):null},move:1,round:1},
 {nodim:1,t:'Every door is a game',p:'Tap a building and you walk to its door. The Casino has quick tables, the Tournament Hall runs Sit & Gos and the Weekly Showdown, and the Lodge, Shop and your Home each do something different.',world:()=>{const p=gtPoi('casino');return p?gtWR(p.x-.3,p.y-1.2,p.w+.6,p.h+1.6):null},skip:()=>!gtPoi('casino')},
 {nodim:1,t:'Say hello',p:'Tap anyone to chat. The more you talk, the more the regulars open up, and the main story runs through them.',world:()=>{const n=GT.npc;return n?gtWR(n.x-1,n.y-1.6,2,2.4):null},pre:()=>{try{gtTown();const ns=TW.npcs||[],c=ns.filter(n=>!TW_POI.some(p=>n.x>p.x-.5&&n.x<p.x+p.w+.5&&n.y>p.y-.5&&n.y<p.y+p.h+.5))[0]||ns[0];GT.npc=c;if(c)TW.bub={who:c,text:twLine(c),until:TW.clock+6}}catch(e){}},skip:()=>!(TW.npcs&&TW.npcs.length)},
 {nodim:1,sel:'#twmap',t:'The world map',p:'Roads lead to Neon Bay, Port Meridian, Carnival Row, Sovereign City and a secret swamp. Clear campaign stages to unlock each road.',scroll:false},
 {nodim:1,e:'🎉',t:'You are ready',p:'Explore, play, collect. Poker Town is yours.',fin:1}];
{const st=document.createElement('style');st.textContent=`
#gt{position:fixed;inset:0;z-index:95;display:none;pointer-events:none;font-family:inherit}
#gt .gtb{position:absolute;inset:0;pointer-events:auto;background:rgba(4,12,9,.78)}#gt.nodim .gtb{background:transparent}#gt.pass .gtb{pointer-events:none}
#gt .gth{position:absolute;border-radius:16px;pointer-events:none;box-shadow:0 0 0 9999px rgba(4,12,9,.78),0 0 0 3px var(--gold,#e3b23c),0 0 24px 6px #e3b23c88;transition:left .32s,top .32s,width .32s,height .32s,opacity .2s;opacity:0}#gt.nodim .gth{box-shadow:0 0 0 3px var(--gold,#e3b23c),0 0 0 9999px rgba(4,12,9,.55),0 0 24px 6px #e3b23c99}#gt.pass .gth{box-shadow:0 0 0 3px var(--gold,#e3b23c),0 0 26px 8px #e3b23c99;animation:gtbeat 1.2s ease-in-out infinite}
@keyframes gtbeat{50%{box-shadow:0 0 0 6px #e3b23c99,0 0 34px 12px #e3b23c66}}
#gt .gtc{position:absolute;left:12px;right:12px;margin:0 auto;max-width:480px;display:flex;flex-direction:column;max-height:calc(100vh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));pointer-events:auto;background:linear-gradient(180deg,#17382d,#0f2620);border:1px solid #ffffff2a;border-radius:18px;padding:14px 16px 12px;box-shadow:0 12px 36px #000c;color:var(--cream,#f5ebd0);text-align:left}
#gt .gtc.top{top:calc(12px + env(safe-area-inset-top,0px));max-height:min(62vh,calc(100vh - 24px - env(safe-area-inset-top,0px)));max-height:min(62dvh,calc(100dvh - 24px - env(safe-area-inset-top,0px)))}#gt .gtc.bot{bottom:calc(12px + env(safe-area-inset-bottom,0px));max-height:min(62vh,calc(100vh - 24px - env(safe-area-inset-bottom,0px)));max-height:min(62dvh,calc(100dvh - 24px - env(safe-area-inset-bottom,0px)))}#gt .gtc.mid{top:50%;transform:translateY(-50%)}#gt .gtsc{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}#gt .gtc>.gtk,#gt .gtc>.gtbar,#gt .gtc>.gtn{flex:0 0 auto}
#gt .gtk{font-size:13px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--gold,#e3b23c);display:flex;justify-content:space-between;align-items:center}#gt .gtk button{background:none;color:var(--cream,#f5ebd0);opacity:.85;font-size:12.5px;font-weight:600;text-transform:none;letter-spacing:0;padding:8px 4px;min-height:36px}
#gt h3{margin:2px 0 6px;font-size:23px;line-height:1.2}#gt p{margin:0;font-size:17.5px;line-height:1.5;opacity:.97}
#gt .gtem{font-size:34px;line-height:1;margin:4px 0}
#gt .gtx{margin-top:9px;display:flex;flex-direction:column;gap:8px}.gtg2{background:#0006;border-radius:12px;padding:9px 11px}.gtg2 b{display:block;font-size:15px;color:var(--gold,#e3b23c);margin-bottom:3px}.gtg2 span{font-size:15px;line-height:1.5;opacity:.95}
.gtar{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gtar i{font-style:normal;font-size:24px;text-align:center;background:#ffffff0d;border-radius:10px;padding:6px 2px}.gtar small{display:block;font-size:12.5px;opacity:.9;line-height:1.2;margin-top:2px}
#gt .gtn{display:flex;gap:8px;align-items:center;margin-top:11px}#gt .gtn .gtd{flex:1;font-size:13.5px;opacity:.75}
#gt .gtn button{min-height:50px;padding:0 20px;border-radius:12px;font-weight:800;font-size:17px}#gt .gtg{background:var(--gold,#e3b23c);color:#111}#gt .gtp{background:#ffffff1c;color:var(--cream,#f5ebd0)}
#gt .gtok{color:#8fe3a8;font-weight:800;font-size:13px;margin-top:6px;display:none}
#gt .gtbar{height:4px;background:#0006;border-radius:9px;margin-top:10px;overflow:hidden}#gt .gtbar i{display:block;height:100%;background:var(--gold,#e3b23c);transition:width .3s}
@media(prefers-reduced-motion:reduce){#gt .gth{transition:none;animation:none!important}}
`;document.head.append(st);
 const d=document.createElement('div');d.id='gt';d.setAttribute('role','dialog');d.setAttribute('aria-label','Guided tour');
 d.innerHTML='<div class="gtb"></div><div class="gth"></div><div class="gtc mid"><div class="gtk"><span id="gtn1"></span><button id="gtskip">Skip tour</button></div><div class="gtsc" id="gtsc"><div class="gtem" id="gtem"></div><h3 id="gth3"></h3><p id="gtp"></p><div class="gtx" id="gtx"></div><div class="gtok" id="gtok">✓ Nice!</div></div><div class="gtbar"><i id="gtpr"></i></div><div class="gtn"><button class="gtp" id="gtback">Back</button><span class="gtd" id="gtd"></span><button class="gtg" id="gtnext">Next</button></div></div>';document.body.append(d)}
function gtPlace(r,s){const g=$('gt'),h=g.querySelector('.gth'),c=g.querySelector('.gtc'),H=innerHeight;
 g.classList.toggle('nodim',!!s.nodim);g.classList.toggle('pass',!!s.pass);
 if(r){const pad=s.world?0:6;h.style.left=(r.left-pad)+'px';h.style.top=(r.top-pad)+'px';h.style.width=(r.width+pad*2)+'px';h.style.height=(r.height+pad*2)+'px';h.style.opacity=1;
  const cy=r.top+r.height/2;c.className='gtc '+(cy>H*.5?'top':'bot')}
 else{h.style.opacity=0;c.className='gtc '+(s.nodim?'top':'mid')}}
function gtLoop(s,tok){cancelAnimationFrame(GT.raf);const tick=()=>{if(!GT.on||GT.tok!==tok)return;
  if(s.world){const r=s.world();if(r)gtPlace(r,s)}
  if(s.move&&GT.mv){const d=Math.hypot(TW.px-GT.mv[0],TW.py-GT.mv[1]);if(d>1.6&&!GT.did){GT.did=1;$('gtok').style.display='block';const nb=$('gtnext');nb.textContent='Next';setTimeout(()=>{if(GT.on&&GT.tok===tok)gtGo(GT.i+1)},1400)}}
  GT.raf=requestAnimationFrame(tick)};if(s.world||s.move)GT.raf=requestAnimationFrame(tick)}
async function gtShow(i,dir){const tok=++GT.tok;if(i>=GTS.length)return gtEnd(true);if(i<0)i=0;
 let s=GTS[i];if(s.skip&&s.skip()){return gtShow(i+(dir||1),dir)}
 GT.i=i;GT.did=0;GT.mv=null;if(s.pre){try{s.pre()}catch(e){}}
 await gtSleep(s.wait||360);if(GT.tok!==tok)return;
 let r=null;
 if(s.sel){const e=document.querySelector(s.sel);if(e){if(s.scroll!==false)try{e.scrollIntoView({block:'center'})}catch(x){}await gtSleep(240);if(GT.tok!==tok)return;const b=e.getBoundingClientRect();if(b.width>0&&b.height>0)r=b}}
 else if(s.world)r=s.world();
 if(s.move)GT.mv=[TW.px,TW.py];
 $('gtem').textContent=s.e||'';$('gtem').style.display=s.e?'block':'none';
 try{$('gtsc').scrollTop=0}catch(e){}$('gth3').textContent=s.t;$('gtp').textContent=s.p;const x=$('gtx');x.innerHTML=s.x?s.x():'';x.style.display=s.x?'flex':'none';
 $('gtok').style.display='none';$('gtn1').textContent='Step '+(i+1)+' of '+GTS.length;$('gtpr').style.width=Math.round((i+1)/GTS.length*100)+'%';
 $('gtback').style.visibility=i>0?'visible':'hidden';$('gtd').textContent=s.move?'(or tap Next)':'';
 const nb=$('gtnext');nb.textContent=s.fin?'Start exploring':i===0?'Show me':'Next';
 const sk=$('gtskip');sk.style.display=s.fin?'none':'';
 gtPlace(r,s);gtLoop(s,tok);
 try{nb.focus({preventScroll:true})}catch(e){}}
function gtGo(i){const was=GTS[GT.i];if(was&&was.after&&i>GT.i){try{was.after()}catch(e){}}gtShow(i,i>GT.i?1:-1)}
function gtEnd(done){if(!GT.on)return;GT.on=0;GT.tok++;cancelAnimationFrame(GT.raf);$('gt').style.display='none';
 try{SEEN.tour=1;SEEN.tourPending=0;saveSeen()}catch(e){}
 try{if(TW.open&&TW.sc==='town'){TW.zt=.85}}catch(e){}
 try{if(!done)toast('Tour skipped. Replay it any time from ⚙ Settings.');else if(PROG){PROG.tourDone=1;saveProg(false)}}catch(e){}}
function startTour(){if(GT.on)return;if(typeof MP!=='undefined'&&MP&&!MP.local){try{toast('Leave this table first, then start the tour')}catch(e){}return}
 try{if(MP&&MP.local){/* a practice table is open: leave it first */}}catch(e){}
 try{$('welcome').style.display='none'}catch(e){}
 try{const t=$('tpanel');if(t&&t.style.display==='flex')t.style.display='none'}catch(e){}
 GT.on=1;$('gt').style.display='block';gtShow(0,1)}
{const g=$('gt');$('gtnext').onclick=()=>{const s=GTS[GT.i];if(s.fin){gtEnd(true);return}gtGo(GT.i+1)};$('gtback').onclick=()=>gtGo(GT.i-1);$('gtskip').onclick=()=>gtEnd(false);
 addEventListener('keydown',e=>{if(!GT.on)return;if(e.key==='Escape')gtEnd(false);else if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();$('gtnext').click()}else if(e.key==='ArrowLeft')$('gtback').click()})}
/* the end of the tour: choose where to go next */
{const _e=gtEnd;gtEnd=function(done){const fin=GT.on&&done;_e.apply(this,arguments);if(fin){try{setTimeout(()=>{if(TW.open)toast('🎉 Welcome to Poker Pound. Walk anywhere and tap things to explore')},400)}catch(e){}}}}
/* the welcome screen now starts with a choice */
{const w=$('welcome'),box=w.querySelector('.abox');
 const st=document.createElement('style');st.textContent=`#welcome .wch{display:none;flex-direction:column;gap:10px;width:100%;align-items:center}#welcome .abox.choosing .wch{display:flex}#welcome .abox.choosing>:not(.wch):not(.logo){display:none!important}
#welcome .wch .wp{max-width:330px}#welcome .wch button{width:100%;max-width:330px;min-height:52px;font-size:16px;font-weight:800;border-radius:14px}#welcome .wch .wt1{background:var(--gold);color:#111}#welcome .wch .wt2{background:#ffffff1c;color:var(--cream)}#welcome .wch .wt3{background:none;color:var(--cream);opacity:.8;font-size:14px;min-height:44px;font-weight:600}
#welcome .wfe{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;font-size:24px}`;document.head.append(st);
 const ch=document.createElement('div');ch.className='wch';
 ch.innerHTML='<div class="wh">Welcome! 👋</div><div class="wfe"><span>🃏</span><span>🏘</span><span>🎯</span><span>🏆</span><span>🎨</span></div><div class="wp">Poker tables, tournaments, mini-games and a whole town to explore. How would you like to start?</div><button class="wt1" id="wtour">🧭 Show me around (1 min)</button><button class="wt2" id="wlearn">🃏 New to poker? Teach me first</button><button class="wt3" id="wskip">Skip, I’ll figure it out</button>';
 box.querySelector('.logo').after(ch);box.classList.add('choosing');
 $('wtour').onclick=()=>{SEEN.welcome=1;saveSeen();box.classList.remove('choosing');startTour()};
 $('wlearn').onclick=()=>{box.classList.remove('choosing');SEEN.tourPending=1;saveSeen()};
 $('wskip').onclick=()=>{SEEN.welcome=1;SEEN.tour=1;saveSeen();w.style.display='none'};
 /* "I already know poker" still leads into the tour */
 $('wpro').onclick=()=>{SEEN.welcome=1;saveSeen();box.classList.remove('choosing');startTour()};
 /* after the practice hands, the tour picks up on the menu */
 setInterval(()=>{try{if(!SEEN.tourPending||GT.on)return;const m=$('menu');if(!m||getComputedStyle(m).display==='none'||(typeof MP!=='undefined'&&MP)||getComputedStyle($('welcome')).display!=='none'||TW.open)return;if(!SEEN.welcome)return;SEEN.tourPending=0;saveSeen();setTimeout(()=>{if(!GT.on&&!MP)startTour()},700)}catch(e){}},1500)}
/* replay from Settings */
{const b=document.createElement('button');b.id='tourb';b.textContent='🧭 Take the guided tour';$('tutb').before(b);
 b.onclick=()=>{if(MP&&!MP.local){toast('Leave this table first, then take the tour');return}if(MP&&MP.local){try{exitTable()}catch(e){}}try{TW.open&&hideTown()}catch(e){}const t=$('tpanel');if(t)t.style.display='none';setTimeout(startTour,250)}}
/* the story intro waits until the tour is over */
{const _sc=storyCheck;storyCheck=function(){if(GT.on)return;return _sc.apply(this,arguments)}}
