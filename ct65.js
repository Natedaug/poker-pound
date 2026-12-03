/* ---------- v75: draw odds. When you hold a flush or straight draw, a badge shows outs, the chance to hit and the pot-odds price. Display only. ---------- */
{const st=document.createElement('style');st.textContent='#drawodds{position:absolute;transform:translateX(-50%);z-index:30;pointer-events:none;background:#0b2a1ee6;border:1.5px solid #ffd25a;border-radius:12px;padding:5px 10px;font-size:12.5px;font-weight:800;color:#fff;text-align:center;line-height:1.25;white-space:nowrap;box-shadow:0 6px 14px #0007;display:none}#drawodds small{display:block;font-weight:700;opacity:.85;font-size:11px}#drawodds.ok{border-color:#5fe08a}#drawodds b{color:#ffd25a}';
 document.head.appendChild(st);
 const el=document.createElement('div');el.id='drawodds';
 const C=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};
 const calc=()=>{try{
  const me=P[ME],g=G_();if(MP==null||over||!me||me.empty||me.fold||!me.hand||me.hand.length!==2||g.st||g.om||board.length<3||board.length>4||SPEC)return null;
  const cur=hiLo(me.hand,board),cc=cat(cur.hi),nm=hname(cc);if(/^(Straight|Flush|Full|Four)/i.test(nm))return null;
  const seen=new Set(me.hand.concat(board).map(c=>c.r*4+c.s));let fl=0,sr=0,both=0;
  for(let s=0;s<4;s++)for(let r=2;r<=14;r++){if(seen.has(r*4+s))continue;const n2=hname(cat(hiLo(me.hand,board.concat([{r,s}])).hi));const f=/^(Flush|Straight Flush)/.test(n2),t=/^Straight$/.test(n2);if(f)fl++;else if(t)sr++}
  const o=fl+sr;if(!o)return null;
  let label=fl&&sr?'Combo draw':fl?'Flush draw':sr>=8?'Open-ended straight draw':'Gutshot straight draw';
  const n=52-2-board.length,pHit=board.length===3?1-C(n-o,2)/C(n,2):o/n;
  const need=Math.max(0,curBet-me.bet),pot=potOf(),price=need?need/(pot+need):0;
  return{label,o,pHit,price,street:board.length===3?'by the river':'on the river card',need}}catch(e){return null}};
 window.__drawCalc=calc;let last='';const tick=()=>{try{const host=$('bets');if(!host)return;if(!el.parentNode)host.append(el);const d=calc();if(!d){el.style.display='none';last='';return}
  const sp=SP[0]||[50,80];el.style.left=sp[0]+'%';el.style.top=(sp[1]-19)+'%';
  const pct=Math.round(d.pHit*100),pr=Math.round(d.price*100),ok=d.need&&d.pHit>=d.price;
  const html='🎯 '+d.label+' · <b>'+d.o+' outs</b> · <b>'+pct+'%</b> '+d.street+(d.need?'<small>Price: need '+pr+'% to call'+(ok?' ✓ worth a look':' · pot odds say careful')+'</small>':'<small>Free card? Take it.</small>');
  if(html!==last){el.innerHTML=html;last=html}el.classList.toggle('ok',!!ok);el.style.display='block'}catch(e){}};
 setInterval(tick,600)}
