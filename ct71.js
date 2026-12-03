/* ---------- v81: Daily mini games get real play. Fisherman's Wharf (cast, wait, hook, reel) and the Grand Wheel (charge and spin).
   Same daily limit, same XP tables (FISH / WHEEL), same quest hooks as before; the text-only panels are replaced.
   Built on the arcade helpers zOverlay / zCanvas / zLoop / zTxt. ---------- */
{const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}},snd=n=>{try{sfx(n)}catch(e){}};
 const finish=(b,e,title,line,xp,again)=>{b.innerHTML='';const c=document.createElement('div');c.style.cssText='width:100%;max-width:380px;text-align:center;background:#0006;border:1px solid #f5ebd022;border-radius:16px;padding:22px 16px;animation:twpop .3s ease-out';
  c.innerHTML='<div style="font-size:58px">'+e+'</div><div style="font-size:24px;font-weight:800;color:var(--gold);margin:6px 0">'+title+'</div><div style="font-size:14px;opacity:.88;line-height:1.4">'+line+'</div><div style="font-size:14px;margin-top:10px;font-weight:800">+'+xp+' XP</div><div style="font-size:12px;opacity:.7;margin-top:4px">One go a day. Come back tomorrow.</div>';
  b.append(c,zB('Done',zClose,1));if(xp){addXp(xp);saveProg(true)}};
 /* ---------- Fisherman's Wharf ---------- */
 function fish(b){
  const LW=300,LH=340,{cv,c,pt}=zCanvas(b,LW,LH);let ph='wait',t=0,wait=1.6+Math.random()*2.8,win=0,hit=0,miss=0,mx=0,dir=1,zone=120,speed=150,msg='Waiting for a bite…',flash=0,ripples=[];
  const btn=zB('Wait for it…',()=>act(),1);b.append(btn);
  const label=s=>{btn.textContent=s};
  const newZone=()=>{zone=30+Math.random()*(LW-60-56)};
  function act(){
   if(ph==='wait'){ph='end';msg='Too early! The fish saw you.';vib(40);return done(0)}
   if(ph==='bite'){ph='reel';mx=0;dir=1;newZone();msg='Hooked! Tap inside the green.';label('REEL');vib([30,30,30]);snd('chip');return}
   if(ph==='reel'){if(mx>=zone&&mx<=zone+56){hit++;speed+=28;flash=1;vib(20);snd('chip');msg=hit>=3?'Landed!':'Nice! Again!'}else{miss++;flash=-1;vib(50);msg=miss>=3?'It got away…':'Slipped! Careful.'}
    newZone();if(hit>=3||miss>=3){ph='end';setTimeout(()=>done(hit>=3?(miss===0?3:2):1),600)}}}
  function done(q){ph='end';const pool=q===3?[2,1,5,4]:q===2?[0,1,2,3,4]:[3],FI=FISH[pool[Math.random()*pool.length|0]];
   if(q===0){return setTimeout(()=>finish(b,'🥾','Spooked!','You jerked the rod and the fish bolted. Joy hands you a consolation boot.',10),700)}
   if(q===1)return setTimeout(()=>finish(b,'🐟','Almost…','The big one slipped off, but you still land something small.',15),400);
   const bonus=q===3?10:0;setTimeout(()=>finish(b,FI[0],'You reel in '+FI[1],(q===3?'Perfect reel, no slips. ':'')+'Skipper Joy squints: “Fish like that, you play like.”',FI[2]+bonus),400)}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();act()});
  zLoop(dt=>{t+=dt;flash*=.9;
   if(ph==='wait'){wait-=dt;if(wait<=0){ph='bite';win=.95;label('TAP NOW!');vib(60);snd('chip');ripples.push(0)}}
   else if(ph==='bite'){win-=dt;if(win<=0){ph='end';msg='It nibbled and left.';label('…');setTimeout(()=>done(0),500)}}
   else if(ph==='reel'){mx+=dir*speed*dt;if(mx>LW-60){mx=LW-60;dir=-1}if(mx<0){mx=0;dir=1}}
   ripples=ripples.map(r=>r+dt).filter(r=>r<1.4);
   const g=c.createLinearGradient(0,0,0,150);g.addColorStop(0,night()?'#0b1a3a':'#7fc4ff');g.addColorStop(1,night()?'#27406e':'#ffe3b0');c.fillStyle=g;c.fillRect(0,0,LW,150);
   c.fillStyle=night()?'#dfe8ff':'#fff1b8';c.beginPath();c.arc(236,70,22,0,7);c.fill();
   const w=c.createLinearGradient(0,150,0,LH);w.addColorStop(0,'#2a8fb0');w.addColorStop(1,'#0b3d57');c.fillStyle=w;c.fillRect(0,150,LW,LH-150);
   c.strokeStyle='#ffffff33';c.lineWidth=1.5;for(let i=0;i<7;i++){c.beginPath();const y=170+i*20;for(let x=0;x<=LW;x+=10)c.lineTo(x,y+Math.sin(t*2+x*.05+i)*2.4);c.stroke()}
   c.fillStyle='#7a5230';c.fillRect(0,236,110,16);c.fillStyle='#5a3a1c';for(let x=6;x<110;x+=18)c.fillRect(x,236,2,16);c.fillRect(10,252,6,40);c.fillRect(90,252,6,40);
   const by=206+Math.sin(t*2.2)*2+(ph==='bite'?Math.abs(Math.sin(t*22))*10:ph==='reel'?Math.sin(t*10)*6:0),bx=ph==='reel'?190+Math.sin(t*6)*18:200;
   c.strokeStyle='#ffffffbb';c.lineWidth=1.2;c.beginPath();c.moveTo(52,196);c.quadraticCurveTo(120,150,bx,by-2);c.stroke();c.strokeStyle='#4a2f12';c.lineWidth=3;c.beginPath();c.moveTo(30,236);c.lineTo(80,178);c.stroke();
   ripples.forEach(r=>{c.strokeStyle='rgba(255,255,255,'+(.7-r*.5)+')';c.beginPath();c.ellipse(bx,by+5,8+r*40,3+r*10,0,0,7);c.stroke()});
   c.fillStyle='#e8202d';c.beginPath();c.arc(bx,by,6,Math.PI,0);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(bx,by,6,0,Math.PI);c.fill();
   zTxt(c,'🧓',30,224,26);zTxt(c,msg,LW/2,26,16,'#fff');
   if(ph==='bite')zTxt(c,'❗',bx,by-34,28);
   if(ph==='reel'||ph==='end'&&hit){c.fillStyle='#00000066';c.fillRect(30,300,LW-60,24);c.fillStyle=flash<-.2?'#ff5a5a66':'#4ad07a99';c.fillRect(30+zone,300,56,24);
    c.fillStyle='#fff';c.fillRect(30+mx-2,296,5,32);for(let i=0;i<3;i++)zTxt(c,i<hit?'🐟':'·',LW/2-24+i*24,342-6,16,'#fff')}
  });
  function night(){return !!(typeof isNight!=='undefined'&&isNight&&isNight())}
 }
 /* ---------- Grand Wheel ---------- */
 function wheel(b){
  const LW=300,LH=330,{cv,c}=zCanvas(b,LW,LH),N=WHEEL.length,SEG=Math.PI*2/N,COL=['#e8445a','#f4b43a','#3aa7e8','#7bd36a','#b86be8','#ff8a3a'];let rot=0,ph='idle',pw=0,hold=0,t=0,spin=null,last=-1,conf=[],tgt=0,msg='Hold SPIN to charge, release to let it fly';
  const btn=zB('Hold to charge · release to SPIN',()=>{},1);b.append(btn);
  const down=e=>{if(ph!=='idle')return;e.preventDefault();ph='charge';pw=0};
  const up=e=>{if(ph!=='charge')return;e.preventDefault();ph='spin';tgt=Math.random()*N|0;const p=Math.min(1,pw),turns=3+Math.floor(p*3),dur=3.2+p*2,off=(Math.random()-.5)*SEG*.6,want=(-Math.PI/2-(tgt+.5)*SEG+off),base=((want-rot)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);spin={from:rot,to:rot+turns*Math.PI*2+base,dur,t:0};btn.textContent='…';msg='Round she goes…'};
  btn.addEventListener('pointerdown',down);addEventListener('pointerup',up,{once:false});const rm=()=>removeEventListener('pointerup',up);const _s=ZG.stop;
  zLoop(dt=>{t+=dt;
   if(ph==='charge'){pw=Math.min(1,pw+dt*.8);btn.textContent='Charging '+Math.round(pw*100)+'%'}
   if(ph==='spin'){spin.t+=dt;const k=Math.min(1,spin.t/spin.dur),e=1-Math.pow(1-k,3);rot=spin.from+(spin.to-spin.from)*e;const idx=Math.floor(((-Math.PI/2-rot)/SEG%N+N)%N);if(idx!==last){last=idx;vib(8);snd('chip')}
    if(k>=1){ph='end';const W=WHEEL[tgt];if(tgt===5)for(let i=0;i<60;i++)conf.push([150,170,(Math.random()-.5)*300,-Math.random()*260,Math.random()*6,COL[i%6]]);vib([30,40,60]);snd('win');rm();setTimeout(()=>finish(b,W[0],'It lands on '+W[1],'Barker Bix grins from ear to ear. '+(tgt===5?'“THE GOLDEN TICKET! Someone call the papers!”':'“Roll up, roll up, come again tomorrow!”'),W[2]),tgt===5?1800:900)}}
   c.fillStyle='#1a0d2e';c.fillRect(0,0,LW,LH);const bg=c.createRadialGradient(150,170,20,150,170,200);bg.addColorStop(0,'#3a1f5e');bg.addColorStop(1,'#120a22');c.fillStyle=bg;c.fillRect(0,0,LW,LH);
   const R=118;c.save();c.translate(150,170);c.rotate(rot);for(let i=0;i<N;i++){c.fillStyle=COL[i%6];c.beginPath();c.moveTo(0,0);c.arc(0,0,R,i*SEG,(i+1)*SEG);c.closePath();c.fill();c.strokeStyle='#fff8';c.lineWidth=2;c.stroke();
    c.save();c.rotate(i*SEG+SEG/2);c.translate(R*.66,0);c.rotate(Math.PI/2);zTxt(c,WHEEL[i][0],0,0,28);zTxt(c,'+'+WHEEL[i][2],0,24,13,'#fff');c.restore()}
   c.fillStyle='#f4e7c0';c.beginPath();c.arc(0,0,16,0,7);c.fill();c.strokeStyle='#b8860b';c.lineWidth=3;c.stroke();c.restore();
   for(let i=0;i<22;i++){const a=i/22*Math.PI*2,on=(Math.floor(t*(ph==='spin'?14:3))+i)%2===0;c.fillStyle=on?'#ffe14a':'#7a5a10';c.beginPath();c.arc(150+Math.cos(a)*(R+10),170+Math.sin(a)*(R+10),3.4,0,7);c.fill()}
   c.fillStyle='#fff';c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(150,38);c.lineTo(138,12);c.lineTo(162,12);c.closePath();c.fill();c.stroke();
   if(ph==='charge'){c.fillStyle='#00000088';c.fillRect(30,306,240,12);c.fillStyle=`hsl(${120-pw*120},90%,55%)`;c.fillRect(30,306,240*pw,12)}else zTxt(c,msg,150,312,13,'#fff');
   conf=conf.filter(p=>(p[4]+=dt,p[4]<2.2));conf.forEach(p=>{c.fillStyle=p[5];c.fillRect(p[0]+p[2]*p[4]*.5,p[1]+p[3]*p[4]+240*p[4]*p[4]*.5,5,8)});
  });
 }
 const _d=ctDaily;ctDaily=function(key,xp,fn){
  if(key!=='wharf'&&key!=='wheel')return _d.apply(this,arguments);
  const q=ctQ(),first=q.y[key]!==ctSeed();if(!first)return fn('');
  q.y[key]=ctSeed();saveProg(false);
  const pnl=$('twpanel');if(pnl)pnl.style.display='none';
  zOverlay(key==='wharf'?'🎣 Fisherman’s Wharf':'🎡 Grand Wheel',b=>key==='wharf'?fish(b):wheel(b))};
}
