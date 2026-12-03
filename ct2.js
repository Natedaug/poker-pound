/* ---------- road gates, the Shack, the swamp roads, the world map ---------- */
ROSTER.push(['Catfish Carl','🎣','carl'],['Bayou Belle','🐊','belle'],['Deacon Dupree','🪕','deacon'],['Old Man River','🛶','river'],['Trapper Tess','🪤','tess'],['Ferryman Remy','🚣','remy']);
Object.assign(STY,{
 carl:{t:.78,a:.7,b:.1,f:1.1,c:0,k:.05,z:1.1,x:8,d:700,desc:'A patient swamp pro. Waits all night for one good spot'},
 belle:{t:.62,a:.95,b:.3,f:.8,c:0,k:.1,z:1.5,x:14,d:600,desc:'The best bluffer on the bayou, and she knows you know'},
 deacon:{t:.72,a:.8,b:.15,f:1,c:0,k:.06,z:1.2,x:9,d:700,desc:'Calm, precise and never tilts'},
 river:{t:.7,a:.88,b:.2,f:1.1,c:0,k:.04,z:1.3,x:10,d:650,desc:'The legend. Reads you the way the river reads the bank'},
 tess:{t:.65,a:.5,b:.08,f:.95,c:.02,k:.15,z:1,x:8,d:900,desc:'A trapper who plays like she sets traps: slow and ruthless'},
 remy:{t:.55,a:.6,b:.15,f:.8,c:.04,k:.25,z:1.2,x:12,d:850,desc:'A ferryman who gambles on every crossing'}});
Object.assign(TALKN,{
 'Catfish Carl':{w:['Patience pays.','Hooked.','Mmhm.'],l:['The river giveth.','Hm.','Next cast.'],b:['Bite, little fish.','Biggest one yet.','You feel that tug?']},
 'Bayou Belle':{w:['Sugar, you walked into that.','Gator’s hungry.','Honey, it was a bluff. Was it?'],l:['Well, I’ll be.','Lucky swamp rat.','Enjoy it, darlin’.'],b:['All in. Or am I?','Scared money don’t belong.','Big bet, bigger smile.']},
 'Deacon Dupree':{w:['The Lord provides. So do I.','A fair result.','Amen.'],l:['Blessed are the patient.','So it goes.','I’ll sit with that.'],b:['Let us see your faith.','A measured raise.','Pray on it.']},
 'Old Man River':{w:['The river always wins.','Old as the mud, kid.','Hm. Good hand.'],l:['Water finds a way.','Fine, fine.','You’ll learn.'],b:['Deep water ahead.','Still here after forty years.','Feel the current?']},
 'Trapper Tess':{w:['Snap.','Caught.','Caged.'],l:['It slipped the trap.','Next one.','Fine.'],b:['Step lightly.','Something’s in the brush.','Check the line.']},
 'Ferryman Remy':{w:['Smooth crossing.','Paid in full.','Tide’s with me.'],l:['Rough water.','I’ll row it off.','Bah.'],b:['Double fare.','All aboard.','Hold the rail.']}});
TW_RES.push('Catfish Carl','Bayou Belle','Deacon Dupree','Old Man River','Trapper Tess','Ferryman Remy');
Object.assign(TW_LOC,{'Catfish Carl':'🐊 The Shack','Bayou Belle':'🐊 The Shack','Deacon Dupree':'🐊 The Shack','Old Man River':'🐊 The Shack','Trapper Tess':'🛣️ Bayou Trail','Ferryman Remy':'🛣️ Riverside Track'});
Object.assign(TW_BIO,{'Catfish Carl':'Fishes all day and folds all night, until the one hand he wants. Has never been seen to chase.','Bayou Belle':'Runs the bluff like a river runs a bank: slowly, then all at once.','Deacon Dupree':'Preaches on Sundays and calls a bluff on Mondays. Has not lost his temper in thirty years.','Old Man River':'Nobody knows his age or his real name. Everyone who sat at his table remembers it.','Trapper Tess':'Walks the Bayou Trail checking her lines. Knows every path through the swamp, and who has taken it.','Ferryman Remy':'Rows travellers along the Riverside Track. Charges by the story.'});
ACH.push(['shack','🐊','Swamp dweller','Find the Shack'],['shack1','🎣','Porch warm-up','Win your first match at the Shack'],['swampking','🛶','King of the swamp','Win every match at the Shack']);
/* ---- gates: every road ends at a checkpoint that opens with campaign progress ---- */
const GATES={bay:{camp:7,road:'Old Pine Road'},port:{camp:14,road:'Coast Highway'},fair:{camp:21,road:'Lantern Lane'},sov:{camp:28,story:7,road:'Gilded Highway'},shack:{camp:28,road:'Bayou Trail'}};
const MASTER_KEY=true;const hasKey=()=>MASTER_KEY&&!!ctQ().v.mk;
function roadGate(dest){if(hasKey())return null;const g=GATES[dest];if(!g||ctSeen(dest))return null;const n=PROG.camp||0;
 if(n<g.camp){const pg=PAGES.find(p=>g.camp-1>=p.from&&g.camp-1<=p.to);return'🔒 The checkpoint is shut. Clear '+pg.n+' (campaign stage '+g.camp+') to open the '+g.road+'. You have cleared '+n+'.'}
 if(g.story&&(PROG.story.ch||1)<g.story)return'👑 Sovereign City is invitation only. Finish Act II first.';return null}
function gateReq(k){const g=GATES[k];if(!g)return'';const pg=PAGES.find(p=>g.camp-1>=p.from&&g.camp-1<=p.to);return'Clear '+pg.n+' (stage '+g.camp+')'+(g.story?' and finish Act II':'')}
function ctLocks(){TW_POI.forEach(p=>{if(p._lk||!isRd()||(p.id!=='rdtop'&&p.id!=='rdbot'))return;p._lk=1;const dest=p.id==='rdtop'?RS[TW.sc].hi:RS[TW.sc].lo,d=p.draw,b0=p.btn;
 Object.defineProperty(p,'btn',{get(){return roadGate(dest)?'🔒 The checkpoint is shut':b0},configurable:true});
 p.draw=(c,pp,n,t)=>{d(c,pp,n,t);if(roadGate(dest)){const X=pp.dx*TT,Y=pp.dy*TT+2;c.fillStyle='#8a2a2a';c.fillRect(X-27,Y-3,54,3);c.fillRect(X-27,Y+5,54,3);c.fillStyle='#e8e0cf';for(let i=-3;i<=3;i++)c.fillRect(X+i*8-1,Y-6,2,17);twText(c,'🔒',X,Y-16+Math.sin(t*3),10)}}})}
const _ts4=twScene;twScene=function(n,f){_ts4(n,f);ctLocks();if(n==='bay'&&f==='rd6'){TW.px=2.9;TW.py=9.5;TW.cx=TW.px;TW.cy=TW.py;TW.lpx=TW.px;TW.lpy=TW.py}};
{const _rA=rdAct;rdAct=async function(id){if(id==='rdtop'||id==='rdbot'){const K=RS[TW.sc],dest=id==='rdtop'?K.hi:K.lo,m=roadGate(dest);if(m){toast(m);return}}return _rA(id)}}
/* ---- two swamp roads ---- */
Object.assign(RS,{rd5:{k:5,n:'Bayou Trail',tt:['🌳','🌿'],g:['#1f3a2a','#2b4a38'],p:['#6a5a3a','#7a6a42'],flat:[14,30,42],hi:'shack',lo:'fair',tuft:1,hud:'🛣️ Bayou'},
 rd6:{k:6,n:'Riverside Track',tt:['🌳','🌲'],g:['#27443a','#2b5a6a'],p:['#8a7a50','#6a5a3a'],flat:[14,30,42],hi:'bay',lo:'shack',tuft:1,hud:'🛣️ Riverside'}});
Object.assign(RD_NEW,{
 rd5:{top:['The Shack ↑','#3a5a3a','The Shack'],bot:['Carnival Row ↓','#7a2a8a','Carnival Row'],sg:['SHACK 1 mi','FAIR 1 mi'],cart:['🐊 Gator Jerky','🍖','“Tastes like chicken, friend. Mostly.” Tess hands you a strip.','Try a strip'],rest:['🪵 Mossy Log','Frogs sing and the water laps'],lamp:['180,255,150','#b8ff96','255,226,160','#ffe3a0']},
 rd6:{top:['Neon Bay ↑','#ad2a6e','Neon Bay'],bot:['The Shack ↓','#3a5a3a','The Shack'],sg:['BAY 1 mi','SHACK 1 mi'],cart:['🪱 Bait Shop','🪱','“Fresh worms and fresher gossip,” says Remy, dropping a few in your pocket.','Chat with Remy'],rest:['🛶 River Dock','The river drifts by, slow and brown'],lamp:['180,255,150','#b8ff96','255,226,160','#ffe3a0']}});
Object.assign(RP,{rd5:['🪵 Mossy Log','Frogs sing and the water laps'],rd6:['🛶 River Dock','The river drifts by, slow and brown']});
RD_FINDS.rd5=[['frog','🐸','A very serious frog',3.3,48,15],['gator','🦷','A gator tooth on a string',12.4,24,25],['lily','🪷','A lily that never wilts',3.4,10,15]];
RD_FINDS.rd6=[['hook','🪝','A rusty fishing hook with a note on it',12.5,50,15],['pearl','🦪','A river oyster with a pearl inside',3.2,22,25],['bottle','🍾','A message in a bottle: “beat the Old Man”',12.6,8,15]];
/* ---- The Shack ---- */
const SHK=[
 {n:'Porch Warm-Up',g:'holdem',hands:15,bots:['Catfish Carl','Bayou Belle'],boss:'Catfish Carl',intro:'Sit, friend. We play for keeps here.',xp:400},
 {n:'Mudwater Omaha',g:'omaha',hands:15,bots:['Bayou Belle','Deacon Dupree','Catfish Carl'],boss:'Bayou Belle',intro:'Sugar, Omaha’s where bluffs go to be born.',xp:550},
 {n:'Swamp Stud',g:'stud',hands:15,bots:['Deacon Dupree','Catfish Carl','Bayou Belle'],boss:'Deacon Dupree',intro:'Let us see what the Lord, and the deck, have in store.',xp:700},
 {n:'River Rotation',g:'horse',hands:20,bots:['Deacon Dupree','Bayou Belle','Catfish Carl','The Dealer'],boss:'Deacon Dupree',intro:'Five games, one river. Mind the current.',xp:900},
 {n:'Old Man River',g:'dealers',hands:25,bots:['Old Man River','Deacon Dupree','Bayou Belle','Catfish Carl'],boss:'Old Man River',intro:'Forty years on this porch. Let’s see what you’ve got.',xp:1500}];
function startShack(k){CAMP.push(SHK[k]);try{startCamp(CAMP.length-1)}finally{CAMP.pop()}MP.camp.sk=k;MP.camp.i=-1}
function shkTown(k){TW.fromTown=1;$('twpanel').style.display='none';hideTown();startShack(k);$('tbtown').style.display='inline-block';$('clobby').textContent='Back to town';townHint()}
{const _ue=updCamp;updCamp=function(){if(MP&&MP.camp&&MP.camp.sk!=null){const s=SHK[MP.camp.sk],e=$('camp'),b=P.find(p=>p.n===s.boss);e.style.display='block';e.textContent='The Shack · '+s.n+' · Hand '+Math.min(MP.camp.h,s.hands)+'/'+s.hands+' · You '+P[0].chips+' vs '+s.boss+' '+(b?b.chips:0);return}return _ue()};
 const _ce=campEnd;campEnd=function(){if(!(MP&&MP.camp&&MP.camp.sk!=null))return _ce();const s=SHK[MP.camp.sk],me=P[0],bots=P.filter(p=>p.bot),alive=bots.filter(p=>p.chips>0);let res=null;
  if(me.chips<=0)res={win:false,why:'You ran out of chips.'};else if(!alive.length)res={win:true,why:'You knocked everyone out!'};else if(MP.camp.h>=s.hands){const top=Math.max.apply(null,bots.map(p=>p.chips));res=me.chips>top?{win:true,why:'You finished with the most chips.'}:{win:false,why:'Someone finished ahead of you.'}}
  if(!res)return false;MP.camp.done=true;campResult(res);return true};
 const _cr=campResult;campResult=function(res){if(!(MP&&MP.camp&&MP.camp.sk!=null))return _cr(res);const k=MP.camp.sk,s=SHK[k],q=ctQ();if(!Array.isArray(q.sh))q.sh=[];
  setTimeout(()=>{let extra='';if(res.win){if(q.sh.indexOf(k)<0){q.sh.push(k);addXp(s.xp);extra=' Shack match won! +'+s.xp+' XP.';if(k===0)grant('shack1');if(q.sh.length>=SHK.length)grant('swampking')}else{addXp(60);extra=' (rematch: +60 XP)'}saveProg(true);sfx('win')}
   $('crt').textContent=res.win?'🏆 Victory!':'💀 Defeat';$('crm').textContent=res.why+extra;$('cnext').style.display=res.win&&k<SHK.length-1?'block':'none';$('cretry').style.display='block';$('cres').style.display='flex'},2600)};
 $('cretry').onclick=()=>MP.camp.sk!=null?shkTown(MP.camp.sk):startCamp(MP.camp.i);$('cnext').onclick=()=>MP.camp.sk!=null?shkTown(MP.camp.sk+1):startCamp(MP.camp.i+1)}
const SHW=14,SHH=20,shPath=(x,y)=>(x>=6&&x<8&&y>=8.4)||(y>=8.4&&y<10.8&&x>=3&&x<13.5);
CT.shack={n:'The Shack',W:SHW,H:SHH,dn:'rd5',up:'rd6',page:-1,lamps:[[5,10.9,'255,190,90','#ffcf70'],[9.4,10.9,'255,190,90','#ffcf70'],[7.8,14,'255,190,90','#ffcf70'],[12.4,10.9,'255,190,90','#ffcf70'],[7.8,18,'255,190,90','#ffcf70']],trees:[[3.4,1.6,'🌳'],[12,1.4,'🌳'],[11.4,12.4,'🌳'],[12.4,15.6,'🌳'],[9.6,15.6,'🌳'],[3.6,15.6,'🌳'],[4.4,18.2,'🌳'],[12.8,18.4,'🌳'],[3.2,12.4,'🌳']]};
CT.fair.trees=CT.fair.trees.filter(t=>t[0]<16);
function shTile(c,x,y){const px=x*TT,py=y*TT,h=hkHash(x,y),r=(h%997)/997,q=(h>>>10)%7;
 if(x<0||x>=SHW||y<0||y>=SHH){c.fillStyle='#0f1e18';c.fillRect(px,py,TT,TT);if(r<.25){c.fillStyle='#16302a';c.fillRect(px+(h%12),py+((h>>4)%12),3,2)}return}
 if(x<2){const w=Math.sin(TW.clock*1.2+y*.8+x);c.fillStyle=(x+y)&1?'#27575f':'#245058';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(255,255,255,'+(.08+.06*w)+')';c.fillRect(px+2,py+6+w*2,10,1.3);c.fillRect(px+5,py+11-w*2,7,1);return}
 if(shPath(x,y)){const horiz=y>=8.4&&y<10.8&&!(x>=6&&x<8&&y>=10.8);c.fillStyle=(x+y)&1?'#7f6139':'#765a35';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(20,10,0,.35)';if(horiz||(y>=8.4&&y<10.8)){c.fillRect(px+(y&1?5:11),py,1,TT)}else c.fillRect(px,py+(x&1?5:11),TT,1);c.fillStyle='rgba(20,10,0,.25)';c.fillRect(px,py+TT-1,TT,1);return}
 c.fillStyle=(x+y)&1?'#2b3d2c':'#27382a';c.fillRect(px,py,TT,TT);
 if(x===2){c.fillStyle='#3a4a30';c.fillRect(px,py,TT,TT);c.fillStyle='#5a7a3a';c.fillRect(px+(h%9),py+2,2,9)}
 else if(r<.12){c.fillStyle='rgba(74,58,40,.7)';c.beginPath();c.ellipse(px+8,py+9,6,3,0,0,7);c.fill()}
 else if(r<.2){c.fillStyle='#35574f';c.beginPath();c.ellipse(px+8,py+9,5,2.6,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,'+(.12+.06*Math.sin(TW.clock*2+h))+')';c.fillRect(px+5,py+8,4,1)}
 else if(r<.3){c.fillStyle='#5a7a3a';c.fillRect(px+7,py+4,1.4,8);c.fillRect(px+5,py+6,1.4,6);c.fillRect(px+9,py+5,1.4,7)}}
function shackDraw(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.32)';c.fillRect(x+4,y+h-3,w,6);
 c.fillStyle='#4a3320';[8,30,w-34,w-12].forEach(o=>c.fillRect(x+o,y+h-8,3,10));
 c.fillStyle='#9a8a74';c.fillRect(x,y+12,w,h-20);c.fillStyle='rgba(0,0,0,.14)';for(let i=0;i<w;i+=4)c.fillRect(x+i,y+12,1,h-20);c.fillStyle='#6a5a48';c.fillRect(x,y+h-14,w,6);
 c.fillStyle='rgba(150,70,30,.35)';[14,44,w-26].forEach(o=>c.fillRect(x+o,y+14,3,26));
 c.fillStyle='#5f7070';c.fillRect(x-3,y+6,w+6,8);c.fillStyle='#7f9090';c.fillRect(x-3,y+6,w+6,2);
 const g=.75+.25*Math.sin(t*5);[x+9,x+w-29].forEach(wx=>{c.fillStyle='#ffcf70';c.globalAlpha=g;c.fillRect(wx,y+24,20,13);c.globalAlpha=1;c.fillStyle='#4a3320';c.fillRect(wx+9,y+24,2,13);c.fillRect(wx,y+30,20,1.4)});
 c.fillStyle='#3a2a1a';c.fillRect(p.dx*TT-8,y+h-30,16,24);c.fillStyle='#ffcf70';c.fillRect(p.dx*TT+4,y+h-19,2,2);
 c.fillStyle='#7a2a2a';c.beginPath();c.moveTo(p.dx*TT-22,y+h-34);c.lineTo(p.dx*TT+22,y+h-34);c.lineTo(p.dx*TT+28,y+h-26);c.lineTo(p.dx*TT-28,y+h-26);c.fill();c.fillStyle='#e8d8b0';for(let i=-3;i<=2;i++)c.fillRect(p.dx*TT+i*8+1,y+h-34,4,8);
 c.fillStyle='#6b4a2a';c.fillRect(x+w/2-24,y,48,9);c.strokeStyle='#3a2a1a';c.strokeRect(x+w/2-24,y,48,9);twText(c,'THE SHACK',x+w/2,y+4.8,4.6,'#ffe9b0');
 c.strokeStyle='#ccc';c.lineWidth=1;c.beginPath();c.moveTo(x+w-14,y+6);c.lineTo(x+w-14,y-12);c.moveTo(x+w-20,y-6);c.lineTo(x+w-8,y-6);c.stroke();c.fillStyle=Math.floor(t*2)%2?'#ff4040':'#702020';c.fillRect(x+w-15,y-14,2,2);
 for(let i=0;i<9;i++){c.fillStyle=(i+Math.floor(t*2))%2?'#ffd24a':'#fff4c0';c.fillRect(x+4+i*(w-8)/8,y+14+Math.sin(i)*1.5,2,2)}
 rdSmoke(c,x+16,y+6,t,3);
 const gl=c.createRadialGradient(p.dx*TT,y+h-10,2,p.dx*TT,y+h-10,48);gl.addColorStop(0,'rgba(255,200,100,'+(.18+Math.min(.3,night*.4))+')');gl.addColorStop(1,'rgba(255,200,100,0)');c.fillStyle=gl;c.fillRect(x-20,y,w+40,h+30);
 twText(c,p.n,x+w/2,y+h+8,5,'#fff','#000a')}
function shS(){const poi=[
 {id:'shack',n:'The Shack',e:'🏚️',x:4,y:3.2,w:6,h:4.8,dx:7,dy:8.9,a:'The best players and games anywhere',draw:shackDraw},
 {id:'dock',n:'River Dock',e:'🛶',x:2.6,y:11.6,w:1.8,h:1.2,dx:3.8,dy:12.4,ns:1,a:'Sit a while with the river',btn:'🛶 Sit on the dock',draw:(c,p,night,t)=>{const x=p.x*TT,y=p.y*TT;c.fillStyle='#6b4a2a';c.fillRect(x,y+4,30,9);c.fillStyle='#8a6038';c.fillRect(x,y+4,30,2);c.fillStyle='#4a3320';c.fillRect(x+2,y+13,2,6);c.fillRect(x+26,y+13,2,6);twText(c,'🎣',x+22,y-1+Math.sin(t*2),9)}},
 {id:'exit_a',n:'Bayou Trail',e:'🛣️',x:6,y:18.5,w:2,h:1.2,dx:7,dy:17.9,ns:1,btn:'🛣️ Take the Bayou Trail to Carnival Row',draw:ctSignDraw('🎪 Carnival Row','#7a2a8a')},
 {id:'exit_b',n:'Riverside Track',e:'🛣️',x:11.9,y:8.7,w:2,h:1.2,dx:12.9,dy:9.7,ns:1,btn:'🛣️ Take the Riverside Track to Neon Bay',draw:ctSignDraw('🌃 Neon Bay','#ad2a6e')}];
 const T=CT.shack,sol=[{x:4.2,y:3.9,w:5.6,h:4.1},{x:0,y:0,w:2,h:SHH}].concat(T.trees.map(t=>({x:t[0]+.15,y:t[1]+.15,w:.7,h:.7})));
 const props=[ctProp(1.1,14.8,'🛶',14),ctProp(.9,6,'🪷',10),ctProp(1.3,9,'🪷',9),ctProp(1.2,3,'🪷',10),ctProp(10.8,7.4,'🛢️',11),ctProp(3.4,7,'🪵',10),ctProp(3.6,5.6,'🌾',11),ctProp(10.4,13.6,'🌾',11),ctProp(5,16.4,'🌾',10),ctProp(11.2,6.4,'🌾',10)];
 return{w:SHW,h:SHH,poi,sol,trees:T.trees,props,way:[[7,12],[7,16],[4,9.6],[12,9.6],[7,9.6]],path:shPath,mx:7,my:10}}
function shNpcs(){const mk=(n,x,y,idle,item,sit)=>{const r=ROSTER.find(q=>q[0]===n);return{n:r[0],e:r[1],sk:r[2],x,y,home:{x,y,idle,item,rad:0,sit:sit||0},r:.28,tx:null,ty:null,wait:Math.random()*3,stuck:0}};
 return[mk('Old Man River',9.6,9.5,.1,'🍃',1),mk('Catfish Carl',4.4,9.6,.2,'🎣'),mk('Bayou Belle',11.4,10.2,.5,'🥃'),mk('Deacon Dupree',5.6,13.4,.2,'🪕')]}
{const _s=ctS;ctS=function(n){if(n==='shack')return shS();const S=_s(n);if(n==='fair')S.poi.push({id:'exit_swamp',n:'Bayou Trail',e:'🐊',x:15.4,y:13.6,w:2,h:1.2,dx:16.2,dy:14.4,ns:1,btn:'🐊 Take the Bayou Trail to the Shack',draw:ctSignDraw('🐊 The Shack','#3a5a3a')});return S};
 const _n=ctNpcs;ctNpcs=function(n){return n==='shack'?shNpcs():_n(n)};
 const _sp=ctSpawn;ctSpawn=function(n,f){if(n==='shack'){if(f==='rd6'){TW.px=10.9;TW.py=9.6}else{TW.px=7;TW.py=16.4}const q=ctQ();if(!q.v.v_shack){q.v.v_shack=1;grant('shack');saveProg(true)}return}_sp(n,f);if(n==='fair'&&f==='rd5'){TW.px=15.2;TW.py=14.9}};
 const _t=ctTile;ctTile=function(c,x,y){return TW.sc==='shack'?shTile(c,x,y):_t(c,x,y)};
 const _a=ctAct;ctAct=async function(id){const sc=TW.sc;
  if(sc==='shack'){if(id==='shack')return shackPanel();if(id==='exit_a')return twFade(()=>twScene('rd5','shack'));if(id==='exit_b')return twFade(()=>twScene('rd6','shack'));
   if(id==='dock')return ctDaily('dock',25,g=>twPanel('🛶 River Dock',b=>{twNote(b,'Old Man River shares a story',g?'He talks about a four-day game, a flooded porch and a man who folded a full house on purpose.'+g:'“One story a day, kid. The river has more.”','Thanks',()=>$('twpanel').style.display='none')}));return}
  if(sc==='fair'){if(id==='exit_swamp')return twFade(()=>twScene('rd5','fair'));if(id==='exit_up')return twFade(()=>twScene('rd4','fair'))}
  return _a(id)};
 const _b=bayAct;bayAct=async function(id){if(id==='bayou')return twFade(()=>twScene('rd6','bay'));return _b(id)}}
BAY_POI.push({id:'bayou',n:'Riverside Track',e:'🐊',x:.4,y:9,w:2,h:1.2,dx:1.8,dy:9.8,ns:1,btn:'🐊 Take the Riverside Track to the Shack',a:'Riverside Track',draw:ctSignDraw('🐊 The Shack','#3a5a3a')});
function shackPanel(){twPanel('🏚️ The Shack',b=>{const q=ctQ();if(!Array.isArray(q.sh))q.sh=[];
 twNote(b,'“Door’s open.”','One trailer, one table, and the best players you will ever sit across from. Beat them in order. Each one has been waiting a long time.');
 const campOK=(PROG.camp||0)>=GATES.shack.camp;if(!campOK)twNote(b,'Part of the campaign','These matches count as campaign games. '+gateReq('shack')+' to sit down. The master key opens roads, not campaign games.');
 SHK.forEach((s,k)=>{const done=q.sh.indexOf(k)>=0,open=campOK&&(k===0||q.sh.indexOf(k-1)>=0);twNote(b,(done?'✅ ':open?'⭐ ':'🔒 ')+(k+1)+'. '+s.n,GAMES[s.g].n+' · vs '+s.bots.join(', ')+' · '+s.hands+' hands'+(open?'':'. Beat the match above first.'),open?(done?'Rematch':'Play'):null,open?()=>shkTown(k):null)});
 twNote(b,'Back room','The deepest stacks in the world, at Titan and Sovereign stakes.','Open',()=>ctVenue('🥃 Back Room','Dealer’s Choice and the full H.O.R.S.E. rotation, at the highest stakes there are.',['dealers','horse'],[4,5]))})}
/* ---- ambient, night, the road NPCs ---- */
{const _ai2=ambInit;ambInit=function(sc){_ai2(sc);if(!Array.isArray(TW.amb))return;const m=ambMk,A=TW.amb;
 if(sc==='shack')A.push(m('🐊',1,6,{kind:'swim',sp:.2,rad:3,s:12}),m('🐊',1,16,{kind:'swim',sp:.15,rad:2,s:11}),m('🐸',5,14,{rad:2,sp:.8,s:8}),m('🐸',10,12.6,{rad:1.6,sp:.7,s:8}),m('🦟',7,6,{kind:'fly',vx:.35,vy:.2,s:6}),m('🦟',10,15,{kind:'fly',vx:-.3,vy:-.15,s:6}),m('🦆',1,10.6,{kind:'swim',sp:.25,rad:2,s:9}));
 else if(sc==='rd5'||sc==='rd6')A.push(m('🐸',4,16,{rad:2.4,sp:.8,s:8}),m('🐸',12,36,{rad:2,sp:.8,s:8}),m('🦟',7,26,{kind:'fly',vx:.3,vy:.1,s:6}),m('🐊',sc==='rd6'?2:13,44,{rad:1,sp:.15,s:11}),m('🦆',sc==='rd6'?13:3,30,{rad:1.5,sp:.4,s:9}))}}
{const _n4=twNight;twNight=()=>{const n=_n4(),s=TW.sc;return s==='shack'?Math.max(.55,n):s==='rd5'?Math.max(.5,n):s==='rd6'?Math.max(.4,n):n}}
Object.assign(CT_SAY,{'Catfish Carl':['Shh. You’ll spook the pot.','I’ve folded nine hours for this one hand.','Fish don’t bluff. Neither do I.'],'Bayou Belle':['Darlin’, you’re sitting in a gator’s chair.','They say I bluff. They say it after they pay.','Come closer. I don’t bite. Often.'],'Deacon Dupree':['Praise the river, call the raise.','I preach Sunday. I collect Monday.','Temper is a sin. So is a bad call.'],'Old Man River':['Forty years on this porch and nobody beat me twice.','The river’s older than I am, and it still loses sometimes.','Sit when you’re ready, kid.'],'Trapper Tess':['Trails are traps with manners.','Careful, the swamp keeps what it catches.','The Shack is ahead. Bring your best.'],'Ferryman Remy':['Row, row, raise.','Fare’s a story. Got one?','The Riverside Track runs to the Bay. Mind the gators.']});
const RD_EXTRA_NPC={rd5:['Trapper Tess',12.6,15.3,'🪤'],rd6:['Ferryman Remy',12.6,15.3,'🚣']};
TOWNS.splice(4,0,{id:'shack',n:'The Shack',e:'🐊',need:()=>'Clear The Mixed Games (stage 28), then take the Bayou Trail from Carnival Row',ok:()=>ctSeen('shack'),tag:'Secret: the best players anywhere',news:['Five matches against Catfish Carl, Bayou Belle, Deacon Dupree and Old Man River','A back room at Titan and Sovereign stakes','The Riverside Track leads on to Neon Bay'],tours:[],fast:'shack'});
{const need={port:()=>gateReq('port')+', then the Coast Highway from Neon Bay',fair:()=>gateReq('fair')+', then Lantern Lane from Port Meridian',sov:()=>gateReq('sov')+', then the Gilded Highway from Carnival Row'};TOWNS.forEach(t=>{if(need[t.id])t.need=need[t.id]})}
Object.assign(GD_ADJ,{bay:['rd1','rd2','rd6'],fair:['rd3','rd4','rd5'],rd5:['fair','shack'],rd6:['shack','bay'],shack:['rd5','rd6']});
Object.assign(GD_EXIT,{bay:{rd1:'bayroad',rd2:'sovgate',rd6:'bayou'},fair:{rd3:'exit_dn',rd4:'exit_up',rd5:'exit_swamp'},rd5:{shack:'rdtop',fair:'rdbot'},rd6:{bay:'rdtop',shack:'rdbot'},shack:{rd5:'exit_a',rd6:'exit_b'}});
Object.assign(GD_NAME,{rd5:'the Bayou Trail',rd6:'the Riverside Track',shack:'The Shack'});
gdHop=function(a,b){if(a===b)return null;const q=[[a,null]],seen={[a]:1};while(q.length){const[n,f]=q.shift();for(const m of GD_ADJ[n]){if(seen[m])continue;if(/^rd/.test(n)&&!/^rd/.test(m)&&roadGate(m))continue;seen[m]=1;const ff=f||m;if(m===b)return ff;q.push([m,ff])}}return null};
const GNEXT={bay:'town',port:'bay',fair:'port',sov:'fair',shack:'fair'};
function ctBlocked(sc){const chain=[];let t=sc;while(GNEXT[t]){chain.unshift(t);t=GNEXT[t]}
 for(const s of chain){if(!ctSeen(s)&&roadGate(s)){const n=PROG.camp||0,pgi=PAGES.findIndex(p=>Math.min(n,CAMP.length-1)>=p.from&&Math.min(n,CAMP.length-1)<=p.to),tk=TIER_KEY[PAGE_TIER[pgi]];
  if(GATES[s].camp>n)return{sc:tk,poi:tk==='town'?'lodge':'cboard',desc:'Clear campaign stage '+GATES[s].camp+' to open the road ('+(n+1)+' next)'}}}return null}
{const _gg=gdGoal;gdGoal=function(){const g=_gg();if(g&&GNEXT[g.sc]){const b=ctBlocked(g.sc);if(b)return b}return g}}
/* ---- the world map ---- */
const WM={town:[52,328],hike:[150,338],bay:[52,238],port:[86,142],fair:[182,92],sov:[268,40],shack:[196,226]};
const WM_E=[['town','bay','rd1'],['bay','port','rd2'],['port','fair','rd3'],['fair','sov','rd4'],['fair','shack','rd5'],['shack','bay','rd6']];
const WM_N={town:['🏘️','Poker Town'],hike:['🥾','Trail'],bay:['🌃','Neon Bay'],port:['⚓','Port Meridian'],fair:['🎪','Carnival Row'],sov:['👑','Sovereign City'],shack:['🐊','The Shack']};
function wmClosed(a,b){return[a,b].some(t=>GATES[t]&&!ctSeen(t)&&roadGate(t))}
function twMap(){twPanel('🗺️ World map',b=>{const cur=TW.sc,mid=(a,c)=>[(WM[a][0]+WM[c][0])/2,(WM[a][1]+WM[c][1])/2];let s='<svg viewBox="0 0 320 372" style="width:100%;display:block;border-radius:12px;background:linear-gradient(#e9d9ae,#d8c28a)">';
 s+='<path d="M312 120 C262 170 292 230 238 262 S150 300 140 372" fill="none" stroke="#6ab0d0" stroke-width="11" opacity=".55"/><ellipse cx="196" cy="236" rx="46" ry="30" fill="#5d7a4a" opacity=".35"/><path d="M0 70 Q28 90 30 140 T6 230 L0 230Z" fill="#6ab0d0" opacity=".5"/>';
 WM_E.forEach(e=>{const a=WM[e[0]],c=WM[e[1]],cl=wmClosed(e[0],e[1]),m=mid(e[0],e[1]);s+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+c[0]+'" y2="'+c[1]+'" stroke="'+(cl?'#a33':'#7a5a30')+'" stroke-width="5" stroke-linecap="round"'+(cl?' stroke-dasharray="2 9"':'')+'/>';if(cl)s+='<text x="'+m[0]+'" y="'+(m[1]+5)+'" text-anchor="middle" font-size="15">🔒</text>'});
 s+='<line x1="'+WM.town[0]+'" y1="'+WM.town[1]+'" x2="'+WM.hike[0]+'" y2="'+WM.hike[1]+'" stroke="#7a5a30" stroke-width="3" stroke-dasharray="4 5"/>';
 if(homeS()>0)s+='<text x="'+(WM.town[0]+6)+'" y="'+((WM.town[1]+WM.bay[1])/2)+'" font-size="15">🏡</text>';
 Object.keys(WM).forEach(k=>{const p=WM[k],seen=k==='hike'||ctSeen(k),here=cur===k;s+='<g data-n="'+k+'" style="cursor:pointer"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(here?22:18)+'" fill="'+(seen?'#f7ecc6':'#6e6a60')+'" stroke="'+(here?'#e8135f':seen?'#b58a2a':'#444')+'" stroke-width="'+(here?3.5:2.5)+'"/><text x="'+p[0]+'" y="'+(p[1]+6)+'" text-anchor="middle" font-size="19" opacity="'+(seen?1:.55)+'">'+WM_N[k][0]+'</text><text x="'+p[0]+'" y="'+(p[1]+34)+'" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2a1a08" stroke="#f4e8c0" stroke-width="3" paint-order="stroke">'+WM_N[k][1]+(seen?'':' 🔒')+'</text></g>'});
 const road=WM_E.find(e=>e[2]===cur);if(road){const m=mid(road[0],road[1]);s+='<text x="'+m[0]+'" y="'+(m[1]-8)+'" text-anchor="middle" font-size="16">📍</text>'}else if(cur==='hike')s+='';
 s+='</svg>';const d=document.createElement('div');d.innerHTML=s;b.append(d);
 d.querySelectorAll('g[data-n]').forEach(g=>g.onclick=()=>{const k=g.dataset.n;if(k==='hike'){$('twpanel').style.display='none';twFade(()=>twScene('hike'));return}
  if(!ctSeen(k)&&!hasKey()){toast('🔒 '+WM_N[k][1]+': '+(GATES[k]?gateReq(k)+'. ':'')+ctHow(k));return}if(cur===k){toast('You are already in '+WM_N[k][1]);return}$('twpanel').style.display='none';twFade(()=>twScene(k))});
 const L=document.createElement('div');L.className='twnote';L.innerHTML='<b>Where to next</b>';const ul=document.createElement('ul');ul.style.cssText='margin:6px 0 0;padding-left:18px;font-size:12.5px;line-height:1.5';
 ['bay','port','fair','shack','sov'].forEach(k=>{const li=document.createElement('li'),m=roadGate(k);li.textContent=WM_N[k][0]+' '+WM_N[k][1]+': '+(ctSeen(k)?'visited. Tap it on the map to travel.':m?m.replace(/^\S+\s/,''):'the road is open. Walk it.');ul.append(li)});L.append(ul);b.append(L);
 twNote(b,'Town guide','What each town offers.','Open',()=>twGuide())})}
$('twmap').onclick=()=>twMap();
{const bt=document.createElement('button');bt.id='wmapbtn';bt.className='link';bt.textContent='🗺️ World map';const row=document.querySelector('.townrow');if(row&&row.parentNode)row.parentNode.insertBefore(bt,row.nextSibling);bt.onclick=()=>{openTown();twMap()}}

/* ---- master key: opens every road checkpoint for exploring. Campaign games stay locked until earned. Remove by setting MASTER_KEY=false ---- */
function mkToggle(){const q=ctQ();q.v.mk=q.v.mk?0:1;saveProg(true);twPanel('🗝️ Master key',b=>{twNote(b,q.v.mk?'The key is in your pocket':'The key is back on its hook',q.v.mk?'Every road checkpoint is open. Explore any town and path. Campaign stages and the Shack matches still need real progress.':'The checkpoints are closed again and the roads follow campaign progress.',q.v.mk?'Put it back':'Take it again',()=>mkToggle());twNote(b,'Why it is here','A test key for exploring the whole world early. It will be removed later.','Close',()=>$('twpanel').style.display='none')})}
if(MASTER_KEY){const k={id:'masterkey',n:'Master key',e:'🗝️',x:6.2,y:5.4,w:1.2,h:1.2,dx:6.8,dy:6.4,ns:1,a:'Opens every road for exploring',btn:'🗝️ Take the master key',draw:(c,p,night,t)=>{const X=p.x*TT+10,Y=p.y*TT+8,g=.5+.5*Math.sin(t*3);c.save();c.globalAlpha=.25+.3*g;c.fillStyle='#ffd24a';c.beginPath();c.arc(X,Y,16+g*3,0,7);c.fill();c.restore();c.fillStyle='#6b4a2a';c.fillRect(X-10,Y+7,20,3);c.fillRect(X-8,Y+9,2,6);c.fillRect(X+6,Y+9,2,6);twText(c,'🗝️',X,Y-2+Math.sin(t*3)*1.5,14);twText(c,hasKey()?'KEY: ON':'MASTER KEY',X,Y+17,4.2,hasKey()?'#9be564':'#ffd24a','#000a')}};TWN.poi.push(k)}
{const _ta=twAct;twAct=async function(id){if(id==='masterkey')return mkToggle();return _ta(id)}}
