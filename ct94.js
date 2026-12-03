/* ---------- v103: bikes. The 3D town reports combos, Ribbon Run medals and cosmetic unlocks; the game applies XP (capped) and keeps PROG.bike. XP and cosmetics only, never bankroll. ---------- */
addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='bike')return;
 try{const b=PROG.bike=Object.assign({combos:0,best:0,medals:{},un:[],day:'',dxp:0},PROG.bike||{}),today=new Date().toISOString().slice(0,10);if(b.day!==today){b.day=today;b.dxp=0}
  const give=n=>{n=Math.max(0,Math.min(n,Math.max(0,90-b.dxp)));if(n){b.dxp+=n;addXp(n)}return n};
  if(d.k==='hello'){if(e.source)e.source.postMessage({t:'bikeinit',un:b.un,medals:b.medals,best:b.best},'*');return}
  if(d.k==='combo'){const pts=Math.max(0,Math.min(20000,+d.pts||0));b.combos++;if(pts>b.best)b.best=pts;const n=give(Math.max(1,Math.min(12,Math.round(pts/150))));saveProg();toast('🚲 Combo '+pts+(n?' · +'+n+' XP':''))}
  else if(d.k==='trial'){const m=Math.max(0,Math.min(3,d.medal|0)),sc=String(d.sc||'town').slice(0,12),prev=b.medals[sc]||0,R=[0,12,25,45];let n=0;if(m>prev){n=R[m]-R[prev];b.medals[sc]=m}else if(d.pb)n=3;n=give(n);saveProg();if(n)toast('🏁 Ribbon Run · +'+n+' XP')}
  else if(d.k==='unlock'){const id=String(d.id||'').slice(0,16);if(id&&b.un.indexOf(id)<0){b.un.push(id);saveProg()}}
 }catch(x){}});
