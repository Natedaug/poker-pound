/* ---------- Campaign Halls: a walkable interior per town, each stage is a table ---------- */
const HLW=18,HLH=14;
const HALLS={
 town:{id:'hall_town',pg:0,n:'Campaign Lodge',em:'🏕️',ret:[3.5,17.9]},
 bay:{id:'hall_bay',pg:1,n:'Neon Bay Campaign Club',em:'🌃',ret:[8,20.7]},
 port:{id:'hall_port',pg:2,n:'Meridian Customs House',em:'⚓',ret:[8,21.1]},
 fair:{id:'hall_fair',pg:3,n:'Big Top Ticket Tent',em:'🎪',ret:[8,21.1]},
 sov:{id:'hall_sov',pg:4,n:'Hall of Crowns',em:'👑',ret:[8,21.1]}};
const HALL_OF={};Object.keys(HALLS).forEach(k=>{HALL_OF[HALLS[k].id]=k;CT[HALLS[k].id]={n:HALLS[k].n,W:HLW,H:HLH,dn:k,up:k,page:-1,lamps:[],trees:[]}});
const hlK=()=>HALL_OF[TW.sc];
const HL_TH={
 town:{lamps:[[3,3.4,'255,170,70','#ffb347'],[15,3.4,'255,170,70','#ffb347'],[9,7,'255,190,100','#ffcf70'],[3,11,'255,170,70','#ffb347'],[15,11,'255,170,70','#ffb347']]},
 bay:{lamps:[[3,3.4,'255,60,160','#ff4f9a'],[15,3.4,'60,220,255','#38e8ff'],[9,7.4,'190,90,255','#c97bff'],[3,11,'60,220,255','#38e8ff'],[15,11,'255,60,160','#ff4f9a']]},
 port:{lamps:[[3,3.4,'255,210,120','#ffd98a'],[15,3.4,'255,210,120','#ffd98a'],[9,7.2,'200,230,255','#bfe0ff'],[3,11,'255,210,120','#ffd98a'],[15,11,'255,210,120','#ffd98a']]},
 fair:{lamps:[[3,3.4,'255,90,90','#ff7a7a'],[15,3.4,'255,230,120','#ffe27a'],[9,7.4,'255,255,255','#ffffff'],[3,11,'255,230,120','#ffe27a'],[15,11,'255,90,90','#ff7a7a']]},
 sov:{lamps:[[3,3.4,'255,215,120','#ffd877'],[15,3.4,'255,215,120','#ffd877'],[9,7.2,'255,230,170','#fff0c0'],[3,11,'255,215,120','#ffd877'],[15,11,'255,215,120','#ffd877']]}};
Object.keys(HL_TH).forEach(k=>CT[HALLS[k].id].lamps=HL_TH[k].lamps);
function hallTile(c,x,y){const k=hlK(),px=x*TT,py=y*TT,h=hkHash(x,y),r=(h%997)/997;
 if(x<0||x>=HLW||y<0||y>=HLH){c.fillStyle='#0c0806';c.fillRect(px,py,TT,TT);return}
 const wall=y<2;
 if(k==='town'){if(wall){c.fillStyle=y?'#6e4b2a':'#5a3d22';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(px,py+TT/2,TT,1.5);c.fillStyle='rgba(255,220,160,.1)';c.fillRect(px,py+2,TT,2);if(y===1){c.fillStyle='#3a2616';c.fillRect(px,py+TT-3,TT,3)}return}
  c.fillStyle=(x&1)?'#86663f':'#7c5e38';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(30,15,0,.3)';c.fillRect(px+TT-1,py,1,TT);if(r<.3)c.fillRect(px+2,py+(h%17),TT-4,1);
  if(x>=6&&x<12&&y>=5&&y<12){c.fillStyle='rgba(120,40,30,.35)';c.fillRect(px,py,TT,TT)}}
 else if(k==='bay'){if(wall){c.fillStyle='#14102a';c.fillRect(px,py,TT,TT);if(y===1){const a=(x&1)?'#ff4f9a':'#38e8ff';c.fillStyle=a;c.fillRect(px,py+TT-3,TT,2);c.fillStyle=a+'44';c.fillRect(px,py+TT-8,TT,5)}return}
  c.fillStyle=((x+y)&1)?'#1c1536':'#241a44';c.fillRect(px,py,TT,TT);c.fillStyle=((x+y)%3===0)?'rgba(255,79,154,.18)':'rgba(56,232,255,.1)';c.fillRect(px+1,py+1,TT-2,TT-2);c.strokeStyle='rgba(255,255,255,.05)';c.strokeRect(px+.5,py+.5,TT-1,TT-1)}
 else if(k==='port'){if(wall){c.fillStyle=y?'#46586a':'#3c4c5c';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(px,py+TT-1,TT,1);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(px,py+1,TT,2);return}
  c.fillStyle=(y&1)?'#7a6a50':'#6f6048';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(20,12,0,.35)';c.fillRect(px,py+TT-1,TT,1);if(r<.35)c.fillRect(px+(h%19),py+2,1,TT-4);c.fillStyle='rgba(80,140,190,.06)';c.fillRect(px,py,TT,TT)}
 else if(k==='fair'){if(wall){c.fillStyle=(x&1)?'#d8453a':'#f3ead6';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(px,py,TT,y?0:3);if(y===1){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(px,py+TT-4,TT,4)}return}
  c.fillStyle=r<.5?'#c8a468':'#c19b5d';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(90,60,20,.25)';c.fillRect(px+(h%21),py+(h%13),2,1);c.fillRect(px+(h%9),py+(h%23),1,2)}
 else{if(wall){c.fillStyle=y?'#5a2230':'#4a1a26';c.fillRect(px,py,TT,TT);c.fillStyle='#d6b44a';c.fillRect(px,py+TT-2,TT,2);if(y===0){c.fillStyle='rgba(214,180,74,.25)';c.fillRect(px,py+TT-8,TT,2)}return}
  const carp=x>=8&&x<10;c.fillStyle=carp?'#8a1f2a':((x+y)&1)?'#ece4d4':'#d2c9b6';c.fillRect(px,py,TT,TT);if(carp){c.fillStyle='#d6b44a';if(x===8)c.fillRect(px,py,2,TT);if(x===9)c.fillRect(px+TT-2,py,2,TT)}else{c.fillStyle='rgba(0,0,0,.05)';c.fillRect(px,py,TT,1)}}}
function hlTable(c,k,x,y,w,h,t,i,st){c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(x+w/2,y+h-1,w/2+2,6,0,0,7);c.fill();
 if(k==='town'){c.fillStyle='#4a2a14';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);c.fill();c.fillStyle='#8a2f2a';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2-4,h/2-4,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';for(let q=0;q<5;q++)for(let z=0;z<3;z++)if((q+z)&1)c.fillRect(x+10+q*(w-24)/5,y+7+z*(h-18)/3,(w-24)/5,(h-18)/3);c.fillStyle='#ffd24a';c.fillRect(x+w/2-2,y+h/2-1,4,3);c.fillStyle='#fff3'; }
 else if(k==='bay'){const cols=['#ff4f9a','#38e8ff','#c97bff'],a=cols[(i+Math.floor(t*1.5))%3];c.fillStyle=a+'33';c.fillRect(x-4,y-4,w+8,h+8);c.fillStyle='#0c0a1c';c.fillRect(x,y,w,h);c.strokeStyle=a;c.lineWidth=2;c.strokeRect(x+1,y+1,w-2,h-2);c.fillStyle='#17122e';c.fillRect(x+5,y+5,w-10,h-10)}
 else if(k==='port'){c.fillStyle='#5a3b20';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);c.fill();c.fillStyle='#e6dcc0';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2-5,h/2-5,0,0,7);c.fill();c.strokeStyle='#8a6a3a';c.lineWidth=1;c.beginPath();c.moveTo(x+10,y+h/2);c.lineTo(x+w-10,y+h/2);c.stroke();c.beginPath();c.moveTo(x+w/2,y+7);c.lineTo(x+w/2,y+h-7);c.stroke();twText(c,'🧭',x+w/2,y+h/2,8)}
 else if(k==='fair'){c.fillStyle='#4a2a14';c.fillRect(x+4,y+h-8,5,8);c.fillRect(x+w-9,y+h-8,5,8);for(let q=0;q<8;q++){c.fillStyle=q&1?'#f3ead6':'#d8453a';c.fillRect(x+q*w/8,y,w/8+.5,h-2)}c.fillStyle='rgba(0,0,0,.12)';c.fillRect(x,y+h-9,w,7);c.fillStyle='#ffd24a';c.fillRect(x,y,w,3);twText(c,'🎟️',x+w/2,y+h/2,8)}
 else{c.fillStyle='#d6b44a';c.fillRect(x-2,y-2,w+4,h+4);c.fillStyle='#e9e2d2';c.fillRect(x,y,w,h);c.fillStyle='rgba(120,110,95,.2)';for(let q=0;q<6;q++)c.fillRect(x+4+(q*37)%(w-8),y+3+(q*19)%(h-6),10,1);c.fillStyle='#8a1f2a';c.fillRect(x+w/2-10,y,20,h);c.fillStyle='#d6b44a';c.fillRect(x+w/2-10,y,2,h);c.fillRect(x+w/2+8,y,2,h)}}
function hallStation(c,p,night,t,i){const k=hlK(),cp=CAMP[i],camp=PROG.camp||0,st=i<camp?1:i===camp?2:0,x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT,big=i===HALLS[k].pg*0+PAGES[HALLS[k].pg].to;
 hlTable(c,k,x,y,w,h,t,i,st);
 const bo=ROSTER.find(q=>q[0]===cp.boss);twText(c,bo?bo[1]:'🙂',x+w/2,y+h/2-1,big?15:12);
 if(st===2){const g=.45+.45*Math.sin(t*4);c.save();c.globalAlpha=g*.5;c.strokeStyle='#ffe27a';c.lineWidth=3;c.strokeRect(x-3,y-3,w+6,h+6);c.restore()}
 if(st===0){c.fillStyle='rgba(8,6,12,.55)';c.fillRect(x-2,y-2,w+4,h+4);twText(c,'🔒',x+w/2,y+h/2,12)}
 const nm=cp.n.length>19?cp.n.slice(0,18)+'…':cp.n;
 c.fillStyle='rgba(16,10,6,.82)';const tw=Math.max(nm.length*3.5,34)+10;c.fillRect(x+w/2-tw/2,y-11,tw,10);c.strokeStyle=st===2?'#ffe27a':st===1?'#7ee07a':'#8a7a6a';c.lineWidth=1;c.strokeRect(x+w/2-tw/2,y-11,tw,10);
 twText(c,(st===1?'✅ ':st===2?'⭐ ':'')+(i+1)+'. '+nm,x+w/2,y-6,4.3,st===0?'#a89a82':'#fff');
 twText(c,'vs '+cp.boss+' · '+(GAMES[cp.g]?GAMES[cp.g].n.replace('Pot-Limit ','PL ').slice(0,18):cp.g),x+w/2,y+h+7,4.1,'#e6d8b6','#000a')}
function hallStage(i){const c=CAMP[i],camp=PROG.camp||0;
 if(i>camp){toast('🔒 Clear stage '+i+' ('+CAMP[i-1].n+') first');return}
 twPanel('🏕️ Stage '+(i+1),b=>{twNote(b,c.n,(GAMES[c.g]?GAMES[c.g].n:c.g)+' · '+c.hands+' hands · vs '+c.bots.filter(x=>x!=='?').join(', ')+(c.bots.indexOf('?')>=0?' + a surprise guest':'')+'.');if(c.intro)twNote(b,c.boss+' says','“'+c.intro+'”');twNote(b,i<camp?'✅ Cleared':'⭐ Up next','Take a seat and deal.',i<camp?'Replay stage':'Play stage',()=>campTown(i))})}
function hlBoard(c,p,night,t){const k=hlK(),x=p.x*TT,y=p.y*TT,col=({town:'#d9a54a',bay:'#ff4f9a',port:'#e6dcc0',fair:'#ffd24a',sov:'#d6b44a'})[k];c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+2,y+20,p.w*TT-2,4);c.fillStyle='#4a3320';c.fillRect(x+4,y+4,2,18);c.fillRect(x+p.w*TT-8,y+4,2,18);c.fillStyle='#2a1c10';c.fillRect(x,y-6,p.w*TT,20);c.strokeStyle=col;c.lineWidth=1.5;c.strokeRect(x+.5,y-5.5,p.w*TT-1,19);twText(c,'📋 STAGE LIST',x+p.w*TT/2,y+4,4.8,col)}
function hlExit(c,p,night,t){const k=hlK(),x=p.x*TT,y=p.y*TT,g=.5+.5*Math.sin(t*3);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x,y+6,2*TT,TT-6);c.fillStyle='#2a1c10';c.fillRect(x+4,y+2,2*TT-8,TT-6);c.fillStyle='rgba(255,226,122,'+(.2+g*.2)+')';c.fillRect(x+6,y+4,2*TT-12,TT-10);twText(c,'🚪 OUT',x+TT,y+TT/2+1,5.2,'#ffe9b0')}
function hlDecor(k){const T=TT,tw=(c,s,x,y,z)=>twText(c,s,x*T,y*T,z);
 if(k==='town')return[{y:1.9,f:(c,n,t)=>{c.fillStyle='#4a4a4e';c.fillRect(1.6*T,.4*T,4.2*T,1.7*T);c.fillStyle='#2a2a2e';c.fillRect(2.2*T,.9*T,3*T,1.2*T);const f=.6+.4*Math.sin(t*9);c.fillStyle='rgba(255,140,40,'+(.7*f)+')';c.beginPath();c.ellipse(3.7*T,1.6*T,T*1.1,T*.5,0,0,7);c.fill();tw(c,'🔥',3.7*T/T,1.5,15);tw(c,'🦌',9,1.0,15);tw(c,'🐟',12,1.0,12);tw(c,'🛶',14.6,1.0,15);tw(c,'🪟',7.2,1.1,12);tw(c,'🪟',11.0,1.1,12)}},{y:3,f:c=>{tw(c,'🪑',1.0,2.9,12);tw(c,'📚',16.6,2.9,12);tw(c,'🧺',16.4,13.2,11);tw(c,'🥾',1.0,13,11);tw(c,'🪵',16.6,8,12)}}];
 if(k==='bay')return[{y:1.9,f:(c,n,t)=>{c.fillStyle='#05040f';c.fillRect(5*T,.4*T,8*T,1.4*T);const sc=Math.floor(t*2)%2;c.fillStyle=sc?'#ff4f9a':'#38e8ff';twText(c,'CASINO CIRCUIT · NEON BAY',9*T,1.1*T,5.6,sc?'#ff4f9a':'#38e8ff');tw(c,'🪩',9,.55,15);tw(c,'🌴',1.4,1.2,15);tw(c,'🌴',16.6,1.2,15)}},{y:3,f:c=>{tw(c,'🛋️',1.1,13,14);tw(c,'🥂',16.6,13.2,11);tw(c,'🎰',16.6,2.9,13);tw(c,'🎰',1.1,2.9,13)}}];
 if(k==='port')return[{y:1.9,f:(c,n,t)=>{tw(c,'⚓',4,1.0,15);tw(c,'🧭',9,1.0,14);tw(c,'🗺️',13.6,1.0,15);tw(c,'🪟',6.6,1.1,12);tw(c,'🪟',11.4,1.1,12);tw(c,'🏮',1.2,1.1,12);tw(c,'🏮',16.8,1.1,12)}},{y:3,f:c=>{tw(c,'📦',1.0,2.9,13);tw(c,'📦',1.9,3.0,11);tw(c,'🛢️',16.6,2.9,13);tw(c,'⚓',16.6,13,12);tw(c,'🪢',1.0,13,12);tw(c,'🎣',16.5,8.5,12)}}];
 if(k==='fair')return[{y:1.2,f:(c,n,t)=>{c.strokeStyle='#d8453a';c.lineWidth=3;c.beginPath();c.ellipse(9*T,8*T,5.2*T,3.9*T,0,0,7);c.stroke();c.strokeStyle='#f3ead6';c.setLineDash([8,8]);c.beginPath();c.ellipse(9*T,8*T,5.2*T,3.9*T,0,0,7);c.stroke();c.setLineDash([])}},{y:1.9,f:(c,n,t)=>{for(let i=0;i<9;i++){c.fillStyle=['#d8453a','#ffd24a','#38a8e8'][i%3];c.beginPath();c.moveTo((1+i*2)*T,1.7*T);c.lineTo((2+i*2)*T,1.7*T);c.lineTo((1.5+i*2)*T,2.2*T);c.fill()}tw(c,'🎈',2,1.0,14);tw(c,'🎈',16,1.0,14);tw(c,'🤡',9,1.0,14)}},{y:3,f:c=>{tw(c,'🍿',1.0,3,13);tw(c,'🎪',16.6,3,13);tw(c,'🎟️',1.0,13,11);tw(c,'🐘',16.4,13,15);tw(c,'💣',16.6,8.5,11)}}];
 return[{y:1.9,f:(c,n,t)=>{tw(c,'👑',9,.95,17);tw(c,'🖼️',3,1.0,15);tw(c,'🖼️',15,1.0,15);tw(c,'🚩',6.2,1.0,13);tw(c,'🚩',11.8,1.0,13);const g=.5+.5*Math.sin(t*2);c.save();c.globalAlpha=.25+.2*g;twText(c,'✨',6*T,.55*T,10);twText(c,'✨',12*T,.55*T,10);c.restore()}},{y:3,f:c=>{[3,15].forEach(x=>{c.fillStyle='rgba(0,0,0,.25)';c.fillRect((x-.45)*T,6.2*T,T*.9,T*.4);c.fillStyle='#efe8d8';c.fillRect((x-.35)*T,2.4*T,T*.7,4*T);c.fillStyle='#d6b44a';c.fillRect((x-.45)*T,2.3*T,T*.9,.3*T);c.fillRect((x-.45)*T,6.1*T,T*.9,.3*T)});tw(c,'🕯️',1.0,13,12);tw(c,'🕯️',16.8,13,12);tw(c,'🏺',16.6,8.5,13);tw(c,'🏺',1.0,8.5,13)}}]}
function hallS(name){const k=HALL_OF[name],H=HALLS[k],pg=PAGES[H.pg],T=TT;const poi=[],sol=[{x:0,y:0,w:HLW,h:2}];
 for(let q=0;q<=pg.to-pg.from;q++){const i=pg.from+q,fin=q===6,x=fin?7:1.6+(q%3)*5.8,y=fin?2.4:(q<3?6.0:9.0),w=fin?4:3.2,h=fin?2.2:2;
  poi.push({id:'st'+i,n:CAMP[i].n,e:'🃏',x,y,w,h,dx:x+w/2,dy:y+h+.75,a:'Stage '+(i+1),btn:'🃏 Stage '+(i+1)+': '+CAMP[i].n,draw:(c,p,night,t)=>hallStation(c,p,night,t,i)});sol.push({x:x+.15,y:y+.2,w:w-.3,h:h-.4})}
 poi.push({id:'hall_list',n:'Stage list',e:'📋',x:14.6,y:12.2,w:2.4,h:1.2,dx:15.8,dy:13.3,a:'All stages',btn:'📋 Open the stage list',draw:hlBoard},{id:'hall_exit',n:'Outside',e:'🚪',x:8,y:12.7,w:2,h:1,dx:9,dy:13.2,ns:1,a:'Back out to '+(k==='town'?'Poker Town':HALLS[k].n),btn:'🚪 Step back outside',draw:hlExit});sol.push({x:14.7,y:12.3,w:2.2,h:1});
 const props=hlDecor(k);
 return{w:HLW,h:HLH,poi,sol,trees:[],props,way:[[9,12.6],[6.1,8.5],[11.9,8.5],[9,8.5],[6.1,5.3],[11.9,5.3]],path:()=>false,mx:9,my:7}}
function hallNpcs(name){const k=HALL_OF[name],pg=PAGES[HALLS[k].pg],seen={},names=[];for(let i=pg.from;i<=pg.to;i++)CAMP[i].bots.concat(CAMP[i].boss).forEach(n=>{if(n!=='?'&&!seen[n]){seen[n]=1;names.push(n)}});
 const spots=[[6.1,8.5,'🥤'],[11.9,8.5,'🍻'],[6.1,5.3,'📖'],[11.9,5.3,'🎲'],[9,8.5,'🥃'],[15.2,6.2,'☕']];
 return names.slice(0,6).map((n,i)=>{const r=ROSTER.find(q=>q[0]===n)||[n,'🙂','bal'],s=spots[i];return{n:r[0],e:r[1],sk:r[2],x:s[0],y:s[1],home:{x:s[0],y:s[1],idle:.5,item:s[2],rad:.7,sit:0},r:.28,tx:null,ty:null,wait:Math.random()*3,stuck:0}})}
{const _s=ctS,_n=ctNpcs,_sp=ctSpawn,_t=ctTile,_a=ctAct;
 ctS=function(n){return HALL_OF[n]?hallS(n):_s(n)};ctNpcs=function(n){return HALL_OF[n]?hallNpcs(n):_n(n)};
 ctSpawn=function(n,f){if(HALL_OF[n]){TW.px=9;TW.py=12.2;return}return _sp(n,f)};
 ctTile=function(c,x,y){return HALL_OF[TW.sc]?hallTile(c,x,y):_t(c,x,y)};
 ctAct=async function(id){const k=HALL_OF[TW.sc];if(k){if(id==='hall_exit')return twFade(()=>twScene(k,HALLS[k].id));if(id==='hall_list')return campBoard(HALLS[k].pg);if(/^st\d+$/.test(id))return hallStage(+id.slice(2));return}return _a(id)}}
/* ---- entrances ---- */
function hallFacade(c,p,night,t){const k=HALL_OF['hall_'+TW.sc]?0:TW.sc,x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT,g=.5+.5*Math.sin(t*3);
 const th={bay:['#241a44','#ff4f9a','#38e8ff','NEON CLUB'],port:['#3c5a78','#e6dcc0','#ffd98a','CUSTOMS'],fair:['#d8453a','#f3ead6','#ffd24a','TICKETS'],sov:['#5a2230','#d6b44a','#fff0c0','CROWNS']}[TW.sc];if(!th)return;
 c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+3,y+h-3,w,6);c.fillStyle=th[0];c.fillRect(x,y+h*.28,w,h*.72-2);c.fillStyle=th[1];c.fillRect(x-4,y+h*.2,w+8,7);
 if(TW.sc==='fair'){for(let q=0;q<6;q++){c.fillStyle=q&1?'#f3ead6':'#d8453a';c.fillRect(x-4+q*(w+8)/6,y+h*.2,(w+8)/6+.5,12)}}
 if(TW.sc==='sov'){c.fillStyle=th[1];c.fillRect(x-2,y+h*.28,5,h*.72-2);c.fillRect(x+w-3,y+h*.28,5,h*.72-2);c.fillRect(x-4,y+h*.22,w+8,4)}
 if(TW.sc==='port'){c.fillStyle=th[1];c.fillRect(x+w/2-2,y+h*.02,4,h*.18);twText(c,'🚩',x+w/2+8,y+h*.06,9)}
 c.fillStyle='#14100a';c.fillRect(x+w/2-12,y+h-26,24,24);c.fillStyle='rgba(255,226,122,'+(.35+.3*g)+')';c.fillRect(x+w/2-10,y+h-24,20,22);
 c.fillStyle='#0c0a14';c.fillRect(x+4,y+h*.34,w-8,12);twText(c,'CAMPAIGN',x+w/2,y+h*.34+4,4.2,th[2]);twText(c,th[3],x+w/2,y+h*.34+9,3.8,th[1]);
 twText(c,'🏕️',x+w/2,y+h*.1,11);if(TW.sc==='bay'){c.save();c.globalAlpha=.3+.3*g;c.strokeStyle=th[1];c.lineWidth=2;c.strokeRect(x-1,y+h*.28,w+2,h*.72-2);c.restore()}}
{const _ts9=twScene;twScene=function(n,f){const sd=typeof f==='string'&&f.indexOf('hall_')===0?HALLS[HALL_OF[f]]:null;_ts9(n,f);
  if(sd&&HALLS[n]){TW.px=sd.ret[0];TW.py=sd.ret[1];TW.cx=TW.px;TW.cy=TW.py;TW.lpx=TW.px;TW.lpy=TW.py}
  if(HALL_OF[n]){const H=HALLS[HALL_OF[n]];if(f!==undefined&&f!==null)toast(H.em+' '+H.n+' · '+PAGES[H.pg].n)}
  if(HALLS[n]&&n!=='town'){const p=TW_POI.find(q=>q.id==='cboard');if(p){if(!p._hf){p._hf=1;p.y=p.y-1.9;p.h=p.h+1.9;p.ns=0;p.draw=hallFacade;p.btn='🏕️ Enter the '+HALLS[n].n;p.a='Campaign hall'}TW_SOL.push({x:p.x+.1,y:p.y+.9,w:p.w-.2,h:p.h-1})}}}}
{const lg=TWN.poi.find(p=>p.id==='lodge');if(lg){lg.btn='🏕️ Enter the Campaign Lodge';lg.a='Campaign hall'}}
{const _ta=twAct;twAct=async function(id){if(id==='lodge'&&TW.sc==='town')return twFade(()=>twScene('hall_town','town'));if(id==='cboard'&&HALLS[TW.sc]&&TW.sc!=='town')return twFade(()=>twScene(HALLS[TW.sc].id,TW.sc));return _ta(id)}}
{const _tn=twNight,HN={town:.38,bay:.5,port:.38,fair:.22,sov:.14};twNight=()=>HALL_OF[TW.sc]?HN[HALL_OF[TW.sc]]:_tn()}
{const _tm=twMap;twMap=function(){const s=TW.sc,k=HALL_OF[s];if(k)TW.sc=k;try{_tm()}finally{TW.sc=s}}}
{const _gg=gdGoal;gdGoal=function(){const g=_gg();try{if(g&&(g.poi==='cboard'||g.poi==='lodge')){const k=HALL_OF[TW.sc];if(k&&g.sc===k){const i=PROG.camp||0;if(i>=PAGES[HALLS[k].pg].from&&i<=PAGES[HALLS[k].pg].to)return Object.assign({},g,{sc:TW.sc,poi:'st'+i})}}}catch(e){}return g}}
Object.keys(HALLS).forEach(k=>{const id=HALLS[k].id;GD_ADJ[id]=[k];GD_EXIT[id]={};GD_EXIT[id][k]='hall_exit';GD_NAME[id]=HALLS[k].n});
