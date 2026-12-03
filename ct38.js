/* ---------- v38: a world map drawn from the same geography as the towns ---------- */
Object.assign(WM,{town:[96,326],hike:[150,352],bay:[132,238],port:[176,152],fair:[124,98],sov:[176,40],shack:[44,170]});
const WMR={rd1:[[96,326],[103,302],[116,276],[132,238]],rd2:[[132,238],[150,214],[166,184],[176,152]],rd3:[[176,152],[166,128],[148,108],[124,98]],rd4:[[124,98],[138,74],[158,54],[176,40]],rd5:[[124,98],[100,120],[74,144],[44,170]],rd6:[[44,170],[70,198],[100,222],[132,238]]};
const WMV={ /* rivers: points, width, name */
 gilded:{p:[[190,-4],[194,16],[193,30],[199,46],[214,58],[228,74],[238,90]],w:4.4,n:'Gilded River'},
 ribbon:{p:[[88,70],[116,66],[146,68],[172,72],[198,68],[216,62]],w:2.4,n:'Ribbon Creek'},
 lantern:{p:[[132,102],[152,100],[172,104],[192,96],[208,82],[222,72]],w:2.4,n:'Lantern Brook'},
 meridian:{p:[[58,158],[84,166],[106,152],[132,162],[160,150],[190,154],[212,150]],w:3.4,n:'Meridian River'},
 neon:{p:[[62,186],[82,206],[100,224],[122,236],[146,238],[172,240],[186,238]],w:3.4,n:'Neon River'},
 pine:{p:[[104,288],[110,306],[108,322],[116,338],[134,348],[160,352],[190,350],[212,356]],w:2.6,n:'Pine Creek'},
 back:{p:[[84,102],[92,124],[100,142],[104,156]],w:2,n:''}};
const wmr=v=>Math.round(v*10)/10;
function wmPath(pts){let d='M'+wmr(pts[0][0])+' '+wmr(pts[0][1]);for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];d+=' C'+wmr(p1[0]+(p2[0]-p0[0])/6)+' '+wmr(p1[1]+(p2[1]-p0[1])/6)+' '+wmr(p2[0]-(p3[0]-p1[0])/6)+' '+wmr(p2[1]-(p3[1]-p1[1])/6)+' '+wmr(p2[0])+' '+wmr(p2[1])}return d}
function wmSample(pts,n){const out=[];n=n||10;for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];const a=p1,b=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6],d=p2;for(let k=0;k<n;k++){const t=k/n,u=1-t;out.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}}out.push(pts[pts.length-1]);return out}
function wmInt(a,b,c,d){const s1=[b[0]-a[0],b[1]-a[1]],s2=[d[0]-c[0],d[1]-c[1]],den=-s2[0]*s1[1]+s1[0]*s2[1];if(Math.abs(den)<1e-9)return null;const s=(-s1[1]*(a[0]-c[0])+s1[0]*(a[1]-c[1]))/den,t=(s2[0]*(a[1]-c[1])-s2[1]*(a[0]-c[0]))/den;return s>=0&&s<=1&&t>=0&&t<=1?[a[0]+t*s1[0],a[1]+t*s1[1]]:null}
function wmMid(pts){const s=wmSample(pts,14);let L=0;const ls=[0];for(let i=1;i<s.length;i++){L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);ls.push(L)}for(let i=1;i<s.length;i++)if(ls[i]>=L/2)return s[i];return s[s.length>>1]}
function wmRng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function wmBackground(){const R=wmRng(7),o=[];
 const coast=[[224,-4],[216,28],[232,60],[238,88],[222,112],[210,132],[214,152],[200,172],[192,196],[186,222],[172,236],[170,252],[180,274],[194,298],[198,322],[212,346],[226,376]];
 const cp=wmPath(coast);
 o.push('<defs><linearGradient id="wml" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecdfb4"/><stop offset="1" stop-color="#dcc890"/></linearGradient><linearGradient id="wms" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fc0da"/><stop offset="1" stop-color="#4f95bd"/></linearGradient></defs><rect x="0" y="0" width="320" height="372" fill="url(#wml)"/>');
 /* land texture */
 for(let i=0;i<70;i++){const x=R()*220,y=R()*372;o.push('<circle cx="'+wmr(x)+'" cy="'+wmr(y)+'" r="'+wmr(1+R()*2)+'" fill="#c9b27a" opacity=".25"/>')}
 /* southern hills and the pine woods around Poker Town */
 for(let i=0;i<46;i++){const x=40+R()*100,y=262+R()*92;if(Math.hypot(x-WM.town[0],y-WM.town[1])<20||Math.hypot(x-WM.hike[0],y-WM.hike[1])<16)continue;o.push('<path d="M'+wmr(x)+' '+wmr(y-6)+' l4 9 h-8z" fill="'+(i%3?'#4f7d46':'#3f6b3c')+'" opacity=".9"/>')}
 /* dry coast between the Bay and the Port */
 o.push('<path d="M150 196 q22 -10 34 4 q6 22 -10 30 q-24 6 -30 -10z" fill="#efd89a" opacity=".6"/>');for(let i=0;i<6;i++){const x=152+R()*28,y=198+R()*26;o.push('<text x="'+wmr(x)+'" y="'+wmr(y)+'" font-size="9" opacity=".85">'+(i%2?'🌵':'🌴')+'</text>')}
 /* the western marsh */
 o.push('<ellipse cx="44" cy="174" rx="44" ry="38" fill="#6f8f4c" opacity=".55"/><ellipse cx="34" cy="168" rx="30" ry="24" fill="#587a3c" opacity=".5"/>');for(let i=0;i<26;i++){const a=R()*6.28,r=R()*40,x=44+Math.cos(a)*r*1.05,y=174+Math.sin(a)*r*.86;o.push(i%4?'<ellipse cx="'+wmr(x)+'" cy="'+wmr(y)+'" rx="4" ry="2" fill="#7aa8b8" opacity=".75"/>':'<path d="M'+wmr(x)+' '+wmr(y)+' v-6 M'+wmr(x+2)+' '+wmr(y)+' v-5" stroke="#4a6a30" stroke-width="1"/>')}
 /* the northern peaks */
 for(let i=0;i<22;i++){const x=70+i*10+R()*6,y=12+R()*14+(i%2)*6;if(Math.abs(x-WM.sov[0])<16&&y>24)continue;const h=14+R()*10;o.push('<path d="M'+wmr(x-9)+' '+wmr(y+h)+' L'+wmr(x)+' '+wmr(y)+' L'+wmr(x+9)+' '+wmr(y+h)+'z" fill="#8c8576"/><path d="M'+wmr(x)+' '+wmr(y)+' L'+wmr(x+9)+' '+wmr(y+h)+' L'+wmr(x+2)+' '+wmr(y+h)+'z" fill="#6e6759"/><path d="M'+wmr(x-3.4)+' '+wmr(y+h*.38)+' L'+wmr(x)+' '+wmr(y)+' L'+wmr(x+3.4)+' '+wmr(y+h*.38)+' l-2 2 l-1.4 -1.6 l-1.6 1.6z" fill="#f6f2e8"/>')}
 for(let i=0;i<7;i++){const x=6+i*8+R()*4,y=96+R()*30,h=12+R()*8;o.push('<path d="M'+wmr(x-7)+' '+wmr(y+h)+' L'+wmr(x)+' '+wmr(y)+' L'+wmr(x+7)+' '+wmr(y+h)+'z" fill="#8c8576" opacity=".9"/>')}
 /* sea with a sandy shore */
 o.push('<path d="'+cp+' L330 380 L330 -10Z" fill="url(#wms)"/><path d="'+cp+'" fill="none" stroke="#efdca0" stroke-width="7" opacity=".9" transform="translate(-1.5 0)"/><path d="'+cp+'" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 3" opacity=".8"/>');
 for(let i=0;i<16;i++){const x=232+R()*80,y=10+R()*350;o.push('<path d="M'+wmr(x)+' '+wmr(y)+' q4 -3 8 0 q4 3 8 0" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>')}
 o.push('<text x="278" y="196" font-size="11" font-style="italic" font-weight="700" fill="#2d6f96" opacity=".6" text-anchor="middle" letter-spacing="3" transform="rotate(90 278 196)">THE EASTERN SEA</text>');
 o.push('<text x="44" y="226" font-size="8" font-style="italic" font-weight="700" fill="#3d5a24" opacity=".75" text-anchor="middle">The Marsh</text><text x="152" y="12" font-size="8" font-style="italic" font-weight="700" fill="#4a4538" opacity=".8" text-anchor="middle">Northern Peaks</text>');
 /* rivers */
 const rv=[];Object.keys(WMV).forEach(k=>{const v=WMV[k],d=wmPath(v.p);o.push('<path d="'+d+'" fill="none" stroke="#9fd4e8" stroke-width="'+(v.w+2.4)+'" stroke-linecap="round" opacity=".85"/><path d="'+d+'" fill="none" stroke="#4f9fcb" stroke-width="'+v.w+'" stroke-linecap="round"/><path id="wmv_'+k+'" d="'+d+'" fill="none" stroke="#a8dcf0" stroke-width=".8" stroke-dasharray="1 5" opacity=".7"/>');rv.push([k,wmSample(v.p,12)])});
 Object.keys(WMV).forEach(k=>{const v=WMV[k];if(v.n)o.push('<text font-size="6.6" font-style="italic" font-weight="700" fill="#1f5f86" stroke="#e9f4f6" stroke-width="2.2" paint-order="stroke" opacity=".95"><textPath href="#wmv_'+k+'" startOffset="'+(k==='pine'?'6%':'12%')+'">'+v.n+'</textPath></text>')});
 /* the estuaries widen into the sea */
 [[238,90],[212,150],[186,238],[212,356]].forEach(q=>o.push('<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="9" ry="6" fill="#4f9fcb"/>'));
 return{svg:o.join(''),rv}}
function wmRoads(rv,cur){const o=[],rc={};Object.keys(WMR).forEach(k=>{rc[k]=wmSample(WMR[k],12)});
 WM_E.forEach(e=>{const pts=WMR[e[2]];if(!pts)return;const cl=wmClosed(e[0],e[1]),d=wmPath(pts);o.push('<path d="'+d+'" fill="none" stroke="#f1e3b2" stroke-width="7" stroke-linecap="round" opacity=".9"/><path d="'+d+'" fill="none" stroke="'+(cl?'#b44':'#7a5a30')+'" stroke-width="3.4" stroke-linecap="round"'+(cl?' stroke-dasharray="2 8"':'')+'/>')});
 const t=WMR.rd1;o.push('<path d="'+wmPath([WM.town,[WM.town[0]+20,WM.town[1]+14],WM.hike])+'" fill="none" stroke="#7a5a30" stroke-width="2.4" stroke-dasharray="4 5" stroke-linecap="round"/>');
 /* bridges where a road crosses a river */
 const seen=[];Object.keys(rc).forEach(r=>rv.forEach(q=>{const A=rc[r],B=q[1];for(let i=0;i<A.length-1;i++)for(let j=0;j<B.length-1;j++){const x=wmInt(A[i],A[i+1],B[j],B[j+1]);if(x&&!seen.some(s=>Math.hypot(s[0]-x[0],s[1]-x[1])<9)){seen.push(x);const ang=Math.atan2(A[i+1][1]-A[i][1],A[i+1][0]-A[i][0])*180/Math.PI;o.push('<g transform="translate('+wmr(x[0])+' '+wmr(x[1])+') rotate('+wmr(ang)+')"><rect x="-6" y="-4.6" width="12" height="9.2" rx="1.2" fill="#a67c45" stroke="#5a3f26" stroke-width="1"/><path d="M-6 -2 h12 M-6 2 h12" stroke="#5a3f26" stroke-width=".7"/></g>')}}}));
 WM_E.forEach(e=>{const pts=WMR[e[2]];if(!pts)return;if(wmClosed(e[0],e[1])){const m=wmMid(pts);o.push('<text x="'+wmr(m[0])+'" y="'+wmr(m[1]+5)+'" text-anchor="middle" font-size="15" stroke="#f4e8c0" stroke-width="3" paint-order="stroke">🔒</text>')}});
 if(homeS()>0){const m=wmSample(WMR.rd1,10)[8];o.push('<text x="'+wmr(m[0]+10)+'" y="'+wmr(m[1])+'" font-size="15">🏡</text>')}
 const road=WM_E.find(e=>e[2]===cur);if(road&&WMR[road[2]]){const m=wmMid(WMR[road[2]]);o.push('<text x="'+wmr(m[0])+'" y="'+wmr(m[1]-8)+'" text-anchor="middle" font-size="16">📍</text>')}
 return o.join('')}
{const _m=twMap;twMap=function(){_m();const sv=document.querySelector('#twpbody svg');if(!sv||sv.dataset.wm)return;sv.dataset.wm=1;
  [...sv.children].forEach(e=>{const tg=e.tagName.toLowerCase();if(tg==='line'||tg==='path'||tg==='ellipse')e.remove();else if(tg==='text'&&/🔒|🏡|📍|Roads leave/.test(e.textContent))e.remove()});
  const cur=TW.sc==='shackin'?'shack':TW.sc,bg=wmBackground();sv.insertAdjacentHTML('afterbegin',bg.svg);
  const first=sv.querySelector('g[data-n]');if(first)first.insertAdjacentHTML('beforebegin',wmRoads(bg.rv,cur));
  sv.style.background='#6fb4d2'}}
