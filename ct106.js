/* ---------- v106: native-app style updates. An installed home-screen icon never "navigates", so it would keep an old version for days. The page now asks the service worker to check for a new build on launch, whenever the app comes back to the foreground, when the connection returns, and every 15 minutes. When a new build has taken over, the page reloads itself at a safe moment (main menu or app in the background); if the player is mid-hand it waits and shows a small "Update ready" chip instead. ---------- */
(function(){
 try{
  if(!('serviceWorker' in navigator))return;
  let reg=null,hadCtl=!!navigator.serviceWorker.controller,pend=0,chip=null,lastUp=0,reloading=0;
  const menuOn=()=>{try{const m=document.getElementById('menu');return !!m&&getComputedStyle(m).display!=='none'}catch(e){return false}};
  const reload=()=>{if(reloading)return;reloading=1;try{location.reload()}catch(e){}};
  const showChip=()=>{
   if(chip||!document.body)return;
   chip=document.createElement('button');chip.id='updchip';chip.type='button';chip.textContent='✨ Update ready · tap to refresh';
   chip.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top));z-index:99999;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#ffd45a;color:#2a1a00;font:800 14px system-ui;box-shadow:0 4px 18px #0006';
   chip.onclick=reload;document.body.appendChild(chip);
  };
  const apply=()=>{
   if(!pend||reloading)return;
   if(document.hidden||menuOn()){reload();return}
   showChip();                                   // mid-hand: never interrupt; offer a one-tap refresh and keep watching
  };
  const check=(force)=>{
   const n=Date.now();if(!force&&n-lastUp<60000)return;lastUp=n;
   try{if(reg)reg.update().catch(()=>{});else navigator.serviceWorker.getRegistration().then(r=>{reg=r;if(r)r.update().catch(()=>{})})}catch(e){}
  };
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadCtl){hadCtl=true;return}pend=1;apply()});   // first install is not an update
  navigator.serviceWorker.ready.then(r=>{reg=r;check(true)}).catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){check(false);apply()}else apply()});
  addEventListener('online',()=>check(true));
  addEventListener('focus',()=>check(false));
  setInterval(()=>{check(true);apply()},15*60*1000);
  setInterval(()=>{if(pend&&!reloading)apply()},4000);   // pick up the main menu as soon as the hand is over
  window.PPUPD={check:()=>check(true),pending:()=>!!pend};
 }catch(e){}
})();
