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
function zArcade(){zOverlay('🎮 Arcade',b=>{const z=Z();b.style.justifyContent='flex-start';const intro=document.createElement('div');intro.className='twnote';intro.style.cssText='width:100%;max-width:380px';intro.innerHTML='<b>Mini-games from around the world</b><p>Find them in each town. Wager your bankroll, or practice any game free for a little XP. Daily winnings are limited, and the limit grows with your level.</p>';b.append(intro);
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
