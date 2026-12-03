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
