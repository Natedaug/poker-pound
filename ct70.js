/* ---------- v80: Arcade polish layer. Wraps every game's result with win streaks, a personal best, haptics and a Pip/Pop line, and shows records in the Arcade list.
   Game-specific code stays in ZGF; this layer is game-agnostic (keyed by game id). ---------- */
{const QW={darts:['Bullseye energy.','That arm has an agenda.'],shell:['Eyes like a hawk.','Sharp. Suspiciously sharp.'],bell:['Ring-a-ding!','The bell felt that.'],tower:['Stacked and cashed.','Tall order, taller win.'],arm:['Forearms of the people.','Pete is rubbing his wrist.'],shuffle:['Slid it right in.','Smooth as the dock.']};
 const QL={darts:['The wall moved. Honest.','Wire says no.'],shell:['It was under the other one.','They are fast hands.'],bell:['So close to the top.','The bell is a snob.'],tower:['Gravity wins most rounds.','Greed has a weight limit.'],arm:['Brace earlier next time.','Pete is humming.'],shuffle:['Cheating gulls, I tell you.','Too much dock in that shot.']};
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const _r=zResult;zResult=function(id,b,stake,mult,msg){
  _r.apply(this,arguments);
  try{const z=Z(),s=(z.g=z.g||{})[id]||(z.g[id]={p:0,w:0}),win=mult>1;
   s.cur=win?(s.cur||0)+1:0;s.best=Math.max(s.best||0,s.cur);
   if(win&&navigator.vibrate)navigator.vibrate([30,40,30]);else if(navigator.vibrate)navigator.vibrate(18);
   const card=b.firstElementChild;if(!card)return;
   const line=document.createElement('div');line.style.cssText='margin-top:10px;font-size:13px;opacity:.9;line-height:1.4';
   const who=win?'Pip':'Pop',q=pick((win?QW:QL)[id]||(win?['Nicely done.']:['Next one.']));
   line.innerHTML=(s.cur>1?'<div style="color:var(--gold);font-weight:800">🔥 '+s.cur+' wins in a row</div>':'')+'<div><b>'+who+':</b> '+q+'</div><div style="opacity:.7;font-size:12px;margin-top:2px">Record '+s.w+' won · '+s.p+' played · best streak '+s.best+'</div>';
   card.append(line);saveProg(true)}catch(e){}};
 const _a=zArcade;zArcade=function(){_a.apply(this,arguments);try{const o=$('zgov');if(!o)return;o.querySelectorAll('.twnote p').forEach(p=>{if(/won · \d+ played/.test(p.textContent)){const id=Object.keys(ZGAMES).find(k=>p.parentNode.textContent.indexOf(ZGAMES[k].n)>=0),s=id&&Z().g&&Z().g[id];if(s&&s.best>1)p.textContent+=' · best streak '+s.best}})}catch(e){}};
}
