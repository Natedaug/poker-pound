/* ---------- v74: "Discover" strip on the menu: every feature in one swipeable row, with NEW badges until tried ---------- */
{const st=document.createElement('style');st.textContent=
 '#disco{flex:0 0 auto;display:flex;flex-direction:column;gap:8px}#disco h3{margin:0;font-size:13px;letter-spacing:.1em;text-transform:uppercase;opacity:.75;text-align:left;padding:0 4px}'+
 '#disco .row{display:flex;gap:10px;overflow-x:auto;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;padding:2px 2px 8px;scrollbar-width:none}#disco .row::-webkit-scrollbar{display:none}'+
 '#disco button{flex:0 0 132px;scroll-snap-align:start;position:relative;min-height:92px;border-radius:16px;border:1px solid #ffffff2e;background:linear-gradient(160deg,#ffffff18,#ffffff08);color:#fff;text-align:left;padding:10px 12px;display:flex;flex-direction:column;gap:3px;cursor:pointer}'+
 '#disco button span{font-size:26px}#disco button b{font-size:14px}#disco button small{font-size:11.5px;opacity:.8;line-height:1.25}'+
 '#disco button.nw{border-color:#ffd25a;box-shadow:0 0 0 1px #ffd25a55,0 0 18px -4px #ffd25a}#disco button.nw::after{content:"NEW";position:absolute;top:7px;right:8px;font-size:10px;font-weight:800;background:#e23b3b;border-radius:99px;padding:2px 7px}';
 document.head.appendChild(st);
 const K='pp_disco',seen=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return {}}},mark=k=>{try{const s=seen();s[k]=1;localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
 const toTown=(id)=>{try{openTown()}catch(e){return}if(!id)return;let n=0;const iv=setInterval(()=>{try{if(TW3&&TW3.ready&&TW3.fr){TW3.fr.contentWindow.postMessage({t:'goto',id},'*');clearInterval(iv)}else if(++n>60)clearInterval(iv)}catch(e){clearInterval(iv)}},500)};
 const ITEMS=[
  ['tour','🏆','Tournaments','Weekly Showdown & Sit and Go',()=>{const t=$('tourhub');t&&t.scrollIntoView({behavior:'smooth',block:'center'})}],
  ['climb','📈','The Climb','Rise to the top. Pop has notes',()=>{const c=$('climb');c&&c.click()}],
  ['town','🏘️','Poker Town','A 3D world of six towns',()=>toTown()],
  ['hunt','🪙','Chip Hunt','Laps for XP. Streaks. Air chips',()=>toTown()],
  ['jet','🚀','Jetpack','Earn it in 3 laps, then fly',()=>toTown()],
  ['golf','⛳','Mini Golf','9 holes by the east plaza',()=>toTown('minigolf')],
  ['secrets','🔍','Secrets','5 hidden in every town',()=>toTown()],
  ['map','🗺️','World map','Travel anywhere in one tap',()=>{toTown();setTimeout(()=>{try{twMap()}catch(e){}},1200)}],
  ['guide','🐥','Pip & Pop','Tap them for help anywhere',()=>{try{ppsGuide('menu')}catch(e){}}],
  ['lilly','🐶','Lilly & friends','Roam the towns. Befriend them',()=>{const c=$('lillycard');if(c&&c.scrollIntoView)c.scrollIntoView({behavior:'smooth',block:'center'});else toTown()}]];
 const mk=()=>{if($('disco'))return true;const a=$('climb')||$('tourhub');if(!a)return false;
  const d=document.createElement('div');d.id='disco';a.after(d);
  const paint=()=>{const s=seen();d.innerHTML='<h3>Discover</h3><div class="row">'+ITEMS.map(i=>'<button data-k="'+i[0]+'" class="'+(s[i[0]]?'':'nw')+'"><span>'+i[1]+'</span><b>'+i[2]+'</b><small>'+i[3]+'</small></button>').join('')+'</div>';
   d.querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{mark(ITEMS[n][0]);b.classList.remove('nw');try{ITEMS[n][4]()}catch(e){}})};
  paint();return true};
 let n=0;const iv=setInterval(()=>{if(mk()||++n>40)clearInterval(iv)},400)}
