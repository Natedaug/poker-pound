/* ===== v28: hand review after a big loss (odds vs result, in plain words) ===== */
{const st=document.createElement('style');st.textContent=`.rvcard{max-height:72vh;overflow:auto;-webkit-overflow-scrolling:touch}.rvcard .rvh{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:15px}.rvcard #rvx{position:sticky;bottom:0}.rvcard .rvl{font-size:14px;line-height:1.4;padding:7px 9px;background:#0007;border-radius:9px;text-align:left}.rvcard .rvl small{display:block;opacity:.7;margin-bottom:2px}.rvcard .rvt{font-size:14px;line-height:1.45;padding:8px 10px;border-radius:9px;background:#1d3b78aa}.rvbtn{padding:11px;font-size:14px;margin-bottom:6px;width:100%}`;document.head.append(st)}
let RVS=[],rvG=-1,LASTREV=null,rvShownG=-99;
{const _a=act;act=function(i,t,to,auto){try{const g=G_();if(i===ME&&!SPEC&&!over&&!auto&&P[ME]&&P[ME].hand&&P[ME].hand.length===2&&!g.st&&!g.dr&&!g.om&&!g.pa&&!g.ir&&g.hc===2){if(rvG!==G){rvG=G;RVS=[]}const me=P[ME];RVS.push({bd:board.slice(),hole:me.hand.slice(),t,call:Math.max(0,Math.min(curBet-me.bet,me.chips)),pot:P.reduce((s,p)=>s+(p.tot||0),0),opp:P.filter((q,k)=>k!==ME&&!q.fold&&!q.empty).length})}}catch(e){}return _a.apply(this,arguments)}}
const rvPc=x=>Math.round(x*100)+'%',rvSt=n=>n===0?'Pre-flop':n===3?'Flop':n===4?'Turn':'River';
function rvJudge(r){const eq=equity(r.hole,r.bd,Math.max(1,r.opp),r.t==='raise'?1:0,null,400),need=r.call>0?r.call/(r.pot+r.call):0,s=rvSt(r.bd.length);
 let ic,v,bad=0;
 if(r.t==='fold'){if(r.call<=0)return null;if(eq>need+.12){ic='⚠️';bad=1;v='Folded with about '+rvPc(eq)+' to win when you only needed '+rvPc(need)+'. That fold was a bit tight.'}else{ic='✅';v='Good fold: you needed '+rvPc(need)+' and had about '+rvPc(eq)+'.'}}
 else if(r.t==='call'&&r.call>0){if(eq<need-.05){ic='❌';bad=2;v='Called $'+r.call+' needing '+rvPc(need)+' but had about '+rvPc(eq)+'. The odds said fold.'}else{ic='✅';v='Fair call: you needed '+rvPc(need)+' and had about '+rvPc(eq)+'.'}}
 else if(r.t==='raise'){if(eq>=.55){ic='✅';v='Strong bet, about '+rvPc(eq)+' to win. Good value.'}else if(eq<.33){ic='⚠️';bad=1;v='A raise with only about '+rvPc(eq)+'. That is a bluff, and it only works if they fold.'}else{ic='➖';v='A marginal raise at about '+rvPc(eq)+'.'}}
 else return null;
 return {s,ic,v,bad,t:r.t}}
function rvBuild(L){const me=P[ME],d=document.createElement('div');
 const cards=L.hole.map(ct).join(' '),bd=L.board.length?L.board.map(ct).join(' '):'no board';
 let h='<div class="t">🔍 Hand review · −$'+L.loss.toLocaleString('en-GB')+'</div><div class="rvh"><span>You: <b>'+cards+'</b></span><span>Board: <b>'+bd+'</b></span></div>';
 if(L.beat)h+='<div class="rvl"><small>What beat you</small>'+L.beat+'</div>';
 const all=L.rs.map(rvJudge).filter(Boolean),js=all.map((j,i)=>({j,i})).sort((x,y)=>y.j.bad-x.j.bad||x.i-y.i).slice(0,4).sort((x,y)=>x.i-y.i).map(o=>o.j);
 if(js.length)js.forEach(j=>{h+='<div class="rvl"><small>'+j.s+' · you '+j.t+'</small>'+j.ic+' '+j.v+'</div>'});
 else h+='<div class="rvl">No close decisions to grade here: you were mostly checking or folding for free.</div>';
 const worst=js.slice().sort((a,b)=>b.bad-a.bad)[0];
 h+='<div class="rvt">'+(worst&&worst.bad?'<b>Takeaway:</b> '+(worst.bad===2?'before calling, compare the price to your chance. If the pot odds are worse than your equity, fold and save the chips.':'try to match your aggression to your real chance of winning.'):'<b>Takeaway:</b> your decisions were sound. The cards just landed the other way. That is poker.')+'</div><small style="opacity:.6;text-align:left">Estimates against typical hands, not a guarantee.</small><div class="r"><button id="rvx">Close</button></div>';
 return h}
function rvOpen(){if(!LASTREV)return;cmShowCard(rvBuild(LASTREV));cmCard.classList.add('rvcard');$('rvx').onclick=()=>{cmHide();cmCard.classList.remove('rvcard')}}
{const _h=handDone;handDone=function(){const g0=doneG;_h.apply(this,arguments);try{const me=P[ME];if(SPEC||!me||me.empty||!WIN||!me.hand||me.hand.length!==2||g0===G||rvG!==G||!RVS.length)return;
  if(WIN.w.some(x=>x.i===ME))return;const loss=Math.round(handStart-me.chips);if(loss<=0)return;
  const w0=WIN.w[0],sh=LH&&LH.shown?LH.shown.find(p=>w0&&P[w0.i]&&p.n===P[w0.i].n):null;
  LASTREV={G,loss,rs:RVS.slice(),hole:me.hand.slice(),board:board.slice(),beat:w0&&P[w0.i]?(P[w0.i].n+(w0.s&&w0.s!=='Everyone else folded'?' won with '+w0.s:' took it after you folded')+(sh?' ('+sh.hand.map(ct).join(' ')+')':'')):''};
  if(loss>=Math.max(8*BB,.25*handStart)&&G-rvShownG>=4&&TIPS_ON!==false&&cmCard.style.display!=='flex'){rvShownG=G;const gg=G;
   setTimeout(()=>{if(G!==gg||cmCard.style.display==='flex')return;cmShowCard('<div class="t">That one stung</div><div class="m">You lost <b>$'+loss.toLocaleString('en-GB')+'</b>. Want a quick look at whether it was the cards or the play?</div><div class="r"><button class="g" id="rvno">Skip</button><button id="rvyes">Review it</button></div>',10000);$('rvno').onclick=cmHide;$('rvyes').onclick=rvOpen},2600)}}catch(e){}}}
{const _r=render;let lg=-1;render=function(){_r.apply(this,arguments);try{if(G!==lg){lg=G;if($('rvyes'))cmHide()}}catch(e){}}}
{const _d=drawHist;drawHist=function(){_d.apply(this,arguments);try{if(!LASTREV)return;const l=$('hlist'),b=document.createElement('button');b.className='rvbtn';b.textContent='🔍 Review my last loss (−$'+LASTREV.loss.toLocaleString('en-GB')+')';b.onclick=()=>{$('hpanel').style.display='none';rvOpen()};l.prepend(b)}catch(e){}}}
