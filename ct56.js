/* ---------- v56: Pip & Pop Help Desk. Their own vaudeville look (playbill card, marquee, ink outlines) and real help for the screen you are on ---------- */
const PHX={seen:{},ctx:null,open:0,shown:0,nt:0,tm:0};
try{PHX.seen=JSON.parse(localStorage.getItem('pp_phx')||'{}')||{}}catch(e){}
const phxSave=()=>{try{localStorage.setItem('pp_phx',JSON.stringify(PHX.seen))}catch(e){}};
const phxVis=id=>{const e=$(id);return !!e&&getComputedStyle(e).display!=='none'};
function phxCtx(){try{if(typeof MP!=='undefined'&&MP)return 'table';if(typeof TW!=='undefined'&&TW.open)return 'world';if(phxVis('shoppanel'))return 'coll';if(phxVis('progpanel'))return 'prof';if(phxVis('lbpanel'))return 'weekly';let t='play';try{t=sessionStorage.getItem('pp_tab')||'play'}catch(e){}return ['play','town','weekly'].indexOf(t)<0?'play':t}catch(e){return 'play'}}
const PHX_H={
 play:{t:'The Menu',p:'Everything starts here. Pick one thing, any one thing!',o:'One. Not all of them. One.',tips:[
  {i:'▶️',h:'Play now',d:'One tap puts you at a Hold’em table with friendly bots. The chips are free.',sel:'#heroplay'},
  {i:'🏕️',h:'Campaign',d:'Beat characters stage by stage. Every win opens more of the world.',sel:'#campcard'},
  {i:'🎓',h:'New to poker?',d:'A two-minute guided practice hand. No pressure.',sel:'#learnb'},
  {i:'🧩',h:'Your own table',d:'Pick a game and seats, press Create table, then share the link with friends.',sel:'#create'}]},
 town:{t:'Towns',p:'Doors, streets, regulars! It is a whole town!',o:'Mostly it is a menu with a hat on.',tips:[
  {i:'🏘️',h:'Poker Town',d:'Walk around. Each building is a table, a tournament or a shop. Press Enter to go in.',sel:'#twenter'},
  {i:'🔒',h:'More towns',d:'Neon Bay and beyond unlock as you clear campaign stages. Locked ones tell you what to do.',sel:'#townlist'},
  {i:'🗺️',h:'World map',d:'Shows every road between the towns.',sel:'#wmapbtn'}]},
 weekly:{t:'Weekly',p:'A fresh showdown every week. Free to enter!',o:'Free is the best price. Remember that.',tips:[
  {i:'🏁',h:'Weekly Showdown',d:'A free tournament anyone can play any time this week. Top finishers win prizes.',sel:'#wkrow'},
  {i:'🏅',h:'Leaderboards',d:'See how you rank against other players.',sel:'#blb'}]},
 coll:{t:'Collection',p:'Ooh, shiny! Look but don’t lick!',o:'He licked the last one.',tips:[
  {i:'🎨',h:'Felts, backs, chips and frames',d:'Earn them by playing and exploring. Tap one to try it on before you pick.',sel:'#shoplist'}]},
 prof:{t:'Your Progress',p:'Look how far you have come!',o:'It is a number. A good number.',tips:[
  {i:'🏆',h:'Levels and XP',d:'Play hands and finish stages to earn XP. Higher levels unlock bigger stakes.'}]},
 world:{t:'Walking the Town',p:'Tap anywhere and off we go!',o:'Mind the lamp post.',tips:[
  {i:'👆',h:'Walk',d:'Tap the ground and your character walks there. Tap a building to walk to its door.'},
  {i:'🚪',h:'Doors',d:'Walk up to a door and tap Enter. That is how you reach tables, tournaments and shops.'},
  {i:'💬',h:'Say hello',d:'Tap a person to chat. The regulars open up the more you talk.'},
  {i:'🗺️',h:'World map',d:'Roads to the other towns.',sel:'#twmap'},
  {i:'☰',h:'Back to the menu',d:'Takes you out of town and back to the main menu.',sel:'#twmenu'}]},
 table:{t:'At the Table',p:'Deep breath. You are doing great!',o:'He is not. But the bots are worse.',tips:[
  {i:'👆',h:'Your move',d:'Fold gives up the hand. Check passes when nobody has bet. Call matches the bet. Raise adds more.',sel:'#ctl',late:'Your buttons show up when it is your turn.'},
  {i:'🎚️',h:'How much to raise',d:'Drag the slider, or tap ⅓ ½ ¾ Pot or All-in.',sel:'#sl',late:'The raise slider shows up when it is your turn.'},
  {i:'🂡',h:'The pot and the shared cards',d:'The pot is what everyone is playing for. The shared cards in the middle belong to everyone.',sel:'#board'},
  {i:'⚡',h:'Act early',d:'Tap Check/Fold or Call any before your turn and it happens for you.',sel:'#pre',late:'These appear while you wait for your turn.'},
  {i:'📖',h:'What beats what',d:'Open the hand rankings any time.',act:()=>{try{$('rbtn').click()}catch(e){}},al:'Rankings'}]}
};
{const st=document.createElement('style');st.textContent=`
#pphb{position:fixed;right:8px;bottom:calc(76px + env(safe-area-inset-bottom,0px));width:50px;height:50px;border-radius:50%;background:#f7ecd2;border:3px solid #201428;box-shadow:3px 4px 0 #201428,0 8px 18px #0009;z-index:31;display:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#pphb.on{display:block;animation:phxbtn .7s cubic-bezier(.2,1.9,.4,1)}#pphb svg{width:36px;margin:3px auto 0;display:block;pointer-events:none}
#pphb::after{content:'?';position:absolute;right:-6px;top:-8px;width:22px;height:22px;border-radius:50%;background:#b3202e;color:#fff;border:2.5px solid #201428;font:900 13px/17px Georgia,serif;text-align:center}
#pphb.dot::before{content:'';position:absolute;left:-3px;top:-3px;width:14px;height:14px;border-radius:50%;background:#ffd25a;border:2.5px solid #201428;animation:phxpulse 1.4s ease-in-out infinite}
body.phxtbl #pphb{right:auto;left:8px;bottom:calc(var(--phxb,176px) + env(safe-area-inset-bottom,0px));width:44px;height:44px}body.phxtbl #pphb svg{width:31px}
@keyframes phxbtn{0%{transform:translateY(80px) scale(.6)}60%{transform:translateY(-10px) scale(1.08)}100%{transform:none}}
@keyframes phxpulse{50%{transform:scale(1.35)}}
.phx{position:fixed;left:10px;right:10px;bottom:calc(72px + env(safe-area-inset-bottom,0px));margin:0 auto;max-width:440px;max-height:calc(100vh - 130px - env(safe-area-inset-bottom,0px));overflow:auto;z-index:70;display:none;background:#f7ecd2;color:#201428;border:3px solid #201428;border-radius:20px;box-shadow:5px 6px 0 #201428,0 20px 44px #000b;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
.phx.on{display:block;animation:phxin .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes phxin{from{transform:translateY(70px) scale(.92);opacity:0}to{transform:none;opacity:1}}
.phx-m{height:16px;background:radial-gradient(circle,#ffd25a 0 3.2px,transparent 3.8px) 0 50%/18px 16px repeat-x,#b3202e;border-bottom:3px solid #201428;position:sticky;top:0;z-index:2}
.phx-st{display:flex;align-items:flex-end;gap:4px;padding:8px 10px 0;background:radial-gradient(ellipse 70% 100% at 50% 110%,#ffffffcc,transparent 70%)}
.phx-av{width:56px;flex:0 0 56px;margin-bottom:-3px;filter:drop-shadow(0 3px 0 #2014283a)}.phx-av svg{display:block;width:100%}
.phx.on .phx-av.a{animation:phxhop .8s .15s ease-in-out}.phx.on .phx-av.b{animation:phxhop .8s .32s ease-in-out}
@keyframes phxhop{0%,100%{transform:none}30%{transform:translateY(-24px) scaleY(1.08)}58%{transform:translateY(-6px)}80%{transform:scaleY(.88) translateY(2px)}}
.phx-hd{flex:1;text-align:center;padding-bottom:6px}.phx-hd small{display:block;font:800 10px system-ui;letter-spacing:.16em;color:#b3202e}.phx-hd h3{margin:1px 0 0;font:800 21px/1.1 Georgia,'Times New Roman',serif}
.phx-q{margin:8px 12px 0;display:flex;flex-direction:column;gap:4px;font:italic 600 13.5px/1.3 Georgia,serif}.phx-q span{display:block}.phx-q b{font:800 10px system-ui;letter-spacing:.1em;font-style:normal;color:#b3202e;margin-right:4px}.phx-q .o b{color:#2b4a8a}
.phx-l{margin:10px 10px 4px;display:flex;flex-direction:column;gap:7px}
.phx-r{display:flex;align-items:center;gap:9px;background:#fffaf0;border:2px solid #201428;border-radius:14px;padding:8px 9px;box-shadow:2px 3px 0 #201428}
.phx-r .i{font-size:23px;width:30px;text-align:center;flex:0 0 30px}.phx-r .t{flex:1;min-width:0}.phx-r b{display:block;font:800 14.5px/1.2 system-ui}.phx-r small{display:block;font:500 12.5px/1.35 system-ui;margin-top:2px;opacity:.9}
.phx-r button,.phx-f button{position:static;width:auto;margin:0;flex:0 0 auto;font:800 13px system-ui;min-height:40px;padding:0 13px;border-radius:999px;border:2px solid #201428;background:#201428;color:#f7ecd2;cursor:pointer}
.phx-f{display:flex;gap:8px;justify-content:space-between;padding:6px 10px 12px}.phx-f button.g{background:#ffd25a;color:#201428;box-shadow:2px 3px 0 #201428}.phx-f button.l{background:transparent;color:#201428}
#phxring{position:fixed;z-index:66;pointer-events:none;display:none;border:3px solid #ffd25a;border-radius:14px;box-shadow:0 0 0 3px #201428,0 0 0 9999px #0a061070;animation:phxring 1.3s ease-in-out infinite}
@keyframes phxring{50%{box-shadow:0 0 0 3px #201428,0 0 0 9999px #0a061070,0 0 22px 8px #ffd25acc}}
#phxcap{position:fixed;left:10px;right:10px;margin:0 auto;max-width:420px;z-index:70;display:none;background:#f7ecd2;color:#201428;border:3px solid #201428;border-radius:18px;box-shadow:4px 5px 0 #201428,0 14px 30px #000a;padding:10px 12px;gap:9px;align-items:flex-start;font-family:system-ui,sans-serif}
#phxcap.on{display:flex;animation:phxin .4s cubic-bezier(.2,1.6,.4,1)}#phxcap .av{width:44px;flex:0 0 44px}#phxcap .av svg{width:100%;display:block}
#phxcap b{display:block;font:800 15px/1.2 Georgia,serif}#phxcap p{margin:3px 0 7px;font:500 13.5px/1.4 system-ui}#phxcap .phx-pb{display:flex;flex-wrap:wrap;gap:8px}#phxcap button{position:static;width:auto;margin:0;flex:0 0 auto;font:800 13px system-ui;min-height:38px;padding:0 13px;border-radius:999px;border:2px solid #201428;background:#ffd25a;color:#201428;cursor:pointer}#phxcap button.l{background:#201428;color:#f7ecd2}
#phxn{position:fixed;right:66px;bottom:calc(84px + env(safe-area-inset-bottom,0px));max-width:min(210px,calc(100vw - 90px));z-index:31;display:none;background:#f7ecd2;color:#201428;border:3px solid #201428;border-radius:16px 16px 4px 16px;box-shadow:3px 4px 0 #201428,0 8px 18px #0008;padding:8px 11px;font:600 13px/1.35 system-ui;cursor:pointer}
#phxn.on{display:block;animation:phxin .4s cubic-bezier(.2,1.6,.4,1)}#phxn b{font:800 10px system-ui;letter-spacing:.1em;color:#b3202e;margin-right:4px}
body.phxtbl #phxn{right:auto;left:8px;bottom:calc(var(--phxb,176px) + 52px + env(safe-area-inset-bottom,0px));border-radius:16px 16px 16px 4px}
#duo .dl{background:#f7ecd2!important;color:#201428!important;border:2.5px solid #201428!important;box-shadow:3px 4px 0 #201428!important;border-radius:14px!important;font-family:Georgia,serif}#duo .dl.p b{color:#b3202e}#duo .dl.o b{color:#2b4a8a}#duo .dl.o{color:#201428!important}
@media(prefers-reduced-motion:reduce){#pphb.on,.phx.on,#phxcap.on,#phxn.on,.phx.on .phx-av,#phxring,#pphb.dot::before{animation:none}}`;document.head.append(st)}
const phxEl=(()=>{const hb=document.createElement('button');hb.id='pphb';hb.setAttribute('aria-label','Pip and Pop help');hb.innerHTML=pipSvg();
 const sh=document.createElement('div');sh.id='phx';sh.className='phx';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Pip and Pop help desk');
 sh.innerHTML='<div class="phx-m"></div><div class="phx-st"><div class="phx-av a">'+pipSvg('pspk')+'</div><div class="phx-hd"><small>PIP &amp; POP · HELP DESK</small><h3 id="phxt"></h3></div><div class="phx-av b">'+popSvg()+'</div></div><div class="phx-q" id="phxq"></div><div class="phx-l" id="phxl"></div><div class="phx-f"><button class="l" id="phxtour">Full tour</button><button id="phxexp">👆 Explain a button</button><button class="g" id="phxok">Got it</button></div>';
 const rg=document.createElement('div');rg.id='phxring';
 const cp=document.createElement('div');cp.id='phxcap';cp.innerHTML='<div class="av">'+pipSvg('pspk')+'</div><div style="flex:1;min-width:0"><b id="phxch"></b><p id="phxcp"></p><div class="phx-pb"><button class="l" id="phxback">Back</button><button id="phxexp2">Explain another</button><button id="phxdone">Got it</button></div></div>';
 const nd=document.createElement('div');nd.id='phxn';
 document.body.append(hb,sh,rg,cp,nd);return{hb,sh,rg,cp,nd}})();
const phxVisible=e=>{if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>4&&r.height>4&&cs.display!=='none'&&cs.visibility!=='hidden'};
function phxHideAll(){PHX.open=0;phxEl.sh.classList.remove('on');phxEl.cp.classList.remove('on');phxEl.rg.style.display='none';phxEl.nd.classList.remove('on');clearTimeout(PHX.nt);try{DUO.idleAt=Date.now()}catch(e){}}
function phxOpen(){const c=phxCtx(),H=PHX_H[c]||PHX_H.play;PHX.ctx=c;PHX.open=1;PHX.seen[c]=1;phxSave();phxEl.hb.classList.remove('dot');phxEl.nd.classList.remove('on');phxEl.cp.classList.remove('on');phxEl.rg.style.display='none';
 $('phxt').textContent=H.t;$('phxq').innerHTML='<span class="p"><b>PIP</b>'+H.p+'</span><span class="o"><b>POP</b>'+H.o+'</span>';
 const L=$('phxl');L.innerHTML='';H.tips.forEach(t=>{const r=document.createElement('div');r.className='phx-r';r.innerHTML='<span class="i">'+t.i+'</span><div class="t"><b></b><small></small></div>';r.querySelector('b').textContent=t.h;r.querySelector('small').textContent=t.d;
  if(t.sel||t.act){const b=document.createElement('button');b.textContent=t.act?(t.al||'Open'):'Show me';b.onclick=()=>{if(t.act){phxHideAll();t.act()}else phxSpot(t)};r.append(b)}L.append(r)});
 phxEl.sh.scrollTop=0;phxEl.sh.classList.add('on');try{duoChirp('p')}catch(e){}}
function phxSpot(t){phxEl.sh.classList.remove('on');const el=document.querySelector(t.sel);$('phxch').textContent=t.h;
 const place=()=>{const e=document.querySelector(t.sel);if(phxVisible(e)){const r=e.getBoundingClientRect(),pad=5;Object.assign(phxEl.rg.style,{display:'block',left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});
   $('phxcp').textContent=t.d;const low=(r.top+r.height/2)>innerHeight*.5;phxEl.cp.style.top=low?'calc(12px + env(safe-area-inset-top,0px))':'auto';phxEl.cp.style.bottom=low?'auto':'calc(80px + env(safe-area-inset-bottom,0px))'}
  else{phxEl.rg.style.display='none';$('phxcp').textContent=t.d+(t.late?' '+t.late:' It is not on screen right now.');phxEl.cp.style.top='auto';phxEl.cp.style.bottom='calc(80px + env(safe-area-inset-bottom,0px))'}
  phxEl.cp.classList.add('on')};
 if(el&&phxVisible(el)){try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}setTimeout(place,420)}else place();try{duoChirp('p')}catch(e){}}
phxEl.hb.onclick=()=>{if(PHX.open)phxHideAll();else phxOpen()};
$('phxok').onclick=phxHideAll;$('phxdone').onclick=phxHideAll;$('phxback').onclick=()=>phxOpen();
$('phxtour').onclick=()=>{phxHideAll();try{startTour()}catch(e){}};
phxEl.nd.onclick=()=>phxOpen();
function phxNudge(c){if(c==='table'&&phxVis('coach'))return;if(PHX.open||PHX.seen[c+'_n']||!(typeof DUO==='undefined'||DUO.on))return;PHX.seen[c+'_n']=1;phxSave();const H=PHX_H[c];if(!H)return;
 const msg={table:'First time at a table? Tap me and I will explain the buttons.',world:'Not sure what to do here? Tap me for a quick rundown.',town:'Curious about the towns? Tap me.',coll:'Tap me if you want a hand with the Collection.',weekly:'Wondering what Weekly is? Tap me.',prof:'Tap me if the numbers confuse you.',play:'Lost? Tap me any time. I live here now.'}[c];if(!msg)return;
 phxEl.nd.innerHTML='<b>PIP</b>'+msg;phxEl.nd.classList.add('on');try{duoChirp('p')}catch(e){}clearTimeout(PHX.nt);PHX.nt=setTimeout(()=>phxEl.nd.classList.remove('on'),4800)}
setInterval(()=>{try{const gt=typeof GT!=='undefined'&&GT.on,inT=typeof MP!=='undefined'&&MP,w=typeof TW!=='undefined'&&TW.open,menuOn=phxVis('menu')&&!phxVis('welcome')&&!inT;
 const on=!gt&&(menuOn||w||inT)&&!phxVis('au')&&!phxVis('rpanel');
 document.body.classList.toggle('phxtbl',!!inT);
 if(inT){let top=1e9;['fold','call','raise','pre'].forEach(i=>{const e=document.getElementById(i);if(e&&e.offsetParent){const r=e.getBoundingClientRect();if(r.height>8&&r.top<top)top=r.top}});if(top<1e9)document.body.style.setProperty('--phxb',Math.max(96,Math.round(innerHeight-top+8))+'px')}
 if(on&&!PHX.shown){PHX.shown=1;phxEl.hb.classList.add('on')}if(!on&&PHX.shown){PHX.shown=0;phxEl.hb.classList.remove('on');phxHideAll();PHX.ctx=null;return}
 if(!on)return;const c=phxCtx();if(c!==PHX.ctx){const first=PHX.ctx===null;PHX.ctx=c;if(PHX.open)phxHideAll();phxEl.hb.classList.toggle('dot',!PHX.seen[c]);clearTimeout(PHX.tm);if(!PHX.seen[c+'_n']&&(c==='table'||c==='world'||!first))PHX.tm=setTimeout(()=>{if(phxCtx()===c)phxNudge(c)},c==='table'?3500:2600)}}catch(e){}},700);
/* never in the way: dims when idle, can be dragged anywhere (remembered), tap outside closes the card */
{const hb=phxEl.hb;let pos=null;try{pos=JSON.parse(localStorage.getItem('pp_phxpos')||'null')}catch(e){}
 const apply=()=>{if(pos){hb.style.left=Math.max(4,Math.min(innerWidth-hb.offsetWidth-4,pos.x))+'px';hb.style.top=Math.max(4,Math.min(innerHeight-hb.offsetHeight-4,pos.y))+'px';hb.style.right='auto';hb.style.bottom='auto'}else{hb.style.left=hb.style.top=hb.style.right=hb.style.bottom=''}};
 const st=document.createElement('style');st.textContent='#pphb{transition:opacity .5s,transform .3s;touch-action:none}#pphb.idle{opacity:.5;transform:scale(.82)}#pphb.drag{transition:none;opacity:1;transform:scale(1.08)}';document.head.append(st);
 let idleT=0;const wake=()=>{hb.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>{if(!PHX.open)hb.classList.add('idle')},5000)};
 ['pointerdown','keydown'].forEach(e=>addEventListener(e,wake,{passive:true,capture:true}));setInterval(()=>{if(PHX.shown&&!hb.classList.contains('idle')&&!idleT)wake()},2000);
 let d=null;hb.addEventListener('pointerdown',e=>{const r=hb.getBoundingClientRect();d={x:e.clientX,y:e.clientY,l:r.left,t:r.top,m:0};try{hb.setPointerCapture(e.pointerId)}catch(_){}});
 hb.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.m&&Math.hypot(dx,dy)>8){d.m=1;hb.classList.add('drag');phxHideAll()}if(d.m){pos={x:d.l+dx,y:d.t+dy};apply()}});
 hb.addEventListener('pointerup',e=>{if(d&&d.m){hb.classList.remove('drag');const s=innerWidth/2;pos.x=(pos.x+hb.offsetWidth/2<s)?6:innerWidth-hb.offsetWidth-6;apply();try{localStorage.setItem('pp_phxpos',JSON.stringify(pos))}catch(_){}hb.dataset.moved=1;setTimeout(()=>delete hb.dataset.moved,50)}d=null});
 const _c=hb.onclick;hb.onclick=e=>{if(hb.dataset.moved)return;_c(e)};
 addEventListener('resize',apply);document.addEventListener('pointerdown',e=>{if(!phxEl.sh.classList.contains('on'))return;if(phxEl.sh.contains(e.target)||phxEl.cp.contains(e.target)||hb.contains(e.target))return;phxHideAll()},true);apply()}

/* explain mode: tap any control and Pip & Pop say what it does and why */
const PHX_X=[
 ['#tabbar [data-t=play]','Menu','Home base. Play now, the Campaign, your own tables and live games.'],['#tabbar [data-t=town]','Town','The towns. Walk around Poker Town and travel to the others as they unlock.'],['#tabbar [data-t=weekly]','Weekly','The free weekly tournament, plus the community feed.'],['#tabbar [data-t=coll]','Collection','Felts, card backs, chips and frames to personalise your game.'],['#tabbar [data-t=prof]','Profile','Your level, XP, stats and progress.'],
 ['#mset','Settings','Sound, text size, left-handed layout, hand helper and the tutorial.'],['#navatar','Your avatar','Tap to pick the face other players see.'],['#nick','Your nickname','The name shown at every table.'],['#nlv','Your level','Play hands and finish stages to level up. Higher levels unlock bigger stakes.'],
 ['#progcard','Your progress','Level, XP and what to do next. Tap Progress for the details.'],['#hero','Play now','One tap and you are at a Hold’em table with friendly bots.'],['#campcard','Campaign','Beat characters stage by stage. Every win opens more of the world.'],['#hotdcard','Hand of the Day','One tricky hand a day. Play it and see how you do.'],['.learn','New to poker?','A two-minute guided practice game.'],
 ['#tlist','Live tables','Tap a table to join it.'],['#jrow','Join a friend','Type your friend’s 4-letter table code and tap Join.'],['#gsel','Game type','Pick which poker game to play. Hold’em is the classic.'],['#ssel','Seats','How many players at the table. The rest are bots if you like.'],['#more','More options','Stakes, tournaments and private tables.'],['#create','Create table','Starts a table with the game and seats you chose. Share the link so friends can join.'],
 ['#bshop','Shop','Spend chips on cosmetics.'],['#blb','Leaderboards','See the top players.'],['#twenter','Enter Poker Town','Opens the walkable town. Each building is a table, tournament or shop.'],['#wmapbtn','World map','Every road between the towns.'],['#townlist','Towns','Locked towns tell you what to do to open them.'],
 ['#twmenu','Back to the menu','Leaves town and returns to the main menu.'],['#twreg','The Regulars','Everyone you have met in town and how well you know them.'],['#twstory','The Story','Where you are in the main story.'],['#twmap','World map','Roads to the other towns.'],['#twlv','Level','Your level while walking around town.'],
 ['#fold','Fold','Give up this hand. You lose what you have put in, but nothing more.'],['#call','Check / Call','Check passes when nobody has bet. Call matches the current bet.'],['#raise','Raise','Add more chips to the pot. Opponents must match it or fold.'],['#sl','Raise slider','Drag to choose how much to raise.'],['.q','Quick bet','A shortcut for a common raise size: a third, half, three quarters, the pot, or all your chips.'],
 ['#pre','Act early','Pick Check/Fold or Call any before your turn and it happens for you.'],['#pot','The pot','All the chips being played for in this hand.'],['#board','The board','The shared cards. Everyone builds their best hand from these plus their own.'],['#seats','Players','Each seat shows a player, their chips and their last action.'],['#helper','Hand helper','Shows how strong your hand is.'],['#bets','Bets','Chips each player has put in this round.'],
 ['iframe','Poker Town','Tap the ground to walk. Tap a building to walk to its door. Tap a person to chat.']];
PHX.ex=0;
const phxXL=(()=>{const d=document.createElement('div');d.id='phxx';d.style.cssText='position:fixed;inset:0;z-index:68;display:none;background:transparent;touch-action:none;cursor:crosshair';document.body.append(d);return d})();
function phxExplainStart(){phxHideAll();PHX.ex=1;phxXL.style.display='block';$('phxch').textContent='Tap anything';$('phxcp').textContent='Tap any button or area and I will tell you what it does.';phxEl.rg.style.display='none';phxEl.cp.style.top='auto';phxEl.cp.style.bottom='calc(80px + env(safe-area-inset-bottom,0px))';phxEl.cp.classList.add('on');$('phxback').style.display='none';$('phxexp2').style.display='none';$('phxdone').textContent='Cancel';try{duoChirp('p')}catch(e){}}
function phxExplainEnd(){PHX.ex=0;setTimeout(()=>{if(!PHX.ex)phxXL.style.display='none'},400);$('phxback').style.display='';$('phxexp2').style.display='';$('phxdone').textContent='Got it'}
function phxExplainAt(x,y){phxXL.style.display='none';let el=document.elementFromPoint(x,y);phxXL.style.display='block';if(!el)return;
 let best=null,ba=1e12;PHX_X.forEach(([s,h,d])=>{let m=null;try{m=el.closest(s)}catch(e){}if(m){const r=m.getBoundingClientRect(),a=r.width*r.height;if(a<ba){ba=a;best={m,h,d}}}});
 if(!best){const b=el.closest('button,a,input,select,summary,[role=button]');const lab=b&&((b.getAttribute('aria-label')||b.textContent||'').trim().replace(/\s+/g,' ').slice(0,40));best=b?{m:b,h:lab||'Button',d:'This is a button. Tap it to '+(lab?('use “'+lab+'”'):'use it')+'. If you are unsure, go ahead and try. You can always back out.'}:{m:null,h:'Just scenery',d:'Nothing to press here. Try tapping a button, a card or a table.'}}
 phxExplainEnd();$('phxch').textContent=best.h;$('phxcp').textContent=best.d;
 if(best.m){const r=best.m.getBoundingClientRect(),pad=5;Object.assign(phxEl.rg.style,{display:'block',left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});const low=(r.top+r.height/2)>innerHeight*.5;phxEl.cp.style.top=low?'calc(12px + env(safe-area-inset-top,0px))':'auto';phxEl.cp.style.bottom=low?'auto':'calc(80px + env(safe-area-inset-bottom,0px))'}else{phxEl.rg.style.display='none';phxEl.cp.style.top='auto';phxEl.cp.style.bottom='calc(80px + env(safe-area-inset-bottom,0px))'}
 phxEl.cp.classList.add('on');try{duoChirp('p')}catch(e){}}
phxXL.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()},true);phxXL.addEventListener('pointerup',e=>{e.preventDefault();if(PHX.ex)phxExplainAt(e.clientX,e.clientY)});
$('phxexp').onclick=phxExplainStart;$('phxexp2').onclick=phxExplainStart;
{const _d=$('phxdone').onclick;$('phxdone').onclick=()=>{phxExplainEnd();_d&&_d()}}
{const _h=phxHideAll;phxHideAll=function(){PHX.ex&&phxExplainEnd();return _h.apply(this,arguments)}}
