/* ---------- v50: 2.5D Poker Town (extruded roofs and sides, long sun shadows, depth haze, shadowed characters) ---------- */
const TW25={on:true};
function tw25Sun(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;const k=Math.max(-1,Math.min(1,(h-12.5)/6.5));return{h,sl:k*30,len:.3+.95*Math.pow(Math.abs(k),1.4),vis:h>6.2&&h<19.4?Math.min(1,Math.min(h-6.2,19.4-h)/1.5):0}}
function tw25Pre(c,t,night){if(!TW25.on||(typeof TWX!=='undefined'&&TWX.on===false))return;if(typeof TW_POI==='undefined')return;
 const sun=tw25Sun(),day=Math.max(0,1-night*1.6)*sun.vis;
 /* long shadows */
 if(day>.02){const vx0=-TW.ox/TW.S-60,vx1=(TW.W-TW.ox)/TW.S+60,vy0=-TW.oy/TW.S-80,vy1=(TW.H-TW.oy)/TW.S+80;
  TW_POI.forEach(p=>{if(p.w<1||p.h<1)return;const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT,by=y+h;if(x>vx1||x+w<vx0||by<vy0||y>vy1)return;
   const sd=Math.min(46,h*.42*sun.len+4),sl=sun.sl*Math.min(1.1,.5+h/90);
   const g=c.createLinearGradient(0,by,0,by+sd);g.addColorStop(0,'rgba(10,8,30,'+.42*day+')');g.addColorStop(1,'rgba(10,8,30,0)');c.fillStyle=g;
   c.beginPath();c.moveTo(x,by);c.lineTo(x+w,by);c.lineTo(x+w+sl,by+sd);c.lineTo(x+sl,by+sd);c.closePath();c.fill();
   if(Math.abs(sl)>6){const sx=sl>0?x+w:x,dir=sl>0?1:-1,L=Math.min(Math.abs(sl)*1.2,34)*dir;const g2=c.createLinearGradient(sx,0,sx+L,0);g2.addColorStop(0,'rgba(10,8,30,'+.24*day+')');g2.addColorStop(1,'rgba(10,8,30,0)');c.fillStyle=g2;c.beginPath();c.moveTo(sx,by-h*.55);c.lineTo(sx+L,by-h*.55+sd*.6);c.lineTo(sx+L,by+sd);c.lineTo(sx,by);c.closePath();c.fill()}})
  c.fillStyle='rgba(10,8,30,'+.2*day+')';TW_TREES.forEach(tr=>{const x=tr[0]*TT+8,y=tr[1]*TT+14;if(x<vx0||x>vx1||y<vy0||y>vy1)return;const L=11*sun.len+4;c.beginPath();c.moveTo(x-5,y);c.lineTo(x+5,y);c.lineTo(x+5+sun.sl*.5,y+L*.55);c.lineTo(x-5+sun.sl*.5,y+L*.55);c.closePath();c.fill()})}
 /* extruded roof and side faces (drawn behind the facades) */
 const vx0=-TW.ox/TW.S-60,vx1=(TW.W-TW.ox)/TW.S+60,vy0=-TW.oy/TW.S-80,vy1=(TW.H-TW.oy)/TW.S+80;const dk=1-night*.45;
 TW_POI.forEach(p=>{if(p.w<2||p.h<2||p.draw&&!p.c)return;const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;if(x>vx1||x+w<vx0||y+h<vy0||y>vy1)return;
  const ex=Math.max(5,Math.min(16,w*.14)),ey=ex*.75;const roof=p.r||p.c||'#8a6a4a',wall=p.c||'#6a5a4a';
  c.fillStyle=bxShade(roof,1.22*dk>1?1.22:dk*1.1);c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w+ex,y-ey);c.lineTo(x+ex,y-ey);c.closePath();c.fill();
  c.fillStyle=bxShade(wall,.55*dk);c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+ex,y-ey);c.lineTo(x+w+ex,y+h-ey);c.lineTo(x+w,y+h);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,'+.12*day+')';c.fillRect(x+ex,y-ey,w,1)})}
/* characters get a sun-cast shadow */
{const _tc=twChar;twChar=function(c,o,e,name,t,mv){try{if(TW25.on){const s=tw25Sun(),n=typeof twNight==='function'?twNight():0,day=Math.max(0,1-n*1.6)*s.vis;if(day>.02){const x=o.x*TT,y=o.y*TT;c.fillStyle='rgba(10,8,30,'+.26*day+')';c.beginPath();c.ellipse(x+s.sl*.35,y+2+s.len*2,6+s.len*3+Math.abs(s.sl)*.15,2.6,0,0,7);c.fill()}}}catch(er){}return _tc.apply(this,arguments)}}
/* depth haze toward the top of the screen */
function tw25Fx(c,t,night){if(!TW25.on||(typeof TWX!=='undefined'&&TWX.on===false))return;const d=TW.dpr||1;c.save();c.setTransform(d,0,0,d,0,0);const g=c.createLinearGradient(0,0,0,TW.H*.55);
 if(night>.25){g.addColorStop(0,'rgba(60,40,120,'+.2*night+')');g.addColorStop(1,'rgba(60,40,120,0)')}else{g.addColorStop(0,'rgba(190,205,230,.17)');g.addColorStop(1,'rgba(190,205,230,0)')}
 c.fillStyle=g;c.fillRect(0,0,TW.W,TW.H*.55);c.restore()}
{const _p=twPre;twPre=function(c,t,n){try{tw25Pre(c,t,n)}catch(e){}return _p.apply(this,arguments)}}
{const _f=twFx;twFx=function(c,t,n){const r=_f.apply(this,arguments);try{tw25Fx(c,t,n)}catch(e){}return r}}
{const b=document.createElement('button');b.id='labb';b.textContent='🧪 3D Lab (experimental)';(($('fxb')||$('tutb'))).before(b);b.onclick=()=>{location.href='lab3d/'}}
