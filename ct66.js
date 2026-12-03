/* ---------- v76: action buttons scale with the best play. The recommended button grows and glows, the others shrink (never below a tap-safe size). Display only. ---------- */
{const st=document.createElement('style');st.textContent=
 '#ctl button#fold,#ctl button#call,#ctl button#raise{transition:flex-grow .25s,font-size .25s,min-height .25s,box-shadow .25s,opacity .25s}'+
 '#ctl button.rec{flex-grow:3.4!important;min-height:58px;font-size:17px;box-shadow:0 0 0 2px #fff8,0 0 18px 2px #ffd25acc}'+
 '#ctl button.dim{flex-grow:.55!important;min-height:46px;font-size:12.5px;opacity:.82}';
 document.head.appendChild(st);
 const ids=['fold','call','raise'];let key='',pick='';
 const clear=()=>{ids.forEach(i=>{const b=$(i);b&&b.classList.remove('rec','dim')});pick='';key=''};
 const decide=()=>{try{
  const ctl=$('ctl'),me=P[ME];if(!ctl||!ctl.classList.contains('show')||!me||me.empty||me.fold||!me.hand||!me.hand.length||over||SPEC||!MP)return clear();
  const nO=Math.max(1,live().length-1),k=me.hand.map(c=>c.r*4+c.s).join()+'|'+board.map(c=>c.r*4+c.s).join()+'|'+nO+'|'+(curBet-me.bet)+'|'+potOf();
  if(k===key)return;key=k;const g=G_();
  const eq=g.st?equityStud(me):equity(me.hand,board,nO,0),need=Math.max(0,curBet-me.bet),pot=potOf(),odds=need/(pot+need||1),q=eq*(nO+1);
  let d;if(need>0)d=eq>odds+.15&&q>=1.2?'raise':eq>odds?'call':'fold';else d=q>=1.3?'raise':'call';
  pick=d;ids.forEach(i=>{const b=$(i);if(!b)return;b.classList.toggle('rec',i===d);b.classList.toggle('dim',i!==d)})}catch(e){}};
 setInterval(decide,350)}
