/* ---------- v36: geography engine — real rivers, lakes, coasts, bridges and per-town terrain ---------- */
const GP=10,GEOD={},GEOC={};let GEO=null;
const gHash=(x,y,s)=>{let h=(((x+99)*73856093)^((y+99)*19349663)^((s||0)*83492791))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return (h^(h>>>16))>>>0};
const gR=(x,y,s)=>(gHash(x,y,s)%10007)/10007;
const GPAL={
 town:{deep:'#2a7d9a',mid:'#3994b0',shal:'#78c4c8',foam:'#eefaf6',bank:'#6b5a3a',bank2:'#54472d',sand:'#d6c58f',fx:'#ffffff'},
 bay:{deep:'#0f3c72',mid:'#1a5aa6',shal:'#2f8fc8',foam:'#9af0ff',bank:'#3a3350',bank2:'#2a2540',sand:'#4a4258',fx:'#ff3d8f'},
 port:{deep:'#1e6e9c',mid:'#2a84b4',shal:'#62b4cc',foam:'#ffffff',bank:'#8a7a58',bank2:'#6f6144',sand:'#e2d2a0',fx:'#ffffff'},
 fair:{deep:'#3a3a8a',mid:'#4a56a8',shal:'#6a86c8',foam:'#ffe9f4',bank:'#5a4572',bank2:'#463558',sand:'#e8d9b2',fx:'#ffd37a'},
 sov:{deep:'#1f4f8c',mid:'#2b64a6',shal:'#5a98c8',foam:'#fff7d6',bank:'#a8905a',bank2:'#8a7444',sand:'#e8dfc4',fx:'#ffe08a'},
 shack:{deep:'#3a4a2a',mid:'#4a5c34',shal:'#6f7f42',foam:'#b9c77a',bank:'#4a3b26',bank2:'#372c1b',sand:'#7a6a42',fx:'#9be564'},
 rd:{deep:'#2f7fa0',mid:'#3f96b4',shal:'#7ccaca',foam:'#f0fbf7',bank:'#6b5a3a',bank2:'#54472d',sand:'#d6c58f',fx:'#ffffff'}};
const GBR={wood:['#9a7040','#855f35','#5a3f26'],stone:['#bdb8aa','#aaa596','#85817a'],gold:['#d8b85c','#c9a850','#8a6a1a'],plank:['#8a6a42','#6f5334','#3f2f1c'],neon:['#2d3350','#252a42','#38e8ff'],paper:['#b8956a','#a2825a','#e8135f']};
const GBN=['wood','stone','gold','plank','neon','paper'];
function geoNoise(x,y){return gR(x,y,3)-.5}
function geoBuild(sc){const d=GEOD[sc];if(!d)return null;const W=TWW,H=TWH,GW=W+2*GP,GH=H+2*GP,N=GW*GH,k=new Uint8Array(N),fl=new Int8Array(N*2),br=new Uint8Array(N),bs=new Uint8Array(N),hl=new Uint8Array(N);
 const wa=new Uint8Array(N),I=(x,y)=>(y+GP)*GW+(x+GP),ok=(x,y)=>x>=-GP&&y>=-GP&&x<W+GP&&y<H+GP,P=GPAL[d.pal||sc]||GPAL.town;
 const setW=(x,y,fx,fy)=>{if(!ok(x,y))return;const i=I(x,y);if(k[i]===2)return;k[i]=1;wa[i]=1;fl[i*2]=fx;fl[i*2+1]=fy};
 const cr=(p0,p1,p2,p3,t)=>[.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t*t+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t*t*t),.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t*t+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t*t*t)];
 const interp=(pts,a)=>{if(a<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(a<=pts[i][0]){const u=(a-pts[i-1][0])/(pts[i][0]-pts[i-1][0]),s=(1-Math.cos(u*Math.PI))/2;return pts[i-1][1]+(pts[i][1]-pts[i-1][1])*s}return pts[pts.length-1][1]};
 const feats=(typeof d.f==='function'?d.f():d.f)||[];
 feats.forEach(f=>{
  if(f.t==='river'){const pts=f.pts.slice();pts.unshift([pts[0][0]*2-pts[1][0],pts[0][1]*2-pts[1][1]]);pts.push([pts[pts.length-1][0]*2-pts[pts.length-2][0],pts[pts.length-1][1]*2-pts[pts.length-2][1]]);
   const wv=Array.isArray(f.w)?f.w:[f.w,f.w],segs=pts.length-3;let len=0;const S=[];
   for(let s=0;s<segs;s++)for(let u=0;u<1;u+=.04){S.push(cr(pts[s],pts[s+1],pts[s+2],pts[s+3],u))}
   S.push(pts[pts.length-2]);
   for(let i=0;i<S.length;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
    let px=S[i][0],py=S[i][1];if(f.m){const o=f.m*Math.sin(i*(f.mf||.08)+(f.ph||0));px+=-ty*o;py+=tx*o}
    const u=i/(S.length-1),hw=(wv[0]+(wv[1]-wv[0])*u)/2+(f.wob===0?0:.18*Math.sin(i*.31+(f.ph||0)*2));
    for(let y=Math.floor(py-hw-1);y<=Math.ceil(py+hw+1);y++)for(let x=Math.floor(px-hw-1);x<=Math.ceil(px+hw+1);x++){const dd=Math.hypot(x+.5-px,y+.5-py);if(dd<=hw+geoNoise(x,y)*.45)setW(x,y,Math.round(tx*100),Math.round(ty*100))}}}
  else if(f.t==='lake'){const c=Math.cos(f.rot||0),s=Math.sin(f.rot||0);for(let y=Math.floor(f.cy-f.ry*1.5-2);y<=Math.ceil(f.cy+f.ry*1.5+2);y++)for(let x=Math.floor(f.cx-f.rx*1.5-2);x<=Math.ceil(f.cx+f.rx*1.5+2);x++){const dx=x+.5-f.cx,dy=y+.5-f.cy,u=(dx*c+dy*s)/f.rx,v=(-dx*s+dy*c)/f.ry;if(u*u+v*v<=1+geoNoise(x,y)*.5)setW(x,y,0,0)}}
  else if(f.t==='sea'){for(let y=-GP;y<H+GP;y++)for(let x=-GP;x<W+GP;x++){const a=(f.side==='e'||f.side==='w')?y:x,c=(f.side==='e'||f.side==='w')?x:y,sh=interp(f.pts,a)+geoNoise(x,y)*.6;
    if((f.side==='e'&&c+.5>sh)||(f.side==='w'&&c+.5<sh)||(f.side==='s'&&c+.5>sh)||(f.side==='n'&&c+.5<sh))setW(x,y,f.side==='e'?-20:f.side==='w'?20:0,f.side==='s'?-20:f.side==='n'?20:0)}}
  else if(f.t==='land'){for(let y=Math.floor(f.y-f.ry-1);y<=Math.ceil(f.y+f.ry+1);y++)for(let x=Math.floor(f.x-f.rx-1);x<=Math.ceil(f.x+f.rx+1);x++){const u=(x+.5-f.x)/f.rx,v=(y+.5-f.y)/f.ry;if(ok(x,y)&&u*u+v*v<=1+geoNoise(x,y)*.3&&k[I(x,y)]!==2){k[I(x,y)]=0;wa[I(x,y)]=0}}}
  else if(f.t==='rocks'){f.pts.forEach(q=>{for(let y=Math.floor(q[1]-q[2]);y<=Math.ceil(q[1]+q[2]);y++)for(let x=Math.floor(q[0]-q[2]);x<=Math.ceil(q[0]+q[2]);x++){if(ok(x,y)&&Math.hypot(x+.5-q[0],y+.5-q[1])<=q[2]&&k[I(x,y)]!==2)k[I(x,y)]=3}})}
  else if(f.t==='hill'){for(let y=Math.floor(f.y-f.ry-1);y<=Math.ceil(f.y+f.ry+1);y++)for(let x=Math.floor(f.x-f.rx-1);x<=Math.ceil(f.x+f.rx+1);x++){const u=(x+.5-f.x)/f.rx,v=(y+.5-f.y)/f.ry,q=u*u+v*v;if(ok(x,y)&&q<=1&&k[I(x,y)]===0)hl[I(x,y)]=q<.35?3:q<.7?2:1}}});
 /* keep buildings, doors and the spawn dry */
 const dry=(x0,y0,x1,y1)=>{for(let y=Math.floor(y0);y<=Math.ceil(y1)-1;y++)for(let x=Math.floor(x0);x<=Math.ceil(x1)-1;x++)if(ok(x,y)&&k[I(x,y)]!==2){k[I(x,y)]=0;wa[I(x,y)]=0}};
 TW_POI.forEach(p=>{dry(p.x-.4,p.y-.4,p.x+p.w+.4,p.y+p.h+.5);for(let y=Math.floor(p.dy-1.1);y<=Math.ceil(p.dy+1.1);y++)for(let x=Math.floor(p.dx-1.1);x<=Math.ceil(p.dx+1.1);x++)if(ok(x,y)&&Math.hypot(x+.5-p.dx,y+.5-p.dy)<=1.1&&k[I(x,y)]!==2){k[I(x,y)]=0;wa[I(x,y)]=0}});
 (d.dry||[]).forEach(r=>dry(r[0],r[1],r[0]+r[2],r[1]+r[3]));
 dry(TW.px-1.3,TW.py-1.3,TW.px+1.3,TW.py+1.3);
 /* bridges */
 feats.forEach(f=>{if(f.t!=='bridge')return;const st=Math.max(0,GBN.indexOf(f.st||'wood'));for(let y=Math.floor(f.y);y<Math.ceil(f.y+f.h);y++)for(let x=Math.floor(f.x);x<Math.ceil(f.x+f.w);x++){if(!ok(x,y)||x+.5<f.x||x+.5>f.x+f.w||y+.5<f.y||y+.5>f.y+f.h)continue;const i=I(x,y);k[i]=2;br[i]=f.dir==='v'?2:1;bs[i]=st}});
 const bfs=(src,lim)=>{const D=new Uint8Array(N).fill(9),q=[];for(let i=0;i<N;i++)if(src(i)){D[i]=0;q.push(i)}for(let h=0;h<q.length;h++){const i=q[h],x=i%GW,y=(i/GW)|0;for(const o of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+o[0],ny=y+o[1];if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const j=ny*GW+nx;if(D[j]>D[i]+1&&D[i]<lim){D[j]=D[i]+1;q.push(j)}}}return D};
 const dw=bfs(i=>wa[i],6);
 const g={sc,W,H,GW,GH,k,fl,br,bs,hl,dw,P,d,I,has:new Uint8Array(N),cv:null};
 g.cell=(x,y)=>ok(x,y)?k[I(x,y)]:0;
 /* prerender everything static into one transparent canvas: water is built per pixel (blurred mask) so shores are smooth and organic */
 const PW=GW*TT,PH=GH*TT,cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const c=cv.getContext('2d');g.cv=cv;
 const M=new Float32Array(PW*PH);
 for(let y=-GP;y<H+GP;y++)for(let x=-GP;x<W+GP;x++){if(!wa[I(x,y)])continue;const x0=(x+GP)*TT,y0=(y+GP)*TT;for(let yy=0;yy<TT;yy++){const o=(y0+yy)*PW+x0;for(let xx=0;xx<TT;xx++)M[o+xx]=1}}
 const blur=(src,r)=>{const T=new Float32Array(PW*PH),O=new Float32Array(PW*PH),n=2*r+1;
  for(let y=0;y<PH;y++){let sum=0;const o=y*PW;for(let x=-r;x<=r;x++)sum+=src[o+Math.min(PW-1,Math.max(0,x))];for(let x=0;x<PW;x++){T[o+x]=sum/n;sum+=src[o+Math.min(PW-1,x+r+1)]-src[o+Math.max(0,x-r)]}}
  for(let x=0;x<PW;x++){let sum=0;for(let y=-r;y<=r;y++)sum+=T[Math.min(PH-1,Math.max(0,y))*PW+x];for(let y=0;y<PH;y++){O[y*PW+x]=sum/n;sum+=T[Math.min(PH-1,y+r+1)*PW+x]-T[Math.max(0,y-r)*PW+x]}}
  return O};
 const b1=blur(M,4),b2=blur(M,9),b3=d.beach?blur(M,15):null;
 const rgb=h=>[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)],cD=rgb(P.deep),cM=rgb(P.mid),cS=rgb(P.shal),cF=rgb(P.foam),cB=rgb(P.bank),cB2=rgb(P.bank2),cSd=rgb(P.sand);
 const img=c.createImageData(PW,PH),D=img.data;
 for(let py=0;py<PH;py++)for(let px=0;px<PW;px++){const p=py*PW+px,a=b1[p],o=p*4,hh=Math.imul(px*73856093^py*19349663,1274126177)>>>0,n=(hh>>>8)%100/100;let col=null,al=255;
  if(a>=.5){const e=b2[p];col=e>.88?cD:e>.74?cM:cS;if(a<.6||(a<.7&&n<.4)){col=cF;if(a>=.6)al=170}}
  else if(a>.2){col=a>.3?cB:cB2;if(a<.3&&n<.5)col=null;else if(n>.8)col=cB2}
  else if(b3&&b3[p]>.3){col=cSd;al=n<.04?190:240}
  if(col){D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=al}}
 c.putImageData(img,0,0);
 for(let y=-GP;y<H+GP;y++)for(let x=-GP;x<W+GP;x++){const i=I(x,y),kind=k[i],px=(x+GP)*TT,py=(y+GP)*TT,h=gHash(x,y,1),r=(h%997)/997;
  const near=kind!==0||wa[i]||dw[i]<=3;if(!near)continue;g.has[i]=1;
  if(kind===1){const inner=wa[I(x,y-1)]&&wa[I(x,y+1)]&&wa[I(x-1,y)]&&wa[I(x+1,y)];
   if(inner&&d.pads&&r<.07){c.fillStyle='#2d7a3f';c.beginPath();c.ellipse(px+8,py+8,4,2.6,0,0,7);c.fill();c.fillStyle='#3d9a52';c.fillRect(px+6,py+7,3,1);if(r<.03){c.fillStyle='#ff9ec8';c.fillRect(px+8,py+6,2,2)}}
   else if(inner&&r>.965){c.fillStyle='rgba(20,30,40,.4)';c.beginPath();c.ellipse(px+8,py+9,5,2.4,0,0,7);c.fill();c.fillStyle='#8f949c';c.beginPath();c.ellipse(px+8,py+8,4,2.4,0,0,7);c.fill();c.fillStyle='#b8bdc4';c.fillRect(px+6,py+7,3,1)}
   continue}
  if(kind===2){const st=GBR[GBN[bs[i]]],hz=br[i]===1;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(px,py+2,TT,TT);
   c.fillStyle=st[(x+y)&1];c.fillRect(px,py,TT,TT);c.fillStyle='rgba(0,0,0,.16)';
   if(hz){for(let i2=0;i2<TT;i2+=4)c.fillRect(px+i2,py,1,TT)}else{for(let i2=0;i2<TT;i2+=4)c.fillRect(px,py+i2,TT,1)}
   const same=(xx,yy)=>k[I(xx,yy)]===2&&br[I(xx,yy)]===br[i],bN=same(x,y-1),bS=same(x,y+1),bW=same(x-1,y),bE=same(x+1,y);
   const rail=(a2,b2_,cw,ch)=>{c.fillStyle=st[2];c.fillRect(a2,b2_,cw,ch);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(a2,b2_,cw,1)};
   if(hz){if(!bN)rail(px,py,TT,3);if(!bS)rail(px,py+TT-3,TT,3);if(x%3===0){c.fillStyle=st[2];if(!bN)c.fillRect(px+6,py-2,3,5);if(!bS)c.fillRect(px+6,py+TT-3,3,5)}}
   else{if(!bW)rail(px,py,3,TT);if(!bE)rail(px+TT-3,py,3,TT);if(y%3===0){c.fillStyle=st[2];if(!bW)c.fillRect(px-2,py+6,5,3);if(!bE)c.fillRect(px+TT-3,py+6,5,3)}}
   if(bs[i]===2||bs[i]===4){c.fillStyle=bs[i]===4?'rgba(56,232,255,.5)':'rgba(255,255,255,.22)';if(hz)c.fillRect(px,py+TT/2,TT,1);else c.fillRect(px+TT/2,py,1,TT)}
   continue}
  if(kind===3){c.fillStyle='rgba(0,0,0,.26)';c.beginPath();c.ellipse(px+8,py+13,8,3,0,0,7);c.fill();c.fillStyle='#6f7077';c.beginPath();c.moveTo(px+1,py+13);c.lineTo(px+3,py+5);c.lineTo(px+8,py+2);c.lineTo(px+13,py+5);c.lineTo(px+15,py+13);c.closePath();c.fill();c.fillStyle='#8d8e96';c.beginPath();c.moveTo(px+3,py+5);c.lineTo(px+8,py+2);c.lineTo(px+10,py+8);c.lineTo(px+5,py+9);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.22)';c.fillRect(px+6,py+3,3,1);if(r<.4){c.fillStyle='#4a6b3a';c.fillRect(px+10,py+9,4,2)}continue}
  /* land next to water: reeds and pebbles */
  if(dw[i]===1&&!d.noreeds){const wS=wa[I(x,y+1)],wN=wa[I(x,y-1)];if(r<.3){const rx=px+3+(h%9),ry=py+(wS?TT-9:wN?2:6);c.fillStyle='#4f7a3a';c.fillRect(rx,ry,1,6);c.fillRect(rx+2,ry+1,1,5);c.fillRect(rx-2,ry+2,1,4);c.fillStyle='#8a5a30';c.fillRect(rx,ry-1,1,2)}else if(r>.88){c.fillStyle='#9a9a9a';c.fillRect(px+4+(h%7),py+(wS?TT-5:wN?2:7),3,2)}}
  const hh=hl[i];if(hh){c.fillStyle=hh===3?'rgba(255,245,200,.16)':hh===2?'rgba(255,245,200,.1)':'rgba(255,245,200,.05)';c.fillRect(px,py,TT,TT)}}
 /* ---- extras: trees, props, ambient ---- */
 g.trees=(d.trees||[]).slice();g.props=(d.props||[]).slice();
 return g}
function geoBlockedAt(g,x,y){const t=g.cell(Math.floor(x),Math.floor(y));return t===1||t===3}
function geoHit(x,y,r){const g=GEO;if(!g)return false;const o=r*.75;if(g.cell(Math.floor(x),Math.floor(y))===2){/* on a bridge: only the water corners matter less */}
 const pts=[[x,y],[x-o,y-o],[x+o,y-o],[x-o,y+o],[x+o,y+o]];let br=0,bl=0;for(const p of pts){const t=g.cell(Math.floor(p[0]),Math.floor(p[1]));if(t===1||t===3)bl++;else if(t===2)br++}
 return bl>0&&!(br>=3&&bl<=1)}
function geoFx(c,g,x,y,i){const P=g.P,px=x*TT,py=y*TT,h=gHash(x,y,5),t=TW.clock||0,fx=g.fl[i*2],fy=g.fl[i*2+1],sp=Math.hypot(fx,fy)>40,hz=Math.abs(fx)>=Math.abs(fy);
 c.fillStyle='rgba(255,255,255,'+(.14+.06*Math.sin(t*2+h))+')';
 if(sp){const o=((t*5*(hz?Math.sign(fx):Math.sign(fy))+h%16)%24+24)%24-4;if(hz){c.fillRect(px+o,py+4+(h>>3)%4,6,1);c.fillRect(px+((o+11)%20),py+11,4,1)}else{c.fillRect(px+4+(h>>3)%4,py+o,1,6);c.fillRect(px+11,py+((o+11)%20),1,4)}}
 else{const o=((t*6+y*5+x*3+h%8)%20)-2;c.fillRect(px+o,py+4+(h%5),5,1);c.fillRect(px+((o+9)%18),py+11,4,1)}
 const sc=g.d.fx||g.sc;
 if(sc==='bay'&&(h%5)<2){c.fillStyle=(h&1)?'rgba(255,61,143,.4)':'rgba(56,232,255,.4)';const o=((t*3+h%7)%16);c.fillRect(px+o,py+7+(h>>2)%5,4,1)}
 else if(sc==='fair'&&(h%4)===0){c.fillStyle=(h&1)?'rgba(255,211,122,.45)':'rgba(255,143,181,.45)';c.fillRect(px+2+(h>>3)%11,py+3+Math.floor((t*2+h)%2)*6,2,2)}
 else if(sc==='sov'&&(h%6)===0&&Math.sin(t*3+h)>.4){c.fillStyle='rgba(255,236,150,.8)';c.fillRect(px+3+(h>>3)%10,py+4+(h>>5)%8,1.6,1.6)}
 else if(sc==='shack'&&(h%5)===0){c.fillStyle='rgba(190,220,120,.3)';c.fillRect(px+2+(h>>3)%10,py+5+(h>>5)%6,5,1)}
 else if(sc==='port'&&(h%7)===0&&Math.sin(t*2+h)>.6){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(px+3+(h>>3)%9,py+5,3,1)}}
/* ---- hooks ---- */
{const _t=twTile;twTile=function(c,x,y){_t(c,x,y);const g=GEO;if(!g||x<-GP||y<-GP||x>=g.W+GP||y>=g.H+GP)return;const i=g.I(x,y);if(!g.has[i])return;c.drawImage(g.cv,(x+GP)*TT,(y+GP)*TT,TT,TT,x*TT,y*TT,TT,TT);if(g.k[i]===1)geoFx(c,g,x,y,i)}}
{const _b=twBlocked;twBlocked=function(x,y,r){if(GEO&&geoHit(x,y,r==null?.3:r))return true;return _b(x,y,r)}}
function geoFree(x,y){for(let r=0;r<=8;r+=.5){const n=r?16:1;for(let a=0;a<n;a++){const ang=a/n*6.2832,nx=x+Math.cos(ang)*r,ny=y+Math.sin(ang)*r;if(!twBlocked(nx,ny,.3))return[nx,ny]}}return[x,y]}
function geoSetup(name){GEO=null;const d=GEOD[name];if(!d)return;const zp=[];for(let i=TW_POI.length-1;i>=0;i--)if(/^(g:|col:|ev:)/.test(TW_POI[i].id))zp.push(TW_POI.splice(i,1)[0]);
 if(!GEOC[name])GEOC[name]=geoBuild(name);GEO=GEOC[name];const g=GEO;
 (g.d.trees||[]).forEach(t=>{if(!TW_TREES.some(q=>q[0]===t[0]&&q[1]===t[1])){TW_TREES.push(t);TW_SOL.push({x:t[0]+.15,y:t[1]+.15,w:.7,h:.7})}});
 (g.d.props||[]).forEach(p=>TW_PROPS.push(p));
 const p0=TW_PATH;TW_PATH=(x,y)=>(g.d.pathCut?g.d.pathCut(x,y):1)&&p0(x,y)&&!(g.cell(x,y)===1);
 for(let i=TW_TREES.length-1;i>=0;i--){const t=TW_TREES[i],q=g.cell(Math.floor(t[0]+.5),Math.floor(t[1]+.5));if(q===1||q===2||q===3){TW_TREES.splice(i,1)}}
 for(let i=TW_SOL.length-1;i>=0;i--){const q=TW_SOL[i];if(q.w===.7&&q.h===.7){const cc=g.cell(Math.floor(q.x+.35),Math.floor(q.y+.35));if(cc===1||cc===2||cc===3)TW_SOL.splice(i,1)}}
 for(let i=TW_PROPS.length-1;i>=0;i--){const p=TW_PROPS[i];if(p.gx!=null&&twBlocked(p.gx,p.gy,.1))TW_PROPS.splice(i,1)}
 for(let i=TW_WAY.length-1;i>=0;i--){if(twBlocked(TW_WAY[i][0],TW_WAY[i][1],.3))TW_WAY.splice(i,1)}
 (TW.npcs||[]).forEach(n=>{if(twBlocked(n.x,n.y,.28)){const f=geoFree(n.x,n.y);n.x=f[0];n.y=f[1]}if(n.home&&twBlocked(n.home.x,n.home.y,.28)){const f=geoFree(n.home.x,n.home.y);n.home.x=f[0];n.home.y=f[1]}});
 if(g.d.npcHome)Object.keys(g.d.npcHome).forEach(nm=>{const n=(TW.npcs||[]).find(q=>q.n===nm);if(n){const h=g.d.npcHome[nm];n.x=h[0];n.y=h[1];if(n.home){n.home.x=h[0];n.home.y=h[1]}}});
 if(typeof zPlaceColl==='function')zPlaceColl();if(typeof zPlaceGames==='function')zPlaceGames();zp.filter(p=>/^ev:/.test(p.id)&&!twBlocked(p.dx,p.dy,.3)).forEach(p=>TW_POI.push(p));
 if(g.d.dropMon){for(let i=TW_PROPS.length-1;i>=0;i--)if(TW_PROPS[i]===ctMonument)TW_PROPS.splice(i,1);for(let i=TW_SOL.length-1;i>=0;i--){const q=TW_SOL[i];if(q.x===8&&q.y===13&&q.w===2&&q.h===2)TW_SOL.splice(i,1)}}
 if(TW.amb&&g.d.ducks)g.d.ducks.forEach(q=>TW.amb.push(ambMk('🦆',q[0],q[1],{kind:'swim',sp:.3,rad:q[2]||2,s:8})));
 if(TW.amb&&g.d.ambient)g.d.ambient.forEach(q=>TW.amb.push(ambMk(q[0],q[1],q[2],q[3])))}
{const _ts=twScene;twScene=function(name,from){_ts(name,from);geoSetup(name)}}
{const _cp=ctProp;ctProp=function(x,y,e,s){const p=_cp(x,y,e,s);p.gx=x;p.gy=y;return p}}
/* a prop helper for geography art (animated with the town clock) */
function geoProp(x,y,fn){return{y:y,gx:x,gy:y,f:(c,night)=>fn(c,x*TT,y*TT,TW.clock||0,night)}}
/* ---------- per-town geography (tile coordinates; negative / beyond-edge values run off the map) ---------- */
/* Poker Town gets an east meadow so Pine Creek can run through it */
TWN.w=26;TWN.mx=10;
/* v62: roads that go somewhere — west ring, riverside promenade, a real east bank with a plaza, loop road and two clearings */
const TWNR=(x,y,cx,cy,r)=>(x+.5-cx)*(x+.5-cx)+(y+.5-cy)*(y+.5-cy)<=r*r;
const TWNX=(x,y)=>(x>=1&&x<3&&y>=5&&y<24)||(x>=12&&x<14&&y>=5&&y<24)||(x>=19&&x<25&&y>=9&&y<14)||(x>=21&&x<23&&y>=4&&y<22)||TWNR(x,y,22,4,2.6)||TWNR(x,y,22,21.5,2.6)||TWNR(x,y,7,2.4,2.3);
{const p0=TWN.path;TWN.path=(x,y)=>(x>=1&&x<14&&p0(x,y))||TWNX(x,y)}
GEOD.town={pal:'town',pads:1,fx:'town',f:[
 {t:'river',pts:[[16.2,-4],[17.3,0.5],[15.9,5.5],[17.1,11],[15.8,16.5],[17.3,21.5],[16.4,28]],w:[2.2,2.8],m:.3,mf:.11},
 {t:'bridge',x:13.4,y:11.0,w:6.8,h:1.8,dir:'h',st:'wood'},
 {t:'bridge',x:13.4,y:22.1,w:7.2,h:1.8,dir:'h',st:'wood'}],
 trees:[[18.9,1.4,'🌲'],[19.2,7.4,'🌳'],[18.5,9.3,'🌳'],[19.3,15.2,'🌲'],[14.4,2.2,'🌲'],[14.3,20.4,'🌳'],[19.1,21.8,'🌲'],[18.6,18.6,'🌳']],
 ducks:[[16.6,6,1.2],[16.8,17,1.2]]};
GEOD.bay={pal:'bay',fx:'bay',f:[
 {t:'sea',side:'e',pts:[[-10,16.2],[2,16.4],[8,15.2],[14,16.8],[20,16],[28,16.8],[38,16.3]]},
 {t:'river',pts:[[-4,19.4],[0,19.2],[3.2,21],[6.4,22.8],[9.6,23],[12.4,21.8],[15,22.4],[18,22.2]],w:[2.2,3.1],m:.2},
 {t:'bridge',x:7,y:21.0,w:3,h:3.6,dir:'v',st:'neon'},
 {t:'bridge',x:14.4,y:11.6,w:6,h:1.5,dir:'h',st:'neon'}]};
GEOD.port={pal:'port',fx:'port',beach:1,f:[
 {t:'sea',side:'e',pts:[[-10,16],[3,15.6],[8,15.8],[14,16.4],[20,15.8],[28,16.2],[40,16]]},
 {t:'river',pts:[[-4,14.2],[1,14.8],[4,13.8],[8,14.6],[12,14.2],[16,14.5],[20,14.4]],w:[2.2,3.6],m:.15},
 {t:'bridge',x:7,y:12.4,w:4,h:4.2,dir:'v',st:'stone'}],dropMon:1};
GEOD.fair={pal:'fair',fx:'fair',pads:1,f:[
 {t:'lake',cx:9,cy:14.6,rx:6.2,ry:2.5,rot:0},
 {t:'river',pts:[[12.6,15.4],[15,16.2],[18,16.4],[23,15.6]],w:[1.8,2.2],m:.1},
 {t:'bridge',x:7,y:11.9,w:4,h:5,dir:'v',st:'paper'}],ducks:[[6,14.8,1.5],[12,14.2,1.5]]};
GEOD.sov={pal:'sov',fx:'sov',f:[
 {t:'river',pts:[[16.2,-4],[16.6,1],[15.8,5],[16.4,8.6],[18.4,10.4],[23,10.4]],w:[2.4,2.8],m:.2},
 {t:'bridge',x:14.6,y:6.6,w:3.6,h:2,dir:'h',st:'gold'}],ducks:[[16.4,3,1.2]]};
GEOD.shack={pal:'shack',fx:'shack',pads:1,f:[
 {t:'river',pts:[[-4,3],[0,5.5],[2.5,9],[1.5,13],[3,17],[-3,21]],w:[2.6,3.4],m:.3}]};

/* ---------- the roads: each crosses water in its own way ---------- */
const geoX=(y,k)=>rdC(y,k);
const geoCross=(y0,k,w,st,tilt)=>{const cx=geoX(y0,k),t=tilt||0;return[{t:'river',pts:[[-5,y0-1.2-t],[cx-5.5,y0-.4-t/2],[cx,y0],[cx+5.5,y0+.4+t/2],[22,y0+1.4+t]],w:[w,w],m:.2},{t:'bridge',x:cx-2.3,y:y0-1.9,w:4.6,h:3.8,dir:'v',st}]};
GEOD.rd1={pal:'town',pads:1,fx:'town',f:()=>[].concat(geoCross(14,1,2.2,'wood',2),[{t:'lake',cx:1.6,cy:51,rx:3,ry:3.4,rot:.3}]),ducks:[[1.8,51,1.5]]};
GEOD.rd2={pal:'port',fx:'port',beach:1,f:()=>[{t:'sea',side:'e',pts:[[-6,14.6],[8,13.7],[18,14.8],[30,13.6],[44,14.5],[58,13.8],[70,14.4]]}].concat(geoCross(27,2,2,'stone',1),[{t:'rocks',pts:[[14.4,14,.8],[15,36,.9],[13.8,57,.8]]}])};
GEOD.rd3={pal:'fair',fx:'fair',pads:1,f:()=>[].concat(geoCross(20,3,2,'paper',-2),geoCross(44,3,2.2,'paper',2),[{t:'lake',cx:13.4,cy:53,rx:3.2,ry:2.4,rot:-.3}]),ducks:[[13.4,53,1.5]]};
GEOD.rd4={pal:'sov',fx:'sov',f:()=>[].concat(geoCross(26,4,3.6,'gold',0),[{t:'hill',x:3,y:20,rx:4,ry:6},{t:'hill',x:13,y:34,rx:4,ry:6},{t:'rocks',pts:[[1.6,28,.9],[13.8,24,.9],[12.4,31,.8],[2.4,23,.8]]}])};
GEOD.rd5={pal:'shack',fx:'shack',pads:1,f:()=>[].concat(geoCross(18,5,2.4,'plank',3),geoCross(40,5,2.6,'plank',-3),[{t:'lake',cx:2.4,cy:30,rx:2.6,ry:3.2,rot:.2},{t:'lake',cx:13.2,cy:10,rx:2.4,ry:2,rot:0}]),noreeds:0,ducks:[[2.4,30,1.5]]};
GEOD.rd6={pal:'bay',fx:'bay',f:()=>[{t:'river',pts:[[13.8,-4],[12.8,10],[11.2,22],[geoX(30,6),30],[2.8,38],[2.2,52],[3.2,64]],w:[2.4,3],m:.25,mf:.09},{t:'bridge',x:geoX(30,6)-2.4,y:28.1,w:4.8,h:3.8,dir:'v',st:'neon'}],ducks:[[12.6,14,2]]};
GEOD.shack.f=GEOD.shack.f.concat([{t:'lake',cx:7.6,cy:18.2,rx:2.2,ry:1.2,rot:0}]);

/* v62 east bank dressing + clear trees off the new roads */
{const _t2=twScene;twScene=function(name,from){_t2(name,from);if(name!=='town')return;
 for(let i=TW_TREES.length-1;i>=0;i--){const t=TW_TREES[i],x=Math.floor(t[0]+.5),y=Math.floor(t[1]+.5);if(TWNX(x,y))TW_TREES.splice(i,1)}
 for(let i=TW_SOL.length-1;i>=0;i--){const q=TW_SOL[i];if(q.w===.7&&q.h===.7&&TWNX(Math.floor(q.x+.35),Math.floor(q.y+.35)))TW_SOL.splice(i,1)}
 [[7,2.4,'\ud83d\uddff',30],[22,11.7,'\u26F2',34],[20.2,9.9,'\ud83e\ude91',16],[24.2,13.3,'\ud83e\ude91',16],[22,3.6,'\u26FA',30],[22.8,4.9,'\ud83d\udd25',18],[22,21,'\ud83c\udfa3',24],[21,22,'\ud83d\udef6',22],[24.5,10,'\ud83c\udf38',20],[19.6,13.4,'\ud83c\udf3b',20]].forEach(q=>TW_PROPS.push(ctProp(q[0],q[1],q[2],q[3])));
 [[24.6,11.5],[24.2,3],[19.7,2.6],[24.7,17],[19.8,18.5],[24.6,22.7],[19.6,21.6],[24.9,6.8],[24.7,15],[24.9,12.8]].forEach(q=>{TW_TREES.push([q[0],q[1],0]);TW_SOL.push({x:q[0]+.15,y:q[1]+.15,w:.7,h:.7})})}}
