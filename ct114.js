/* ---------- v112 (round 20, townfix): game-page half of the town HUD diet. In the 3D town the screen shows Menu, the minimap, ONE goal chip and the bike button; everything else lives in the lab's
   Town Journal (lab-src/t3/ui/journal.js). body.in3d is set by ct111. The Journal asks for the old buttons through {t:'jact',k} and the tab bar comes back when you leave the town. ---------- */
(function(){
 const st=document.createElement('style');st.textContent='body.in3d #twtop>button:not(#twmenu),body.in3d #zbk,body.in3d #zchips,body.in3d #pphb,body.in3d #tabbar{display:none!important}';document.head.appendChild(st);
 const B={reg:'twreg',story:'twstory',map:'twmap',music:'twmus',mode:'tw3b',settings:'twgear',help:'pphb',signin:'zbk',daily:'zdaily'};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='jact')return;
  try{if(d.k==='brief')ST.openBrief();else if(d.k==='info')TW3.fr.contentWindow.postMessage({pp3d:1,t:'jinfo',guest:!ACC},'*');else{const b=document.getElementById(B[d.k]);if(b)b.click()}}catch(x){}})})();
