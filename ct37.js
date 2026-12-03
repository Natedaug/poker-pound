/* ---------- v37: every building has its own architecture ---------- */
function bxShade(h,f){if(!h||h[0]!=='#')h='#8a8a8a';const n=parseInt(h.slice(1,7),16),r=n>>16,g=(n>>8)&255,b=n&255;if(f<=1)return'rgb('+(r*f|0)+','+(g*f|0)+','+(b*f|0)+')';const t=Math.min(1,f-1);return'rgb('+(r+(255-r)*t|0)+','+(g+(255-g)*t|0)+','+(b+(255-b)*t|0)+')'}
const bxS=bxShade;
function bxBase(c,p,night){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+3,y+h-2,w,5);return{x,y,w,h,cx:x+w/2,by:y+h,dx:p.dx*TT,lit:night>.12,t:TW.clock||0,hs:gHash(Math.round(p.x*10),Math.round(p.y*10),7)}}
function bxLabel(c,p,b,ey,ny,es){twText(c,p.e,b.cx,b.y+ey,es||13);c.fillStyle='rgba(0,0,0,.32)';const nw=Math.min(b.w-4,p.n.length*3.3+8);c.fillRect(b.cx-nw/2,b.y+ny-4.5,nw,9);twText(c,p.n,b.cx,b.y+ny,5,'#fff','#000a')}
function bxWin(c,x,y,w,h,b,o){o=o||{};const lit=b.lit;c.fillStyle=o.frame||'rgba(0,0,0,.35)';c.fillRect(x-1,y-1,w+2,h+2);
 if(o.arch){c.beginPath();c.arc(x+w/2,y,w/2+1,Math.PI,0);c.fill()}
 c.fillStyle=lit?(o.lc||'#ffd37a'):(o.gc||'#8fa9bd');c.fillRect(x,y,w,h);if(o.arch){c.beginPath();c.arc(x+w/2,y,w/2,Math.PI,0);c.fill()}
 if(lit){c.fillStyle='rgba(255,210,120,.22)';c.fillRect(x-2,y-2,w+4,h+4)}
 if(!o.nobar){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+w/2-.5,y-(o.arch?w/2:0),1,h+(o.arch?w/2:0));if(h>8)c.fillRect(x,y+h/2,w,1)}
 if(o.box){c.fillStyle='#c0392b';c.fillRect(x-1,y+h,w+2,3);c.fillStyle='#ff8fb5';c.fillRect(x,y+h-1,2,2);c.fillRect(x+w-3,y+h-1,2,2);c.fillStyle='#5cb85c';c.fillRect(x+w/2,y+h-1,2,2)}
 if(o.shut){c.fillStyle=o.shut;c.fillRect(x-4,y-1,3,h+2);c.fillRect(x+w+1,y-1,3,h+2)}}
function bxDoor(c,b,o){o=o||{};const dx=b.dx,w=o.w||12,h=o.h||14,y=b.by-h;c.fillStyle=o.col||'#2a1a10';c.fillRect(dx-w/2,y,w,h);if(o.arch){c.beginPath();c.arc(dx,y,w/2,Math.PI,0);c.fill()}
 c.fillStyle=b.lit?'#ffd37a':'#e3b23c';c.fillRect(dx+w/2-4,b.by-7,2,2);if(o.double){c.fillStyle='rgba(255,255,255,.18)';c.fillRect(dx,y,1,h)}
 if(o.aw){const a=o.aw;for(let i=0;i<w+8;i+=4){c.fillStyle=(i/4|0)&1?a[0]:a[1];c.fillRect(dx-w/2-4+i,y-5,4,5)}c.fillStyle='rgba(0,0,0,.2)';c.fillRect(dx-w/2-4,y,w+8,1)}
 if(o.lamp){c.fillStyle=b.lit?'#ffe9a8':'#bfa86a';c.fillRect(dx-w/2-4,y+1,2,3);c.fillRect(dx+w/2+2,y+1,2,3)}}
function bxChim(c,x,y,b,col,n){c.fillStyle=col||'#7a6a5a';c.fillRect(x,y,6,12);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x,y,6,2);c.fillStyle='#3a2f28';c.fillRect(x-1,y-2,8,3);
 c.save();for(let i=0;i<(n||3);i++){const q=(b.t*.45+i/(n||3))%1;c.globalAlpha=.42*(1-q);c.fillStyle='#e6e6ea';c.beginPath();c.arc(x+3+Math.sin(q*5+i+b.hs)*3+q*5,y-3-q*20,1.6+q*3.2,0,7);c.fill()}c.restore()}
function bxGable(c,b,col,o){o=o||{};const x=b.x,w=b.w,top=b.y-(o.rise||12),ey=b.y+(o.eave||13);c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.moveTo(x-3,ey+2);c.lineTo(b.cx,top+3);c.lineTo(x+w+3,ey+2);c.fill();
 c.fillStyle=col;c.beginPath();c.moveTo(x-3,ey);c.lineTo(b.cx,top);c.lineTo(x+w+3,ey);c.fill();
 c.save();c.beginPath();c.moveTo(x-3,ey);c.lineTo(b.cx,top);c.lineTo(x+w+3,ey);c.clip();
 const rows=Math.max(3,(ey-top)/4|0);for(let r=0;r<rows;r++){const yy=top+3+r*4;c.fillStyle=r&1?'rgba(0,0,0,.16)':'rgba(255,255,255,.08)';c.fillRect(x-3,yy,w+6,1.5);if(o.scallop){c.fillStyle='rgba(0,0,0,.12)';for(let s=((r&1)?0:2);s<w+6;s+=4)c.fillRect(x-3+s,yy+1,2,2)}}
 c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.moveTo(b.cx,top);c.lineTo(b.cx-2,top+2);c.lineTo(x-3,ey);c.lineTo(x,ey);c.fill();c.restore();
 c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x-3,ey,w+6,2)}
function bxFlag(c,x,y,col,t,s){s=s||1;c.fillStyle='#d6d0c0';c.fillRect(x,y,1.4,14*s);c.fillStyle=col;c.beginPath();c.moveTo(x+1.4,y);c.lineTo(x+9*s+Math.sin(t*4)*1.4,y+2.6*s);c.lineTo(x+1.4,y+5.2*s);c.fill()}
function bxBulbs(c,x,y,w,t,cols){for(let i=0;i<w;i+=5){c.fillStyle=((i/5|0)+Math.floor(t*3))%2?cols[0]:cols[1];c.fillRect(x+i,y,2.4,2.4)}}
/* ---- styles ---- */
const BXS={
 cabin(c,p,b){const{x,y,w,h}=b;bxGable(c,b,p.r||'#2d8f4e',{rise:14,eave:15});
  c.fillStyle=p.c;c.fillRect(x,y+15,w,h-15);for(let yy=y+15;yy<b.by;yy+=5){c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x,yy+4,w,1);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(x,yy,w,1);c.fillStyle=bxS(p.c,1.15);c.beginPath();c.arc(x+1.5,yy+2,2,0,7);c.arc(x+w-1.5,yy+2,2,0,7);c.fill()}
  bxChim(c,x+w-14,y-8,b,'#8a8478');const wy=y+h*.5;bxWin(c,x+6,wy,9,9,b,{shut:'#5a3f26'});bxWin(c,x+w-15,wy,9,9,b,{shut:'#5a3f26'});
  c.fillStyle='#4a3320';c.fillRect(x+2,b.by-4,w-4,3);[x+4,x+w-6].forEach(px=>c.fillRect(px,y+h*.55,2,h*.45));bxDoor(c,b,{lamp:1});bxLabel(c,p,b,6,y+h*.3-b.y+8)},
 falsefront(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+4,w,h-4);for(let xx=x+3;xx<x+w;xx+=5){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(xx,y+8,1,h-8)}
  c.fillStyle=p.r;c.fillRect(x-2,y-6,w+4,12);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(x-2,y-6,w+4,2);c.fillStyle='rgba(0,0,0,.25)';for(let i=x-2;i<x+w+2;i+=6)c.fillRect(i,y+3,3,3);
  c.fillStyle=bxS(p.r,.7);c.fillRect(b.cx-9,y-11,18,6);c.fillRect(b.cx-5,y-14,10,4);
  c.fillStyle='#4a3320';c.fillRect(x+2,y+h*.45,w-4,2);[x+4,x+w-6].forEach(px=>c.fillRect(px,y+h*.45,2,h*.55-2));
  bxWin(c,x+8,y+h*.2,9,8,b,{});bxWin(c,x+w-17,y+h*.2,9,8,b,{});bxWin(c,x+8,y+h*.62,8,7,b,{});bxWin(c,x+w-16,y+h*.62,8,7,b,{});
  bxDoor(c,b,{aw:['#fff4e0',p.r],lamp:1});bxLabel(c,p,b,-2,12)},
 brick(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y,w,h);for(let r=0,yy=y+4;yy<b.by;yy+=4,r++){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x,yy,w,1);for(let xx=x+(r&1?3:0);xx<x+w;xx+=6)c.fillRect(xx,yy-4,1,4)}
  c.fillStyle=bxS(p.c,1.25);c.fillRect(x-2,y-2,w+4,5);c.fillStyle=p.r;c.fillRect(x-3,y-6,w+6,5);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x-3,y-6,w+6,1.4);
  c.fillStyle=bxS(p.c,.7);for(let xx=x;xx<x+w;xx+=8)c.fillRect(xx,y-9,5,4);
  const n=Math.max(2,Math.round(w/22));for(let i=0;i<n;i++){const wx=x+(i+.5)*w/n-4.5;if(Math.abs(wx+4.5-b.dx)<10)continue;bxWin(c,wx,y+h*.5,9,12,b,{arch:1,frame:bxS(p.c,.6)})}
  bxBulbs(c,x+3,y+h*.3,w-6,b.t,['#fff2a8','#ff8fb5']);bxDoor(c,b,{arch:1,double:1,w:14,h:16,aw:['#f5e8c8','#c8202d']});bxLabel(c,p,b,3,y>0?h*.3+2:20)},
 hall(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+6,w,h-6);for(let r=0,yy=y+9;yy<b.by;yy+=7,r++){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x,yy,w,1);for(let xx=x+(r&1?5:0);xx<x+w;xx+=10)c.fillRect(xx,yy-7,1,7)}
  c.fillStyle=bxS(p.c,1.2);c.fillRect(x-2,y+3,w+4,5);for(let xx=x-2;xx<x+w+2;xx+=8){c.fillStyle=bxS(p.c,1.2);c.fillRect(xx,y-2,5,6)}
  [x-3,x+w-9].forEach((tx,i)=>{c.fillStyle=bxS(p.c,.85);c.fillRect(tx,y-8,12,h*.62);c.fillStyle=p.r;c.beginPath();c.moveTo(tx-2,y-8);c.lineTo(tx+6,y-22);c.lineTo(tx+14,y-8);c.fill();bxFlag(c,tx+5.6,y-34,i?'#d6b44a':'#e8135f',b.t,.8);bxWin(c,tx+3,y+4,5,8,b,{arch:1,nobar:1})});
  bxWin(c,b.cx-14,y+h*.4,8,11,b,{arch:1});bxWin(c,b.cx+6,y+h*.4,8,11,b,{arch:1});bxDoor(c,b,{arch:1,double:1,w:14,h:17,lamp:1});bxLabel(c,p,b,10,h*.3)},
 cottage(c,p,b){const{x,y,w,h}=b;c.fillStyle=bxS(p.c,1.15);c.fillRect(x+1,y+12,w-2,h-12);c.fillStyle='rgba(120,80,40,.5)';c.fillRect(x+1,y+12,2,h-12);c.fillRect(x+w-3,y+12,2,h-12);c.fillRect(x+1,y+h*.55,w-2,2);
  for(let i=0;i<3;i++)c.fillRect(x+w*(.25+i*.25),y+12,1.6,h*.43);
  bxGable(c,b,p.r,{rise:10,eave:14,scallop:1});c.fillStyle=bxS(p.r,.8);c.fillRect(b.cx-6,y-2,12,9);c.fillStyle=bxS(p.r,1.3);c.beginPath();c.moveTo(b.cx-8,y-2);c.lineTo(b.cx,y-9);c.lineTo(b.cx+8,y-2);c.fill();bxWin(c,b.cx-3,y+1,6,5,b,{nobar:1});
  bxChim(c,x+w-12,y-8,b,'#a8573a');bxWin(c,x+6,y+h*.58,9,9,b,{box:1,shut:'#3b5a78'});bxWin(c,x+w-15,y+h*.58,9,9,b,{box:1,shut:'#3b5a78'});bxDoor(c,b,{arch:1,w:10,h:14,lamp:1});bxLabel(c,p,b,-4,y?h*.3:18)},
 school(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+4,w,h-4);c.fillStyle=bxS(p.c,.8);for(let yy=y+10;yy<b.by;yy+=5)c.fillRect(x,yy,w,1);
  c.fillStyle=p.r;c.fillRect(x-3,y-2,w+6,8);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(x-3,y-2,w+6,1.4);
  c.fillStyle=bxS(p.c,1.1);c.fillRect(b.cx-9,y-14,18,16);c.fillStyle=p.r;c.beginPath();c.moveTo(b.cx-11,y-14);c.lineTo(b.cx,y-26);c.lineTo(b.cx+11,y-14);c.fill();
  c.fillStyle='#d6b44a';c.beginPath();c.arc(b.cx,y-7,3.2,0,7);c.fill();c.fillStyle='#8a6a1a';c.fillRect(b.cx-.5,y-6,1,3);bxFlag(c,b.cx-.6,y-40,'#e8135f',b.t,.9);
  [x+7,x+w-18].forEach(wx=>{bxWin(c,wx,y+h*.38,11,12,b,{frame:'rgba(255,255,255,.4)'})});bxDoor(c,b,{arch:1,double:1,w:12,h:15,lamp:1});bxLabel(c,p,b,10,h*.3+4)},
 glass(c,p,b){const{x,y,w,h}=b;const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,bxS(p.c,1.35));g.addColorStop(1,bxS(p.c,.7));c.fillStyle=g;c.fillRect(x,y+4,w,h-4);
  const nx=Math.round(w/9),ny=Math.round((h-12)/9);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const on=b.lit?((i*7+j*3+b.hs)%5>1):((i+j)%4===0);c.fillStyle=on?(b.lit?'#ffe9a8':'rgba(255,255,255,.35)'):'rgba(0,0,0,.28)';c.fillRect(x+3+i*(w-6)/nx,y+8+j*(h-14)/ny,(w-6)/nx-2,(h-14)/ny-2)}
  c.fillStyle=p.r;c.fillRect(x+4,y-2,w-8,6);c.fillRect(x+10,y-9,w-20,8);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+4,y-2,w-8,1.4);
  const ax=b.cx+8;c.fillStyle='#8a8a9a';c.fillRect(ax,y-24,1.4,16);c.fillStyle=Math.sin(b.t*4)>0?'#ff3d3d':'#7a1a1a';c.fillRect(ax-1,y-26,3.4,3);
  c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x,b.by-16,w,16);bxDoor(c,b,{w:16,h:15,col:'#10131f',double:1});c.fillStyle=p.neon||'#ff3d8f';c.fillRect(x,b.by-17,w,1.4);bxLabel(c,p,b,4,h*.3)},
 diner(c,p,b){const{x,y,w,h}=b;c.fillStyle='#e8e2d0';c.beginPath();if(c.roundRect)c.roundRect(x,y+4,w,h-4,7);else c.rect(x,y+4,w,h-4);c.fill();
  c.fillStyle=p.r;c.fillRect(x,y+10,w,5);c.fillStyle='#c0c4cc';c.fillRect(x,y+15,w,2);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+2,y+15,w-4,.8);
  for(let i=0;i<w;i+=8){c.fillStyle=(i/8|0)&1?'#fff':p.r;c.fillRect(x+i,y+16,8,5)}
  c.fillStyle=b.lit?'#fff0b8':'#a8c8d8';c.fillRect(x+4,y+h*.45,w-8,h*.28);c.fillStyle='rgba(0,0,0,.25)';for(let i=x+14;i<x+w-8;i+=14)c.fillRect(i,y+h*.45,1.2,h*.28);
  c.fillStyle='#c0c4cc';c.fillRect(x+4,y+h*.72,w-8,2);
  c.fillStyle='#8a8a9a';c.fillRect(x+w-10,y-18,2,24);c.fillStyle=p.neon||'#ff3d8f';c.beginPath();c.arc(x+w-9,y-18,7,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+w-9,y-18,4,0,7);c.fill();bxDoor(c,b,{w:12,h:15,col:'#3a2a30',aw:[p.r,'#fff']});bxLabel(c,p,b,-8,y?h*.28:18)},
 dockhouse(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+4,w,h-4);for(let xx=x+2;xx<x+w;xx+=4){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(xx,y+4,1.4,h-4);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(xx+1.4,y+4,1,h-4)}
  c.fillStyle=p.r;c.fillRect(x-2,y-2,w+4,7);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x-2,y+4,w+4,1.6);
  c.fillStyle='#e8a13c';c.fillRect(x+w-26,y-18,3,18);c.fillRect(x+w-26,y-18,22,3);c.fillStyle='#555';c.fillRect(x+w-6,y-15,1,8);c.fillStyle='#e8a13c';c.fillRect(x+w-8,y-8,5,4);
  bxWin(c,x+6,y+h*.34,10,8,b,{});bxWin(c,x+w-17,y+h*.34,10,8,b,{});c.fillStyle='#2a6a9a';c.fillRect(x+4,b.by-14,10,13);c.fillStyle='#c0392b';c.fillRect(x+w-16,b.by-12,12,11);bxDoor(c,b,{w:14,h:14,col:'#1a2230',double:1});bxLabel(c,p,b,2,h*.3+2)},
 terminal(c,p,b){const{x,y,w,h}=b;c.fillStyle=bxS(p.c,1.05);c.fillRect(x,y+8,w,h-8);for(let xx=x+6;xx<x+w;xx+=10){c.fillStyle='rgba(0,0,0,.07)';c.fillRect(xx,y+8,1,h-8)}
  c.fillStyle=p.r;c.fillRect(x-3,y+2,w+6,8);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x-3,y+2,w+6,1.4);
  c.fillStyle='#cfd8dc';c.fillRect(b.cx-6,y-18,12,18);c.fillStyle=b.lit?'#ffe9a8':'#6aa0c0';c.fillRect(b.cx-8,y-24,16,8);c.fillStyle=p.r;c.fillRect(b.cx-10,y-26,20,3);
  c.save();c.translate(b.cx,y-30);c.rotate(b.t*1.5);c.strokeStyle='#8a8a9a';c.lineWidth=1.2;c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.stroke();c.fillStyle='#e8135f';c.fillRect(5,-1.5,2,3);c.restore();c.fillStyle='#8a8a9a';c.fillRect(b.cx-.6,y-30,1.2,5);
  const n=Math.round((w-10)/16);for(let i=0;i<n;i++)bxWin(c,x+6+i*(w-12)/n,y+h*.42,(w-12)/n-4,10,b,{frame:'rgba(255,255,255,.5)',nobar:1});c.fillStyle=p.r;c.fillRect(x+4,y+h*.42+12,w-8,2);bxDoor(c,b,{w:14,h:15,col:'#1a3a5a',double:1});bxLabel(c,p,b,16,h*.34)},
 warehouse(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+8,w,h-8);for(let xx=x+3;xx<x+w;xx+=4){c.fillStyle='rgba(255,255,255,.07)';c.fillRect(xx,y+8,1.4,h-8);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(xx+1.4,y+8,1,h-8)}
  const teeth=Math.max(2,Math.round(w/14));for(let i=0;i<teeth;i++){const tx=x+i*w/teeth;c.fillStyle=p.r;c.beginPath();c.moveTo(tx,y+8);c.lineTo(tx,y-6);c.lineTo(tx+w/teeth,y+8);c.fill();c.fillStyle=b.lit?'#ffe9a8':'#9fc3d6';c.fillRect(tx+1,y-4,2,8);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(tx,y+7,w/teeth,1.4)}
  c.fillStyle='#8a8f98';c.fillRect(b.dx-12,b.by-22,24,22);for(let yy=b.by-22;yy<b.by;yy+=3){c.fillStyle='rgba(0,0,0,.22)';c.fillRect(b.dx-12,yy,24,1)}c.fillStyle=p.neon||'#ffb347';c.fillRect(b.dx-12,b.by-24,24,2);
  c.fillStyle='#8a5a30';c.fillRect(x+3,b.by-9,8,8);c.fillRect(x+12,b.by-6,7,5);c.fillStyle='#6a4524';c.fillRect(x+3,b.by-5,8,1);bxLabel(c,p,b,0,h*.4)},
 tavern(c,p,b){const{x,y,w,h}=b;c.fillStyle=bxS(p.c,1.35);c.fillRect(x+2,y+8,w-4,h-8);c.fillStyle='#4a3320';for(let xx=x+2;xx<x+w-1;xx+=Math.max(10,w/5|0))c.fillRect(xx,y+8,2.4,h-8);c.fillRect(x+2,y+8,w-4,2);c.fillRect(x+2,y+h*.45,w-4,2.4);c.fillRect(x+2,b.by-3,w-4,3);
  c.fillStyle='#4a3320';for(let xx=x+2;xx<x+w-8;xx+=10){c.beginPath();c.moveTo(xx,y+h*.45);c.lineTo(xx+8,y+8);c.lineTo(xx+9.6,y+8);c.lineTo(xx+1.6,y+h*.45);c.fill()}
  bxGable(c,b,p.r,{rise:8,eave:12,scallop:1});bxChim(c,x+10,y-10,b,'#7a4a3a');bxWin(c,x+6,y+h*.55,8,8,b,{box:1});bxWin(c,x+w-14,y+h*.55,8,8,b,{box:1});
  c.fillStyle='#4a3320';c.fillRect(x+w+1,y+h*.3,10,1.6);c.fillStyle='#c9a850';c.fillRect(x+w+3,y+h*.3+2,8,7);twText(c,'🍺',x+w+7,y+h*.3+6,5);
  bxDoor(c,b,{arch:1,w:12,h:15,lamp:1});c.fillStyle='#6b4a2a';c.fillRect(x+w-10,b.by-9,7,9);c.fillStyle='#4a3320';c.fillRect(x+w-10,b.by-6,7,1);bxLabel(c,p,b,-3,h*.3+4)},
 lighthouse(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+10,w,h-10);c.fillStyle=p.r;c.fillRect(x-2,y+6,w+4,5);for(let i=0;i<w;i+=6){c.fillStyle=(i/6|0)&1?'#fff':'#c8202d';c.fillRect(x+i,y+11,6,4)}
  const tx=x+w-12;for(let i=0;i<4;i++){c.fillStyle=i&1?'#fff':'#c8202d';c.fillRect(tx-6+i*.4,y-22+i*7,12-i*.8,7)}c.fillStyle='#2a2a3a';c.fillRect(tx-7,y-26,14,5);c.fillStyle=b.lit?'#fff7b0':'#e8dc8a';c.fillRect(tx-4,y-30,8,5);c.fillStyle='#c8202d';c.beginPath();c.moveTo(tx-6,y-30);c.lineTo(tx,y-37);c.lineTo(tx+6,y-30);c.fill();
  if(b.lit){c.save();c.globalAlpha=.16+.1*Math.sin(b.t*3);c.fillStyle='#fff7b0';c.beginPath();c.moveTo(tx,y-27);c.lineTo(tx-60,y-8);c.lineTo(tx-60,y+6);c.closePath();c.fill();c.restore()}
  bxWin(c,x+6,y+h*.5,9,9,b,{arch:1});bxWin(c,x+w-26,y+h*.5,8,9,b,{arch:1});bxDoor(c,b,{arch:1,w:11,h:14,lamp:1});bxLabel(c,p,b,0,h*.36)},
 customs(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+8,w,h-8);const cols=Math.max(3,Math.round(w/12));for(let i=0;i<cols;i++){const cx=x+4+i*(w-8)/(cols-1);c.fillStyle='#f4f0e4';c.fillRect(cx-2,y+14,4,h-18);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(cx+1,y+14,1,h-18)}
  c.fillStyle=bxS(p.c,1.25);c.fillRect(x-2,y+8,w+4,5);c.fillStyle=p.r;c.beginPath();c.moveTo(x-4,y+8);c.lineTo(b.cx,y-10);c.lineTo(x+w+4,y+8);c.fill();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(b.cx,y-10);c.lineTo(b.cx-2,y-8);c.lineTo(x-4,y+8);c.lineTo(x,y+8);c.fill();
  c.fillStyle='#f4f0e4';c.beginPath();c.arc(b.cx,y+1,5,0,7);c.fill();bxFlag(c,b.cx-.6,y-24,'#c8202d',b.t,.9);bxDoor(c,b,{w:12,h:15,double:1,arch:1});bxLabel(c,p,b,15,h*.52)},
 gingerbread(c,p,b){const{x,y,w,h}=b;c.fillStyle=bxS(p.c,1.1);c.fillRect(x,y+10,w,h-10);for(let i=0;i<w;i+=8){c.fillStyle=(i/8|0)&1?'rgba(255,255,255,.25)':'rgba(255,200,230,.28)';c.fillRect(x+i,y+10,4,h-10)}
  c.fillStyle=p.r;c.fillRect(x-3,y-4,w+6,14);for(let i=-3;i<w+3;i+=6){c.fillStyle='#fff4e8';c.beginPath();c.arc(x+i+3,y+10,3.4,0,Math.PI);c.fill()}c.fillStyle='rgba(255,255,255,.22)';c.fillRect(x-3,y-4,w+6,2);
  for(let i=0;i<5;i++){c.fillStyle=['#ff5f8f','#4fc3f7','#ffd24a','#9be564','#b980ff'][i];c.beginPath();c.arc(x+4+i*(w-8)/4,y+2,2.4,0,7);c.fill()}
  [x+3,x+w-5].forEach(px=>{for(let yy=y+14;yy<b.by-2;yy+=4){c.fillStyle=(yy/4|0)&1?'#fff':'#e8135f';c.fillRect(px,yy,2.4,4)}});
  c.fillStyle='#8a5a30';c.fillRect(x+w-10,y-12,2,10);c.fillStyle='#ff5f8f';c.beginPath();c.arc(x+w-9,y-14,5,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+w-9,y-14,2.4,0,7);c.fill();
  bxWin(c,x+8,y+h*.5,9,9,b,{arch:1,frame:'#fff4e8'});bxWin(c,x+w-17,y+h*.5,9,9,b,{arch:1,frame:'#fff4e8'});bxDoor(c,b,{arch:1,w:12,h:15,col:'#6a3a2a',aw:['#fff','#ff5f8f']});bxLabel(c,p,b,2,h*.3)},
 tudor(c,p,b){const{x,y,w,h}=b;c.fillStyle='#e8dfc4';c.fillRect(x,y+10,w,h-10);c.fillStyle=bxS(p.c,.7);c.fillRect(x,y+10,w,2.4);c.fillRect(x,y+h*.46,w,2.4);c.fillRect(x,b.by-3,w,3);for(let xx=x;xx<x+w;xx+=Math.max(9,w/6|0))c.fillRect(xx,y+10,2.4,h-10);
  c.fillStyle=bxS(p.c,.9);c.beginPath();c.moveTo(x-4,y+13);c.lineTo(x+w*.18,y-6);c.lineTo(x+w*.82,y-6);c.lineTo(x+w+4,y+13);c.fill();c.fillStyle='rgba(255,255,255,.12)';for(let r=0;r<4;r++)c.fillRect(x+w*.1+r*2,y-4+r*5,w*.8-r*4,1.4);
  c.fillStyle=p.r;c.fillRect(x-4,y+12,w+8,2);bxWin(c,x+7,y+h*.55,9,9,b,{arch:1,frame:p.c});bxWin(c,x+w-16,y+h*.55,9,9,b,{arch:1,frame:p.c});c.fillStyle='#2e9a58';twText(c,'☘️',b.cx,y+4,9);
  bxDoor(c,b,{arch:1,w:12,h:15,col:p.c,lamp:1});bxLabel(c,p,b,-6,h*.3+4)},
 theater(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y,w,h);c.fillStyle=bxS(p.c,.75);for(let xx=x;xx<x+w;xx+=6)c.fillRect(xx,y,2.4,h);
  c.fillStyle=p.r;c.fillRect(x-3,y-6,w+6,10);bxBulbs(c,x,y-4,w,b.t,['#fff2a8','#ff8fb5']);c.fillStyle='#fff7d6';c.fillRect(x+4,y+8,w-8,h*.24);bxBulbs(c,x+3,y+7,w-6,b.t+.5,['#ffd24a','#fff']);bxBulbs(c,x+3,y+8+h*.24,w-6,b.t,['#ffd24a','#fff']);
  c.fillStyle='#8a1a3a';c.fillRect(b.dx-14,b.by-20,28,20);c.fillStyle='#c0284f';c.fillRect(b.dx-14,b.by-20,9,20);c.fillRect(b.dx+5,b.by-20,9,20);c.fillStyle='#2a1a10';c.fillRect(b.dx-5,b.by-17,10,17);
  if(b.lit){c.save();c.globalAlpha=.12;c.fillStyle='#fff';c.beginPath();c.moveTo(x+8,y-6);c.lineTo(x-10,y-40);c.lineTo(x+4,y-40);c.fill();c.beginPath();c.moveTo(x+w-8,y-6);c.lineTo(x+w+10,y-40);c.lineTo(x+w-4,y-40);c.fill();c.restore()}
  twText(c,p.e,b.cx,y+h*.18,13);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(b.cx-Math.min(w/2-2,p.n.length*1.7+4),y+h*.18+8,Math.min(w-4,p.n.length*3.4+8),9);twText(c,p.n,b.cx,y+h*.18+12.5,5,'#fff','#000a')},
 booth(c,p,b){const{x,y,w,h}=b;c.fillStyle=bxS(p.c,1.15);c.fillRect(x+2,y+14,w-4,h-14);const n=Math.max(4,Math.round(w/6));for(let i=0;i<n;i++){c.fillStyle=i&1?p.r:'#fff4e0';c.beginPath();c.moveTo(x+i*w/n,y+14);c.lineTo(b.cx,y-10);c.lineTo(x+(i+1)*w/n,y+14);c.fill()}
  c.fillStyle='rgba(0,0,0,.15)';c.fillRect(x-1,y+13,w+2,2);for(let i=0;i<w+2;i+=6){c.fillStyle=(i/6|0)&1?p.r:'#fff4e0';c.beginPath();c.arc(x+i+2,y+15,3,0,Math.PI);c.fill()}
  c.fillStyle='#ffd24a';c.fillRect(b.cx-1,y-16,2,8);bxFlag(c,b.cx-.6,y-20,'#e8135f',b.t,.7);c.fillStyle=b.lit?'#ffe9a8':'#c9b27a';c.fillRect(x+6,y+h*.42,w-12,h*.22);c.fillStyle='#6a3a2a';c.fillRect(x+6,y+h*.42+h*.22,w-12,3);bxDoor(c,b,{w:10,h:13,col:'#3a2236'});bxLabel(c,p,b,3,h*.34)},
 colosseum(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+4,w,h-4);const n=Math.max(3,Math.round(w/11)),rows=h>60?3:2;for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const ax=x+3+i*(w-6)/n,aw=(w-6)/n-3,ay=y+10+r*((h-22)/rows);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(ax+aw/2,ay+4,aw/2,Math.PI,0);c.fillRect(ax,ay+4,aw,(h-22)/rows-6);c.fill();c.fillStyle=bxS(p.c,1.2);c.fillRect(ax-1.4,ay+2,1.4,(h-22)/rows)}
  c.fillStyle=bxS(p.c,1.25);c.fillRect(x-2,y+2,w+4,5);c.fillStyle=p.r;c.fillRect(x-2,y-2,w+4,4);for(let xx=x;xx<x+w;xx+=7){c.fillStyle=bxS(p.c,1.3);c.fillRect(xx,y-6,4,5)}bxDoor(c,b,{arch:1,double:1,w:14,h:17,col:'#1a1a2a'});bxLabel(c,p,b,8,h*.25)},
 pavilion(c,p,b){const{x,y,w,h}=b;const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'rgba(190,230,255,.95)');g.addColorStop(1,'rgba(90,150,200,.95)');c.fillStyle=g;c.fillRect(x,y+8,w,h-8);for(let xx=x+w/6;xx<x+w;xx+=w/6){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(xx-.7,y+8,1.4,h-8)}c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+4,y+12,w*.25,h*.4);
  c.fillStyle='rgba(120,180,230,.9)';c.beginPath();c.arc(b.cx,y+10,w/2-2,Math.PI,0);c.fill();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;for(let i=1;i<5;i++){c.beginPath();c.moveTo(b.cx-(w/2-2)+i*(w-4)/5,y+10);c.quadraticCurveTo(b.cx,y-8,b.cx-(w/2-2)+i*(w-4)/5,y+10);c.stroke()}
  c.fillStyle=p.r||'#d6b44a';c.fillRect(x-2,y+6,w+4,4);c.fillRect(b.cx-1,y-12,2,8);c.fillStyle='#ffd24a';c.beginPath();c.arc(b.cx,y-13,2.6,0,7);c.fill();bxDoor(c,b,{arch:1,w:14,h:17,col:'#1a3a5a',double:1});bxLabel(c,p,b,2,h*.34)},
 palazzo(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+6,w,h-6);const n=Math.max(3,Math.round(w/12));for(let i=0;i<n;i++){const ax=x+3+i*(w-6)/n,aw=(w-6)/n-3;c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.arc(ax+aw/2,y+h*.45,aw/2,Math.PI,0);c.fill();c.fillRect(ax,y+h*.45,aw,h*.45);c.fillStyle='#e8d8a8';c.fillRect(ax-1.6,y+h*.4,1.6,h*.5)}
  c.fillStyle='#e8d8a8';c.fillRect(x-2,y+4,w+4,5);c.fillStyle=p.r;c.fillRect(x-3,y-2,w+6,7);for(let xx=x+3;xx<x+w-3;xx+=11){c.fillStyle='#e8d8a8';c.fillRect(xx,y-9,3,8);c.fillStyle=p.r;c.beginPath();c.arc(xx+1.5,y-10,2.6,0,7);c.fill()}
  bxDoor(c,b,{arch:1,double:1,w:14,h:17,col:'#1a1a2a',lamp:1});bxLabel(c,p,b,6,h*.3)},
 bank(c,p,b){const{x,y,w,h}=b;c.fillStyle=bxS(p.c,1.1);c.fillRect(x,y+12,w,h-12);const n=Math.max(4,Math.round(w/10));for(let i=0;i<n;i++){const cx=x+3+i*(w-6)/(n-1);c.fillStyle='#e9e4d4';c.fillRect(cx-2,y+14,4,h-18);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(cx+1,y+14,1,h-18);c.fillStyle='#d6b44a';c.fillRect(cx-3,y+13,6,2);c.fillRect(cx-3,b.by-5,6,2)}
  c.fillStyle='#e9e4d4';c.fillRect(x-3,y+8,w+6,5);c.fillStyle=p.r||'#d6b44a';c.beginPath();c.moveTo(x-5,y+8);c.lineTo(b.cx,y-8);c.lineTo(x+w+5,y+8);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(b.cx,y-8);c.lineTo(b.cx-2,y-6);c.lineTo(x-5,y+8);c.lineTo(x-1,y+8);c.fill();c.fillStyle='#1a1a2a';c.beginPath();c.arc(b.cx,y+3,4,0,7);c.fill();c.fillStyle='#ffd24a';twText(c,'$',b.cx,y+3.4,5.4,'#ffd24a');
  bxDoor(c,b,{w:14,h:16,col:'#2a1a10',double:1});bxLabel(c,p,b,16,h*.5)},
 manor(c,p,b){const{x,y,w,h}=b;c.fillStyle=p.c;c.fillRect(x,y+10,w,h-10);c.fillStyle='rgba(0,0,0,.2)';for(let yy=y+14;yy<b.by;yy+=6)c.fillRect(x,yy,w,1);
  c.fillStyle=p.r;c.beginPath();c.moveTo(x-3,y+12);c.lineTo(x+8,y-6);c.lineTo(x+w-8,y-6);c.lineTo(x+w+3,y+12);c.fill();c.fillStyle='rgba(255,255,255,.14)';for(let r=0;r<3;r++)c.fillRect(x+6+r*2,y-3+r*5,w-12-r*4,1.4);
  bxChim(c,x+w-16,y-10,b,'#8a7a68');c.fillStyle='#e8dfc4';c.fillRect(b.cx-8,y-12,16,8);c.fillStyle=p.r;c.beginPath();c.moveTo(b.cx-10,y-12);c.lineTo(b.cx,y-22);c.lineTo(b.cx+10,y-12);c.fill();
  const n=Math.max(2,Math.round(w/22));for(let i=0;i<n;i++){const wx=x+(i+.5)*w/n-4.5;if(Math.abs(wx+4.5-b.dx)<10)continue;bxWin(c,wx,y+h*.4,9,11,b,{arch:1,shut:'#3a2a1a'})}
  twText(c,'🐎',x+8,b.by-5,9);bxDoor(c,b,{arch:1,w:13,h:16,lamp:1});bxLabel(c,p,b,0,h*.28)}};
/* which style each building gets: explicit by town and id, else a hash of the town's mix */
const BXMAP={
 town:{casino:'brick',tourney:'hall',lodge:'cabin',shop:'falsefront',home:'cottage',school:'school'},
 bay:{tower:'glass',diner:'diner',harbor:'dockhouse'},
 port:{terminal:'terminal',sdden:'warehouse',pub:'tavern',hilo:'lighthouse',tour:'customs'},
 fair:{cafe:'gingerbread',irish:'tudor',bigo:'theater',dens:'booth'},
 sov:{arena:'colosseum',lounge:'pavilion',studhall:'palazzo',limit:'bank',horse:'manor'}};
const BXMIX={town:['cabin','falsefront','cottage','brick'],bay:['glass','diner','dockhouse'],port:['warehouse','tavern','customs','terminal'],fair:['gingerbread','tudor','booth','theater'],sov:['palazzo','bank','manor']};
const _twB=twBuilding;
twBuilding=function(c,p,night){if(p.id==='board'||p.id==='hall'||p.id==='hotd'||!p.c)return _twB(c,p,night);
 const m=BXMAP[TW.sc]||{};let k=m[p.id];if(!k){const l=BXMIX[TW.sc];k=l?l[gHash(p.id.length,Math.round(p.x),3)%l.length]:null}
 const f=BXS[k];if(!f)return _twB(c,p,night);const b=bxBase(c,p,night);f(c,p,b);if(p.neon&&TW.sc==='bay')bxNeonEdge(c,p,b)};
function bxNeonEdge(c,p,b){c.save();c.globalAlpha=.5+.3*Math.sin(b.t*3+p.x);c.strokeStyle=p.neon;c.lineWidth=1.2;c.strokeRect(b.x-1,b.y-1,b.w+2,b.h+1);c.restore()}
