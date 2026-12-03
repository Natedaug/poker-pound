/* ---- your home: grows with the stage, and it is where you host ---- */
const HP3={x:10.4,y:22.4,w:4.6,h:4.2};let HS=+(new URLSearchParams(location.search).get('hs')||0);
addEventListener('message',e=>{const d=e.data||{};if(d.t==='home'){HS=+d.s||0;homeInit()}});
let HSOL=null;
function homeInit(){if(SC!=='town'||!D)return;if(HSOL){const i=solids.indexOf(HSOL);if(i>=0)solids.splice(i,1);HSOL=null}
 if(HS>=1){const a=HS===1?[HP3.x+1.5,HP3.y+1.2,1.6,1.4]:HS===2?[HP3.x+.7,HP3.y+.6,3.2,2.5]:HS===3?[HP3.x+.5,HP3.y+.5,3.6,2.7]:[HP3.x+.1,HP3.y+.3,4.4,3];HSOL=a;solids.push(a)}
 if(!D.poi.some(p=>p.id==='homeplot'))D.poi.push({id:'homeplot',n:HS?'Your Home':'Your plot',x:HP3.x+HP3.w/2-.8,y:HP3.y+HP3.h-.7,w:1.6,h:.6,sp:1,tex:null});
 else{const p=D.poi.find(p=>p.id==='homeplot');p.n=HS?'Your Home':'Your plot'}}
function homeDraw3(t,L){if(SC!=='town'||!D)return;const S=HS,ox=HP3.x,oz=HP3.y,mx=ox+HP3.w/2,mz=oz+HP3.h/2,nt=night;bind(WHITE);
 const B=(x,y,z,w,h,d,c,o)=>draw(BOX,M.chain(M.T(x,y,z),M.S(w,h,d)),Object.assign({c},o||{}));
 const win=(x,y,z,w,h)=>B(x,y,z,w,h,.04,nt?[1,.8,.45]:[.55,.7,.82],{e:nt?.9:.05});
 const glow=(x,y,z,r,c,a)=>{gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,y,z),M.RY(yaw),M.S(r,r,1)),{m:5,c,a});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)};
 // grass patch + path
 B(mx,.012,mz,HP3.w,.02,HP3.h,[.3,.5,.26]);B(mx,.02,oz+HP3.h-.6,.9,.02,1.4,[.62,.52,.4]);
 if(S===0){[[ox+.3,oz+.4],[ox+HP3.w-.3,oz+.4],[ox+.3,oz+HP3.h-.3],[ox+HP3.w-.3,oz+HP3.h-.3]].forEach(q=>B(q[0],.25,q[1],.08,.5,.08,[.5,.36,.22]));
  B(mx,.35,mz+.3,.07,.7,.07,[.5,.36,.22]);gl.depthMask(false);const lb=lbTex('🏡 FOR SALE');bind(lb.t);draw(BQ,M.chain(M.T(mx,1.05,mz+.3),M.RY(yaw),M.S(1.5,.38,1)),{m:2});bind(WHITE);gl.depthMask(true);return}
 if(S===1){draw(PYR,M.chain(M.T(mx-.2,0,mz-.3),M.S(.95,1.05,.9)),{c:[.78,.62,.38],s:.1});B(mx-.2,.35,mz+.18,.32,.7,.04,[.18,.14,.12]);
  const fx=mx+1.4,fz=mz+.6;for(let i=0;i<8;i++){const a=i/8*6.283;draw(BALL,M.chain(M.T(fx+Math.cos(a)*.28,.07,fz+Math.sin(a)*.28),M.S(.08,.06,.08)),{c:[.45,.43,.42]})}
  const f=1+Math.sin(t*11)*.12+Math.sin(t*17)*.08;draw(CONE,M.chain(M.T(fx,.08,fz),M.S(.13*f,.38*f,.13*f)),{c:[1,.6,.15],e:1.8});draw(CONE,M.chain(M.T(fx,.08,fz),M.S(.07,.22*f,.07)),{c:[1,.9,.4],e:2});glow(fx,.35,fz,2.2,[1,.6,.25],nt?.3:.06);
  [[-.5,.2],[.4,.7],[.3,-.55]].forEach(q=>draw(CYL,M.chain(M.T(fx+q[0],0,fz+q[1]),M.S(.12,.2,.12)),{c:[.4,.26,.15]}));return}
 const dw=S===2?3.2:S===3?3.6:4.4,dd=S===2?2.5:S===3?2.7:3,hh=S===2?1.4:S===3?2.5:2.8,x0=mx-dw/2,z0=oz+.55,wc=S===2?[.6,.42,.26]:S===3?[.42,.5,.62]:[.78,.7,.56],rc=S===2?[.62,.2,.16]:S===3?[.24,.28,.36]:[.2,.55,.5];
 B(mx,.05,z0+dd/2,dw+.5,.1,dd+.5,[.5,.46,.42]);B(mx,hh/2+.1,z0+dd/2,dw,hh,dd,wc,{s:.05});
 draw(PYR,M.chain(M.T(mx,hh+.1,z0+dd/2),M.S((dw+.5)/2,.8+dd*.12,(dd+.5)/2)),{c:rc,s:.2});
 B(mx,.5,z0+dd+.02,.5,.9,.06,[.28,.18,.12]);
 const ny=S===2?1:2;for(let k=0;k<ny;k++)for(const sx of(S===2?[-1,1]:[-1.3,1.3])){win(mx+sx*dw*.28,.75+k*1.15,z0+dd+.03,.5,.5)}
 if(S>=3&&S<4){B(mx,1.55,z0+dd+.35,dw*.6,.08,.7,[.5,.46,.42]);for(const sx of[-1,1])B(mx+sx*dw*.28,1.3,z0+dd+.7,.05,.5,.05,[.3,.3,.34])}
 if(S===4){for(const sx of[-1.7,-.6,.6,1.7])draw(CYL,M.chain(M.T(mx+sx,0,z0+dd+.5),M.S(.1,hh*.8,.1)),{c:[.82,.78,.7],s:.4});B(mx,hh*.8,z0+dd+.5,dw*.9,.1,.5,[.75,.7,.62]);
  B(mx,hh+.9,z0+dd/2,1.4,1.4,1.4,wc);draw(PYR,M.chain(M.T(mx,hh+1.6,z0+dd/2),M.S(1.0,.9,1.0)),{c:rc,s:.3});win(mx,hh+.9,z0+dd/2+.72,.4,.5);
  [[ox+.5,oz+HP3.h-.7],[ox+HP3.w-.5,oz+HP3.h-.7]].forEach(q=>{draw(CYL,M.chain(M.T(q[0],0,q[1]),M.S(.16,.5,.16)),{c:[.68,.68,.7]});draw(BALL,M.chain(M.T(q[0],.75,q[1]),M.S(.2,.25,.2)),{c:[.7,.7,.74],s:.3})});
  for(let i=0;i<6;i++){const hx=ox+.3+i*.78;B(hx,.2,oz+HP3.h-.1,.55,.4,.25,[.2,.45,.22])}}
 // chimney + smoke
 const cxm=mx+dw*.3;B(cxm,hh+.7,z0+dd*.4,.28,.7,.28,[.4,.36,.34]);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(let i=0;i<5;i++){const q=(t*.25+i/5)%1;draw(BQ,M.chain(M.T(cxm+Math.sin(q*5+i)*.15+q*.5,hh+1.1+q*1.5,z0+dd*.4),M.RY(yaw),M.S(.2+q*.6,.2+q*.6,1)),{m:5,c:[.85,.85,.88],a:.4*(1-q)})}gl.depthMask(true);
 // porch lantern
 const lx=mx+.55,lz=z0+dd+.15;draw(BALL,M.chain(M.T(lx,1.05,lz),M.S(.07,.09,.07)),{c:[1,.85,.5],e:nt?1.2:.1});if(nt)glow(lx,1.05,lz,1.0,[1,.8,.45],.3)}

let SAY=null;const BUB=new Map();
function bubTex(text){let b=BUB.get(text);if(b)return b;const c=document.createElement('canvas'),x=c.getContext('2d');c.width=512;const f='600 26px system-ui,sans-serif';x.font=f;const words=text.split(' '),ln=[];let cur='';words.forEach(w=>{const q=cur?cur+' '+w:w;if(x.measureText(q).width>440&&cur){ln.push(cur);cur=w}else cur=q});ln.push(cur);const h=ln.length*34+36;c.height=p2(h+16);x.font=f;x.fillStyle='#fffaf0';x.strokeStyle='#2a1f2e';x.lineWidth=4;const r=18;x.beginPath();x.moveTo(r,2);x.lineTo(510-r,2);x.quadraticCurveTo(510,2,510,r);x.lineTo(510,h-r);x.quadraticCurveTo(510,h,510-r,h);x.lineTo(280,h);x.lineTo(256,h+14);x.lineTo(240,h);x.lineTo(r,h);x.quadraticCurveTo(2,h,2,h-r);x.lineTo(2,r);x.quadraticCurveTo(2,2,r,2);x.fill();x.stroke();x.fillStyle='#120a14';x.textAlign='center';x.textBaseline='middle';ln.forEach((l,i)=>x.fillText(l,256,22+i*34+10));b={t:texCanvas(c),a:c.height/512};BUB.set(text,b);return b}
addEventListener('message',e=>{const d=e.data||{};if(d.t==='say'){SAY={n:d.n,text:String(d.text||'').slice(0,160),until:performance.now()+Math.min(6500,2200+String(d.text||'').length*55)}}});
function sayDraw(t){if(!SAY)return;if(performance.now()>SAY.until){SAY=null;return}const n=SAY.n==='You'?P:npcs.find(q=>q.n===SAY.n);if(!n)return;const b=bubTex(SAY.text),w=2.4;gl.depthMask(false);gl.disable(gl.DEPTH_TEST);bind(b.t);draw(BQ,M.chain(M.T(n.x,1.55,n.y||n.z),M.RY(yaw),M.S(w,w*b.a,1)),{m:2,e:.9});gl.enable(gl.DEPTH_TEST);gl.depthMask(true);bind(WHITE)}

function loop(now){requestAnimationFrame(loop);if(window.PAUSE){last=now;return}if(window.__lf&&now-window.__lf<15)return;window.__lf=now;
 if(D&&!window.__fx){window.__fx=1;if(blocked(P.x,P.z)){let ok=0;for(let r=.3;r<5&&!ok;r+=.3)for(let k=0;k<16&&!ok;k++){const x=P.x+Math.cos(k*.3927)*r,z=P.z+Math.sin(k*.3927)*r;if(!blocked(x,z)){P.x=x;P.z=z;cx=x;cz=z;ok=1}}}}const dt=Math.min(.05,(now-last)/1000||.016);last=now;window.__dt=dt;step(dt);try{render(now)}catch(e){document.getElementById('fps').textContent='err '+e;return}
 fa.push(dt*1000);if(fa.length>90)fa.shift();if(quality===2&&!window.__q&&fa.length>=30&&now>2000&&fa.reduce((a,b)=>a+b)/fa.length>19){quality=1;window.__q=1;try{size()}catch(e){}}if(now-nt>500){nt=now;const s=[...fa].sort((a,b)=>a-b);document.getElementById('fps').textContent=(fa.reduce((a,b)=>a+b)/fa.length).toFixed(1)+' ms · p95 '+s[Math.floor(s.length*.95)].toFixed(1)}}

