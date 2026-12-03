/* ---- interiors ---- */
let INT=null,INTSAVE=null,NEAR=null;const RW=9,RD=7;
const IKIND=n=>/casino|grand|poker table|pearl|whale/i.test(n)?'casino':/tourn|arena|event|hall|track/i.test(n)?'hall':/shop|key|concierge/i.test(n)?'shop':/diner|bar|foosball|drum|guitar|arm/i.test(n)?'bar':'lounge';
const ISCN={town:{f1:[.58,.38,.26],f2:[.5,.32,.22],w:[.66,.32,.44],a:[1,.62,.72],b:[1,.8,.55]},bay:{f1:[.16,.14,.34],f2:[.12,.1,.28],w:[.2,.11,.38],a:[.2,.95,1],b:[1,.25,.75]},sov:{f1:[.13,.18,.26],f2:[.1,.14,.21],w:[.14,.22,.34],a:[.25,.92,1],b:[1,.82,.35]},shackin:{f1:[.52,.36,.22],f2:[.44,.3,.18],w:[.58,.42,.28],a:[1,.7,.3],b:[1,.55,.2]}};
function roomSolids(k){const s=[];const add=(x,z,w,d)=>s.push([x-w/2,z-d/2,w,d]);
 if(k==='casino'){add(2.6,3.6,1.9,1.9);add(6.4,3.6,1.9,1.9);add(4.5,5.4,1.9,1.1);for(let i=0;i<5;i++)add(1.6+i*1.45,.7,1,.7)}
 else if(k==='hall'){add(4.5,1,6.5,1.5);add(2.2,4,1.5,1.5);add(6.8,4,1.5,1.5)}
 else if(k==='shop'){add(4.5,.7,8,.8);add(4.5,3.4,3.4,.8)}
 else if(k==='bar'){add(4.5,1.5,6,.8);add(1.2,4.6,1.6,1.6);add(7.8,4.6,1.2,1.2)}
 else{add(7.6,.8,1.6,1);add(3,3.6,1.8,1);add(1.2,2.6,.9,2)}
 s.push([-1,-1,RW+2,1]);s.push([-1,-1,1,RD+2]);s.push([RW,-1,1,RD+2]);return s}
function goScene(sc){const q=new URLSearchParams(location.search);q.set('s',sc);location.search=q.toString()}
function enterRoom(p){if(INT)return;if(p.id==='toTown'||p.id==='bikepark'){if(EMB){PM({t:'goscene',sc:p.id==='toTown'?'town':'bikepark'});return}goScene(p.id==='toTown'?'town':'bikepark');return}if(EMB){if(window.__ent)return;window.__ent=1;fadeFx(()=>{PM({t:'act',id:p.id});setTimeout(()=>{window.__ent=0},900)});return}INTSAVE={x:P.x,z:P.z,solids,yaw,dist,pitch,ride:P.ride,p};const kind=IKIND(p.n);fadeFx(()=>{INT={p,kind,sc:ISCN[SC]||ISCN.town};solids=roomSolids(kind);P.ride=0;P.x=RW/2;P.z=RD-1.1;P.tx=null;P.tz=null;cx=P.x;cz=P.z;yaw=0;pitch=.95;dist=19;document.getElementById('eb').textContent='🚪 Leave';NEAR=null})}
function leaveRoom(){if(!INT)return;fadeFx(()=>{const s=INTSAVE;INT=null;solids=s.solids;P.x=s.x;P.z=s.z+.5;P.tx=null;cx=P.x;cz=P.z;pitch=s.pitch;dist=s.dist;P.ride=0;document.getElementById('eb').style.display='none'})}
function fadeFx(cb){const f=document.getElementById('fade');f.style.opacity=1;setTimeout(()=>{cb();setTimeout(()=>f.style.opacity=0,80)},320)}
function nearDoor(){if(INT)return null;let best=null,bd=1.6;D.poi.forEach(p=>{if(!EMB&&(p.sp||p.w<2.4||p.h<2||/road|trail|alley|outside|highway/i.test(p.n)))return;const dx=P.x-(p.x+p.w/2),dz=P.z-(p.y+p.h+.3),d=Math.hypot(dx*.7,dz);if(d<bd){bd=d;best=p}});return best}
function roomUpdate(){{const j=document.getElementById('jb');if(j)j.style.display=P.ride&&!INT?'block':'none';bkHud()}const eb=document.getElementById('eb');if(INT){eb.style.display='block';if(P.z>RD-.55&&Math.abs(P.x-RW/2)<1.2&&!INT.t0)leaveRoom();return}const n=nearDoor();if(n!==NEAR){NEAR=n;if(n){eb.textContent=(n.id==='worldmap'?'🗺️ ':EMB&&/road|trail|alley|gate|exit|highway|bayou/i.test(n.id+' '+n.n)?'➡️ ':'🚪 ')+(EMB?n.n:'Enter '+n.n);eb.style.display='block'}else eb.style.display='none'}}
function renderRoom(t,L){const I=INT,S=I.sc,k=I.kind;gl.clearColor(.05,.03,.06,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3fv(U.uFogC,[.05,.03,.06]);gl.uniform1f(U.uFog,.012);gl.uniform3fv(U.uSun,[.3,.9,.5]);gl.uniform3fv(U.uSunC,mul3(S.b,.55));gl.uniform3fv(U.uAmb,mul3(mix(S.w,[1,.9,.8],.5),.62));
 bind(WHITE);const B=(x,y,z,w,h,d,c,o)=>draw(BOX,M.chain(M.T(x,y,z),M.S(w,h,d)),Object.assign({c},o||{})),Y=(x,y,z,r,h,c,o)=>draw(CYL,M.chain(M.T(x,y,z),M.S(r,h,r)),Object.assign({c},o||{})),O=(x,y,z,r,c,o)=>draw(BALL,M.chain(M.T(x,y,z),M.S(r,r,r)),Object.assign({c},o||{}));
 const glow=(x,y,z,s,c,a)=>{gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(BQ,M.chain(M.T(x,y-s/2,z),M.RY(yaw),M.S(s,s,1)),{m:5,c,a});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)};
 const pool=(x,z,s,c,a)=>{gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(GQ,M.chain(M.T(x-s/2,.03,z-s/2),M.S(s,1,s)),{m:4,a,c});gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)};
 // floor planks
 for(let i=0;i<14;i++)B(RW/2,-.05,.25+i*.5,RW+.2,.1,.5,i%2?S.f1:S.f2,{s:.15});
 // back + side walls
 B(RW/2,1.5,-.1,RW+.4,3,.2,S.w);B(RW/2,.35,.02,RW,.7,.06,mul3(S.w,.7));B(RW/2,2.98,-.08,RW+.4,.08,.3,mul3(S.w,1.3));
 B(-.1,.6,RD/2,.2,1.2,RD,S.w);B(RW+.1,.6,RD/2,.2,1.2,RD,S.w);B(-.1,1.24,RD/2,.3,.08,RD,mul3(S.w,1.3));B(RW+.1,1.24,RD/2,.3,.08,RD,mul3(S.w,1.3));
 // windows on back wall, glowing
 for(let i=0;i<3;i++){const x=1.8+i*2.7;B(x,1.7,.03,1.2,1.1,.08,mul3(S.b,.9),{e:.9});B(x,1.7,.05,1.3,.06,.1,[.2,.12,.1]);B(x,1.7,.05,.06,1.2,.1,[.2,.12,.1]);B(x,1.1,.06,1.4,.08,.14,[.25,.15,.12]);glow(x,1.7,.3,2.2,S.b,.18+.05*Math.sin(t*1.3+i))}
 // door mat + doorway
 B(RW/2,.02,RD-.15,1.9,.04,.7,mul3(S.a,.6),{e:.15});B(RW/2-1.15,.7,RD+.02,.12,1.4,.12,[.3,.2,.15]);B(RW/2+1.15,.7,RD+.02,.12,1.4,.12,[.3,.2,.15]);
 if(k==='casino'){
  [[2.6,3.6],[6.4,3.6],[4.5,5.4]].forEach(([x,z],i)=>{const r=.95-(i===2?.1:0);Y(x,0,z,r*.2,.62,[.2,.12,.1]);Y(x,.6,z,r,.14,[.35,.2,.12],{s:.4});Y(x,.7,z,r*.86,.04,[.05,.45,.28],{s:.1});for(let c=0;c<5;c++)B(x-.5+c*.25,.74,z-.1,.2,.012,.3,[.98,.97,.92],{s:.3});for(let q=0;q<6;q++){const a=q*1.05+i;Y(x+Math.cos(a)*(r+.45),0,z+Math.sin(a)*(r+.45),.22,.4,mul3(S.a,.7),{s:.2});O(x+Math.cos(a)*(r+.45),.46,z+Math.sin(a)*(r+.45),.24,[.8,.15,.25],{s:.3})}
   for(let c=0;c<3;c++)Y(x+.35+c*.15,.72,z+.4,.07,.05+c*.04,[[.9,.2,.2],[.2,.5,.95],[.95,.8,.2]][c],{s:.4});pool(x,z,3.4,S.b,.22);O(x,2.2+Math.sin(t*1.2+i)*.04,z,.12,S.b,{e:1.2});glow(x,2.2,z,1.4,S.b,.35)});
  for(let i=0;i<5;i++){const x=1.6+i*1.45;B(x,.75,.7,.8,1.5,.6,[.22,.1,.3],{s:.3});const h=(t*.2+i*.2)%1,col=[Math.abs(Math.sin(h*6.28)),Math.abs(Math.sin(h*6.28+2.1)),Math.abs(Math.sin(h*6.28+4.2))];B(x,1.0,1.02,.62,.5,.04,col,{e:1.1});B(x,1.5,.9,.8,.2,.4,S.a,{e:.8});glow(x,1.2,1.3,1.6,col,.22)}}
 else if(k==='hall'){B(4.5,.25,1,6.8,.5,1.8,[.4,.2,.14],{s:.3});B(1.3,1.6,1,.9,2.6,1.7,[.65,.1,.18]);B(7.7,1.6,1,.9,2.6,1.7,[.65,.1,.18]);B(4.5,2.3,.4,3.6,.9,.1,S.a,{e:.5});[[2.2,4],[6.8,4],[4.5,4.6]].forEach(([x,z],i)=>{Y(x,0,z,.15,.6,[.25,.15,.1]);Y(x,.6,z,.8,.08,[.45,.28,.18],{s:.3});for(let q=0;q<4;q++)O(x+Math.cos(q*1.57)*1.05,.35,z+Math.sin(q*1.57)*1.05,.22,[.3,.4,.7])});Y(4.5,.5,1.2,.18,.5,S.a,{s:.8});O(4.5,1.15,1.2,.26,S.a,{s:.9,e:.4});pool(4.5,2.2,5,S.a,.25);for(let i=0;i<9;i++)glow(.8+i*.9,2.6,.5,.35,S.b,.8)}
 else if(k==='shop'){for(let r=0;r<3;r++){B(4.5,.5+r*.7,.5,8,.08,.5,[.35,.22,.14]);for(let i=0;i<9;i++){const h=rnd(i+r*9,1);B(.9+i*.85,.65+r*.7,.5,.5,.35+.1*h,.35,[[.9,.3,.3],[.3,.7,.9],[.95,.8,.25],[.55,.85,.4],[.8,.45,.9]][(i+r)%5],{s:.4})}}B(4.5,.45,3.4,3.4,.9,.8,[.4,.24,.16]);B(4.5,.95,3.4,3.5,.08,.9,mul3(S.a,.8),{s:.6});B(3.4,1.12,3.4,.4,.3,.3,[.85,.8,.7],{s:.5});O(5.3,1.1,3.4,.16,S.a,{s:.9,e:.4});for(let i=0;i<3;i++){Y(1+i*.55,0,5.8,.25,.55,[.4,.25,.15]);}pool(4.5,3.4,5,S.b,.2)}
 else if(k==='bar'){B(4.5,.5,1.5,6,1,.8,[.35,.2,.12],{s:.4});B(4.5,1.02,1.5,6.2,.1,.95,mul3(S.a,.7),{s:.7});for(let i=0;i<5;i++){Y(1.9+i*1.2,0,2.3,.2,.55,[.3,.3,.35],{s:.5});O(1.9+i*1.2,.62,2.3,.2,[.8,.2,.25])}for(let i=0;i<7;i++){B(1.5+i*.9,1.75,.15,.12,.5,.12,[.4,.8,.5],{e:.4});}B(1.2,.8,4.6,1.6,.25,1.6,[.12,.4,.25],{s:.2});B(7.8,.7,4.6,1.1,1.4,.7,[.18,.1,.28],{s:.4});const jc=Math.abs(Math.sin(t));B(7.8,.9,4.96,.8,.7,.04,[jc,.5,1-jc],{e:1});glow(7.8,1,5.3,2,[.6,.3,1],.25);pool(4.5,3.5,6,S.b,.22)}
 else{B(7.6,.9,.8,1.6,1.8,1,[.2,.14,.12]);B(7.6,.5,1.32,1.1,.7,.1,[.06,.04,.04]);const fl=.85+.15*Math.sin(t*9)+.1*Math.sin(t*13);O(7.6,.55,1.34,.28*fl,[1,.55,.1],{e:1.2});O(7.4,.5,1.34,.2,[1,.8,.2],{e:1.4});glow(7.6,.6,1.6,2.4,[1,.6,.2],.4*fl);pool(7,2.6,5,[1,.55,.2],.28*fl);B(3,.3,3.6,1.8,.4,1,[.4,.25,.2]);B(3,.2,3.1,2.3,.5,.7,mul3(S.a,.55));B(3,.75,2.9,2.3,.5,.2,mul3(S.a,.55));B(1.2,1.1,2.6,.9,2.2,2,[.28,.18,.12]);for(let i=0;i<8;i++)B(1.05,.45+(i%4)*.5,1.9+Math.floor(i/4)*.9,.3,.4,.5,[[.9,.3,.3],[.3,.6,.9],[.95,.8,.3],[.6,.8,.4]][i%4]);Y(5.5,0,4.2,.3,.35,[.5,.3,.2]);draw(CONE,M.chain(M.T(5.5,.3,4.2),M.S(.4,1.1,.4)),{c:[.2,.55,.28]})}
 // dust motes in the light
 gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);for(let i=0;i<40;i++){const y=.3+fr(t*.05+rnd(i,3))*2.6;draw(BQ,M.chain(M.T(rnd(i,1)*RW+Math.sin(t*.3+i)*.3,y,rnd(i,2)*RD),M.RY(yaw),M.S(.05,.05,1)),{m:5,c:mul3(S.b,1),a:.6*Math.sin(Math.PI*(y-.3)/2.6)})}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
 // a few patrons
 const pa=[[3.2,4.7,'Maya'],[6.7,5.2,'Rex'],[2,2.2,'Lo']];if(k!=='lounge')pa.forEach((q,i)=>bust(q[0],q[1],(i-1)*.6,['😎','🤠','🙂'][i],q[2],t,0,hue(q[2])));
 bust(P.x,P.z,P.face,P.e,'You',t,P.moving,[.9,.3,.5],1.08);
 gl.disable(gl.BLEND)}
