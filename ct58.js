/* ---------- v64: Town performance — no blur or looping animation over the live 3D view ---------- */
{const st=document.createElement('style');st.id='twperf';st.textContent=
 'body.twon *,body.twon *::before,body.twon *::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'+
 'body.twon #twmenu,body.twon #twreg,body.twon #twstory,body.twon #twmap,body.twon #twmus,body.twon #tw3b,body.twon #twgear{background:rgba(12,14,22,.82)!important}'+
 'body.twon #pphb{box-shadow:0 2px 10px rgba(0,0,0,.45)!important}';
 document.head.appendChild(st);
 const held=new Set(),hold=()=>{if(!document.body.classList.contains('twon'))return;try{document.getAnimations().forEach(a=>{if(a.playState==='running'&&a.effect&&a.effect.getComputedTiming().iterations===Infinity){a.pause();held.add(a)}})}catch(e){}};
 let _iv=0;const _ot=openTown,_ht=hideTown;
 openTown=function(){document.body.classList.add('twon');hold();clearInterval(_iv);_iv=setInterval(hold,700);return _ot.apply(this,arguments)};
 hideTown=function(){document.body.classList.remove('twon');clearInterval(_iv);held.forEach(a=>{try{a.play()}catch(e){}});held.clear();return _ht.apply(this,arguments)}}
