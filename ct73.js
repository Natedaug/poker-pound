/* ---------- v86: Hand of the Day polish. Equity meter vs price, Pip/Pop reaction, 7-day dots, and unlimited practice hands (small XP, capped). ---------- */
(()=>{
 const log=()=>{PROG.hotdLog=PROG.hotdLog||{};return PROG.hotdLog};
 const days=()=>{const a=[];for(let i=6;i>=0;i--)a.push(new Date(Date.now()-i*864e5).toISOString().slice(0,10));return a};
 const _dc=drawHotdCard;drawHotdCard=function(){_dc.apply(this,arguments);try{const e=$('hds');if(!e)return;let r=document.getElementById('hdDots');if(!r){r=document.createElement('div');r.id='hdDots';r.style.cssText='margin-top:4px;font-size:13px;letter-spacing:2px';e.parentNode.append(r)}
  const L=log(),h=PROG.hotd;if(h&&h.d)L[h.d]=h.ok?1:0;r.textContent=days().map(d=>L[d]===1?'🟢':L[d]===0?'🔴':'⚪').join(' ')}catch(x){}};
 const quip=(ok,ans)=>ok?(ans==='fold'?['Pop: Folding takes nerve. Respect.','Pip: Saved chips are won chips!']:['Pip: Nailed it! That was a pro read.','Pop: The maths agrees with you.'])[Math.random()<.5?0:1]:['Pop: Close, but the price said otherwise.','Pip: Everyone misses one. Try a practice hand!'][Math.random()<.5?0:1];
 const meter=(e,odds)=>{const p=Math.round(e*100),n=Math.round(odds*100);return `<div style="margin:10px 0 4px;font-size:12px;opacity:.85">Your chance to win vs what the price needs</div><div style="position:relative;height:14px;border-radius:8px;background:#ffffff18;overflow:hidden"><div style="width:${p}%;height:100%;background:linear-gradient(90deg,#2f8f4a,#7bd36a)"></div><div style="position:absolute;left:${n}%;top:-2px;width:3px;height:18px;background:#e8b53a"></div></div><div style="display:flex;justify-content:space-between;font-size:12px;margin-top:3px"><span>You ${p}%</span><span style="color:#e8b53a">Needed ${n}%</span></div>`};
 const _hs=hotdShow;hotdShow=function(a,ok,review){_hs.apply(this,arguments);try{const r=$('hdres');let x=document.getElementById('hdx');if(!x){x=document.createElement('div');x.id='hdx';r.after(x)}
  x.innerHTML=meter(HD.e,HD.odds)+`<div style="margin:8px 0;font-size:13px">${quip(ok,HD.ans)}</div><button id="hdprac" style="width:100%;padding:11px;border-radius:12px;border:0;background:#e8b53a;color:#2b1d05;font-weight:700">🎲 Practice another hand</button>`;
  document.getElementById('hdprac').onclick=practice}catch(e){}};
 let pn=0;
 function practice(){const t=today();pn++;const P=PROG.hotdp=(PROG.hotdp&&PROG.hotdp.d===t)?PROG.hotdp:{d:t,n:0,xp:0};
  const sc=hotdScenario(t+'#'+(P.n+pn));if(!sc){toast('No practice hand right now');return}HD=sc;HD.prac=1;
  $('hdinfo').textContent='Practice hand · Hold’em, heads-up. The pot is '+HD.pot+' and your opponent bets '+HD.bet+'.';
  $('hdboard').innerHTML=HD.board.map(c=>cardH(c)).join('');$('hdhole').innerHTML=HD.hole.map(c=>cardH(c)).join('');
  $('hdcall').textContent='Call '+HD.bet;$('hdq').textContent='What do you do?';$('hdres').textContent='';const x=document.getElementById('hdx');if(x)x.innerHTML='';$('hdshare').style.display='none';$('hdbtns').style.display='flex'}
 $('hdbtns').addEventListener('click',e=>{if(!HD||!HD.prac)return;const b=e.target.closest('button');if(!b)return;e.stopImmediatePropagation();
  const ok=b.dataset.a===HD.ans,t=today(),P=PROG.hotdp=(PROG.hotdp&&PROG.hotdp.d===t)?PROG.hotdp:{d:t,n:0,xp:0};P.n++;let g=0;if(ok&&P.xp<30){g=3;P.xp+=3;addXp(3)}saveProg(true);
  $('hdbtns').style.display='none';const pct=Math.round(HD.e*100),need=Math.round(HD.odds*100);
  $('hdq').textContent=(ok?'✅ Correct! ':'❌ Not quite. ')+'The best play was to '+HD.ans.toUpperCase()+'.';
  $('hdres').textContent='You had about '+pct+'% to win; the call needs '+need+'%.'+(g?' +3 XP (practice).':P.xp>=30?' Practice XP is maxed for today.':'');
  const x=document.getElementById('hdx')||(()=>{const d=document.createElement('div');d.id='hdx';$('hdres').after(d);return d})();
  x.innerHTML=meter(HD.e,HD.odds)+`<div style="margin:8px 0;font-size:13px">${quip(ok,HD.ans)}</div><button id="hdprac" style="width:100%;padding:11px;border-radius:12px;border:0;background:#e8b53a;color:#2b1d05;font-weight:700">🎲 Another one</button>`;document.getElementById('hdprac').onclick=practice},true);
 try{drawHotdCard()}catch(e){}
})();
