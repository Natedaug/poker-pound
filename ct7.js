/* ===== Foosball v3: sized to the screen, landscape on wide displays, cached table art, town paused behind it ===== */
const FB={W:300,H:520,lvl:1,to:5,raf:0,fx:150,s:null,last:0,land:0,k:1,bg:null,cx:null,paused:0};
const FB_LV=[{rx:.2,sp:150,err:30,sw:.35,pw:300,xp:0},{rx:.11,sp:230,err:16,sw:.6,pw:350,xp:40},{rx:.06,sp:340,err:6,sw:.9,pw:420,xp:70}];
const FB_NM=['Casual','Pete','Pro Pete'];
const FB_ROWS=[{y:30,n:1,own:0},{y:86,n:2,own:0},{y:170,n:5,own:0},{y:246,n:3,own:0},{y:274,n:3,own:1},{y:350,n:5,own:1},{y:434,n:2,own:1},{y:490,n:1,own:1}];
ACH.push(['foosking','⚽','Table-football king','Win 5 foosball games at the Shack']);
function fbBeep(f,d,ty,v){if(!SND)return;try{const c=au();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=ty||'square';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function fbLayout(){const cv=$('fzc');if(!cv)return;const land=innerWidth>innerHeight*1.05,aw=innerWidth-20,ah=innerHeight-(land?116:134),Lw=land?520:300,Lh=land?300:520,sc=Math.min(aw/Lw,ah/Lh,2.8),cw=Math.max(200,Math.floor(Lw*sc)),ch=Math.max(120,Math.floor(Lh*sc)),px=Math.min(Math.min(devicePixelRatio||1,2),1500/Math.max(cw,ch));
 cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=Math.round(cw*px);cv.height=Math.round(ch*px);FB.land=land;FB.k=cv.width/Lw;FB.cx=cv.getContext('2d',{alpha:false});FB.bg=null;const m=$('fzm');if(m){m.style.width=cw+'px';m.style.height=ch+'px'}}
function fbT(c){const k=FB.k;if(FB.land)c.setTransform(0,k,-k,0,FB.H*k,0);else c.setTransform(k,0,0,k,0,0)}
function fbBg(){const cv=$('fzc'),b=document.createElement('canvas');b.width=cv.width;b.height=cv.height;const c=b.getContext('2d',{alpha:false}),W=FB.W,H=FB.H;fbT(c);
 c.fillStyle='#6b3a1e';c.fillRect(-10,-10,W+20,H+20);for(let i=0;i<10;i++){c.fillStyle=i&1?'#2a7a3c':'#2f8643';c.fillRect(8,8+i*(H-16)/10,W-16,(H-16)/10)}
 c.strokeStyle='#ffffff66';c.lineWidth=2;c.strokeRect(8,8,W-16,H-16);c.beginPath();c.moveTo(8,H/2);c.lineTo(W-8,H/2);c.stroke();c.beginPath();c.arc(W/2,H/2,40,0,7);c.stroke();c.strokeRect(W/2-60,8,120,40);c.strokeRect(W/2-60,H-48,120,40);
 c.fillStyle='#0a0a0a';c.fillRect(W/2-46,0,92,10);c.fillRect(W/2-46,H-10,92,10);c.fillStyle='#6b3a1e';c.fillRect(0,0,8,H);c.fillRect(W-8,0,8,H);c.fillRect(0,0,W/2-46,10);c.fillRect(W/2+46,0,W/2-46,10);c.fillRect(0,H-10,W/2-46,10);c.fillRect(W/2+46,H-10,W/2-46,10);
 c.fillStyle='rgba(255,255,255,.07)';c.fillRect(8,8,W-16,3);FB.bg=b}
function foosOpen(){let o=$('fzov');if(!o){o=document.createElement('div');o.id='fzov';o.style.cssText='position:fixed;inset:0;background:#0b0804;z-index:90;display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;touch-action:none;padding:6px;user-select:none;-webkit-user-select:none';
  o.innerHTML='<div style="font-weight:800;color:#ffe9b0;font-size:16px;min-height:22px" id="fzt">⚽ Foosball</div><div style="position:relative;line-height:0"><canvas id="fzc" style="border-radius:10px;touch-action:none;cursor:crosshair"></canvas><div id="fzm" style="position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#000c;border-radius:10px;line-height:1.3;overflow:auto"></div></div><div style="display:flex;gap:8px;width:min(94vw,520px)"><button id="fzq" class="alt" style="flex:1;padding:10px">Leave</button><button id="fzsw" style="flex:3;font-size:16px;padding:11px;touch-action:none">⚽ SWING</button><button id="fzp" class="alt" style="flex:1;padding:10px">⏸ Pause</button></div><div style="color:#cdbf94;font-size:11.5px;text-align:center" id="fzh"></div>';
  document.body.append(o);const cv=o.querySelector('#fzc');let dn=null;
  const pt=e=>{const r=cv.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;return FB.land?{x:v*FB.W,y:FB.H-u*FB.H}:{x:u*FB.W,y:v*FB.H}};
  cv.addEventListener('pointerdown',e=>{const p=pt(e);FB.fx=p.x;if(e.pointerType==='mouse'){fbSwing(1);return}dn={x:p.x,y:p.y,t:performance.now(),moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  cv.addEventListener('pointermove',e=>{const p=pt(e);if(e.pointerType==='mouse'){FB.fx=p.x;return}if(!dn)return;FB.fx=p.x;if(Math.abs(p.x-dn.x)>9)dn.moved=1;const dy=dn.y-p.y,dt=Math.max(1,performance.now()-dn.t);if(dy>26&&dy/dt>.45&&!dn.fl){dn.fl=1;fbSwing(1.35)}e.preventDefault()});
  cv.addEventListener('pointerup',()=>{if(dn&&!dn.moved&&!dn.fl&&performance.now()-dn.t<320)fbSwing(1);dn=null});cv.addEventListener('pointercancel',()=>{dn=null});
  o.querySelector('#fzsw').addEventListener('pointerdown',e=>{fbSwing(1);e.preventDefault()});
  o.querySelector('#fzq').onclick=foosClose;o.querySelector('#fzp').onclick=()=>fbPause();
  addEventListener('keydown',e=>{if(o.style.display==='none')return;const k=e.key;const dec=FB.land?(k==='ArrowUp'||k==='w'||k==='W'):(k==='ArrowLeft'||k==='a'||k==='A'),inc=FB.land?(k==='ArrowDown'||k==='s'||k==='S'):(k==='ArrowRight'||k==='d'||k==='D');if(dec){FB.fx-=30;e.preventDefault()}if(inc){FB.fx+=30;e.preventDefault()}if(k===' '||k==='Enter'){fbSwing(1);e.preventDefault()}if(k==='p'||k==='P')fbPause();if(k==='Escape')foosClose()});
  addEventListener('resize',()=>{if(o.style.display!=='none'){fbLayout()}})}
 o.style.display='flex';cancelAnimationFrame(TW.raf);fbLayout();fbMenu()}
function foosClose(){const o=$('fzov');if(o)o.style.display='none';cancelAnimationFrame(FB.raf);FB.raf=0;FB.s=null;if(TW.open){TW.last=0;cancelAnimationFrame(TW.raf);TW.raf=requestAnimationFrame(twFrame)}}
function fbBtn(txt,sub,fn,hot){const b=document.createElement('button');b.innerHTML=txt+(sub?'<span style="display:block;font-size:11px;font-weight:600;opacity:.75">'+sub+'</span>':'');b.style.cssText='min-width:200px;font-size:15px;padding:10px 14px'+(hot?'':';');if(!hot)b.className='alt';b.onclick=fn;return b}
function fbMenu(msg,paused){const m=$('fzm');cancelAnimationFrame(FB.raf);FB.raf=0;if(!paused)FB.s=null;fbDraw(1);m.style.display='flex';m.innerHTML='';const q=ctQ();q.fb=q.fb||{w:0,l:0};
 const h=document.createElement('div');h.style.cssText='font-size:19px;font-weight:800;color:#ffe9b0;text-align:center;padding:0 14px';h.innerHTML=msg||'🏓 Foosball vs Pete';m.append(h);
 const rec=document.createElement('div');rec.style.cssText='color:#cdbf94;font-size:12px;text-align:center;padding:0 12px';rec.textContent=paused?'Game paused':'Pete has never lost at this table. Record: '+q.fb.w+'W '+q.fb.l+'L';m.append(rec);
 if(paused){m.append(fbBtn('▶ Resume','',()=>fbResume(),1),fbBtn('↺ Restart match','',()=>fbStart(),0),fbBtn('Leave table','',foosClose,0));return}
 const row=document.createElement('div');row.style.cssText='display:flex;gap:6px';[3,5,7].forEach(n=>{const b=document.createElement('button');b.textContent='First to '+n;b.className=FB.to===n?'':'alt';b.style.cssText='padding:8px 10px;font-size:13px';b.onclick=()=>{FB.to=n;fbMenu(msg)};row.append(b)});m.append(row);
 [['😌 Casual','relaxed, good for learning'],['😎 Pete','the real Pete'+(FB.to>=5?' (+40 XP daily win)':'')],['🔥 Pro Pete','he is not messing around'+(FB.to>=5?' (+70 XP)':'')]].forEach((d,i)=>m.append(fbBtn((FB.lvl===i?'▶ ':'')+d[0],d[1],()=>{FB.lvl=i;fbStart()},FB.lvl===i)));
 const hh=$('fzh');hh.textContent=FB.land?'Move the mouse up/down to slide the rods · click or Space to swing':'Slide ◀ ▶ to line up · tap SWING, tap the table or flick up to kick'}
function fbPause(){const s=FB.s;if(!s||s.over)return;if(FB.paused)return fbResume();FB.paused=1;cancelAnimationFrame(FB.raf);FB.raf=0;fbMenu('⏸ Paused',1)}
function fbResume(){FB.paused=0;$('fzm').style.display='none';FB.last=0;cancelAnimationFrame(FB.raf);FB.raf=requestAnimationFrame(fbLoop)}
function fbStart(){FB.paused=0;$('fzm').style.display='none';const rods=FB_ROWS.map(r=>({y:r.y,n:r.n,own:r.own,ox:0,vx:0,sw:0,swc:0,pw:1,kick:{},x0:r.n===1?[150]:r.n===2?[95,205]:r.n===3?[75,150,225]:[50,100,150,200,250],R:r.n===1?96:r.n===2?52:r.n===3?36:22}));
 FB.s={rods,score:[0,0],ball:{x:150,y:260,vx:0,vy:0,tx:new Float32Array(7),ty:new Float32Array(7),tn:0},pause:1.4,over:0,t:0,aiT:[0,0,0,0,0,0,0,0],aiN:[0,0,0,0,0,0,0,0],still:0,flash:0,shake:0,msg:'Kick off!',st:{sh:[0,0],poss:[0,0]}};FB.fx=150;fbServe(Math.random()<.5?1:-1);FB.s.pause=1.4;fbHud();cancelAnimationFrame(FB.raf);FB.last=0;FB.raf=requestAnimationFrame(fbLoop)}
function fbLoop(ts){FB.raf=requestAnimationFrame(fbLoop);const dt=Math.min(.034,FB.last?(ts-FB.last)/1000:.016);FB.last=ts;fbStep(dt);fbDraw()}
function fbServe(dir){const b=FB.s.ball;b.x=150+(Math.random()-.5)*60;b.y=260;b.vx=(Math.random()-.5)*90;b.vy=dir*(95+Math.random()*30);b.tn=0;FB.s.pause=1.1}
function fbHud(){const s=FB.s;$('fzt').innerHTML='You <b style="color:#6aa8ff;font-size:20px">'+s.score[0]+'</b> – <b style="color:#ff7a62;font-size:20px">'+s.score[1]+'</b> '+FB_NM[FB.lvl]+' <span style="opacity:.6;font-weight:600;font-size:12px">· first to '+FB.to+'</span>'}
function fbSwing(pw){const s=FB.s;if(!s||s.over||FB.paused||s.pause>.4)return;let ok=0;for(const r of s.rods)if(r.own&&r.sw<=0){r.sw=1;r.pw=pw;r.kick={};ok=1}if(ok)fbBeep(pw>1.2?320:240,.07,'triangle',.04)}
function fbStep(dt){const s=FB.s;if(!s||s.over)return;s.t+=dt;if(s.flash>0)s.flash-=dt;if(s.shake>0)s.shake-=dt;const W=FB.W,H=FB.H,b=s.ball,L=FB_LV[FB.lvl],rods=s.rods;
 for(let ri=0;ri<rods.length;ri++){const rd=rods[ri],old=rd.ox;
  if(rd.own){const k=1-Math.exp(-dt*26),tg=Math.max(-rd.R,Math.min(rd.R,FB.fx-150));rd.ox+=(tg-rd.ox)*k}
  else{s.aiT[ri]-=dt;if(s.aiT[ri]<=0){s.aiT[ri]=L.rx*(.7+Math.random()*.6);s.aiN[ri]=(Math.random()-.5)*L.err}
   const front=b.y<rd.y+40&&b.y>rd.y-120;let best=rd.x0[0];for(const x of rd.x0)if(Math.abs(x-b.x)<Math.abs(best-b.x))best=x;let tg=front?b.x-best+s.aiN[ri]:s.aiN[ri]*.3;tg=Math.max(-rd.R,Math.min(rd.R,tg));const sp=L.sp*dt,d=tg-rd.ox;rd.ox+=Math.abs(d)<sp?d:Math.sign(d)*sp;
   if(rd.sw<=0&&s.pause<=0){rd.swc-=dt;let nr=0;for(const x of rd.x0)if(Math.abs(x+rd.ox-b.x)<20)nr=1;if(nr&&Math.abs(b.y-rd.y)<22&&rd.swc<=0&&Math.random()<L.sw*dt*9){rd.sw=1;rd.pw=.9+Math.random()*.4;rd.kick={};rd.swc=.5}}}
  rd.vx=(rd.ox-old)/Math.max(dt,.001);if(rd.sw>0){rd.sw-=dt*4.2;if(rd.sw<0)rd.sw=0}}
 if(s.pause>0){s.pause-=dt;return}
 s.st.poss[b.y>H/2?0:1]+=dt;
 const n=4,h=dt/n,r=7;for(let k=0;k<n;k++){b.x+=b.vx*h;b.y+=b.vy*h;const dm=1-.35*h;b.vx*=dm;b.vy*=dm;
  if(b.x<8+r){b.x=8+r;b.vx=Math.abs(b.vx)*.9}if(b.x>W-8-r){b.x=W-8-r;b.vx=-Math.abs(b.vx)*.9}
  for(let ri=0;ri<rods.length;ri++){const rd=rods[ri];if(Math.abs(b.y-rd.y)>30)continue;const dir=rd.own?-1:1,ext=rd.sw>0?Math.sin((1-rd.sw)*Math.PI)*13:0;
   for(let fi=0;fi<rd.x0.length;fi++){const fx=rd.x0[fi]+rd.ox,fy=rd.y,hw=7,hh=6,top=fy-hh-(dir<0?ext:0),bot=fy+hh+(dir>0?ext:0),nx=Math.max(fx-hw,Math.min(b.x,fx+hw)),ny=Math.max(top,Math.min(b.y,bot)),dx=b.x-nx,dy=b.y-ny,dd=Math.hypot(dx,dy);
    if(dd<r){const ux=dd?dx/dd:0,uy=dd?dy/dd:-dir;b.x=nx+ux*(r+.4);b.y=ny+uy*(r+.4);
     if(rd.sw>.35&&!rd.kick[fi]&&((dir<0&&b.y<=fy+hh)||(dir>0&&b.y>=fy-hh))){rd.kick[fi]=1;const pw=(rd.own?330:L.pw)*(rd.pw||1);b.vy=dir*pw;b.vx=(b.x-fx)*9+rd.vx*.4+(Math.random()-.5)*30;s.shake=.08;s.st.sh[rd.own?0:1]++;fbBeep(rd.own?520:300,.06,'square',.05)}
     else{const vn=b.vx*ux+b.vy*uy;if(vn<0){b.vx-=1.55*vn*ux;b.vy-=1.55*vn*uy}b.vx+=rd.vx*.3;if(Math.abs(b.vy)<40)b.vy+=dir*60;fbBeep(180,.03,'triangle',.025)}}}}
  const sp0=b.vx*b.vx+b.vy*b.vy;if(sp0>270400){const f=520/Math.sqrt(sp0);b.vx*=f;b.vy*=f}
  if(b.y<r){if(Math.abs(b.x-150)<46){if(b.y<-r*1.5){fbGoal(0);return}}else{b.y=r;b.vy=Math.abs(b.vy)*.8}}
  if(b.y>H-r){if(Math.abs(b.x-150)<46){if(b.y>H+r*1.5){fbGoal(1);return}}else{b.y=H-r;b.vy=-Math.abs(b.vy)*.8}}}
 if(b.tn<7){b.tx[b.tn]=b.x;b.ty[b.tn]=b.y;b.tn++}else{b.tx.copyWithin(0,1);b.ty.copyWithin(0,1);b.tx[6]=b.x;b.ty[6]=b.y}
 if(b.vx*b.vx+b.vy*b.vy<900){s.still+=dt;if(s.still>1.2){s.still=0;b.vy=(Math.random()<.5?-1:1)*140;b.vx=(Math.random()-.5)*90}}else s.still=0}
function fbGoal(who){const s=FB.s;s.score[who]++;s.flash=.7;s.shake=.3;s.msg=who===0?'GOAL! ⚽':'Pete scores!';fbBeep(who===0?660:200,.15,'sawtooth',.06);setTimeout(()=>fbBeep(who===0?880:150,.2,'sawtooth',.06),130);fbHud();if(s.score[who]>=FB.to){s.over=1;setTimeout(()=>fbEnd(who===0),900)}else{fbServe(who===0?1:-1);s.pause=1.5}}
function fbEnd(win){const q=ctQ(),L=FB_LV[FB.lvl],s=FB.s;q.fb=q.fb||{w:0,l:0};let extra='';
 if(win){q.fb.w++;if(L.xp&&FB.to>=5&&q.y['foos'+FB.lvl]!==ctSeed()){q.y['foos'+FB.lvl]=ctSeed();addXp(L.xp);extra=' +'+L.xp+' XP (first win today at this level)'}if(q.fb.w>=5)grant('foosking')}else q.fb.l++;saveProg(false);
 const tot=s.st.poss[0]+s.st.poss[1]||1,sc=s.score[0]+' – '+s.score[1];
 fbMenu((win?'🏆 You beat Pete! ':'💀 Pete wins. ')+sc+'<div style="font-size:12px;font-weight:600;color:#cdbf94;margin-top:6px">Shots '+s.st.sh[0]+' – '+s.st.sh[1]+' · Possession '+Math.round(s.st.poss[0]/tot*100)+'%'+extra+'</div>')}
function fbDraw(menu){const cv=$('fzc');if(!cv||!FB.cx)return;const c=FB.cx,s=FB.s,W=FB.W,H=FB.H;if(!FB.bg)fbBg();
 c.setTransform(1,0,0,1,0,0);c.drawImage(FB.bg,0,0);fbT(c);
 if(s){const sx=s.shake>0?(Math.random()-.5)*s.shake*16:0;if(sx)c.translate(sx,sx);
  for(const rd of s.rods){c.fillStyle='#d4d4dc';c.fillRect(8,rd.y-1.5,W-16,3);const dir=rd.own?-1:1,ext=rd.sw>0?Math.sin((1-rd.sw)*Math.PI)*13:0,col=rd.own?'#2f6fe0':'#e0452f',hi=rd.own?'#8fb8ff':'#ffb09c';
   for(const x0 of rd.x0){const x=x0+rd.ox;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x-7,rd.y-4,16,14);c.fillStyle=col;c.fillRect(x-6,rd.y-5,12,10);c.fillStyle=hi;c.fillRect(x-6,rd.y-5,12,2);c.fillStyle='#f2d6b0';c.beginPath();c.arc(x,rd.y,3.6,0,7);c.fill();const fy=dir<0?rd.y-5-ext:rd.y+5+ext-3;c.fillStyle='#222';c.fillRect(x-4,fy,8,3+(ext>2?2:0))}
   c.fillStyle=rd.own?'#1a3a8a':'#8a2a1a';c.fillRect(rd.own?W-10:2,rd.y-5,8,10);c.fillRect(rd.own?2:W-8,rd.y-3,6,6)}
  const b=s.ball;for(let i=0;i<b.tn-1;i++){c.fillStyle='rgba(255,255,255,'+(i/b.tn*.25)+')';c.beginPath();c.arc(b.tx[i],b.ty[i],7*(i/b.tn),0,7);c.fill()}
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(b.x+2,b.y+4,7,4,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,7,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(b.x+1.5,b.y-1,2.4,0,7);c.fill();
  if(s.flash>0){c.fillStyle='rgba(255,230,120,'+s.flash*.3+')';c.fillRect(-20,-20,W+40,H+40)}
  if(s.pause>0&&!s.over){c.setTransform(1,0,0,1,0,0);const fs=Math.round(cv.width*(FB.land?.05:.09));c.font='800 '+fs+'px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#000a';c.fillStyle='#fff';const tx=s.score[0]+s.score[1]===0?(s.pause>.7?'Ready…':'Go!'):s.msg;c.strokeText(tx,cv.width/2,cv.height*(FB.land?.2:.4));c.fillText(tx,cv.width/2,cv.height*(FB.land?.2:.4))}}}
/* ===== bars: real menus (drinks with perks, gossip, dice duel) ===== */
const BAR={perk:null};
{const _ax=addXp;addXp=function(n){const p=BAR.perk;if(p&&n>0&&Date.now()<p.until)n=Math.round(n*p.mul);return _ax(n)}}
const BAR_DRINKS=[['🥤','Root beer','Steady hands',1.10,'“Cold and honest.”'],['🍵','Sweet tea','Sugar rush',1.15,'“Sugar. Mostly sugar.”'],['🍋','Swamp lemonade','Zing',1.15,'“Tart enough to wake a gator.”'],['🐊','Gator Ale','Gator grit',1.25,'“Do not ask what is in it.”'],['🥃','Moonshine (virtual)','Liquid courage',1.30,'“Smells like regret. Tastes like a rumor.”']];
const BAR_TIPS={holdem:'Position beats cards. Late seats get to see what everyone does first.',omaha:'You must use exactly two of your four hole cards. Nut hands win here.',pineapple:'Three cards, discard one after the flop. Keep the suited ones.',shortdeck:'No twos to fives. Flushes beat full houses.',draw:'Five cards, one draw. Pat hands win; tell-tale draws lose.',stud:'Watch the up-cards. What they fold tells you what is dead.',razz:'Lowest hand wins. Aces are low. Wheels are gold.',lhold:'Limit means no big bluffs. Value-bet thin.',irish:'Discard two after the flop. Nut flushes are everywhere.',omahahl:'Half the pot goes to the low hand. Aim to scoop.'};
function barGossip(){const camp=PROG.camp||0,nx=CAMP[Math.min(camp,CAMP.length-1)],l=['Next on your campaign: '+nx.n+', where '+nx.boss+' is waiting. '+(BAR_TIPS[nx.g]||'Stay patient and pick your spots.'),'Try a game you do not usually play. Mixed tables pay out in XP.','I hear the Shack regulars never play the same song twice. Or the same hand.','Pete is unbeatable at foosball and hopeless at cards. Quote me.','Quiet players are dangerous. Loud players are just loud.'];return l[Math.random()*l.length|0]}
function barPanel(cfg){const q=ctQ();q.y.bar=q.y.bar&&q.y.bar.d===ctSeed()?q.y.bar:{d:ctSeed(),n:0};
 twPanel(cfg.title,b=>{twNote(b,cfg.bt+' behind the bar',cfg.quip);
  const p=BAR.perk&&Date.now()<BAR.perk.until?BAR.perk:null;if(p)twNote(b,p.e+' '+p.n+' is active','+'+Math.round((p.mul-1)*100)+'% XP for '+Math.max(1,Math.ceil((p.until-Date.now())/60000))+' more minutes.');
  const left=3-q.y.bar.n,h=document.createElement('div');h.className='twnote';h.innerHTML='<b>Drinks</b><p style="margin:3px 0 0">'+(left>0?left+' perk drink'+(left>1?'s':'')+' left today. One perk at a time, lasts 10 minutes.':'You are cut off for perks today. Water is on the house.')+'</p>';b.append(h);
  BAR_DRINKS.forEach(d=>{twNote(b,d[0]+' '+d[1],(left>0?d[2]+': +'+Math.round((d[3]-1)*100)+'% XP. ':'')+d[4],left>0?'Order':null,left>0?()=>{q.y.bar.n++;BAR.perk={n:d[2],e:d[0],mul:d[3],until:Date.now()+10*60000};saveProg(false);toast(d[0]+' '+d[1]+': '+d[2]+' (+'+Math.round((d[3]-1)*100)+'% XP)');barPanel(cfg)}:null)});
  if(left<=0)twNote(b,'💧 Water','The bar is cutting you off. Hydrate.','Sip',()=>toast('💧 Refreshing.'));
  twNote(b,'🗣️ Gossip',cfg._g=barGossip(),'Another one',()=>barPanel(cfg));
  twNote(b,'🎲 Dice duel','Beat '+cfg.bt+' on two dice. Win up to 3 times a day for XP.','Roll',()=>barDice(cfg))})}
function barDice(cfg){const q=ctQ();q.y.dice=q.y.dice&&q.y.dice.d===ctSeed()?q.y.dice:{d:ctSeed(),w:0};const F=['⚀','⚁','⚂','⚃','⚄','⚅'];
 twPanel('🎲 Dice duel · '+cfg.bt,b=>{const card=document.createElement('div');card.className='twnote';card.innerHTML='<b>Two dice each, highest total wins</b><p id="bdr" style="font-size:34px;margin:6px 0;text-align:center;letter-spacing:6px">🎲🎲 vs 🎲🎲</p><p id="bdm" style="margin:0;text-align:center">Wins today: '+q.y.dice.w+' of 3 paid</p>';b.append(card);
  const go=document.createElement('button');go.textContent='🎲 Roll';go.style.cssText='width:100%;padding:12px;font-size:16px;margin-top:6px';b.append(go);const back=document.createElement('button');back.className='alt';back.textContent='Back to the bar';back.style.cssText='width:100%;padding:10px;margin-top:6px';back.onclick=()=>barPanel(cfg);b.append(back);
  let busy=0;go.onclick=()=>{if(busy)return;busy=1;let n=0;const tick=()=>{const r=()=>1+(Math.random()*6|0);if(n<7){$('bdr').textContent=F[r()-1]+F[r()-1]+' vs '+F[r()-1]+F[r()-1];n++;setTimeout(tick,70);return}
   let a=[r(),r()],c2=[r(),r()];const A=a[0]+a[1],B=c2[0]+c2[1];$('bdr').textContent=F[a[0]-1]+F[a[1]-1]+' vs '+F[c2[0]-1]+F[c2[1]-1];let m;
   if(A>B){m='You win '+A+' to '+B+'!';if(q.y.dice.w<3){q.y.dice.w++;addXp(15);m+=' +15 XP'}else m+=' (no more paid wins today)'}else if(A<B)m=cfg.bt+' wins '+B+' to '+A+'. Again?';else m='Tie at '+A+'. Roll again.';
   $('bdm').textContent=m;saveProg(false);busy=0};tick()}})}
/* ===== Shack bar: no colour shelf ===== */
function siBar(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.32)';c.fillRect(x+2,y+h-2,w,6);
 c.fillStyle='#3a2414';c.fillRect(x,y,w,h);c.fillStyle='#7a4e2a';c.fillRect(x,y,w,6);c.fillStyle='#a8703c';c.fillRect(x,y,w,2);c.fillStyle='#2a180c';for(let i=0;i<w/16;i++)c.fillRect(x+i*16+4,y+10,1,h-12);
 for(let i=0;i<4;i++){const sx=x+12+i*(w-24)/3.2,sy=y+h+8;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(sx,sy+6,7,3,0,0,7);c.fill();c.fillStyle='#7a2a2a';c.fillRect(sx-5,sy-2,10,5);c.fillStyle='#4a3320';c.fillRect(sx-1,sy+3,2,6)}
 twText(c,'🍺',x+w*.3,y+h/2+1,9);twText(c,'🥃',x+w*.62,y+h/2+1,9);twText(c,'OPEN BAR',x+w/2,y-6,5,'#ffcf70','#000a')}
/* ===== Shack poker: same controls as the main menu ===== */
function shackPoker(){twPanel('🃏 Start a new table',b=>{
 const sec=t=>{const d=document.createElement('div');d.className='sec';d.textContent=t;d.style.margin='2px 0 6px';b.append(d)};
 sec('THE SHACK CARD GAME');
 const r1=document.createElement('div');r1.className='row2';const gs=document.createElement('select'),ss=document.createElement('select');
 gs.innerHTML=$('gsel').innerHTML;gs.value=SHP.game;gs.onchange=()=>{SHP.game=gs.value};
 for(let n=2;n<=7;n++){const o=document.createElement('option');o.value=n;o.textContent=n+' seats';ss.append(o)}ss.value=SHP.picks.length+1;
 ss.onchange=()=>{const n=+ss.value-1;while(SHP.picks.length>n)SHP.picks.pop();const rest=SHN.map(q=>q[0]).filter(x=>SHP.picks.indexOf(x)<0).sort(()=>Math.random()-.5);while(SHP.picks.length<n)SHP.picks.push(rest.shift());shackPoker()};
 r1.append(gs,ss);b.append(r1);
 const det=document.createElement('details');det.style.cssText='background:#0003;border-radius:10px;padding:8px 10px;margin:8px 0';det.open=true;det.innerHTML='<summary style="cursor:pointer;font-size:13px;opacity:.85;text-align:left">More options (stakes, who sits down)</summary>';
 const r2=document.createElement('div');r2.className='row2';r2.style.marginTop='8px';const lb=document.createElement('span');lb.className='lbl';lb.textContent='Stakes';const st=document.createElement('select');STAKES.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=s.n+' '+s.sb+'/'+s.bb+(lvl()<s.lvl?' 🔒 lvl '+s.lvl:'');st.append(o)});st.value=SHP.stk;st.onchange=()=>{SHP.stk=+st.value};r2.append(lb,st);det.append(r2);
 const wh=document.createElement('div');wh.className='lbl';wh.style.cssText='margin:10px 0 4px;font-size:12px;opacity:.8';wh.textContent='Who sits down ('+SHP.picks.length+' of '+(SHN.length)+' regulars)';det.append(wh);
 SHN.forEach(q=>{const l=document.createElement('label');l.className='chk';l.style.margin='5px 0';const i=document.createElement('input');i.type='checkbox';i.checked=SHP.picks.indexOf(q[0])>=0;i.onchange=()=>{if(i.checked){if(SHP.picks.length>=6){i.checked=false;toast('Six opponents at most');return}SHP.picks.push(q[0])}else{if(SHP.picks.length<=1){i.checked=true;return}SHP.picks=SHP.picks.filter(n=>n!==q[0])}shackPoker()};l.append(i,document.createTextNode(' '+q[1]+' '+q[0]+' · '+q[3].split('.')[0]));det.append(l)});
 const sh=document.createElement('button');sh.className='alt';sh.textContent='🎲 Surprise me with a crew';sh.style.cssText='width:100%;margin-top:8px';sh.onclick=()=>{SHP.picks=SHN.map(q=>q[0]).sort(()=>Math.random()-.5).slice(0,2+(Math.random()*4|0));shackPoker()};det.append(sh);b.append(det);
 const sm=document.createElement('small');sm.textContent='Seats 2 to 7. The regulars take every seat you pick. Stakes unlock with level.';sm.style.display='block';sm.style.margin='4px 0 8px';b.append(sm);
 const go=document.createElement('button');go.textContent='Create table';go.style.cssText='width:100%;background:var(--gold);color:#111;padding:13px;font-size:16px';go.onclick=()=>{SHP.game=gs.value;SHP.stk=+st.value;$('twpanel').style.display='none';shkTable(SHP.game,SHP.stk,SHP.picks)};b.append(go);
 twNote(b,'🚪 Back room','The real Shack matches against the legends.','Open',()=>shackPanel())})}
