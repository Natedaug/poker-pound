/* ---------- exits look like open paths leaving the town ---------- */
function opFar(sc,id){const m=GD_EXIT[sc]||{};let d=null;for(const k in m)if(m[k]===id)d=k;if(!d)return null;
 const nm=x=>{const T=TOWNS.find(q=>q.id===x);return T?T.e+' '+T.n:(GD_NAME[x]||x)};
 if(RS[d]){const K=RS[d],far=K.hi===sc?K.lo:K.hi,lock=(typeof roadGate==='function'&&roadGate(far))?'🔒 ':'';return{road:RS[d].n,to:lock+nm(far)}}
 if(d==='hike')return{road:'Hiking Trail',to:'⛰️ Summit'};
 return{road:'',to:nm(d)}}
function opDraw(c,p,t,sc){const W=TWW,H=TWH,cx=p.x+p.w/2,cy=p.y+p.h/2,dl=[cx,W-cx,cy,H-cy],m=Math.min(...dl),side=dl.indexOf(m),v=side>1,wd=2.4,L=m+.9,
  x0=(side===0?cx-L:side===1?cx:cx-wd/2),y0=(side===2?cy-L:side===3?cy:cy-wd/2),w=v?wd:L,h=v?L:wd;
 c.save();c.fillStyle='rgba(0,0,0,.28)';c.fillRect((x0-.15)*TT,(y0-.15)*TT,(w+.3)*TT,(h+.3)*TT);
 c.fillStyle='#a08760';c.fillRect(x0*TT,y0*TT,w*TT,h*TT);
 for(let i=0;i<60;i++){const r=hkHash(i*7+sc.length,i*13+(p.x|0))%1000/1000,q=hkHash(i*3,i*11+(p.y|0))%1000/1000;c.fillStyle=r<.5?'rgba(60,40,15,.25)':'rgba(220,190,130,.22)';c.fillRect((x0+r*w)*TT,(y0+q*h)*TT,2.5,2)}
 c.fillStyle='#6b5a3a';if(v){c.fillRect(x0*TT,y0*TT,3,h*TT);c.fillRect((x0+w)*TT-3,y0*TT,3,h*TT);for(let i=0;i<L*1.4;i++){const yy=(y0+i*.72)*TT;c.fillStyle='#9a9a8a';c.fillRect(x0*TT-3,yy,4,3);c.fillRect((x0+w)*TT-1,yy+5,4,3)}}
 else{c.fillRect(x0*TT,y0*TT,w*TT,3);c.fillRect(x0*TT,(y0+h)*TT-3,w*TT,3);for(let i=0;i<L*1.4;i++){const xx=(x0+i*.72)*TT;c.fillStyle='#9a9a8a';c.fillRect(xx,y0*TT-3,3,4);c.fillRect(xx+5,(y0+h)*TT-1,3,4)}}
 /* fade out toward the edge so it reads as leading away */
 const g=v?c.createLinearGradient(0,(side===2?y0:y0+h)*TT,0,(side===2?y0+h:y0)*TT):c.createLinearGradient((side===0?x0:x0+w)*TT,0,(side===0?x0+w:x0)*TT,0);g.addColorStop(0,'rgba(10,8,18,.85)');g.addColorStop(.45,'rgba(10,8,18,0)');c.fillStyle=g;c.fillRect(x0*TT,y0*TT,w*TT,h*TT);
 /* animated chevrons pointing out */
 const dir=[[-1,0],[1,0],[0,-1],[0,1]][side];for(let i=0;i<3;i++){const ph=((t*.9)+i/3)%1,d=(1.5-ph*1.4),px=(cx+dir[0]*(d+.2)*(i?1:1))*TT,py=(cy+dir[1]*(d+.2))*TT;c.globalAlpha=Math.sin(ph*Math.PI)*.9;twText(c,['◀','▶','▲','▼'][side],px+dir[0]*i*0,py,9,'#ffe9b0','#000a')}c.globalAlpha=1;
 const o=opFar(sc,p.id);if(o){const lx=Math.max(3.6,Math.min(W-3.6,side===0?cx+2.6:side===1?cx-2.6:cx)),ly=side===2?cy+2.1:side===3?cy-2.1:cy-1.9;c.fillStyle='rgba(20,14,8,.85)';const tw=Math.max(o.to.length,o.road.length)*3.6+8;c.fillRect(lx*TT-tw/2,ly*TT-(o.road?9:5),tw,o.road?18:11);c.strokeStyle='#e8c070';c.lineWidth=1;c.strokeRect(lx*TT-tw/2,ly*TT-(o.road?9:5),tw,o.road?18:11);
  if(o.road)twText(c,o.road,lx*TT,ly*TT-4,4.4,'#cdbf94');twText(c,'→ '+o.to,lx*TT,ly*TT+(o.road?3.5:0),5,'#fff')}
 c.globalCompositeOperation='lighter';const gx=(side===0?cx-L*.35:side===1?cx+L*.35:cx)*TT,gy=(side===2?cy-L*.35:side===3?cy+L*.35:cy)*TT,gr=c.createRadialGradient(gx,gy,2,gx,gy,TT*2.6);gr.addColorStop(0,'rgba(255,214,140,.38)');gr.addColorStop(1,'rgba(255,214,140,0)');c.fillStyle=gr;c.fillRect(gx-TT*3,gy-TT*3,TT*6,TT*6);c.restore()}
{const _ts6=twScene;twScene=function(n,f){_ts6(n,f);if(n==='shackin'||/^rd\d$/.test(n)||n==='hike'||/^hall_/.test(n))return;const ex=GD_EXIT[n]||{},ids=Object.values(ex);TW_POI.forEach(p=>{if(p._op||ids.indexOf(p.id)<0)return;p._op=1;const d0=p.draw;p.draw=function(c,q,night,t){try{opDraw(c,p,t==null?TW.clock:t,n)}catch(e){}if(d0)return d0.apply(this,arguments)}})}}
/* ---------- grabbing the master key: no questions, straight to the Shack ---------- */
{const _ta2=twAct;twAct=async function(id){if(id==='masterkey'){const q=ctQ();q.v.mk=1;saveProg(true);for(let i=TW_POI.length-1;i>=0;i--)if(TW_POI[i].id==='masterkey')TW_POI.splice(i,1);TW.near=null;$('twgo').style.display='none';$('twpanel').style.display='none';toast('🗝️ Master key! Off to the Shack.');return twFade(()=>twScene('shack','rd6'))}return _ta2(id)}}
{const _ts7=twScene;twScene=function(n,f){_ts7(n,f);if(n==='town'&&ctQ().v.mk)for(let i=TW_POI.length-1;i>=0;i--)if(TW_POI[i].id==='masterkey')TW_POI.splice(i,1)}}
/* master key must also be live in the scene on first load (not only after a scene change) */
if(MASTER_KEY){const k=TWN.poi.find(p=>p.id==='masterkey');if(k&&TW.sc==='town'&&!ctQ().v.mk&&!TW_POI.some(p=>p.id==='masterkey'))TW_POI.push(k)}
