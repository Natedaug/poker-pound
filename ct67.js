/* ---------- v77: Mini Games on the main menu. Launch Mini Golf or Dockside Shuffleboard straight from the menu (free, XP only), or open the wager Arcade. ---------- */
TW3_SC.port=1;TW3_SC.fair=1; /* the 3D lab has both new towns; keep the game, menu and world on the same scenes */
{const st=document.createElement('style');st.textContent=
 '#mgames{flex:0 0 auto;text-align:left;border-radius:20px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;background:linear-gradient(135deg,#3a1d5a,#1c1230 70%);border:1px solid #c58bff88;box-shadow:0 12px 28px -10px #000c,inset 0 1px 0 #ffffff22;color:#fff}'+
 '#mgames b.h{font-size:19px;color:#dcb8ff}#mgames small.s{font-size:13px;opacity:.88;line-height:1.35}#mgames .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
 '#mgames button{min-height:84px;border-radius:14px;border:1px solid #ffffff2e;background:linear-gradient(160deg,#ffffff1c,#ffffff0a);color:#fff;text-align:left;padding:10px 12px;display:flex;flex-direction:column;gap:2px;cursor:pointer}'+
 '#mgames button span{font-size:26px}#mgames button b{font-size:14px}#mgames button small{font-size:11.5px;opacity:.82;line-height:1.25}#mgames button.wide{grid-column:1/-1;min-height:64px;flex-direction:row;align-items:center;gap:12px}#mgames button.wide div{display:flex;flex-direction:column}';
 document.head.appendChild(st);
 const MG=[['golf','⛳','Mini Golf','9 holes · Poker Town · free, XP only','town'],['shuffle','🏒','Shuffleboard','vs Skipper Joy · Port Meridian · free, XP only','port']];
 const play=(g,sc)=>{try{if(MP)return;if(TW.open&&TW.sc!==sc)twScene(sc);else TW.sc=sc;if(!TW.open)openTown();let n=0;const iv=setInterval(()=>{try{if(TW3&&TW3.ready&&TW3.fr&&TW3.fr.src.indexOf('s='+sc)>=0){TW3.fr.contentWindow.postMessage({t:'play',g,direct:1},'*');clearInterval(iv)}else if(++n>80){clearInterval(iv);toast('Game is taking a moment. Try again.')}}catch(e){clearInterval(iv)}},350)}catch(e){toast('Could not open the game')}};
 const mk=()=>{if($('mgames'))return true;const a=$('climb')||$('tourhub');if(!a)return false;
  const d=document.createElement('div');d.id='mgames';
  d.innerHTML='<b class="h">🎮 Mini Games</b><small class="s">Quick games, no walking needed. Wins earn XP, never bankroll.</small><div class="gr">'+MG.map(m=>'<button data-g="'+m[0]+'"><span>'+m[1]+'</span><b>'+m[2]+'</b><small>'+m[3]+'</small></button>').join('')+'<button class="wide" id="mgarc"><span>🎰</span><div><b>Arcade</b><small>Darts, shell game, high striker and more. Wager or practice free.</small></div></button></div>';
  const ds=$('disco');if(ds)ds.before(d);else a.after(d);
  d.querySelectorAll('button[data-g]').forEach(b=>b.onclick=()=>{const m=MG.find(x=>x[0]===b.dataset.g);play(m[0],m[4])});
  $('mgarc').onclick=()=>{try{zArcade()}catch(e){toast('Arcade not ready yet')}};return true};
 let n=0;const iv=setInterval(()=>{if(mk()||++n>40)clearInterval(iv)},450);
 const dayK=()=>new Date().toISOString().slice(0,10);
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='leave'){try{hideTown()}catch(x){}}
  else if(d.t==='prize'){try{const k=({tee:1,cardi:1,head:1,neck:1,fit:1})[d.k]?d.k:'tee',it=typeof cxGet==='function'?cxGet(k,d.id):1;if(!it){toast('That prize is not on the shelf yet');return}const key=k+':'+d.id;PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];if(PROG.shop.own.indexOf(key)<0)PROG.shop.own.push(key);saveProg();toast('🎁 Prize won: '+(d.n||d.id)+'! Find it in your Wardrobe')}catch(x){}}
  else if(d.t==='pilgrim'){try{const N={town:'Poker Town',port:'Port Meridian',fair:'Carnival Row',sov:'Sovereign City',bay:'River Bay',shack:'The Swamp'},p=PROG.pilg=PROG.pilg||{};if(N[d.sc]&&!p[d.sc]){p[d.sc]=1;addXp(10);const left=Object.keys(N).filter(k=>!p[k]);saveProg();if(!left.length){addXp(60);saveProg();toast('🗿 Naite Pilgrimage complete! All 6 shrines visited · +70 XP');try{TW3.fr.contentWindow.postMessage({t:'celebrate'},'*')}catch(e){}setTimeout(()=>toast('🏅 Unlocked: Pilgrim title, Golden Naite tee and cardigan in your Wardrobe'),3000)}else{toast('🗿 Naite shrine '+(6-left.length)+'/6 · +10 XP');setTimeout(()=>toast((Math.random()<.5?'Pip':'Pop')+': Next shrine is in '+N[left[0]]+'. Naite is everywhere.'),2600)}}}catch(x){}}
  else if(d.t==='carnival'){try{const xp=Math.max(0,Math.min(40,+d.xp||0));if(xp)addXp(xp);const s=PROG.carn=Object.assign({plays:0,best:{}},PROG.carn||{});s.plays++;if(d.g&&d.score>(s.best[d.g]||0))s.best[d.g]=d.score;saveProg();if(d.g!=='ferris')toast((d.best?'🏆 New best! ':'🎪 ')+(d.score||0)+' · +'+xp+' XP')}catch(x){}}
  else if(d.t==='shuffle'){try{const xp=Math.max(0,Math.min(150,+d.xp||0));if(xp)addXp(xp);const s=PROG.shuf=Object.assign({games:0,wins:0,best:0,beat:[]},PROG.shuf||{});s.games++;if(d.win){s.wins++;if(d.oppId&&s.beat.indexOf(d.oppId)<0)s.beat.push(d.oppId)}if(d.best)s.best=d.best;saveProg();toast((d.win?'🏒 You won! ':d.tie?'🏒 A tie! ':'🏒 Not this time. ')+'+'+xp+' XP')}catch(x){}}});
 }
/* ---------- Pip & Pop's Postcard Tour: a stamp post in every town, built on top of the Naite Pilgrimage (PROG.pilg). ----------
   A town's stamp needs that town's Naite shrine first (so the two quests share the same trip), then the stamp post pays +8 XP.
   Six stamps pay +60 XP and one hat or neckwear item (first of Pop's Bowler, Bow Tie, String Tie you do not own yet). State: PROG.tour = {on, s:{town:1,...}, done}. */
{const N={town:'Poker Town',port:'Port Meridian',fair:'Carnival Row',sov:'Sovereign City',bay:'River Bay',shack:'The Swamp'},K=Object.keys(N),REW=['head:bowler','neck:bow','neck:string'],
 tour=()=>{const t=PROG.tour=PROG.tour||{};t.s=t.s||{};return t},cnt=t=>K.filter(k=>t.s[k]).length,shr=k=>!!(PROG.pilg&&PROG.pilg[k]),
 mode=(t,k)=>t.s[k]?'done':shr(k)?'ready':'lock',nxt=t=>K.find(k=>!t.s[k]),
 reply=(src,k,o)=>{try{const t=tour();src.postMessage(Object.assign({t:'stamped',s:mode(t,k),n:cnt(t),total:K.length,show:!!t.on},o||{}),'*')}catch(x){}},
 where=t=>{const k=nxt(t);return k?'Next: '+N[k]+(shr(k)?' (shrine done, find the 📮 post)':' (visit Naite\u2019s statue first)'):''};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='pilgrim'&&N[d.sc]){const k=d.sc,src=e.source;setTimeout(()=>{try{const t=tour();if(!t.s[k]){reply(src,k);toast('Pip: There is a 📮 Stamp Post in '+N[k]+' too. Six stamps make a Postcard Tour!')}}catch(x){}},5600);return}
  if(d.t!=='stamp'||!N[d.sc])return;
  try{const k=d.sc,src=e.source,t=tour();
   if(d.peek){reply(src,k);return}
   if(d.info){reply(src,k,{msg:cnt(t)>=K.length?'📮 Postcard Tour complete!':'📮 Postcard Tour '+cnt(t)+'/'+K.length+' · '+where(t)});return}
   const first=!t.on;t.on=1;
   if(t.s[k]){saveProg();reply(src,k,{msg:'Pop: Already stamped in '+N[k]+'. '+(cnt(t)>=K.length?'Tour complete!':where(t))});return}
   if(!shr(k)){saveProg();reply(src,k,{msg:(first?'Pip: Welcome to our Postcard Tour! ':'Pip: ')+'Pay your respects at Naite\u2019s statue in '+N[k]+' first, then Pop will stamp your card.'});return}
   t.s[k]=1;addXp(8);const n=cnt(t);
   if(n>=K.length){t.done=1;addXp(60);PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];let nm='',key=REW.find(r=>PROG.shop.own.indexOf(r)<0);
    if(key){PROG.shop.own.push(key);const it=typeof cxGet==='function'?cxGet(key.split(':')[0],key.split(':')[1]):0;nm=it?it.n:key}else addXp(40);
    saveProg(true);reply(src,k,{fx:1,msg:'📮 Postcard Tour complete! All six stamps'});
    toast('📮 Postcard Tour complete! All 6 stamps · +68 XP'+(key?'':' (+40 bonus)'));setTimeout(()=>toast(key?'🎩 Pip and Pop gift you '+nm+'. Find it in your Wardrobe':'Pop: You already own everything we had. Have extra XP!'),3000);
    try{src.postMessage({t:'celebrate'},'*')}catch(x){}}
   else{saveProg();reply(src,k,{fx:1});toast('📮 Stamp '+n+'/'+K.length+' · '+N[k]+' · +8 XP');setTimeout(()=>toast('Pop: *THUNK* '+where(t)),2400)}
  }catch(x){}});
}
/* ---------- v98: duck the 3D town's ambience while a game overlay covers it. The lab already handles {t:'duck', on}; the page now sends it. ---------- */
{let ducked=0;
 const covered=()=>['shoppanel','zgov','fzov'].some(id=>{const e=document.getElementById(id);return e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none'});
 const send3=on=>{try{if(TW3&&TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'duck',on:on?1:0},'*')}catch(e){}};
 setInterval(()=>{try{const on=!!(TW3&&TW3.on&&covered());if(on!==!!ducked){ducked=on?1:0;send3(on)}}catch(e){}},600);
 addEventListener('message',e=>{const d=e.data;if(d&&d.pp3d&&d.t==='duck'){try{ducked=d.on?1:0}catch(x){}}});
}
