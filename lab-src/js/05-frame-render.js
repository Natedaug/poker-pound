/* ---- frame ---- */
let last=0,fa=[],lt=performance.now(),nt=0;
function rideStep(dt,mx,mz,kb){const want=!!(mx||mz);let tgt=0;P.rs=P.rs||0;
 if(want){const a=Math.atan2(mx,mz);let df=a-P.face;df=Math.atan2(Math.sin(df),Math.cos(df));const tr=(P.rs>3?4.4:8)*dt;P.face+=Math.max(-tr,Math.min(tr,df));tgt=6.2*(P.boost>0?1.5:1)*Math.max(.3,Math.cos(Math.min(1.45,Math.abs(df))));
  if(!kb&&P.tx!=null&&!(P.wp&&P.wp.length)){const d=Math.hypot(P.tx-P.x,P.tz-P.z);tgt=Math.min(tgt,Math.max(1.1,d*3.4))}}
 P.rs+=(tgt-P.rs)*Math.min(1,dt*(tgt>P.rs?4.5:7));if(!want&&P.rs<.25)P.rs=0;
 const sp=P.rs*dt;if(sp<=0){P.moving=0;return}const fx=Math.sin(P.face),fz=Math.cos(P.face);let nx=P.x+fx*sp,nz=P.z+fz*sp,ok=0;const _in=blocked(P.x,P.z);if(_in||!blocked(nx,P.z)){P.x=nx;ok=1}if(_in||!blocked(P.x,nz)){P.z=nz;ok=1}P.moving=(ok&&P.rs>.3)?1:0;P.wheel+=sp*5;if(!ok){P.rs*=.4;if(!kb&&P.tx!=null){P.tx=null;P.wp=null}}}
function step(dt){roomUpdate();bkStep(dt);let mx=0,mz=0;const sy=Math.sin(yaw),cy=Math.cos(yaw);
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 if(f||r){P.tx=null;P.wp=null;mx=-sy*f+cy*r;mz=-cy*f-sy*r}else if(P.tx!=null){const dx=P.tx-P.x,dz=P.tz-P.z,d=Math.hypot(dx,dz);if(d<(P.ride?.45:.14)){if(P.wp&&P.wp.length){const n=P.wp.shift();P.tx=n[0];P.tz=n[1]}else P.tx=null}else{mx=dx/d;mz=dz/d}}
 P.moving=0;const inp=!!(mx||mz);if(f||r)P.kbp=1;else if(inp)P.kbp=0;if(P.skid){skidStep(dt)}else if(P.ride){rideStep(dt,mx,mz,!!(f||r))}else if(mx||mz){const l=Math.hypot(mx,mz),sp=(P.ride?6.2*(P.boost>0?1.5:1):2.9)*dt;P.wheel+=sp*5;mx=mx/l*sp;mz=mz/l*sp;let nx=P.x+mx,nz=P.z+mz;let ok=0;const _in=blocked(P.x,P.z);if(_in||!blocked(nx,P.z)){P.x=nx;ok=1}if(_in||!blocked(P.x,nz)){P.z=nz;ok=1}P.moving=ok;if(ok){let df=Math.atan2(mx,mz)-P.face;df=Math.atan2(Math.sin(df),Math.cos(df));P.face+=df*Math.min(1,dt*16)}else{P.tx=null;P.wp=null}}
 if(P.ride&&!P.skid){if(inp&&P.moving){P.v=P.rs||0;P.prev=1}else{if(P.prev&&!inp&&P.v>4&&P.kbp){P.rs=0;P.skid=1;P.drift=(Math.random()<.5?-1:1)*(.5+Math.random()*.3);P.v=5.6;screech()}P.prev=0;if(!P.skid)P.v=0}}else if(!P.ride){P.prev=0;P.v=0}
 P.dip+=(((P.skid?Math.min(1,P.v/5)*.2:0))-P.dip)*Math.min(1,dt*14);
 for(let i=MARKS.length-1;i>=0;i--){MARKS[i].t+=dt;if(MARKS[i].t>7)MARKS.splice(i,1)}for(let i=DUST.length-1;i>=0;i--){DUST[i].t+=dt;if(DUST[i].t>.9)DUST.splice(i,1)}
 npcs.forEach(n=>{n.w-=dt;if(n.tx==null&&n.w<=0){const a=Math.random()*6.28,r=Math.random()*1.6;n.tx=n.hx+Math.cos(a)*r;n.tz=n.hz+Math.sin(a)*r;if(blocked(n.tx,n.tz)){n.tx=null}n.w=2+Math.random()*4}if(n.tx!=null){const dx=n.tx-n.x,dz=n.tz-n.y,d=Math.hypot(dx,dz);if(d<.1){n.tx=null}else{const sp=1.1*dt,nx=n.x+dx/d*sp,nz=n.y+dz/d*sp;if(!blocked(nx,nz)){n.x=nx;n.y=nz;n.face=Math.atan2(dx,dz);n.mv=1}else n.tx=null}}else n.mv=0})}
function wheel(base,z,spin,r){const tire=M.chain(base,M.T(0,r,z),M.RZ(Math.PI/2),M.S(r,.045,r));draw(CYL,M.mul(tire,M.T(0,-.5,0)),{c:[.08,.08,.1],s:.1});draw(CYL,M.mul(M.chain(base,M.T(0,r,z),M.RZ(Math.PI/2),M.S(r*.8,.05,r*.8)),M.T(0,-.5,0)),{c:[.82,.84,.9],s:.5});
 for(let k=0;k<3;k++)draw(BOX,M.chain(base,M.T(0,r,z),M.RX(spin+k*Math.PI/3),M.S(.02,r*1.6,.02)),{c:[.6,.6,.66]})}
function drawBike(x,z,face,spin,col,lean,y0,dip){y0=y0||0;dip=dip||0;gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(x-.55,.01,z-.4),M.S(1.1,1,.8)),{m:4,a:.35});gl.depthMask(true);
 const base=M.chain(M.T(x,.01+y0,z),M.RY(face),M.RZ(lean||0),M.RX(dip));bind(WHITE);
 wheel(base,-.34,spin,.17);wheel(base,.34,spin,.17);
 const bar=(a,b,c2,w)=>draw(BOX,M.chain(base,M.T(0,(a[0]+b[0])/2,(a[1]+b[1])/2),M.RX(-Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI/2*0),M.S(w,Math.hypot(b[0]-a[0],b[1]-a[1]),w)),{c:c2,s:.4});
 // frame: [y,z] pairs
 draw(BOX,M.chain(base,M.T(0,.3,-.04),M.RX(.55),M.S(.035,.5,.035)),{c:col,s:.4});draw(BOX,M.chain(base,M.T(0,.26,.12),M.RX(-.15),M.S(.035,.42,.035)),{c:col,s:.4});
 draw(BOX,M.chain(base,M.T(0,.19,-.2),M.RX(-.3),M.S(.03,.36,.03)),{c:col,s:.4});draw(BOX,M.chain(base,M.T(0,.28,.28),M.RX(.28),M.S(.03,.3,.03)),{c:col,s:.4});
 draw(BOX,M.chain(base,M.T(0,.52,.33),M.S(.32,.03,.03)),{c:[.15,.15,.18]});draw(BOX,M.chain(base,M.T(0,.48,-.2),M.S(.07,.03,.16)),{c:[.12,.12,.14]});
 draw(BOX,M.chain(base,M.T(0,.12,.0),M.RX(spin*.6),M.S(.02,.05,.02)),{c:[.7,.7,.75]})}
let AC=null;function audio(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
addEventListener('pointerdown',audio,{once:true});
function screech(){const a=audio();if(!a)return;const n=a.sampleRate*.6,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=9;const t=a.currentTime;f.frequency.setValueAtTime(3600,t);f.frequency.exponentialRampToValueAtTime(1700,t+.5);
 const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.26,t+.04);g.gain.setValueAtTime(.2,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+.55);
 const o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(2300,t);o.frequency.exponentialRampToValueAtTime(1100,t+.5);const og=a.createGain();og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.05,t+.05);og.gain.exponentialRampToValueAtTime(.0001,t+.5);
 s.connect(f);f.connect(g);g.connect(a.destination);o.connect(og);og.connect(a.destination);s.start(t);o.start(t);o.stop(t+.6)}
function skidStep(dt){const fx=Math.sin(P.face),fz=Math.cos(P.face),sp=P.v*dt,nx=P.x+fx*sp,nz=P.z+fz*sp;if(!blocked(nx,nz)){P.x=nx;P.z=nz}else P.v=0;P.v=Math.max(0,P.v-20*dt);
 const rx=Math.cos(P.face),rz=-Math.sin(P.face);for(const k of[-1,1])MARKS.push({x:P.x+rx*.06*k-fx*.3,z:P.z+rz*.06*k-fz*.3,a:P.face,t:0});if(MARKS.length>160)MARKS.splice(0,MARKS.length-160);
 if(Math.random()<.7)DUST.push({x:P.x-fx*.35+(Math.random()-.5)*.2,z:P.z-fz*.35+(Math.random()-.5)*.2,t:0});if(P.v<.4){P.skid=0;P.tx=null;P.v=0}}
let bustY=0;function bust(x,z,face,em,name,t,mv,col,sc){sc=sc||1;const rr=.26*sc,bob=Math.sin(t*(mv?12:2.2)+x)*(mv?.045:.012);
 gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(x-rr*1.5,.01,z-rr*1.5),M.S(rr*3,1,rr*3)),{m:4,a:.4});gl.depthMask(true);
 const base=M.chain(M.T(x,.02+bustY+Math.abs(bob),z),M.RY(face*.6+Math.sin(t*1.3+x)*.05));
 bind(WHITE);draw(BODY,M.mul(base,M.S(rr*1.2,rr*1.2,rr*1.2)),{c:col,s:.3});draw(CYL,M.mul(base,M.chain(M.T(0,rr*1.2,0),M.S(rr*.55,.04*sc,rr*.55))),{c:[.97,.93,.8]});
 bind(avTex(em));draw(HEAD,M.mul(base,M.chain(M.T(0,rr*1.2+rr*.8,0),M.RY(yaw-(face*.6+Math.sin(t*1.3+x)*.05)),M.S(rr*.95,rr*.95,rr*.95))),{m:1,s:.35});
 if(name){const L=lbTex(name);gl.depthMask(false);bind(L.t);draw(BQ,M.chain(M.T(x,rr*3.1,z),M.RY(yaw),M.S(1.1,.28,1)),{m:2,e:.0});gl.depthMask(true)}}
function render(now){const t=now/1000;gl.viewport(0,0,window.__SHP?SH.S:W,window.__SHP?SH.S:H);
 const L=lookCalc(t),fogC=L.fog;if(window.__SHP)gl.clearColor(1,1,1,1);else gl.clearColor(fogC[0],fogC[1],fogC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 {const _k=1-Math.exp(-(window.__dt||.016)*(P.ride?7:6));PAN.k=_k;if(P.moving||P.tx!=null){const dk=1-Math.exp(-(window.__dt||.016)*1.6);PAN.x-=PAN.x*dk;PAN.z-=PAN.z*dk}cx+=(P.x+PAN.x-cx)*_k;cz+=(P.z+PAN.z-cz)*_k;rcBtn()}const cyp=Math.cos(pitch),syp=Math.sin(pitch);camPos=[cx+Math.sin(yaw)*cyp*dist,syp*dist+.4,cz+Math.cos(yaw)*cyp*dist];
 LK.t+=((LK.on?1:0)-LK.t)*.1;if(LK.t>.01){const k=LK.t,eye=[P.x,P.ride?.85:.62,P.z],dr=lkDir(),tg=[eye[0]+dr[0],eye[1]+dr[1],eye[2]+dr[2]];camPos=[camPos[0]+(eye[0]-camPos[0])*k,camPos[1]+(eye[1]-camPos[1])*k,camPos[2]+(eye[2]-camPos[2])*k];VP=M.mul(M.persp(.55+.5*k,W/H,.15,80),M.look(camPos,[cx+(tg[0]-cx)*k,.45+(tg[1]-.45)*k,cz+(tg[2]-cz)*k],[0,1,0]))}else VP=M.mul(M.persp(.55,W/H,.3,80),M.look(camPos,[cx,.45,cz],[0,1,0]));
 if(window.__SHP)VP=window.__LVP;else SUNV=L.sun;gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3fv(U.uCam,camPos);gl.uniform3fv(U.uFogC,fogC);gl.uniform1f(U.uFog,L.fd*.45);
 gl.uniform3fv(U.uSun,L.sun);gl.uniform3fv(U.uSunC,L.sunC);gl.uniform3fv(U.uAmb,L.amb);gl.uniform1i(U.uT,0);
 if(INT){yaw+=(0-yaw)*.12;cx+=(RW/2-cx)*.2;cz+=(3.3-cz)*.2;dist=Math.max(dist,W/H<.8?23:15);renderRoom(t,L);return}
 if(!window.__SHP){lkSkyDraw();gl.uniform3fv(U.uSunC,L.sunC);gl.uniform3fv(U.uAmb,L.amb);gl.uniform1f(U.uFog,L.fd*.45);lkUpdate(.016)}
 /* ground */
 bind(WHITE);draw(BOX,M.chain(M.T(7,-.06,12),M.S(94,.08,94)),{c:L.g});
 bind(TEX.ground);draw(BOX,M.chain(M.T(D.w/2,-.01,D.h/2),M.S(D.w+2*D.mg,.02,D.h+2*D.mg)),{m:1,c:L.gt,s:L.wet});
 if(L.snow){gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(-.5,.016,-.5),M.S(D.w+1,1,D.h+1)),{m:0,c:[.93,.96,1],a:.72*L.snow,s:.05});gl.depthMask(true)}
 if(L.T.interior)shWalls(t,L);else swampFx(t,L);cloudShadows(t,L);mapBoardDraw(t);bkDraw(t,L);parkDraw(t,L);homeDraw3(t,L);spDraw(t,L);
 /* buildings */
 const FADE=[];const bld=(p,fd)=>{if(SC==='shackin'){furn(p,performance.now()/1000);return}if(!p.t)return;const tx=p.tex,fw=tx.w,fh=tx.h;
  if(p.sp){gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(p.x+.1,.01,p.y+p.h-.1),M.S(p.w*.9,1,.7)),{m:4,a:.3});gl.depthMask(true);
   bind(p.t);draw(BQ,M.chain(M.T(tx.x+fw/2,0,p.y+p.h-.05),M.RY(yaw),M.S(fw,fh,1)),{m:2,c:L.tx});return}
  const hh=Math.min(1.7,fh*.45),x0=p.x,z0=p.y,w=p.w,d=p.h,wc=hex(p.c),rc=hex(p.r);
  
  if(!fd)ink(BOX,M.chain(M.T(x0+w/2,hh/2,z0+d/2),M.S(w+.1,hh+.07,d+.1)));bind(WHITE);draw(BOX,M.chain(M.T(x0+w/2,hh/2,z0+d/2),M.S(w,hh,d)),{c:L.wall(wc),s:.1});
  /* facade on the front wall */
  bind(p.t);draw(FQ,M.chain(M.T(x0+w/2,0,z0+d+.02),M.S(w,hh,1)),{m:1,c:L.tx,e:L.fe});
  if(L.T.neon&&!fd){const nc=[[1,.2,.7],[.2,.9,1],[.7,.4,1],[1,.6,.2]][Math.abs(Math.floor(p.x*3+p.y))%4];gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(x0-.2,.02,z0+d-.4),M.S(w+.4,1,2.2)),{m:4,a:.55,c:nc});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}
  /* roof */
  bind(WHITE);draw(BOX,M.chain(M.T(x0+w/2,hh+.07,z0+d/2),M.S(w+.2,.14,d+.2)),{c:L.roof(rc),s:L.rs});draw(PYR,M.chain(M.T(x0+w/2,hh+.12,z0+d/2),M.S((w+.35)/2,.5+d*.06,(d+.35)/2)),{c:L.roof(rc,1),s:L.rs});if(L.T.scifi&&!fd){draw(BOX,M.chain(M.T(x0+w/2,hh+.16,z0+d/2),M.S(w+.3,.05,d+.3)),{c:[.2,.95,1],e:1.6});draw(BOX,M.chain(M.T(x0+w/2,.04,z0+d/2),M.S(w+.12,.05,d+.12)),{c:[1,.8,.3],e:1.2})}if(L.snow>.4){draw(PYR,M.chain(M.T(x0+w/2,hh+.15,z0+d/2),M.S((w+.45)/2,.5+d*.06,(d+.45)/2)),{c:[.95,.97,1],s:.1})}};
 D.poi.forEach(p=>{if(p.sp){bld(p);return}const bx=p.x+p.w/2,bz=p.y+p.h/2,vx=P.x-camPos[0],vz=P.z-camPos[2],L2=vx*vx+vz*vz,tt=((bx-camPos[0])*vx+(bz-camPos[2])*vz)/L2,px=camPos[0]+vx*tt,pz=camPos[2]+vz*tt;if(tt>.05&&tt<.97&&Math.hypot(bx-px,bz-pz)<Math.max(p.w,p.h)*.5+1.3){FADE.push(p)}else bld(p)});
 /* props */
 D.props.forEach(p=>{if(!p.t||L.T.interior)return;bind(p.t);draw(BQ,M.chain(M.T(p.x+p.w/2,0,p.y+p.h),M.RY(yaw),M.S(p.w,p.h,1)),{m:2,c:L.tx})});
 /* trees */
 const TL=treesL.slice();if(SC==='sov'){for(let z=3;z<D.h-1;z+=5){TL.push([.6,z,'p']);TL.push([D.w-1.6,z+2,'p'])}}
 TL.forEach((tr,i)=>{const x=tr[0]+.5,z=tr[1]+.5,sw=Math.sin(t*1.3*L.wind+i)*.03*L.wind;gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(x-.2,.01,z-.1),M.S(1.5,1,1.3)),{m:4,a:.4});gl.depthMask(true);
  if(SC==='sov'){pylon(x,z,i,t);return}if(tr[2]==='p'){palm(x,z,i,sw,L);return}if(tr[2]==='c'){cactus(x,z,i,L);return}
  bind(WHITE);draw(CYL,M.chain(M.T(x,0,z),M.S(.09,.5,.09)),{c:[.3,.2,.12]});[[.4,.62,.9],[.9,.5,.74],[1.35,.38,.55]].forEach(([y,r,h],k)=>draw(CONE,M.chain(M.T(x,y,z),M.RX(sw*(k+1)),M.S(r,h,r)),{c:L.tc(k,i),s:.1}))});
 /* lamps */
 D.lamps.forEach(l=>{bind(WHITE);draw(CYL,M.chain(M.T(l[0],0,l[1]),M.S(.04,.9,.04)),{c:[.17,.17,.2]});draw(BALL,M.chain(M.T(l[0],.98,l[1]),M.S(.1,.1,.1)),{c:night?[1,.86,.5]:[.9,.82,.6],e:night?1.3:.1});
  if(night){gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(l[0]-2.1,.03,l[1]-2.1),M.S(4.2,1,4.2)),{m:4,a:.7,c:[1,.78,.42]});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}});
 bikeDrawAll();tapMarker();
 gl.depthMask(false);bind(WHITE);MARKS.forEach(m=>draw(GQ,M.chain(M.T(m.x,.014,m.z),M.RY(m.a),M.T(-.03,0,-.1),M.S(.06,1,.2)),{m:4,a:.55*(1-m.t/7)}));
 DUST.forEach(d=>{const k=d.t/.9,r=.12+k*.35;draw(GQ,M.chain(M.T(d.x-r,.05+k*.25,d.z-r),M.S(r*2,1,r*2)),{m:5,c:[.78,.74,.66],a:.5*(1-k)})});gl.depthMask(true);
 /* people */
 npcs.forEach(n=>bust(n.x,n.y,n.face||0,n.e,n.n,t,n.mv,hue(n.n)));sayDraw(t);
 YOFF=P.hy||0;if(P.ride&&LK.t<.6)drawBike(P.x,P.z,P.face+(P.skid?P.drift*Math.min(1,P.v/5):0),P.skid?0:P.wheel,P.bcol||[.93,.25,.45],(P.air?Math.sin(P.spin)*.45:0)+(P.skid?P.drift*.18*Math.min(1,P.v/5):0),0,P.dip);bustY=P.ride?.34-P.dip*.55:0;if(LK.t<.6)bust(P.x,P.z,P.face,P.e,'You',t,P.ride?0:P.moving,[.9,.3,.5],1.08);bustY=0;YOFF=0;
 if(FADE.length){OPQ=.07;gl.depthMask(false);FADE.forEach(p=>bld(p,1));gl.depthMask(true);OPQ=1}
 stringLights(t,L);if(L.T.scifi)sciFx(t,L);drawParts(t,L);
 if(P.tx!=null){gl.depthMask(false);bind(WHITE);draw(GQ,M.chain(M.T(P.tx-.25,.02,P.tz-.25),M.S(.5,1,.5)),{m:4,a:.7,c:[1,1,1]});gl.depthMask(true)}
 gl.disable(gl.BLEND)}
const FQ=mesh([-.5,0,0,0,0,1,0,1,.5,0,0,0,0,1,1,1,.5,1,0,0,0,1,1,0,-.5,1,0,0,0,1,0,0],[0,1,2,0,2,3]);
const hex=h=>{h=(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255]};const mul3=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
