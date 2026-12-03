/* ---------- v78: Arcade free practice. Every wager game can be played for free (no stake, small capped XP) from the menu or the world. ---------- */
{const FREE_CAP=10,xpFor=w=>w?8:3;
 const slot=()=>{const d=zDay(),f=PROG.zfree&&PROG.zfree.d===d?PROG.zfree:(PROG.zfree={d,n:0});return f};
 const _s=zStake;zStake=function(id,b,sel){_s.apply(this,arguments);try{
   if(b.querySelector('[data-free]'))return;const f=slot(),left=FREE_CAP-f.n;
   const bt=zB(left>0?'Free practice · no stake':'Free practice (XP cap reached)',()=>zRound(id,b,0),0,'background:#ffffff1f;color:var(--cream);margin-top:4px');
   bt.dataset.free=1;b.append(bt);
   const n=document.createElement('small');n.style.cssText='display:block;max-width:380px;text-align:center;opacity:.8';n.textContent='Practice earns a little XP, never bankroll. '+Math.max(0,left)+' XP rounds left today.';b.append(n)}catch(e){}};
 const _r=zResult;zResult=function(id,b,stake,mult,msg){
   if(stake>0)return _r.apply(this,arguments);
   const f=slot(),win=mult>1,xp=f.n<FREE_CAP?xpFor(win):0;if(xp){f.n++;addXp(xp)}saveProg(true);
   if(ZG.stop){ZG.stop();ZG.stop=null}b.innerHTML='';
   const c=document.createElement('div');c.style.cssText='width:100%;max-width:380px;text-align:center;background:#0006;border:1px solid #f5ebd022;border-radius:16px;padding:22px 16px;animation:twpop .3s ease-out';
   c.innerHTML='<div style="font-size:54px">'+(win?'🏆':'👍')+'</div><div style="font-size:26px;font-weight:800;color:'+(win?'var(--gold)':'var(--cream)')+';margin:6px 0">'+(win?'Nice one!':'Good practice')+'</div><div style="font-size:14px;opacity:.85">'+(msg||'')+'</div><div style="font-size:13px;margin-top:8px;opacity:.8">'+(xp?'+'+xp+' XP':'XP cap reached for today')+' · practice</div>';
   b.append(c,zB('Play again',()=>zRound(id,b,0),1),zB('Back to stakes',()=>zStake(id,b,0),0,'background:#ffffff1f;color:var(--cream)'),zB('Done',zClose,0,'background:#ffffff1f;color:var(--cream)'))};
}
