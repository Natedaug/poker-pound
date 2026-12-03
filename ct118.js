/* ---------- v118 (round 24): glitch catcher. Cousins can tap the toast to copy details; no network, no storage, tiny. ---------- */
(function(){
  var errs=[],shown=0,last=0;
  function fmt(e){try{return String(e&&(e.stack||e.message||e.reason||e)).slice(0,500)}catch(x){return '?'}}
  function info(){
    var b='';try{b=(document.querySelector('meta[name=pp-build]')||{}).content||''}catch(x){}
    return 'Poker Pound glitch report\n'+new Date().toISOString()+'\nUA: '+navigator.userAgent+'\nScreen: '+innerWidth+'x'+innerHeight+' dpr '+devicePixelRatio+
      '\nLate chunks: '+(window.PPL?('done='+PPL.done):'n/a')+'\nErrors:\n'+errs.slice(-5).join('\n---\n');
  }
  function toast(){
    var now=Date.now();if(shown>=3||now-last<20000)return;shown++;last=now;
    var d=document.createElement('button');d.type='button';
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:2147483000;min-height:48px;padding:10px 14px;border-radius:14px;border:1px solid #e3b23c88;background:#1b0f12ee;color:#f5ebd0;font:600 14px/1.3 system-ui,sans-serif;text-align:center';
    d.textContent='Something glitched. Tap to copy details for the developer.';
    d.onclick=function(){
      var t=info(),ok=function(){d.textContent='Copied. Paste it to the developer.';setTimeout(function(){d.remove()},2500)};
      try{navigator.clipboard.writeText(t).then(ok,function(){fb()})}catch(x){fb()}
      function fb(){try{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}catch(x){d.textContent='Could not copy. Screenshot this screen.'}}
    };
    document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(x){}},12000);
  }
  function rec(e){
    var m=fmt(e);
    if(/ResizeObserver|Script error\.?$|supabase|fonts\.googleapis|Failed to fetch|NetworkError|Load failed/i.test(m))return;
    errs.push(m);if(errs.length>20)errs.shift();toast();
  }
  addEventListener('error',function(e){rec(e.error||e.message)});
  addEventListener('unhandledrejection',function(e){rec(e.reason)});
  window.__ppGlitch={info:info,errs:errs};
})();
/* ---------- v118b (round 24): the deal/flip animation is strictly one-shot. After it has played, the class is removed so no style recalc,
   ancestor display toggle or Safari quirk can ever replay it ("cards keep dealing over and over"). Timeout fallback when animationend never fires. ---------- */
(function(){
  function done(el,cls){try{el.classList.remove(cls);el.style.removeProperty('--d')}catch(e){}}
  function arm(el,name){
    if(el._ppOne)return;el._ppOne=1;
    var d=0;try{var cs=getComputedStyle(el);d=(parseFloat(cs.animationDuration)||0.4)*1000+(parseFloat(cs.animationDelay)||0)}catch(e){d=900}
    setTimeout(function(){done(el,name)},Math.min(3000,d+250));
  }
  document.addEventListener('animationstart',function(e){var n=e.animationName;if(n==='deal'||n==='flip')arm(e.target,n)},true);
  document.addEventListener('animationend',function(e){var n=e.animationName;if(n==='deal'||n==='flip')done(e.target,n)},true);
  document.addEventListener('animationcancel',function(e){var n=e.animationName;if(n==='deal'||n==='flip')done(e.target,n)},true);
})();
