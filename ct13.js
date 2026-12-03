/* ===== v13: performance. Kill main-thread infinite animations, contain layouts ===== */
{const st=document.createElement('style');st.textContent=`
.seat.addable{animation:none!important;opacity:.7}
.seat.disc .card{animation:none!important}
.seat.won .info{animation:glow .9s ease-in-out 4 alternate!important;animation-fill-mode:forwards}
.trow.townrow{animation:none!important;box-shadow:0 0 14px #e8135f66}
.campcard{animation:none!important}
#table{contain:layout paint;transform:translateZ(0)}
.seat{will-change:transform}
`;document.head.append(st)}
/* text and emoji sprites: rasterise once per size, blit every frame */
{const TXC=new Map(),scr=document.createElement('canvas').getContext('2d');
twText=function(c,t,x,y,size,col,stroke){let m;try{m=c.getTransform()}catch(e){m=null}const sc=m?Math.hypot(m.a,m.b):1,K=Math.min(6,Math.max(2,Math.ceil(sc*2)/2)),key=t+'|'+size+'|'+(col||'')+'|'+(stroke||'')+'|'+K;let s=TXC.get(key);
 if(!s){const fs=size*K,font=(stroke?'bold ':'')+fs+'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji"';scr.font=font;const pad=Math.ceil(fs*.3)+4,w=Math.ceil(scr.measureText(t).width)+pad*2,h=Math.ceil(fs*1.5)+pad,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.font=font;g.textAlign='center';g.textBaseline='middle';
  if(stroke){g.lineWidth=2*K;g.lineJoin='round';g.strokeStyle=stroke;g.strokeText(t,w/2,h/2)}g.fillStyle=col||'#fff';g.fillText(t,w/2,h/2);s={cv,w,h};if(TXC.size>900)TXC.clear();TXC.set(key,s)}
 c.drawImage(s.cv,x-s.w/(2*K),y-s.h/(2*K),s.w/K,s.h/K)}}
/* static ground layer cache for scenes whose tiles never animate */
const ZSTAT=sc=>sc==='town'||sc==='shackin'||/^hall_/.test(sc)||/^rd[1-6]$/.test(sc);
const ZTL={cv:null,sc:null,k:0,M:12,dirty:1,on:0};
{const _tt=twTile;twTile=function(c,x,y){if(!ZSTAT(TW.sc)||ZTL.fail)return _tt(c,x,y);const M=ZTL.M;
 if(x<-M||y<-M||x>=TWW+M||y>=TWH+M)return _tt(c,x,y);
 if(ZTL.sc!==TW.sc||ZTL.dirty||!ZTL.cv){zBuildTL(_tt)}
 if(!ZTL.drawn){ZTL.drawn=1;c.drawImage(ZTL.cv,-M*TT,-M*TT,(TWW+2*M)*TT,(TWH+2*M)*TT)}}
 function zBuildTL(_tt){const M=ZTL.M,K=Math.min(3,Math.max(2,Math.ceil(TW.S*TW.dpr))),W=TWW+2*M,H=TWH+2*M;if(W*H*TT*TT*K*K>14e6){ZTL.fail=1;return}
  const cv=ZTL.cv&&ZTL.cv.width===W*TT*K&&ZTL.cv.height===H*TT*K?ZTL.cv:document.createElement('canvas');cv.width=W*TT*K;cv.height=H*TT*K;const g=cv.getContext('2d');g.scale(K,K);g.translate(M*TT,M*TT);
  g.imageSmoothingEnabled=false;for(let yy=-M;yy<TWH+M;yy++)for(let xx=-M;xx<TWW+M;xx++)_tt(g,xx,yy);
  ZTL.cv=cv;ZTL.sc=TW.sc;ZTL.k=K;ZTL.dirty=0}}
{const _tf=twFrame;twFrame=function(ts){ZTL.drawn=0;if(ZTL.k&&Math.ceil(TW.S*TW.dpr)>ZTL.k&&ZTL.k<3)ZTL.dirty=1;_tf(ts)}}
{const _ts=twScene;twScene=function(n,f){ZTL.dirty=1;ZTL.fail=0;return _ts(n,f)}}
/* cap canvas pixels so big retina windows do not choke the GPU */
{const _sz=twSize;twSize=function(){_sz.apply(this,arguments);const cv=$('twcv'),px=cv.width*cv.height;if(px>3.2e6){const k=Math.sqrt(3.2e6/px);TW.dpr=TW.dpr*k;cv.width=Math.round(cv.width*k);cv.height=Math.round(cv.height*k)}}}
/* tint + vignette: one cached overlay blit instead of two full-screen gradients */
const ZV={cv:null,key:''};
function zVig(c,night){const W=TW.W,H=TW.H,b=Math.round(Math.max(0,night)*50),key=W+'x'+H+'|'+b;if(ZV.key!==key||!ZV.cv){const cv=ZV.cv||document.createElement('canvas');cv.width=Math.ceil(W);cv.height=Math.ceil(H);const g=cv.getContext('2d'),n=b/50,t=g.createLinearGradient(0,0,0,H);
  if(n>.02){t.addColorStop(0,'rgba(12,16,48,'+(n*.8)+')');t.addColorStop(1,'rgba(20,12,50,'+(n*.7)+')')}else{t.addColorStop(0,'rgba(255,170,90,.07)');t.addColorStop(1,'rgba(120,90,190,.1)')}
  g.fillStyle=t;g.fillRect(0,0,W,H);const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=vg;g.fillRect(0,0,W,H);ZV.cv=cv;ZV.key=key}
 c.drawImage(ZV.cv,0,0,W,H)}
{const st=document.createElement('style');st.textContent='button,a,.trow,.seat{touch-action:manipulation;-webkit-tap-highlight-color:transparent}body{overscroll-behavior:none}@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}';document.head.append(st)}
/* natural poker pacing: a touch slower, with human-like variance and longer thinks for big decisions */
function botThink(p){const d=(STY[p.sk]||STY.bal).d,big=curBet>BB*4?1.25:1,pot=(typeof potOf==='function'?0:0);return d*1.2*big*(.8+Math.random()*.55)*SPD+120}
const ZB_PAUSE=1.3;
/* tactile press feedback on every button, GPU-only */
{const st=document.createElement('style');st.textContent='button{transition:transform .09s ease-out,filter .12s,opacity .15s}button:active:not(:disabled){transform:scale(.96)}';document.head.append(st)}
