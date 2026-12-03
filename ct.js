/* ---------- five towns: Port Meridian, Carnival Row, the new roads, town quests ---------- */
ROSTER.push(['Skipper Joy','🧢','joy'],['Barker Bix','📣','bix'],['Valet Vance','🧤','vance']);
Object.assign(STY,{
 joy:{t:.6,a:.5,b:.1,f:.9,c:.05,k:.2,z:1.1,x:10,d:900,desc:'A salty dock skipper who plays like she fishes: patient, then sudden'},
 bix:{t:.45,a:.85,b:.35,f:.6,c:.04,k:.3,z:1.6,x:18,d:650,desc:'Carnival barker. Loud, bold, always selling the next bet'},
 vance:{t:.7,a:.5,b:.05,f:1.1,c:0,k:.05,z:.9,x:6,d:1000,desc:'A polite valet who rarely raises and never gossips'}});
Object.assign(TALKN,{
 'Skipper Joy':{w:['Reel it in.','Tide’s with me.','Fresh catch.'],l:['The big one got away.','Slack line.','Next cast.'],b:['Hook’s set.','Feeling a bite.','Reeling you in.']},
 'Barker Bix':{w:['Step right up!','A winner, folks!','Roll up, roll up!'],l:['Not a winner!','Try again, try again!','The house giveth.'],b:['Double or nothing!','Everybody’s a winner!','Bet it all, friend!']},
 'Valet Vance':{w:['Very good.','As you wish.','A pleasure.'],l:['Quite.','Noted.','Of course.'],b:['If I may.','A modest wager.','Carefully, now.']}});
TW_RES.push('Skipper Joy','Barker Bix','Valet Vance','Shark','Raymond','Zen Zoe','Nit Nina','Stoneface','Drunky B','Duke','Lucky Luke','Slick Vic','Turbo','Wild Bill','The Dealer','Sly Pete','Vegas Vera','Professor');
Object.assign(TW_LOC,{'Skipper Joy':'⚓ Port Meridian','Shark':'⚓ Port Meridian','Raymond':'⚓ Port Meridian','Zen Zoe':'⚓ Port Meridian','Nit Nina':'⚓ Port Meridian','Stoneface':'⚓ Port Meridian','Drunky B':'⚓ Port Meridian',
 'Barker Bix':'🛣️ Lantern Lane','Duke':'🎪 Carnival Row','Lucky Luke':'🎪 Carnival Row','Slick Vic':'🎪 Carnival Row','Turbo':'🎪 Carnival Row','Wild Bill':'🎪 Carnival Row','The Dealer':'🎪 Carnival Row',
 'Valet Vance':'🛣️ Gilded Highway','Sly Pete':'👑 Sovereign City','Vegas Vera':'👑 Sovereign City','Professor':'👑 Sovereign City'});
Object.assign(TW_BIO,{'Skipper Joy':'Runs the Fisherman’s Wharf and the Tour Office desk. Reads tides and opponents with the same squint.','Barker Bix':'Sells tickets on Lantern Lane. Has never met a bet he did not call a bargain.','Valet Vance':'Parks the cars of Sovereign City. Knows who arrived with whom, and says nothing.'});
const ctQ=()=>{if(!PROG.tq||typeof PROG.tq!=='object')PROG.tq={};const q=PROG.tq;if(!q.a)q.a={};if(!Array.isArray(q.d))q.d=[];if(!q.v)q.v={};if(!q.y)q.y={};return q};
const ctSeen=k=>k==='town'||(k==='bay'&&!!PROG.bay.visited)||(k==='sov'&&!!PROG.sov.visited)||!!ctQ().v['v_'+k];
const ctHow=k=>({bay:'Walk Old Pine Road south of Poker Town to reach Neon Bay',port:'Take the Coast Highway north from Neon Bay to reach Port Meridian',fair:'Take Lantern Lane from Port Meridian to reach Carnival Row',sov:'Take the Gilded Highway from Carnival Row. Sovereign City opens in Act III'})[k]||'';
const isRd=()=>/^rd[1-4]$/.test(TW.sc);
ACH.push(['port','⚓','Port of call','Visit Port Meridian'],['fair','🎪','Step right up','Visit Carnival Row'],['tourist','🧭','Tourist','Finish the Port Meridian odd jobs'],['carny','🎡','Carnival regular','Finish the Carnival Row odd jobs'],['highroller','🎩','Sovereign regular','Finish the Sovereign odd jobs']);
{const w=ACH.find(a=>a[0]==='wayfarer');if(w)w[3]='Walk all four roads between the towns'}
/* ---- the campaign pages map one to one onto towns ---- */
PAGE_TOWN.length=0;PAGE_TOWN.push('🏘️ Poker Town','🌃 Neon Bay','⚓ Port Meridian','🎪 Carnival Row','👑 Sovereign City');
PAGE_TIER.length=0;PAGE_TIER.push(0,1,2,3,4);TIER_KEY.length=0;TIER_KEY.push('town','bay','port','fair','sov');TIER_NAME.length=0;TIER_NAME.push('Poker Town','Neon Bay','Port Meridian','Carnival Row','Sovereign City');
/* ---- events ---- */
const PORT_EVENTS=[{id:'dock',n:'Dockside Open',field:36,buy:4000,start:4000,every:4,seats:9,lvl:8},{id:'cup',n:'Meridian Cup',field:48,buy:8000,start:5000,every:4,seats:9,lvl:10},{id:'wtf',n:'World Tour Final',field:64,buy:15000,start:7000,every:4,seats:9,lvl:12}];
const FAIR_EVENTS=[{id:'bigtop',n:'Big Top Open',field:40,buy:6000,start:4500,every:4,seats:9,lvl:9},{id:'carn',n:'Carnival Cup',field:60,buy:12000,start:6000,every:4,seats:9,lvl:11}];
const _ebn=evByName;evByName=n=>PORT_EVENTS.concat(FAIR_EVENTS).find(e=>e.n===n)||_ebn(n);
/* ---- geometry shared by the two new towns (same plan as Sovereign City) ---- */
const CTW=18,CTH=30,ctPath=(x,y)=>(x>=7&&x<11)||(y>=11&&y<17);
const CT={
 port:{n:'Port Meridian',W:CTW,H:CTH,water:16,dn:'rd2',up:'rd3',page:2,
  th:{out:'#143c5a',pa:['#a98458','#9f7b50'],pl:['#c9d6d8','#bccbd0'],gr:['#d8c796','#cfbd8b']},
  lamps:[[7,6,'180,230,255','#bfe6ff'],[11,6,'180,230,255','#bfe6ff'],[7,20,'255,226,160','#ffe3a0'],[11,20,'180,230,255','#bfe6ff'],[3,17.6,'255,226,160','#ffe3a0'],[13.8,17.6,'255,226,160','#ffe3a0'],[9,26.5,'180,230,255','#bfe6ff']],
  trees:[[1,12.6,'🌴'],[1,16.4,'🌴'],[5.4,17.1,'🌴'],[14.4,17.3,'🌴'],[1,26,'🌴'],[5.2,27,'🌴'],[14.2,26,'🌴'],[1.2,7.4,'🌴']]},
 fair:{n:'Carnival Row',W:CTW,H:CTH,dn:'rd3',up:'rd4',page:3,
  th:{out:'#1c1530',pa:['#c9a35f','#bf9a58'],pl:['#e8d9b2','#d9c897'],gr:['#40345a','#3a2f52']},
  lamps:[[7,6,'255,200,110','#ffd37a'],[11,6,'255,120,170','#ff8fb5'],[7,20,'255,120,170','#ff8fb5'],[11,20,'255,200,110','#ffd37a'],[3,17.6,'255,200,110','#ffd37a'],[14,17.6,'255,120,170','#ff8fb5'],[9,26.5,'255,200,110','#ffd37a']],
  trees:[[1,12.8,'🎈'],[1,16.2,'🎈'],[5.4,17.1,'🎈'],[16.4,12.8,'🎈'],[16.4,16.4,'🎈'],[1,26,'🌳'],[5.2,27,'🌳'],[14.4,26,'🌳'],[16.2,26,'🌳']]}};
const ctSlot={A:{x:1,y:1.2,w:5.5,h:5,dx:3.75,dy:6.9},B:{x:1,y:8.2,w:5,h:2.6,dx:3.5,dy:11.4},C:{x:1,y:18,w:5.5,h:4.5,dx:3.75,dy:23},D:{x:11.5,y:1.2,w:4,h:5,dx:13.5,dy:6.9},E:{x:11.5,y:8.2,w:4,h:2.6,dx:13.5,dy:11.4},F:{x:11.5,y:18,w:4,h:4.5,dx:13.5,dy:23}};
function ctTile(c,x,y){const T=CT[TW.sc],th=T.th,px=x*TT,py=y*TT,h=hkHash(x,y),r=(h%997)/997,q=(h>>>10)%7;
 if(x<0||x>=T.W||y<0||y>=T.H){c.fillStyle=th.out;c.fillRect(px,py,TT,TT);if(T.water){c.fillStyle='rgba(255,255,255,.07)';c.fillRect(px+(h%9),py+((h>>3)%12),6,1)}else if(r<.3){c.fillStyle=['#ffd37a','#ff8fb5','#fff'][q%3];c.globalAlpha=.55;c.fillRect(px+(h%12),py+((h>>4)%12),2,2);c.globalAlpha=1}return}
 if(T.water&&x>=T.water){const w=Math.sin(TW.clock*1.4+x*.9+y*.5);c.fillStyle=(x+y)&1?'#2a7aa8':'#2872a0';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(255,255,255,'+(.14+.08*w)+')';c.fillRect(px+2,py+5+w*2,10,1.4);c.fillRect(px+5,py+11-w*2,7,1);return}
 if(x>=7&&x<11){const pa=th.pa;c.fillStyle=(x+y)&1?pa[0]:pa[1];c.fillRect(px,py,TT,TT);
  if(TW.sc==='port'){c.fillStyle='rgba(60,30,0,.22)';c.fillRect(px,py+TT-1,TT,1);c.fillRect(px+(y&1?5:11),py,1,TT)}else{c.fillStyle='rgba(120,70,10,.16)';c.fillRect(px,py+TT-1,TT,1);if(r<.22){c.fillStyle=['#ff8fb5','#7ad0ff','#ffd24a','#b980ff'][q&3];c.fillRect(px+(h%12),py+((h>>4)%12),2,2)}}return}
 if(y>=11&&y<17){const pl=th.pl;c.fillStyle=(x+y)&1?pl[0]:pl[1];c.fillRect(px,py,TT,TT);c.fillStyle='rgba(0,0,0,.08)';c.fillRect(px,py+TT-1,TT,1);c.fillRect(px+TT-1,py,1,TT);
  if(TW.sc==='fair'&&((x+y)&3)===0){c.fillStyle='rgba(200,40,60,.18)';c.fillRect(px+2,py+2,TT-4,TT-4)}return}
 const gr=th.gr;c.fillStyle=(x+y)&1?gr[0]:gr[1];c.fillRect(px,py,TT,TT);
 if(TW.sc==='port'){if(x===15){c.fillStyle=(y&1)?'#a98458':'#9f7b50';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(60,30,0,.25)';c.fillRect(px,py+TT-1,TT,1);return}
  if(r<.1){c.fillStyle='rgba(255,255,255,.5)';c.fillRect(px+(h%11),py+((h>>4)%11),3,2)}else if(r<.16){c.fillStyle='#e8a090';c.fillRect(px+6,py+8,2,2)}}
 else{if(r<.14){c.fillStyle=['#ff8fb5','#7ad0ff','#ffd24a','#b980ff'][q&3];c.fillRect(px+(h%12),py+((h>>4)%12),2,2)}else if(r<.2){c.fillStyle='rgba(255,255,255,.16)';c.fillRect(px+5,py+9,4,1)}}}
const ctGlow=(c,p,t)=>{if(!p.neon)return;const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.save();c.globalAlpha=.09+.05*Math.sin(t*2+p.x);c.fillStyle=p.neon;c.fillRect(x-8,y-10,w+16,h+18);c.globalAlpha=.5+.3*Math.sin(t*3+p.y);c.strokeStyle=p.neon;c.lineWidth=1.3;c.strokeRect(x-2,y-3,w+4,13);c.restore()};
const ctBld=p=>(c,pp,night,t)=>{(p.custom||twBuilding)(c,pp,night,t);ctGlow(c,pp,t)};
function ctWharf(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+3,y+h-2,w,5);c.fillStyle='#8a6a42';c.fillRect(x,y+14,w,h-14);c.fillStyle='rgba(60,30,0,.25)';for(let i=0;i<6;i++)c.fillRect(x,y+18+i*11,w,1);
 c.fillStyle='#2a7aa8';c.fillRect(x+w-22,y+16,22,h-20);c.fillStyle='#e8e0cf';c.beginPath();c.moveTo(x+w-18,y+h-12);c.lineTo(x+w-4,y+h-12);c.lineTo(x+w-8,y+h-5);c.lineTo(x+w-14,y+h-5);c.fill();c.fillStyle='#b8392d';c.fillRect(x+w-12,y+h-24,1.4,12);c.fillStyle='#fff';c.beginPath();c.moveTo(x+w-10.6,y+h-24);c.lineTo(x+w-3,y+h-19);c.lineTo(x+w-10.6,y+h-14);c.fill();
 c.fillStyle='#6b4a2a';c.fillRect(x+6,y+22,12,10);c.fillRect(x+22,y+28,10,9);c.fillStyle='#4a3320';c.fillRect(x+6,y+26,12,1);c.fillRect(x+22,y+32,10,1);
 c.fillStyle='#2a1a10';c.fillRect(p.dx*TT-6,y+h-4,12,2);twText(c,'🎣',x+22,y+8,12);twText(c,p.n,x+w/2,y+h+6,5,'#fff','#000a')}
function ctWheel(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT,cx=x+w/2,cy=y+30,R=26;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+4,y+h-2,w-8,5);
 c.strokeStyle='#d6d0e0';c.lineWidth=1.6;c.beginPath();c.moveTo(cx-14,y+h);c.lineTo(cx,cy);c.lineTo(cx+14,y+h);c.stroke();
 c.strokeStyle='#ff8fb5';c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,R,0,7);c.stroke();c.beginPath();c.arc(cx,cy,R*.55,0,7);c.stroke();
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+t*.35,X=cx+Math.cos(a)*R,Y=cy+Math.sin(a)*R;c.strokeStyle='#ffd24a';c.lineWidth=1;c.beginPath();c.moveTo(cx,cy);c.lineTo(X,Y);c.stroke();c.fillStyle=['#ff5f8f','#4fc3f7','#ffd24a','#9be564'][i&3];c.fillRect(X-3,Y-1,6,5);c.fillStyle='#fff';c.fillRect(X-1,Y-3,2,2);
  c.fillStyle=(Math.floor(t*4)+i)%2?'#fff4c0':'#ffd24a';c.fillRect(cx+Math.cos(a+.39)*R-1,cy+Math.sin(a+.39)*R-1,2,2)}
 c.fillStyle='#ffd24a';c.beginPath();c.arc(cx,cy,3,0,7);c.fill();twText(c,p.n,x+w/2,y+h+6,5,'#fff','#000a')}
function ctTentB(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+3,y+h-2,w,5);
 const n=6;for(let i=0;i<n;i++){c.fillStyle=i&1?'#fff4e0':'#c0392b';c.beginPath();c.moveTo(x+i*w/n,y+h);c.lineTo(x+w/2,y+4);c.lineTo(x+(i+1)*w/n,y+h);c.fill()}
 c.fillStyle='#2a1a10';c.beginPath();c.moveTo(p.dx*TT-8,y+h);c.lineTo(p.dx*TT,y+h-18);c.lineTo(p.dx*TT+8,y+h);c.fill();c.fillStyle='#ffd24a';c.fillRect(x+w/2-1,y-4,2,9);c.fillStyle='#e8135f';c.beginPath();c.moveTo(x+w/2+1,y-4);c.lineTo(x+w/2+9,y-1);c.lineTo(x+w/2+1,y+2);c.fill();
 twText(c,p.e,x+w/2,y+20,12);twText(c,p.n,x+w/2,y+h+6,5,'#fff','#000a')}
function ctSignDraw(txt,col,icon){return (c,p,night,t)=>{const x=p.x*TT,y=p.y*TT;c.fillStyle='#4a3320';c.fillRect(x+3,y-4,3,16);c.fillRect(x+26,y-4,3,16);c.fillStyle=col;c.fillRect(x,y-10,32,9);c.strokeStyle='#fff8';c.strokeRect(x,y-10,32,9);twText(c,txt,x+16,y-3.8,4.4,'#fff');if(icon)twText(c,icon,x+16,y-15,9)}}
const cbDraw2=(c,p,night,t)=>cbDraw(c,p,night,t);
function ctPois(name){const S=ctSlot,B=(id,n,e,s,col,roof,a,neon,custom,btn)=>Object.assign({id,n,e,c:col,r:roof,a,neon,custom,btn},S[s]);const out=[];
 if(name==='port'){out.push(
  B('terminal','Tour Terminal','✈️','A','#dfe9ee','#2a7aa8','World Tour tournaments','#38e8ff'),
  B('sdden','Short-Deck Den','🎲','B','#3a4a5c','#c9772f','Short-deck cash games','#ffb347'),
  B('wharf','Fisherman’s Wharf','🎣','C',null,null,'Cast a line (daily)','#38e8ff',ctWharf),
  B('pub','Drunk Tank Pub','🍺','D','#6b4a2a','#a03a2a','Crazy Pineapple','#ff8f5a'),
  B('hilo','Hi/Lo Harbour Club','🌗','E','#27465c','#38a0c4','Omaha Hi/Lo','#7ad0ff'),
  B('tour','Tour Office','📜','F','#b8a47a','#2f5f7f','Odd jobs and quests','#ffd37a'));}
 else{out.push(
  B('cafe','Courchevel Café','☕','A','#7a3b5a','#e8a13c','Pot-limit Courchevel','#ffb347'),
  B('irish','The Irish Pub','🍀','B','#1f5a3a','#c9a850','Irish poker','#6be58a'),
  B('wheel','Grand Wheel','🎡','C',null,null,'Spin the wheel (daily)','#ff8fb5',ctWheel),
  B('bigo','Big O Boulevard','🎭','D','#5a2a7a','#e8135f','Big O Hi/Lo','#ff5f8f'),
  B('dens','Dealer’s Den','🎩','E','#2a2236','#b980ff','Dealer’s Choice and the Big Top','#b980ff'),
  B('tour','Fun-Fair Office','📜','F',null,null,'Odd jobs and quests','#ffd37a',ctTentB));}
 out.push({id:'cboard',n:'Campaign Board',e:'🏕️',x:7,y:19.4,w:2,h:1.5,dx:8,dy:21,ns:1,btn:'🏕️ Read the campaign board',a:'Campaign stages',draw:cbDraw},
  {id:'exit_up',n:name==='port'?'Lantern Lane':'Gilded Highway',e:'🛣️',x:8,y:.5,w:2,h:1.2,dx:9,dy:1.9,ns:1,btn:name==='port'?'🏮 Take Lantern Lane to Carnival Row':'👑 Take the Gilded Highway to Sovereign City',draw:name==='port'?ctSignDraw('🏮 Carnival Row','#7a2a8a'):ctSignDraw('👑 Sovereign','#b08a20')},
  {id:'exit_dn',n:name==='port'?'Coast Highway':'Lantern Lane',e:'🛣️',x:8,y:28.4,w:2,h:1.2,dx:9,dy:27.6,ns:1,btn:name==='port'?'🌃 Take the Coast Highway back to Neon Bay':'⚓ Take Lantern Lane back to Port Meridian',draw:name==='port'?ctSignDraw('🌃 Neon Bay','#ad2a6e'):ctSignDraw('⚓ Port Meridian','#1f8aa8')});
 out.forEach(p=>{if(!p.draw)p.draw=ctBld(p)});return out}
const ctMonument={y:14.6,f:(c,night,t)=>{const T=CT[TW.sc],x=9*TT,y=14*TT;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y+13,20,7,0,0,7);c.fill();
 if(TW.sc==='port'){c.fillStyle='#bcb59f';c.beginPath();c.ellipse(x,y+8,18,8,0,0,7);c.fill();c.fillStyle='#2a7aa8';c.beginPath();c.ellipse(x,y+7,15,6,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=.8;const q=(t*.5)%1;c.beginPath();c.ellipse(x,y+7,4+q*11,1.5+q*4,0,0,7);c.stroke();c.fillStyle='#8a8a9a';c.fillRect(x-2,y-6,4,13);twText(c,'⚓',x,y-9,12)}
 else{const rot=t*.6;c.fillStyle='#e8d9b2';c.beginPath();c.ellipse(x,y+9,19,8,0,0,7);c.fill();c.fillStyle='#8a2a4a';c.beginPath();c.ellipse(x,y+7,16,6,0,0,7);c.fill();c.fillStyle='#ffd24a';c.fillRect(x-1.5,y-8,3,15);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+rot,X=x+Math.cos(a)*11,Y=y+4+Math.sin(a)*3.4;c.fillStyle=['#ff5f8f','#4fc3f7','#ffd24a'][i%3];c.fillRect(X-2,Y-4,4,5)}
  c.fillStyle='#c0392b';c.beginPath();c.moveTo(x-17,y-5);c.lineTo(x,y-14);c.lineTo(x+17,y-5);c.fill();c.fillStyle='#fff4e0';c.beginPath();c.moveTo(x-6,y-5);c.lineTo(x,y-14);c.lineTo(x+6,y-5);c.fill();twText(c,'🎠',x,y-1+Math.sin(t*3)*1.2,10)}}};
function ctProp(x,y,e,s){return{y:y,f:c=>{c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(x*TT,y*TT+1,s*.45,2.2,0,0,7);c.fill();twText(c,e,x*TT,y*TT-s*.35,s)}}}
function ctS(name){const T=CT[name],poi=ctPois(name),props=[ctMonument],sol=poi.filter(p=>!p.ns).map(p=>({x:p.x,y:p.y,w:p.w,h:p.h})).concat([{x:8,y:13,w:2,h:2}],T.trees.map(t=>({x:t[0]+.15,y:t[1]+.15,w:.7,h:.7})));
 if(T.water){sol.push({x:T.water-.2,y:0,w:3,h:T.H});props.push(ctProp(16.6,5,'⛵',12),ctProp(17,22,'🛥️',12),ctProp(15.4,13.4,'📦',10),ctProp(15.4,15.6,'🛢️',10),ctProp(6,17.4,'🧳',9),ctProp(12.6,17.5,'📦',9))}
 else props.push(ctProp(6,17.4,'🍿',11),ctProp(12.6,17.5,'🎟️',9),ctProp(16.2,18.6,'🎈',13),ctProp(16.6,14,'🎪',15));
 return{w:T.W,h:T.H,poi,sol,trees:T.trees,props,way:[[9,10],[9,18],[4,13],[14,13],[9,24],[4,16],[14,16],[9,4]],path:ctPath,mx:9,my:15}}
function ctNpcs(name){const mk=(n,x,y,idle,item,sit)=>{const r=ROSTER.find(q=>q[0]===n)||[n,'🙂','bal'];return{n:r[0],e:r[1],sk:r[2],x,y,home:{x,y,idle,item,rad:0,sit:sit||0},r:.28,tx:null,ty:null,wait:Math.random()*3,stuck:0}};
 return name==='port'?[mk('Shark',13.4,13.2,.4,'🥤'),mk('Raymond',4.4,13.4,.45,'🍺'),mk('Zen Zoe',3.6,15.8,.3,'🍵'),mk('Nit Nina',14.4,15.8,.2,'📖'),mk('Stoneface',5.6,12.2,.1,null),mk('Drunky B',12.2,12.0,.7,'🍻'),mk('Skipper Joy',5.6,23.6,.4,'🎣')]
  :[mk('Duke',4.2,13.0,.4,'🥃'),mk('Lucky Luke',14.2,13.4,.6,'🎲'),mk('Slick Vic',3.8,15.8,.4,'🍸'),mk('Turbo',14.4,15.8,.8,'🥤'),mk('Wild Bill',12.4,12.0,.5,'🤠'),mk('The Dealer',5.8,12.2,.1,'🃏')]}
function ctSpawn(name,from){const T=CT[name];if(from===T.up){TW.px=9;TW.py=2.8}else{TW.px=9;TW.py=26.2}
 const q=ctQ();if(!q.v['v_'+name]){q.v['v_'+name]=1;grant(name);saveProg(true)}}
/* ---- town quests ---- */
const CT_QUESTS={
 port:{by:'Skipper Joy',title:'📜 Tour Office',list:[
  {id:'p1',t:'Passport stamps',d:'Say hello to Shark and Raymond. The Tour likes to know who is in town.',o:[{k:'talk',w:'Shark'},{k:'talk',w:'Raymond'}],xp:80},
  {id:'p2',t:'Catch of the day',d:'Cast a line at the Fisherman’s Wharf, then win 3 hands anywhere.',o:[{k:'visit',w:'wharf'},{k:'wins',n:3}],xp:120},
  {id:'p3',t:'Clear the Tour',d:'Finish The World Tour on the campaign (stage 21).',o:[{k:'camp',n:21}],xp:300,ach:'tourist'}]},
 fair:{by:'Barker Bix',title:'📜 Fun-Fair Office',list:[
  {id:'f1',t:'Roll up, roll up',d:'Spin the Grand Wheel and say hello to Duke.',o:[{k:'visit',w:'wheel'},{k:'talk',w:'Duke'}],xp:80},
  {id:'f2',t:'Four games, one ticket',d:'Win 5 hands. Any table, any game. The crowd loves a winner.',o:[{k:'wins',n:5}],xp:150},
  {id:'f3',t:'The Dealer is watching',d:'Finish The Mixed Games on the campaign (stage 28).',o:[{k:'camp',n:28}],xp:350,ach:'carny'}]},
 sov:{by:'Dee',title:'📜 Concierge Desk',list:[
  {id:'s1',t:'Papers, please',d:'Introduce yourself to Dee and Lady Aurelia. Presentation matters.',o:[{k:'talk',w:'Dee'},{k:'talk',w:'Lady Aurelia'}],xp:100},
  {id:'s2',t:'Salon regular',d:'Visit the Stud Salon, then win 5 hands.',o:[{k:'visit',w:'studhall'},{k:'wins',n:5}],xp:200},
  {id:'s3',t:'The Rotation',d:'Finish Stud & H.O.R.S.E. on the campaign (stage 35).',o:[{k:'camp',n:35}],xp:500,ach:'highroller'}]}};
const CT_VIS={wharf:'Cast a line at the Wharf',wheel:'Spin the Grand Wheel',studhall:'Visit the Stud Salon'};
function ctProg(o,st){const q=ctQ();
 if(o.k==='talk')return[!!q.v['t_'+o.w],'Talk to '+o.w];
 if(o.k==='visit')return[!!q.v['u_'+o.w],CT_VIS[o.w]||'Visit '+o.w];
 const b=(st&&st.b)||{hands:PROG.hands,wins:PROG.wins};
 if(o.k==='wins'){const v=Math.max(0,Math.min(o.n,(PROG.wins||0)-b.wins));return[v>=o.n,'Win '+o.n+' hands ('+v+'/'+o.n+')']}
 const v=Math.min(o.n,PROG.camp||0);return[v>=o.n,'Clear campaign stage '+o.n+' ('+v+'/'+o.n+')']}
function ctQuests(tk){const T=CT_QUESTS[tk],q=ctQ();twPanel(T.title,b=>{
 twNote(b,T.by+' has work','Odd jobs for visitors. Finish them for XP and bragging rights ('+T.list.filter(x=>q.d.indexOf(x.id)>=0).length+'/'+T.list.length+' done).');
 let open=true;T.list.forEach(x=>{if(q.d.indexOf(x.id)>=0){twNote(b,'✅ '+x.t,'Done. +'+x.xp+' XP.');return}
  if(!open){twNote(b,'🔒 '+x.t,'Finish the job above first.');return}open=false;
  const acc=q.a[x.id],ps=x.o.map(o=>ctProg(o,acc)),all=ps.every(p=>p[0]),line=ps.map(p=>(p[0]?'✅ ':'⬜ ')+p[1]).join(' · ');
  if(!acc)twNote(b,'📜 '+x.t,x.d,'Accept the job',()=>{q.a[x.id]={b:{hands:PROG.hands||0,wins:PROG.wins||0}};saveProg(false);ctQuests(tk)});
  else if(all)twNote(b,'⭐ '+x.t,line,'Claim +'+x.xp+' XP',()=>{q.d.push(x.id);addXp(x.xp);if(x.ach)grant(x.ach);toast('📜 '+x.t+' done (+'+x.xp+' XP)');saveProg(true);ctQuests(tk)});
  else twNote(b,'⭐ '+x.t,x.d+' '+line)})})}
function ctTalk(n){const q=ctQ();if(!q.v['t_'+n.n]){q.v['t_'+n.n]=1;saveProg(false)}}
const ctSeed=()=>new Date().toDateString();
function ctDaily(key,xp,fn){const q=ctQ();let g='';if(q.y[key]!==ctSeed()){q.y[key]=ctSeed();addXp(xp);g=' (+'+xp+' XP)';saveProg(false)}return fn(g)}
/* ---- venues: unique cash games per town ---- */
async function ctTable(game,stk){const st=STAKES[stk];if(lvl()<st.lvl){toast('🔒 '+st.n+' stakes unlock at level '+st.lvl+'. You are level '+lvl()+'.');return}
 TW.fromTown=1;hideTown();$('tour').checked=false;$('err').textContent='';await createTable(game,6,stk);
 if(!MP){TW.fromTown=0;const e=$('err').textContent;if(e)toast(e);openTown()}else{$('tbtown').style.display='inline-block';townHint()}}
const ctBest=ids=>{let b=ids[0];ids.forEach(i=>{if(lvl()>=STAKES[i].lvl)b=i});return b};
function ctVenue(title,blurb,games,ids,extra){twPanel(title,b=>{twNote(b,title.replace(/^\S+\s/,''),blurb);
 games.forEach(g=>{const s=ctBest(ids),st=STAKES[s],ok=lvl()>=st.lvl;twNote(b,GAMES[g].n+' · '+st.n+' '+st.sb.toLocaleString('en-GB')+'/'+st.bb.toLocaleString('en-GB'),'Buy-in £'+st.buy.toLocaleString('en-GB')+(ok?'.':'. Unlocks at level '+st.lvl+'.'),ok?'Take a seat':null,ok?()=>{$('twpanel').style.display='none';ctTable(g,s)}:null)});
 if(extra)extra(b)})}
const ctEvents=(b,evs)=>evs.forEach(ev=>twNote(b,ev.n+' · £'+ev.buy.toLocaleString('en-GB'),ev.field+' players, '+ev.start.toLocaleString('en-GB')+' chips, blinds rise every '+ev.every+' hands. Top '+mttPaid(ev.field)+' get paid, first prize about £'+mttPrize(1,ev.field,ev.buy).toLocaleString('en-GB')+'. Unlocks at level '+ev.lvl+'.',lvl()>=ev.lvl?'Enter':null,lvl()>=ev.lvl?()=>{$('twpanel').style.display='none';bayTable(null,true,ev)}:null));
const FISH=[['🐟','a plump perch',25],['🐠','a tropical surprise',35],['🦀','an angry crab',30],['🥾','an old boot',10],['🦑','a squid who owes Dan money',45],['🎰','a waterlogged slot token',50]];
const WHEEL=[['🍬','a bag of candy',20],['🎟️','a ticket stub',30],['🎈','a balloon',40],['🧸','a prize teddy',60],['💰','a bag of chips',80],['🌟','the golden ticket',150]];
async function ctAct(id){const sc=TW.sc,T=CT[sc],q=ctQ();
 if(id==='cboard')return campBoard(T.page);
 if(id==='exit_dn')return twFade(()=>twScene(T.dn,sc));
 if(id==='exit_up'){if(sc==='fair'&&(PROG.story.ch||1)<7){toast('👑 Sovereign City is invitation only. Finish Act II first.');return}return twFade(()=>twScene(T.up,sc))}
 if(id==='tour')return ctQuests(sc);
 if(sc==='port'){
  if(id==='terminal')return twPanel('✈️ Tour Terminal',b=>{twNote(b,'Departures','Three stops on the World Tour. Each one is a bigger field than the last.');ctEvents(b,PORT_EVENTS)});
  if(id==='sdden')return ctVenue('🎲 Short-Deck Den','No twos through fives. Flushes beat full houses. The dockhands love it.',['shortdeck'],[1,2]);
  if(id==='pub')return ctVenue('🍺 Drunk Tank Pub','Crazy Pineapple, served by Drunky B. Three cards, discard one on the flop.',['pineapple'],[1,2]);
  if(id==='hilo')return ctVenue('🌗 Hi/Lo Harbour Club','Pot-limit Omaha Hi/Lo. Half the pot goes to the low hand, if there is one.',['omahahl'],[1,2]);
  if(id==='wharf'){q.v.u_wharf=1;return ctDaily('wharf',0,g=>{const f=g?FISH[Math.random()*FISH.length|0]:null;if(f)addXp(f[2]);twPanel('🎣 Fisherman’s Wharf',b=>{twNote(b,f?'You cast a line':'The tide is quiet','Skipper Joy hands you a rod. '+(f?'You reel in '+f[1]+' '+f[0]+' (+'+f[2]+' XP). Joy squints: “Fish like that, you play like.”':'“One cast a day, friend. The fish need a rest too.”'),'Back to the dock',()=>$('twpanel').style.display='none')})})}} else{
  if(id==='cafe')return ctVenue('☕ Courchevel Café','Five hole cards, but the first flop card is shown before the betting starts.',['courchevel'],[1,2]);
  if(id==='irish')return ctVenue('🍀 The Irish Pub','Four hole cards, discard two after the flop. Good craic, bad beats.',['irish'],[1,2]);
  if(id==='bigo')return ctVenue('🎭 Big O Boulevard','Five-card Omaha Hi/Lo. Everyone has a draw to something.',['bigo'],[1,2]);
  if(id==='dens')return ctVenue('🎩 Dealer’s Den','Whoever deals picks the game. The Dealer says every hand is a surprise.',['dealers'],[1,2],b=>{twNote(b,'The Big Top','Two tournaments under the canvas.');ctEvents(b,FAIR_EVENTS)});
  if(id==='wheel'){q.v.u_wheel=1;return ctDaily('wheel',0,g=>{const w=g?WHEEL[Math.random()*WHEEL.length|0]:null;if(w)addXp(w[2]);twPanel('🎡 Grand Wheel',b=>{twNote(b,w?'The wheel clicks round…':'The wheel is resting','Barker Bix grins. '+(w?'It lands on '+w[1]+' '+w[0]+' (+'+w[2]+' XP).':'“One spin a day, friend. Come back tomorrow.”'),'Back to the fair',()=>$('twpanel').style.display='none')})})}}}
/* ---- Sovereign City gets its stud and limit rooms, and a quest desk ---- */
{const clear=(a,b)=>{for(let i=SOV_TREES.length-1;i>=0;i--){const t=SOV_TREES[i];if(a(t))SOV_TREES.splice(i,1)}};clear(t=>t[1]>=24||(t[1]>=8&&t[1]<11&&t[0]<7));
 const mk=(id,n,e,x,y,w,h,dx,dy,col,roof,a)=>{const p={id,n,e,x,y,w,h,dx,dy,c:col,r:roof,a};p.draw=sovDraw(p);SOV_POI.push(p)};
 mk('studhall','Stud Salon','🃏',1,24.3,5.5,3.4,3.75,28.3,'#5a1f2e','#d6b44a','Stud, Razz and Stud Hi/Lo');
 mk('limit','Limit Hall','♠️',11.5,24.3,5.5,3.4,14.25,28.3,'#1f2e5a','#d6b44a','Limit Hold’em and Limit Omaha Hi/Lo');
 mk('horse','H.O.R.S.E. Room','🐴',1,8.2,5,2.6,3.5,11.4,'#3a2a1a','#e8d8a8','The full rotation');
 SOV_POI.push({id:'tour',n:'Concierge Desk',e:'📜',x:9.2,y:19.4,w:2,h:1.5,dx:10.2,dy:21,ns:1,btn:'📜 Ask the concierge for work',a:'Odd jobs and quests',draw:(c,p,night,t)=>{const x=p.x*TT,y=p.y*TT;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+2,y+22,28,4);c.fillStyle='#4a3320';c.fillRect(x+3,y+6,2,18);c.fillRect(x+27,y+6,2,18);c.fillStyle='#d6b44a';c.fillRect(x,y-8,32,20);c.fillStyle='#14161f';c.fillRect(x+3,y-5,26,14);twText(c,'📜',x+16,y-12,9);twText(c,'CONCIERGE',x+16,y+2,3.8,'#ffd24a')}});
 const _sa=sovAct;sovAct=async function(id){
  if(id==='studhall'){ctQ().v.u_studhall=1;return ctVenue('🃏 Stud Salon','No community cards: every card you hold is on show to the table.',['stud','razz','stud8'],[2,3])}
  if(id==='limit')return ctVenue('♠️ Limit Hall','Fixed bets, a lot of patience, and not a single all-in.',['lhold','lomaha8'],[2,3]);
  if(id==='horse')return ctVenue('🐴 H.O.R.S.E. Room','Hold’em, Omaha Hi/Lo, Razz, Stud, Stud Hi/Lo. The game changes every orbit.',['horse'],[2,3]);
  if(id==='tour')return ctQuests('sov');
  if(id==='cboard')return campBoard(4);
  if(id==='sovroad')return twFade(()=>twScene('rd4','sov'));
  return _sa(id)};
 const _sn=sovNpcs;sovNpcs=function(){const a=_sn(),mk=(n,x,y,idle,item)=>{const r=ROSTER.find(q=>q[0]===n);return{n:r[0],e:r[1],sk:r[2],x,y,home:{x,y,idle,item,rad:0},r:.28,tx:null,ty:null,wait:Math.random()*3,stuck:0}};
  return a.concat([mk('Sly Pete',2.2,14.4,.4,'🚬'),mk('Vegas Vera',15.8,15.0,.6,'🎰'),mk('Professor',2.4,16.4,.2,'📚')])}}
/* ---- the old Gilded Highway becomes the Coast Highway; the bay gate now leads to Port Meridian ---- */
{const g=BAY_POI.find(p=>p.id==='sovgate');if(g){g.n='Coast Highway';g.e='⚓';g.btn='⚓ Take the Coast Highway to Port Meridian';g.draw=ctSignDraw('⚓ Port Meridian','#1f8aa8')}}
const _ba=bayAct;bayAct=async function(id){if(id==='sovgate')return twFade(()=>twScene('rd2','bay'));return _ba(id)};
/* ---- road content for the two new roads ---- */
const RD_NEW={
 rd3:{top:['Carnival Row ↑','#7a2a8a','Carnival Row'],bot:['Port Meridian ↓','#1f8aa8','Port Meridian'],sg:['FAIR 1 mi','PORT 1 mi'],cart:['🍿 Popcorn Cart','🍿','“Fresh and hot, friend!” says the vendor, who looks suspiciously like Bix.','Buy a popcorn'],rest:['🏮 Lantern Green','Paper lanterns sway overhead'],lamp:['255,150,90','#ffb070','255,120,170','#ff8fb5']},
 rd4:{top:['Sovereign City ↑','#b08a20','Sovereign City'],bot:['Carnival Row ↓','#7a2a8a','Carnival Row'],sg:['SOV 1 mi','FAIR 1 mi'],cart:['🥂 Champagne Stand','🥂','“Complimentary for guests of the Sovereign,” says the waiter, and slips you a flute.','Take a glass'],rest:['⛲ Gilded Lay-by','Marble steps and a trickling fountain'],lamp:['255,210,110','#ffe08a','255,240,200','#fff4c0']}};
function rdLimo(x,y){return{y:y+1.2,f:(c,night)=>{const X=x*TT,Y=y*TT;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(X+2,Y+18,58,5);c.fillStyle='#14161f';c.fillRect(X,Y+6,58,13);c.fillStyle='#262a38';c.fillRect(X+8,Y+1,36,8);c.fillStyle='#9fc3d6';c.fillRect(X+11,Y+3,13,5);c.fillRect(X+27,Y+3,13,5);c.fillStyle='#d6b44a';c.fillRect(X,Y+12,58,1.4);
  c.fillStyle='#222';[X+10,X+46].forEach(wx=>{c.beginPath();c.arc(wx,Y+19,4,0,7);c.fill();c.fillStyle='#d6b44a';c.beginPath();c.arc(wx,Y+19,1.6,0,7);c.fill();c.fillStyle='#222'});twText(c,'SOV',X+30,Y+15.4,3.4,'#ffd24a');
  if(night>.05){c.save();c.globalAlpha=.3;c.fillStyle='#fff3b0';c.fillRect(X+58,Y+8,14,7);c.restore()}}}}
function rdBooth(x,y){return{y:y+2.8,f:(c,night)=>{const X=x*TT,Y=y*TT,t=TW.clock;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(X+1,Y+42,50,5);for(let i=0;i<6;i++){c.fillStyle=i&1?'#fff4e0':'#c0392b';c.beginPath();c.moveTo(X+i*8.6,Y+44);c.lineTo(X+26,Y+8);c.lineTo(X+(i+1)*8.6,Y+44);c.fill()}
  c.fillStyle='#14161f';c.beginPath();c.moveTo(X+18,Y+44);c.lineTo(X+26,Y+26);c.lineTo(X+34,Y+44);c.fill();c.fillStyle='#ffd24a';c.fillRect(X+25,Y+2,2,7);c.save();c.globalAlpha=.25+.25*Math.sin(t*3);c.fillStyle='#ffd24a';c.beginPath();c.arc(X+26,Y+36,9,0,7);c.fill();c.restore();twText(c,'🎟️',X+26,Y+35,8);twText(c,'TICKETS',X+26,Y+52,4.2,'#fff','#000a')}}}
function ctRoad(name,K,poi,sol,props,lamps,A,B,k){const R=RD_NEW[name];
 poi.push(rdEnd('rdtop',R.top[0],R.top[1],A,2.4,R.top[2]),rdEnd('rdbot',R.bot[0],R.bot[1],B,RH-2.4,R.bot[2]));
 if(name==='rd3'){poi.push(rdPoiMk('booth','Ticket booth','🎟️',11.2,11.5,3.2,3.2,12.8,15.6,'Barker Bix’s ticket booth',()=>{},'🎟️ Talk to Bix'));props.push(rdBooth(11.1,11.5));sol.push({x:11.1,y:12.2,w:3.3,h:2.7});
  props.push(rdEm(2.6,30,'🍿',20,1),rdEm(4.2,29.6,'🎠',16,1));sol.push({x:1.5,y:29.4,w:3.4,h:1.4})}
 else{poi.push(rdPoiMk('limo','Valet’s car','🚗',11.2,11.5,4.2,2.2,13.2,14.8,'Valet Vance and the limousine',()=>{},'🚗 Speak with Vance'));props.push(rdLimo(11.2,11.7));sol.push({x:11.2,y:12.3,w:4.2,h:1.9});
  props.push(rdEm(2.6,30,'🥂',18,1),rdEm(4.2,29.6,'🍾',14,1));sol.push({x:1.5,y:29.4,w:3.4,h:1.4})}
 poi.push(rdPoiMk('cart',R.cart[0].replace(/^\S+\s/,''),R.cart[1],4.7,31.6,1.6,1.2,5.4,32.1,R.cart[0],()=>{},R.cart[1]+' '+R.cart[3]));
 poi.push(rdPoiMk('rest',R.rest[0].replace(/^\S+\s/,''),R.rest[0].split(' ')[0],11.2,40.5,3.5,3,12.8,43.6,R.rest[0],()=>{},R.rest[0].split(' ')[0]+' Rest here'));
 props.push(name==='rd3'?rdEm(11.1,40.4,'🎪',20,1):rdPond(11.4,40.8,3.2,2),rdEm(14.7,41.2,name==='rd3'?'🎈':'🏛️',16,1),rdBench(11,44,2.4),rdSign(rdC(7,k)+2.4,7,R.sg[0],R.top[1]),rdSign(rdC(RH-8,k)+2.4,RH-8,R.sg[1],R.bot[1]));
 sol.push({x:11,y:44.2,w:2.4,h:.6},{x:11.1,y:41,w:3.4,h:2});
 [[A,10],[B,RH-12],[7.2,20],[7.2,34],[7.2,46]].forEach(q=>lamps.push([rdC(q[1],k)+(q[1]%4?-2.3:2.3),q[1],q[1]<30?R.lamp[0]:R.lamp[2],q[1]<30?R.lamp[1]:R.lamp[3]]))}
function ctRdAct(id,k){const R=RD_NEW[k];
 if(id==='cart')return ctDaily('cart'+k,15,g=>twPanel(R.cart[0],b=>{twNote(b,R.cart[0].replace(/^\S+\s/,''),g?R.cart[2]+g:'“Back again? One a day, friend.”','Cheers',()=>$('twpanel').style.display='none')}));
 if(id==='booth')return twPanel('🎟️ Barker Bix',b=>{const ch=PROG.story.ch||1;twNote(b,'“Step right up!”','“Carnival Row is a day’s stroll ahead. Courchevel, Irish, Big O, and a Dealer who never lets anyone see a shuffle. Everyone who goes comes back with a story.”');
  twNote(b,'A quiet word',ch>=7?'“Funny thing. Dennis and Vega both walked by, a day apart, same direction. Neither bought a ticket. Both asked about the Dealer.”':'“Keep an eye on the pair who run things in Sovereign City. Word is they are not fond of each other.”','Thanks, Bix',()=>$('twpanel').style.display='none')});
 if(id==='limo')return twPanel('🚗 Valet Vance',b=>{const S=PROG.story,sd=S.side;twNote(b,'“A pleasure.”','“Sovereign City is a short drive. I park the cars. I do not discuss who owns them.”');
  twNote(b,'A quiet word',sd==='dennis'?'“Mr. Dennis’s car is the grey one. It is very clean. I wonder why.”':sd==='vega'?'“Miss Vega’s car has not moved in a week. She walks everywhere. I admire that.”':'“Two cars, two owners, one very polite cold war. I would not pick a side, sir. I would pick a good seat.”','Thank him',()=>$('twpanel').style.display='none')});
 return false}
/* ---- ambient life and flavour lines ---- */
const _ai=ambInit;ambInit=function(sc){_ai(sc);if(!Array.isArray(TW.amb))return;const m=ambMk,A=TW.amb;
 if(sc==='port')A.push(m('🐈',4.4,19.4,{rad:.6,sp:.25}),m('🦀',15.2,19,{rad:1.4,sp:.5,s:8}),m('⛵',17,9,{kind:'swim',sp:.2,rad:3,s:11}),m('🛥️',17,26,{kind:'swim',sp:.2,rad:2,s:11}),m('🕊️',6,4,{kind:'fly',vx:.6,vy:.04,s:8}),m('🕊️',13,20,{kind:'fly',vx:-.5,vy:.03,s:8}),m('🧳',9,10,{kind:'path',sp:.8,s:12}),m('🧑‍✈️',9,20,{kind:'path',sp:.9,s:12}));
 else if(sc==='fair')A.push(m('🤡',9,10,{kind:'path',sp:.9,s:12}),m('🧒',9,20,{kind:'path',sp:1.1,s:11}),m('🐕',5.2,19.4,{rad:2,sp:.9}),m('🎈',4,6,{kind:'fly',vx:.25,vy:-.05,s:11}),m('🎈',15,22,{kind:'fly',vx:-.2,vy:-.04,s:11}),m('🕊️',12,4,{kind:'fly',vx:-.5,vy:.03,s:8}),m('🤹',12.6,13.0,{rad:.5,sp:.3,s:12}));
 else if(sc==='rd3')A.push(m('🦋',6,22,{kind:'fly',vx:.25,vy:.03,s:7}),m('🦋',10,40,{kind:'fly',vx:-.2,vy:.04,s:7}),m('🐈',5,12,{rad:2,sp:.7,s:9}),m('🎈',9,30,{kind:'fly',vx:.15,vy:-.1,s:11}));
 else if(sc==='rd4')A.push(m('🦚',4,40,{rad:2.5,sp:.5,s:11}),m('🦢',13,41.4,{kind:'swim',sp:.2,rad:.5,s:9}),m('🕊️',7,14,{kind:'fly',vx:.5,vy:.04,s:8}),m('🐩',5,20,{rad:2,sp:.7,s:9}))};
const CT_SAY={Shark:['The Tour pays in respect. And chips.','Eat or be eaten, port rat.','I took a boat here. I’ll leave by plane.'],Raymond:['Pull up a crate and a stack.','I run a quiet game and a loud tab.','Port rules: nobody counts anybody’s chips.'],
 'Zen Zoe':['Breathe in. Call. Breathe out. Raise.','The tide takes everyone eventually.','I never chase the low. The low chases me.'],'Nit Nina':['I fold 90 percent. The other ten, I own.','Page 14, rule 3: never bluff a dockhand.','The Nit Convention starts at dawn. Bring a flask.'],
 Stoneface:['…','(Stoneface nods once. It is a whole speech.)','I have a strong feeling. I will not share it.'],'Drunky B':['Cheers! Anyone seen my pineapple?','The tank is closed. The pub, never.','I only fall over at the best tables.'],'Skipper Joy':['Cast early, cast late, never cast scared.','Tide’s turning. So are the tables.','The Tour Office is that way. Mind the cat.'],
 Duke:['Courchevel! One card face up, all the nerve.','Welcome to the Row, where every bet is a ticket.','Order the Café special. Fold the Café special.'],'Lucky Luke':['I never lose. I just pay late.','Irish rules: four cards, no regrets.','Feeling lucky? Don’t say it, just play it.'],
 'Slick Vic':['Big O: five cards, five bad ideas.','Step this way, friend, the low is free.','Everyone has a draw. Nobody has the nuts.'],Turbo:['Faster! Faster! Is the wheel going faster?','I played ten hands while you read this.','Never walk where you can sprint to the felt.'],
 'Wild Bill':['Saloon rules apply: no chairs, no mercy.','Draw me a card and a better memory.','I brought my own horse. It’s outside.'],'The Dealer':['Deal me in. Or not. I decide.','Every game on the Row is mine, friend.','You will want to see what I call next.'],
 'Barker Bix':['Roll up, roll up, one ticket, one story!','The Row is a day ahead. The Dealer is waiting.','Popcorn is the only honest deal in the world.'],
 'Sly Pete':['Seven cards, three face down, one big secret.','Stud rewards the patient and the sly.','Sovereign carpet is soft. So are the stacks.'],'Vegas Vera':['I came for one hand. That was in March.','Everything glitters here. Even the losses.','The H.O.R.S.E. Room changes games. I change tables.'],
 Professor:['The rotation rewards the complete player.','Seven games, one theory: be adaptable.','Limit poker is chess. Pot-limit is war.'],'Valet Vance':['Your car, sir? No? Wise.','A fine evening to arrive.','I see everything and say very little.']};
const _tl=twLine;twLine=function(n){const L=CT_SAY[n.n];if(L&&(CT[TW.sc]||/^rd[34]$/.test(TW.sc)||TW.sc==='sov')&&Math.random()<.7)return L[Math.random()*L.length|0];return _tl(n)};
/* ---- night-time mood ---- */
const _tn3=twNight;twNight=()=>{const n=_tn3(),s=TW.sc;return s==='port'?Math.max(.25,n):s==='fair'?Math.max(.5,n):s==='rd3'?Math.max(.4,n):s==='rd4'?Math.max(.3,n):n};
/* ---- world guide, arrow and the menu mirror ---- */
TOWNS.splice(2,0,
 {id:'port',n:'Port Meridian',e:'⚓',need:()=>'Take the Coast Highway north from Neon Bay',ok:()=>ctSeen('port'),tag:'World Tour: harbour town',news:['Tour Terminal tournaments: Dockside Open, Meridian Cup, World Tour Final','Short-Deck Den, Drunk Tank Pub (Pineapple) and Hi/Lo Harbour Club','Fisherman’s Wharf daily catch and the Tour Office odd jobs','Shark, Raymond, Zen Zoe, Nit Nina, Stoneface, Drunky B and Skipper Joy'],tours:['Dockside Open','Meridian Cup','World Tour Final'],fast:'port'},
 {id:'fair',n:'Carnival Row',e:'🎪',need:()=>'Take Lantern Lane from Port Meridian',ok:()=>ctSeen('fair'),tag:'Mixed Games: the fairground',news:['Courchevel Café, Irish Pub, Big O Boulevard and the Dealer’s Den','Big Top tournaments: Big Top Open and Carnival Cup','Grand Wheel daily spin and the Fun-Fair Office odd jobs','Duke, Lucky Luke, Slick Vic, Turbo, Wild Bill and the Dealer'],tours:['Big Top Open','Carnival Cup'],fast:'fair'});
{const s=TOWNS.find(t=>t.id==='sov');if(s){s.need=()=>'Finish Act II, then take the Gilded Highway north from Carnival Row';s.tag='Stud & H.O.R.S.E.: the top of the ladder';s.news.splice(1,0,'Stud Salon, Limit Hall and the H.O.R.S.E. Room','Concierge Desk odd jobs');}}
Object.assign(GD_ADJ,{rd2:['bay','port'],port:['rd2','rd3'],rd3:['port','fair'],fair:['rd3','rd4'],rd4:['fair','sov'],sov:['rd4']});
Object.assign(GD_EXIT,{rd2:{port:'rdtop',bay:'rdbot'},port:{rd2:'exit_dn',rd3:'exit_up'},rd3:{fair:'rdtop',port:'rdbot'},fair:{rd3:'exit_dn',rd4:'exit_up'},rd4:{sov:'rdtop',fair:'rdbot'},sov:{rd4:'sovroad'}});
Object.assign(GD_NAME,{rd2:'the Coast Highway',port:'Port Meridian',rd3:'Lantern Lane',fair:'Carnival Row',rd4:'the Gilded Highway'});
const RP={rd1:['🔥 Wayfarers’ Rest','The fire is warm'],rd2:['🌴 Gilded Oasis','Cool water and shade'],rd3:['🏮 Lantern Green','Paper lanterns sway overhead'],rd4:['⛲ Gilded Lay-by','Marble steps and a trickling fountain']};
