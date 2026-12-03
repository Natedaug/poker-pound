/* ---------- v43: town atmosphere. Painted ground, cast shadows, real lighting, weather and life ---------- */
const TWX={cache:{},order:[],k:2,fx:null,dust:[],lastDust:0,mask:null,on:true,rm:false};
try{TWX.on=localStorage.getItem('pp_fx')!=='0';TWX.rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
const TWK={town:'grass',rd1:'grass',rd6:'grass',rd5:'swamp',shack:'swamp',rd2:'dry',port:'dock',bay:'neon',fair:'fun',rd3:'fun',sov:'gold',rd4:'gold'};
const twRng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const twHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const twPick=(R,a)=>a[(R()*a.length)|0];
const twLamps=()=>{try{return TW.sc==='town'?[[5,6.3],[8.6,6.3],[5,11.8],[8.6,11.8],[5,18.4],[8.6,18.4],[7.9,22.9]]:TW.sc==='bay'?BAY_LAMPS:TW.sc==='sov'?SOV_LAMPS:isRd()?(TW.rdL||[]):(CT[TW.sc]&&CT[TW.sc].lamps)||[]}catch(e){return[]}};
const twLitPoi=p=>p.w>=2&&p.h>=1.2&&!/^(g:|col:|ev:|find:|exit)/.test(p.id||'');
/* ---- the painted ground layer: shadows, blotches and scatter, built once per scene ---- */
function twxBuild(name){const K=TWX.k,W=TWW*TT,H=TWH*TT,cv=document.createElement('canvas');cv.width=Math.ceil(W*K);cv.height=Math.ceil(H*K);const g=cv.getContext('2d');g.scale(K,K);
 const R=twRng(twHash(name)),kind=TWK[name];
 const blot=(n,cols,r0,r1)=>{for(let i=0;i<n;i++){const x=R()*W,y=R()*H,r=r0+R()*(r1-r0),col=twPick(R,cols),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}};
 const dot=(x,y,r,col,a)=>{g.globalAlpha=a==null?1:a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
 const ln=(x1,y1,x2,y2,col,w,a)=>{g.globalAlpha=a==null?1:a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.globalAlpha=1};
 /* large soft colour variation */
 if(kind==='grass')blot(26,['rgba(150,210,110,.09)','rgba(20,60,40,.12)','rgba(220,200,120,.05)'],14,34);
 else if(kind==='swamp')blot(28,['rgba(90,140,70,.12)','rgba(10,30,30,.16)','rgba(120,170,150,.06)'],14,36);
 else if(kind==='dry')blot(24,['rgba(235,205,130,.10)','rgba(150,110,60,.10)'],14,34);
 else if(kind==='dock')blot(22,['rgba(255,245,215,.09)','rgba(120,150,170,.08)'],14,32);
 else if(kind==='neon')blot(22,['rgba(40,210,255,.06)','rgba(255,70,220,.05)','rgba(0,0,30,.14)'],14,34);
 else if(kind==='fun')blot(22,['rgba(255,200,110,.06)','rgba(150,60,170,.08)'],14,34);
 else if(kind==='gold')blot(20,['rgba(255,235,170,.08)','rgba(160,110,50,.07)'],14,34);
 /* shadows thrown by buildings (sun from the upper left) */
 TW_POI.forEach(p=>{if(!twLitPoi(p))return;const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT,hh=(p.h+1.4)*TT,vx=hh*.42,vy=hh*.2;
  [[1.25,.10],[.9,.16]].forEach(a=>{const sx=vx*a[0],sy=vy*a[0];g.fillStyle='rgba(6,12,20,'+a[1]+')';g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y);g.lineTo(x+sx,y+sy);g.lineTo(x+w+sx,y+sy);g.lineTo(x+w+sx,y+h+sy);g.lineTo(x+w,y+h);g.closePath();g.fill()})});
 /* scatter, tile by tile */
 const FL=['#ffd1e6','#fff6a8','#ffffff','#cdbdff','#ff9db5'],CF=['#ff5a8f','#ffd34d','#5ad1ff','#8cff7a','#b58cff'];
 const pathAt=(x,y)=>{try{return !!TW_PATH(x,y)}catch(e){return false}};
 for(let ty=0;ty<TWH;ty++)for(let tx=0;tx<TWW;tx++){if(twBlocked(tx+.5,ty+.5,.42))continue;const path=pathAt(tx,ty),X=tx*TT,Y=ty*TT,rx=()=>X+1+R()*(TT-2),ry=()=>Y+2+R()*(TT-3);
  if(kind==='grass'||kind==='swamp'||kind==='dry'){
   const sw=kind==='swamp',dr=kind==='dry',cA=sw?'#3f7d5c':dr?'#c9b564':'#6aa65f',cB=sw?'#1f4a3a':dr?'#8f7a3a':'#2f6b3c';
   if(!path){
    if(R()<.55){const n=2+(R()*3|0),x=rx(),y=ry();for(let i=0;i<n;i++){const bx=x+(i-n/2)*.9;ln(bx,y,bx+(R()-.5)*1.8,y-2-R()*2.2,R()<.5?cA:cB,.55,.7)}}
    if(!sw&&!dr&&R()<.1){const x=rx(),y=ry(),c=twPick(R,FL);ln(x,y,x,y+2.4,'#3f7d3c',.5,.9);for(let i=0;i<4;i++){const a=i*1.57;dot(x+Math.cos(a)*.9,y+Math.sin(a)*.9,.75,c,.95)}dot(x,y,.6,'#e8b43a',1)}
    if(R()<.05)dot(rx(),ry(),.9+R()*.6,dr?'#bda985':'#8c9690',.7);
    if(sw&&R()<.07){const x=rx(),y=ry();g.fillStyle='rgba(10,24,22,.45)';g.beginPath();g.ellipse(x,y,3.4,1.5,0,0,7);g.fill();ln(x-1.6,y-.4,x+.8,y-.5,'#a7d6cb',.5,.45)}
    if(sw&&R()<.08){const x=rx(),y=ry();ln(x,y,x,y-5,'#4d6b34',.6,.9);ln(x+1.2,y,x+1.3,y-4,'#4d6b34',.5,.9);dot(x,y-5,.9,'#6b4a2a',1)}
    if(dr&&R()<.05){const x=rx(),y=ry();dot(x,y,1,'#fff2e0',.9);ln(x-.8,y+.4,x+.8,y+.4,'#e8cfa8',.4,.8)}
    const nb=pathAt(tx-1,ty)||pathAt(tx+1,ty)||pathAt(tx,ty-1)||pathAt(tx,ty+1);
    if(nb)for(let i=0;i<3;i++)dot(rx(),ry(),.6,sw?'#6b5a3a':'#b99a68',.4)
   }else if(R()<.2)dot(rx(),ry(),.5+R()*.5,'#8b7a5c',.55)
  }else if(kind==='dock'){
   if(R()<.12){const x=rx(),y=ry();dot(x,y,.9,twPick(R,['#fff','#ffd9e2','#ffe9c8']),.85);ln(x-.8,y+.3,x+.8,y+.3,'#d9c29a',.4,.7)}
   if(R()<.05){const x=rx(),y=ry();g.strokeStyle='#9a7a4a';g.lineWidth=.7;g.beginPath();g.arc(x,y,1.8,0,7);g.stroke();g.beginPath();g.arc(x,y,.9,0,7);g.stroke()}
   if(R()<.04)dot(rx(),ry(),1.1,'#ff9a5c',.8);
   if(R()<.3)dot(rx(),ry(),.35,'#fff',.35)
  }else if(kind==='neon'){
   if(R()<.1){const x=rx(),y=ry(),w=3+R()*3;g.fillStyle='rgba(6,10,40,.5)';g.beginPath();g.ellipse(x,y,w,w*.42,0,0,7);g.fill();ln(x-w*.6,y-.3,x+w*.2,y-.3,'#ff4de0',.55,.5);ln(x-w*.2,y+.3,x+w*.6,y+.3,'#2de2ff',.55,.5)}
   if(R()<.05){let x=rx(),y=ry();g.strokeStyle='rgba(190,200,230,.28)';g.lineWidth=.4;g.beginPath();g.moveTo(x,y);for(let i=0;i<3;i++){x+=(R()-.3)*4;y+=(R()-.2)*3;g.lineTo(x,y)}g.stroke()}
   if(R()<.05){g.globalAlpha=.4;g.fillStyle='#e8e6f0';g.fillRect(rx(),ry(),1.6,1.1);g.globalAlpha=1}
  }else if(kind==='fun'){
   if(R()<.3){const x=rx(),y=ry();g.save();g.translate(x,y);g.rotate(R()*6);g.globalAlpha=.9;g.fillStyle=twPick(R,CF);g.fillRect(-1,-.5,2,1);g.restore()}
   if(R()<.06){const x=rx(),y=ry();ln(x,y,x+2.4,y+.6,'#e8c96a',.5,.8)}
   if(R()<.04)dot(rx(),ry(),.9,'#fff6dd',.85)
  }else if(kind==='gold'){
   if(R()<.12){const x=rx(),y=ry();dot(x,y,.55,'#ffe28a',.8);ln(x-1.3,y,x+1.3,y,'#fff3c0',.3,.5);ln(x,y-1.3,x,y+1.3,'#fff3c0',.3,.5)}
   if(R()<.06){let x=rx(),y=ry();g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y+2,x+7,y-1);g.stroke()}
   if(R()<.03){const x=rx(),y=ry();g.fillStyle='rgba(255,150,180,.8)';g.beginPath();g.ellipse(x,y,1.4,.8,R()*3,0,7);g.fill()}
  }}
 return cv}
function twPre(c,t,night){if(!TWX.on||!TWK[TW.sc])return;let e=TWX.cache[TW.sc];if(!e){e=TWX.cache[TW.sc]=twxBuild(TW.sc);TWX.order.push(TW.sc);while(TWX.order.length>4){const o=TWX.order.shift();if(o!==TW.sc)delete TWX.cache[o]}}
 c.imageSmoothingEnabled=true;c.drawImage(e,0,0,TWW*TT,TWH*TT)}
{const _ts=twScene;twScene=function(n,f){const r=_ts.apply(this,arguments);try{delete TWX.cache[n];TWX.order=TWX.order.filter(x=>x!==n);TWX.fx=null;TWX.dust.length=0}catch(e){}return r}}
/* ---- life: smoke, leaves, confetti, mist, glints, gulls, footsteps ---- */
function twfxInit(){const name=TW.sc,kind=TWK[name],R=twRng(twHash(name+'fx')),W=TWW*TT,H=TWH*TT,F={name,kind,smoke:[],bits:[],glint:[],fog:[],gull:[]};
 TW_POI.forEach(p=>{if(/^(lodge|home|pub|irish|cafe|diner|harbor|shack|sdden)$/.test(p.id||''))F.smoke.push({x:(p.x+p.w*.78)*TT,y:(p.y-.2)*TT,ph:R()})});
 const nb=kind==='grass'||kind==='swamp'?16:kind==='fun'?26:kind==='gold'?18:kind==='dry'?10:kind==='dock'?6:0;
 for(let i=0;i<nb;i++)F.bits.push({x:R()*W,y:R()*H,s:.5+R()*.9,p:R()*6.3,c:kind==='fun'?['#ff5a8f','#ffd34d','#5ad1ff','#8cff7a'][i%4]:kind==='gold'?'#ffe28a':kind==='swamp'?'#9fb85a':kind==='dry'?'#e8d9a8':kind==='dock'?'#ffffff':['#c9a23a','#d9743a','#8aa83a','#e8c96a'][i%4]});
 if(kind==='dock'||kind==='neon'||name==='town'||name==='fair'||name==='sov'||name==='rd6'||name==='rd1'||name==='rd2'){let n=0,tries=0;while(n<22&&tries<500){tries++;const x=R()*TWW,y=R()*TWH;if(twBlocked(x,y,.05)&&!TW_SOL.some(s=>x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h)&&!TW_TREES.some(q=>Math.abs(q[0]+.5-x)<.8&&Math.abs(q[1]+.5-y)<.8)){F.glint.push({x:x*TT,y:y*TT,p:R()*6.3});n++}}}
 if(kind==='swamp')for(let i=0;i<4;i++)F.fog.push({x:R()*W,y:R()*H,r:40+R()*40,s:.4+R()*.5,p:R()*6.3});
 if(kind==='dock'||name==='rd2')for(let i=0;i<3;i++)F.gull.push({y:20+R()*H*.7,s:10+R()*8,o:R()*(W+80),p:R()*6.3});
 return F}
function twFx(c,t,night){if(!TWX.on||!TWK[TW.sc])return;if(TWX.lt!=null){const dt=t-TWX.lt;if(dt>0&&dt<.5){TWX.da=(TWX.da||dt)*.97+dt*.03;TWX.dn=(TWX.dn||0)+1;if(TWX.dn>150&&TWX.da>.034&&!TWX.lite){TWX.lite=1}}}TWX.lt=t;if(!TWX.fx||TWX.fx.name!==TW.sc)TWX.fx=twfxInit();const F=TWX.fx,W=TWW*TT,H=TWH*TT,rm=TWX.rm;
 /* chimney smoke */
 F.smoke.forEach(s=>{for(let i=0;i<5;i++){const a=(t*.22+s.ph+i/5)%1,x=s.x+Math.sin(a*5+i)*2+a*9,y=s.y-a*26,r=1.6+a*4.2;c.globalAlpha=.3*(1-a)*(1-a);c.fillStyle=night>.3?'#8a90a8':'#eceff4';c.beginPath();c.arc(x,y,r,0,7);c.fill()}});c.globalAlpha=1;
 /* drifting bits */
 if(!rm)F.bits.forEach(b=>{const k=F.kind;let x,y;if(k==='gold'){x=b.x+Math.sin(t*.5+b.p)*6;y=((b.y-t*5*b.s)%H+H)%H;const a=.3+.5*Math.abs(Math.sin(t*1.6+b.p));c.globalAlpha=a;c.fillStyle=b.c;c.fillRect(x,y,1.1,1.1);c.globalAlpha=1;return}
  x=(b.x+t*(k==='dock'?3:7)*b.s+Math.sin(t*.8+b.p)*8+W*2)%W;y=(b.y+t*(k==='fun'?9:5)*b.s)%H;c.save();c.translate(x,y);c.rotate(t*b.s*1.4+b.p);c.globalAlpha=k==='dock'?.5:.85;c.fillStyle=b.c;c.fillRect(-1.2,-.6,2.4,1.2);c.restore()});c.globalAlpha=1;
 /* sun glints on water */
 F.glint.forEach(g=>{const a=Math.pow(Math.max(0,Math.sin(t*2.6+g.p)),6)*(night>.3?.9:.75);if(a<.05)return;c.globalAlpha=a;c.strokeStyle=night>.3?'#9eeaff':'#ffffff';c.lineWidth=.6;c.beginPath();c.moveTo(g.x-2,g.y);c.lineTo(g.x+2,g.y);c.moveTo(g.x,g.y-2);c.lineTo(g.x,g.y+2);c.stroke()});c.globalAlpha=1;
 /* marsh mist */
 F.fog.forEach(f=>{const x=((f.x+t*3*f.s)%(W+160))-80,y=f.y+Math.sin(t*.3+f.p)*6,g=c.createRadialGradient(x,y,0,x,y,f.r);g.addColorStop(0,'rgba(190,225,210,.14)');g.addColorStop(1,'rgba(190,225,210,0)');c.fillStyle=g;c.fillRect(x-f.r,y-f.r,f.r*2,f.r*2)});
 /* gulls */
 if(!rm)F.gull.forEach(b=>{const x=((b.o+t*b.s)%(W+80))-40,y=b.y+Math.sin(t*.7+b.p)*6,fl=Math.sin(t*7+b.p)*2;c.fillStyle='rgba(0,0,0,.14)';c.beginPath();c.ellipse(x+6,y+22,3.5,1,0,0,7);c.fill();c.strokeStyle='#f4f4f4';c.lineWidth=.9;c.beginPath();c.moveTo(x-3.5,y+fl);c.quadraticCurveTo(x-1.5,y-1.5,x,y);c.quadraticCurveTo(x+1.5,y-1.5,x+3.5,y+fl);c.stroke()});
 /* footsteps */
 if(TW.moving&&t-TWX.lastDust>.15){TWX.lastDust=t;TWX.dust.push({x:TW.px*TT+(Math.random()-.5)*3,y:TW.py*TT+1,a:0});if(TWX.dust.length>16)TWX.dust.shift()}
 for(let i=TWX.dust.length-1;i>=0;i--){const d=TWX.dust[i];d.a+=.035;if(d.a>=1){TWX.dust.splice(i,1);continue}c.globalAlpha=.32*(1-d.a);c.fillStyle=F.kind==='swamp'?'#5d6b4a':F.kind==='dock'||F.kind==='dry'?'#e6d5a8':'#c9bd9f';c.beginPath();c.arc(d.x,d.y-d.a*3,1+d.a*2.6,0,7);c.fill()}c.globalAlpha=1}
/* ---- lighting and grading (replaces the flat night tint) ---- */
const LC={town:['255,196,120'],bay:['70,230,255','255,80,220'],port:['255,214,140','150,220,255'],fair:['255,214,110','255,120,170'],sov:['255,216,130'],shack:['190,255,150','255,205,120'],rd:['255,200,120']};
function twPhase(){const d=new Date(),h=d.getHours()+d.getMinutes()/60,ramp=(a,b,c,e)=>h<a||h>e?0:h<b?(h-a)/(b-a):h<c?1:(e-h)/(e-c);
 const dawn=ramp(5,6.2,7,8.6),gold=ramp(16.2,17.8,18.6,19.6),dusk=ramp(19,19.8,20.4,21.2);
 if(dusk>0)return['150,90,210',.13*dusk];if(gold>0)return['255,150,60',.13*gold];if(dawn>0)return['255,160,140',.11*dawn];return null}
function twGrade(c,night){const W=TW.W,H=TW.H,S=TW.S,sc=TW.sc,t=TW.clock||0;
 /* time-of-day colour */
 const ph=twPhase();if(ph&&night<.35){c.globalCompositeOperation='source-over';c.fillStyle='rgba('+ph[0]+','+ph[1]+')';c.fillRect(0,0,W,H)}
 else if(night<.05){c.fillStyle='rgba(255,236,200,.035)';c.fillRect(0,0,W,H)}
 /* night: a darkness map with soft pools cut out of it */
 if(night>.04){const D=Math.min(.62,.1+night*1.15),M=TWX.mask||(TWX.mask=document.createElement('canvas')),Q=TWX.lite?6:4,mw=Math.ceil(W/Q),mh=Math.ceil(H/Q);if(M.width!==mw||M.height!==mh){M.width=mw;M.height=mh}
  const m=M.getContext('2d');m.globalCompositeOperation='source-over';m.clearRect(0,0,mw,mh);m.fillStyle=sc==='neon'||sc==='bay'?'rgba(6,8,36,'+D+')':sc==='shack'||sc==='rd5'?'rgba(6,20,26,'+D+')':'rgba(10,14,46,'+D+')';m.fillRect(0,0,mw,mh);
  m.globalCompositeOperation='destination-out';const lights=[],cols=LC[sc]||LC.rd,add=(wx,wy,r,I,ci)=>{const x=TW.ox+wx*S,y=TW.oy+wy*S,rr=r*S;if(x+rr<0||y+rr<0||x-rr>W||y-rr>H)return;lights.push([x,y,rr,I,cols[ci%cols.length]])};
  twLamps().forEach((l,i)=>add(l[0]*TT,l[1]*TT-15,44,1,i));
  let k=0;TW_POI.forEach(p=>{if(!twLitPoi(p))return;k++;add(p.dx*TT,(p.dy-.5)*TT,24+p.w*5,.85,k);add((p.x+p.w/2)*TT,(p.y+p.h*.6)*TT,Math.max(p.w,p.h)*TT*.7,.5,k+1)});
  TW.npcs.forEach(n=>add(n.x*TT,n.y*TT-4,15,.28,0));add(TW.px*TT,TW.py*TT-6,30,.6,0);
  lights.forEach(L=>{const x=L[0]/Q,y=L[1]/Q,r=L[2]/Q,g=m.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+L[3]+')');g.addColorStop(.5,'rgba(0,0,0,'+(L[3]*.5)+')');g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(x-r,y-r,r*2,r*2)});
  c.imageSmoothingEnabled=true;c.globalCompositeOperation='source-over';c.drawImage(M,0,0,W,H);
  /* warm colour in the pools, painted small and screened on once */
  if(!TWX.lite){const GC=TWX.glow||(TWX.glow=document.createElement('canvas'));if(GC.width!==mw||GC.height!==mh){GC.width=mw;GC.height=mh}
  const gx=GC.getContext('2d');gx.globalCompositeOperation='source-over';gx.clearRect(0,0,mw,mh);gx.globalCompositeOperation='lighter';const amt=Math.min(1,night*2.2);
  lights.forEach(L=>{if(L[3]<.4)return;const x=L[0]/Q,y=L[1]/Q,r=L[2]/Q*.9,g=gx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+L[4]+','+(.34*amt*L[3])+')');g.addColorStop(1,'rgba('+L[4]+',0)');gx.fillStyle=g;gx.fillRect(x-r,y-r,r*2,r*2)});
  c.globalCompositeOperation='screen';c.drawImage(GC,0,0,W,H);c.globalCompositeOperation='source-over'}}
 /* soft vignette */
 const vg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.38,W/2,H/2,Math.max(W,H)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,'+(.3+night*.25)+')');c.fillStyle=vg;c.fillRect(0,0,W,H);
 /* neon drizzle */
 if(sc==='bay'&&!TWX.rm&&!TWX.lite){c.strokeStyle='rgba(190,235,255,.28)';c.lineWidth=1;c.beginPath();for(let i=0;i<30;i++){const x=((i*53.7+t*70)%(W+40))-20,y=((i*91.3+t*260)%(H+30))-15;c.moveTo(x,y);c.lineTo(x-3,y+9)}c.stroke()}}
{const _zv=zVig;zVig=function(c,night){if(TWX.on&&TWK[TW.sc]){twGrade(c,night);return}return _zv.apply(this,arguments)}}
/* a switch for slower phones */
{const b=document.createElement('button');b.id='fxb';const lab=()=>{b.textContent='✨ Town effects: '+(TWX.on?'On':'Off')};lab();$('tutb').before(b);b.onclick=()=>{TWX.on=!TWX.on;try{localStorage.setItem('pp_fx',TWX.on?'1':'0')}catch(e){}lab()}}
