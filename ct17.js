/* ===== v17: foosball — double tap = power hit, fast flick = harder, quicker recovery ===== */
FB.ls=0;FB.fl=0;
fbSwing=function(pw){const s=FB.s;if(!s||s.over||FB.paused||s.pause>.4)return;const now=performance.now();
 if(pw===1.35&&now-FB.fl<450)return;
 const dbl=now-FB.ls<300&&pw<1.2;let ok=0;
 for(const r of s.rods)if(r.own&&(r.sw<=.3||(dbl&&r.sw<.9))){r.sw=1;r.pw=pw*(dbl?1.3:1);r.kick={};ok=1}
 if(ok){FB.ls=now;fbBeep(pw>1.2||dbl?340:240,.07,'triangle',.04);if(dbl||pw>1.2){s.shake=Math.max(s.shake||0,.05)}}};
{const _fo=foosOpen;let wired=0;foosOpen=function(){_fo.apply(this,arguments);if(wired)return;const cv=$('fzc');if(!cv)return;wired=1;let d=null;
 const pt=e=>{const r=cv.getBoundingClientRect();return{y:(e.clientY-r.top)/r.height*FB.H,x:(e.clientX-r.left)/r.width*FB.W,v:FB.land?0:1}};
 cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;d={y:e.clientY,t:performance.now(),f:0}},true);
 cv.addEventListener('pointermove',e=>{if(!d||d.f||e.pointerType==='mouse')return;const dt=Math.max(1,performance.now()-d.t),dy=d.y-e.clientY,dx=Math.abs(e.clientX-(d.x0||(d.x0=e.clientX)));
  const dist=FB.land?0:dy,sp=dist/dt;if(dist>14&&sp>.3&&dist>dx*.6){d.f=1;FB.fl=performance.now();const pw=Math.min(1.8,1.2+sp*.55);fbSwing(pw)}},true)}}
