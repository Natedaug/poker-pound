/* ---------- v66: Tournaments up front — a featured card at the top of the menu ---------- */
{const st=document.createElement('style');st.textContent=
 '#tourhub{flex:0 0 auto;position:relative;overflow:hidden;text-align:left;border-radius:20px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;background:linear-gradient(135deg,#5a3a0c 0,#2c1f12 60%,#1a1410 100%);border:1px solid #ffc83acc;box-shadow:0 12px 28px -10px #000c,0 0 0 1px #ffc83a33,inset 0 1px 0 #ffffff22}'+
 '#tourhub b{font-size:19px;color:#ffd978}#tourhub small{font-size:13px;line-height:1.4;opacity:.9}'+
 '#tourhub .thr{display:flex;gap:8px;flex-wrap:wrap}#tourhub .thr button{flex:1 1 140px;min-height:46px;border-radius:12px;font-weight:800;font-size:15px}'+
 '#tourhub .thp{background:linear-gradient(#ffd25a,#e0a21a);color:#2a1a00;border:0}#tourhub .thg{background:#ffffff14;color:#fff;border:1px solid #ffffff33}'+
 '#tourhub .thb{position:absolute;top:10px;right:12px;font-size:11px;font-weight:800;letter-spacing:.08em;background:#e23b3b;color:#fff;border-radius:999px;padding:3px 8px}';
 document.head.appendChild(st);
 const mk=()=>{if($('tourhub'))return true;const a=$('hero')||document.querySelector('#menu .townrow');if(!a)return false;
  const h=document.createElement('div');h.id='tourhub';
  h.innerHTML='<span class="thb">FREE ENTRY</span><b>🏆 Tournaments</b><small>Everyone starts with the same chips. Last player standing wins. This week’s free Showdown pays up to $50,000.</small><div class="thr"><button class="thp" id="thwk">▶ Weekly Showdown</button><button class="thg" id="thsg">Sit &amp; Go · 6 seats</button></div>';
  a.before(h);
  $('thwk').onclick=()=>{if(MP)return;try{wkPlay()}catch(e){toast('Tournament not ready yet')}};
  $('thsg').onclick=async()=>{if(MP)return;$('tour').checked=true;$('err').textContent='';try{await createTable('holdem',6)}finally{$('tour').checked=false}};
  return true};
 let n=0;const iv=setInterval(()=>{if(mk()||++n>40)clearInterval(iv)},400)}
