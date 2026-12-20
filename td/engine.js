/* ===== r27 tabledesign: table layout engine (TDL). Integer-px reserved zones: nothing on the table is placed by a magic offset. =====
   Zones inside #table (padding box W x H):  seats ring | pot row | board row | bet slots | hero zone (own rect, bottom centre).
   compute() sizes every part from W, H, seat count and game flags, places the seats on named slots, reserves the core (pot + board) between the
   seats that sit above it and the hero zone, then puts each bet chip in the first free slot (inward, below, above). Result = CSS variables on #table
   plus integer px positions per seat/bet. Cached by (W,H,N,flags): no writes unless something changed. See DESIGN.md. */
const TDL=(()=>{
 const OPT={};try{Object.assign(OPT,JSON.parse(localStorage.getItem('pp_th')||'{}')||{})}catch(e){}
 /* r29: hand strength is ON until the player switches it off (stored 0); every other helper stays OFF until switched on */
 const opt=k=>OPT[k]===undefined?k==='str':!!OPT[k];
 const ev=n=>Math.round(n/2)*2,fl2=n=>Math.floor(n/2)*2,R=Math.round;
 const S={k:'',seat:[],bet:[],cx:0,py:0,W:0,H:0,fit:true,v:null};
 // seat slots as [nx, ny] fractions of the free ring box; nx 0/1 = flush to the rail margin (side columns)
 const SL={1:[[.5,0]],2:[[0,.3],[1,.3]],3:[[0,.55],[.5,0],[1,.55]],4:[[0,.74],[.16,0],[.84,0],[1,.74]],
  5:[[0,.78],[0,.3],[.5,0],[1,.3],[1,.78]],6:[[0,.82],[0,.42],[.3,0],[.7,0],[1,.42],[1,.82]],
  7:[[0,.84],[0,.46],[.2,0],[.5,0],[.8,0],[1,.46],[1,.84]],8:[[0,.86],[0,.55],[0,.24],[.36,0],[.64,0],[1,.24],[1,.55],[1,.86]],
  9:[[0,.88],[0,.6],[0,.32],[.3,0],[.5,0],[.7,0],[1,.32],[1,.6],[1,.88]]};
 const hit=(a,b,p)=>{p=p||0;return a[0]<b[0]+b[2]+p&&b[0]<a[0]+a[2]+p&&a[1]<b[1]+b[3]+p&&b[1]<a[1]+a[3]+p};
 const area=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
 function build(P0,cw,ih){
  const {W,H,N,hc,nb,disc,m,gp,hs,gl,K}=P0,k=N-1,sl=k>0?SL[Math.min(k,9)]:[];
  // seat width
  const cols=k<=2?3.4:k<=3?4.2:k<=5?4.6:k<=6?4.9:5.4;
  const sw=ev(Math.max(56,Math.min(R(112*K),(W-2*m)/cols)));
  const ch=ev(cw*1.4),sb=H<460?15:16,sth=R(sb*K),hsth=R(sb*K),hgap=R(6*K),up=disc?R(14*K):0,hsr=hs?R((H<460?17:20)*K):0;
  const hgp=hc>=6?-Math.round(cw*.35):2,hcw=hc*cw+(hc-1)*hgp,hw=ev(Math.max(hcw,120)),hh=up+ch+hgap+ih+hsth+hsr;
  const hero=[ev((W-hw)/2),H-m-hh,hw,hh];
  // opponent cards: peek out behind the info pill
  const oc=Math.min(hc,7);let ow=Math.floor((sw-(oc-1)*2)/oc);ow=Math.max(12,Math.min(ow,R(cw*.58),R(34*K)));
  const oh=ev(ow*1.4),peek=Math.round(oh*.58);
  const ovl=oc>1&&oc*ow+(oc-1)*2>sw?-Math.ceil((oc*ow-sw)/(oc-1)):2;
  const sh=ev(peek+ih+sth);
  // bet chip box + pot
  const btw=ev(Math.min(R(88*K),Math.max(60,sw))),bth=R(22*K),potH=R(26*K);
  // seats
  const xl=m,xr=W-m-sw,seats=[];
  const colY={};
  sl.forEach((s,j)=>{seats.push({nx:s[0],ny:s[1],x:R(m+s[0]*(xr-xl)),y:0,col:s[0]===0?'L':s[0]===1?'R':'T'})});
  // vertical: ny spreads the ring box; enforce spacing inside side columns so a bet chip fits below each seat
  const yTop=m,yBot=H-m-sh,step=sh+bth+gp*2;
  ['L','R'].forEach(c=>{const cs=seats.filter(s=>s.col===c).sort((a,b)=>a.ny-b.ny);let prev=-1e9;cs.forEach(s=>{s.y=Math.max(R(yTop+s.ny*(yBot-yTop)),prev+step);prev=s.y});
   let lim=H-m-(sh+gp+bth);for(let i=cs.length-1;i>=0;i--){cs[i].y=Math.min(cs[i].y,lim);lim=cs[i].y-step}});
  seats.filter(s=>s.col==='T').forEach(s=>{s.y=R(yTop+s.ny*(yBot-yTop))});
  if(gl){const hp=ev(Math.min(34,sw*.32));seats.forEach(s=>{if(s.y<m+hp)s.y=m+hp})}
  const rects=seats.map(s=>[s.x,s.y,sw,sh]);
  let fit=true;
  rects.forEach(r=>{if(r[1]+r[3]>H-m+0.5||r[0]<0||r[0]+r[2]>W)fit=false});
  // core: board width limited by the side seats, pot row above it
  const bg=cw>=44?6:4;
  let topBottom=m;
  const potW=ev(Math.min(W-2*m,R(124*K)));
  let bw=Math.min(ev(cw),Math.floor((W-2*m-4*bg)/5)),potR,boardR,py=0,by=0,bh=0,boardW=0,coreW=0;
  for(;;bw-=2){
   bh=ev(bw*1.4);boardW=5*bw+4*bg;coreW=Math.max(boardW,potW);
   const cx0=(W-coreW)/2,cx1=cx0+coreW;topBottom=m;
   seats.forEach(s=>{if(s.y<H*.4&&s.x+sw+gp>cx0&&s.x<cx1+gp)topBottom=Math.max(topBottom,s.y+sh)});
   const coreTop=topBottom+(topBottom>m?gp+bth+gp:0)+gp,coreH=potH+(nb?0:gp+bh),bottomMax=hero[1]-gp-bth-gp,slack=bottomMax-(coreTop+coreH);
   py=coreTop+(slack>0?fl2(slack/2):0);by=py+potH+gp;
   potR=[ev((W-potW)/2),py,potW,potH];boardR=nb?[0,0,0,0]:[ev((W-boardW)/2),by,boardW,bh];
   const clear=slack>=0&&!rects.some(r=>hit(r,potR,gp)||(!nb&&hit(r,boardR,gp)));
   if(clear||bw<=20){if(!clear)fit=false;break}
  }
  if(rects.some(r=>hit(r,hero,gp)))fit=false;
  if(rects.some((r,i)=>rects.some((q,j)=>j>i&&hit(r,q,gp))))fit=false;
  if(rects.some(r=>hit(r,potR,gp)||(!nb&&hit(r,boardR,gp))))fit=false;
  // bets: first free slot
  const obst=rects.concat([hero,potR]);if(!nb)obst.push(boardR);
  const placed=[],bets=[];
  const tryC=(c)=>{const r=[c[0]-btw/2,c[1]-bth/2,btw,bth];if(r[0]<1||r[1]<1||r[0]+r[2]>W-1||r[1]+r[3]>H-1)return 1e9;let a=0;obst.forEach(o=>{a+=area(r,[o[0]-1,o[1]-1,o[2]+2,o[3]+2])});placed.forEach(o=>{a+=area(r,[o[0]-1,o[1]-1,o[2]+2,o[3]+2])});return a};
  const pick=(cands)=>{let best=null,ba=1e12;for(const c of cands){const a=tryC(c);if(a===0){best=c;ba=0;break}if(a<ba){ba=a;best=c}}if(ba>0)fit=false;const r=[best[0]-btw/2,best[1]-bth/2,btw,bth];placed.push(r);return [ev(best[0]),ev(best[1])]};
  // hero first: above the cards, then beside the info pill
  {const hy=hero[1]+up+ch+hgap+ih/2;bets[0]=pick([[W/2,hero[1]-gp-bth/2],[hero[0]+hw+gp+btw/2,hy],[hero[0]-gp-btw/2,hy]])}
  seats.forEach((s,j)=>{const cxs=s.x+sw/2,iy=s.y+peek+ih/2,dir=cxs<W/2?1:-1;let c=[];
   if(s.col==='T')c=[[cxs,s.y+sh+gp+bth/2],[cxs+dir*(sw/2+gp+btw/2),iy],[cxs,s.y-gp-bth/2]];
   else c=[[cxs+dir*(sw/2+gp+btw/2),iy],[cxs,s.y+sh+gp+bth/2],[cxs,s.y-gp-bth/2]];
   bets[j+1]=pick(c)});
  const fsn=R(12*K)+(ih>=46*K?2:ih>=42*K?1:0),lh=fsn+3,hv={hsr,coreW,fsn,lh,hgp,sw,sh,ih,ow,oh,peek,ovl,cw,ch,bw,bh,bg,hw,hh,hgap,up,sth,hsth,btw,bth,potH,potW,px:potR[0],py,pw:potW,bx:boardR[0],by,boardW,m,gp};
  return {fit,seats:seats.map(s=>[s.x,s.y]),hero,bets,hv,potR,boardR};
 }
 function compute(W,H,N,g){
  const k0=g.st?7:(g.hc||2),hc=g.dr?5:k0,nb=!!(g.dr||g.st),disc=!!(g.dr||g.ir||g.pa);
  const dense=N>=8,K=g.k||1,m=R((dense?4:6)*K),gp=R(4*K);
  const P0={K,W,H,N,hc,nb,disc,m,gp,hs:opt('str'),gl:!!g.gl};
  const big=W>=360&&H>=500,big2=W>=700&&H>=600,cw0=Math.max(28,Math.min(R(96*K),fl2(Math.min(W*(big?.15:.125),H*(big?.13:.115)))));
  let L=null;
  for(const gl of P0.gl?[true,false]:[false]){P0.gl=gl;   // 3D: leave headroom for the heads; when that does not fit, the plates win and the heads may touch the rail
  for(const ih of (dense?[34,32]:big2?[46,42,38,34,32]:big?[42,38,34,32]:[38,34,32]).map(x=>R(x*K))){for(let cw=cw0;cw>=26;cw-=2){L=build(P0,cw,ih);if(L.fit)return L}}}
  L.fit=false;return L;
 }
 const API={opt,OPT,S,
  set(k,v){OPT[k]=v?1:0;try{localStorage.setItem('pp_th',JSON.stringify(OPT))}catch(e){}document.body.classList.toggle('th-'+k,!!v)},
  sync(){for(const k of['str','odds','reads','talk','pips','epic'])document.body.classList.toggle('th-'+k,opt(k))},
  /* run once per render: size + place everything when (W,H,N,flags) changed */
  run(N,g){
   const T=$('table');if(!T)return;const W=T.clientWidth,H=T.clientHeight;if(W<120||H<120)return;
   const kk=Math.max(1,Math.min(1.6,Math.round(Math.min(W/620,H/430)*20)/20)),k2=(innerWidth>=900&&innerHeight>=560)?Math.max(kk,1.1):1;
   g=Object.assign({},g,{gl:document.body.classList.contains('gl3'),k:k2});
   const key=[W,H,N,g.k,opt('str')?1:0,g.gl?1:0,g.st?1:0,g.dr?1:0,g.ir?1:0,g.pa?1:0,g.hc||0,innerWidth<innerHeight?1:0].join();
   if(key===S.k)return;S.k=key;
   const L=compute(W,H,N,g);S.W=W;S.H=H;S.fit=L.fit;S.L=L;S.seat=L.seats;S.bet=L.bets;
   const v=L.hv,st=T.style;for(const n in v)st.setProperty('--'+n,v[n]+'px');st.setProperty('--k',g.k);
   st.setProperty('--ovl',v.ovl+'px');
   // max table width: a wide oval, never a phone column in an empty window
   const mw=Math.round(H*1.75);if(T._mw!==mw){T._mw=mw;st.maxWidth=mw+'px'}
   S.core=[W/2,v.py+v.potH/2];
  },
  /* seat centre as % of the table (SP[] consumers: emotes, bubbles, chip flights) */
  sp(pos,N){const L=S.L;if(!L||S.W<1)return null;const v=L.hv;
   if(pos===0){const h=L.hero;return [(h[0]+h[2]/2)/S.W*100,(h[1]+h[3]/2)/S.H*100]}
   const s=L.seats[pos-1];if(!s)return null;return [(s[0]+v.sw/2)/S.W*100,(s[1]+v.sh/2)/S.H*100]},
  place(el,pos){const L=S.L;if(!L)return false;let x,y;if(pos===0){x=L.hero[0];y=L.hero[1]}else{const s=L.seats[pos-1];if(!s)return false;x=s[0];y=s[1]}
   const key=x+','+y;if(el._tp!==key){el._tp=key;el.style.left=x+'px';el.style.top=y+'px'}return true},
  bet(pos){const b=S.bet[pos];return b||null},
  /* settings rows (Table helpers): all default OFF */
  draw(){const m={thstr:'str',thodds:'odds',thread:'reads',thtalk:'talk',thpips:'pips',thepic:'epic'};for(const id in m){const b=document.getElementById(id);if(b){const o=opt(m[id]);b.textContent=o?'On':'Off';b.classList.toggle('on',!!o)}}},
  wire(){try{const T=document.getElementById('table');if(T&&window.ResizeObserver)new ResizeObserver(()=>{if(S.raf)return;S.raf=requestAnimationFrame(()=>{S.raf=0;try{if(T.clientWidth!==S.W||T.clientHeight!==S.H){S.k='';if(typeof MP!=='undefined'&&MP)render()}}catch(e){}})}).observe(T)}catch(e){}const m={thstr:'str',thodds:'odds',thread:'reads',thtalk:'talk',thpips:'pips',thepic:'epic'};for(const id in m){const b=document.getElementById(id);if(b)b.onclick=()=>{API.set(m[id],!opt(m[id]));API.draw();try{render()}catch(e){}}}API.draw()},
  chip(a){let col='#F5EBD0';try{for(const d of DEN)if(a>=d[0]){col=d[1];break}}catch(e){}return '<i class="bti" style="--c:'+col+'"></i>'},
  /* toasts: never over the table. While a table is open they wait for the menu (one at a time) */
  held:[],
  live(){try{return typeof MP!=='undefined'&&!!MP}catch(e){return false}},
  keep(t){return typeof t==='string'&&/^(Could not|Couldn.t|Not enough|Reconnect|Joining|Leave|Sign in|Purchase failed|Invite link|Result copied|Image saved|Copied|Tournament not|The host sets|Open a private|Back online|Tips will|Six |Pick |Unlocks? at|Reach level|Leave this table|Auto-fold)/i.test(t)},
  flush(){let q=[];try{q=JSON.parse(sessionStorage.getItem('pp_holdq')||'[]');sessionStorage.removeItem('pp_holdq')}catch(e){}q.slice(-4).forEach(t=>{try{toast(t)}catch(e){}})}
 };
 return API;
})();
