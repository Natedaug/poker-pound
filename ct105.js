/* ---------- v99 (round 14): campaign gating, game-page half. Mirrors the campaign lock state into the 3D town so a shut venue door matches a locked menu row ----------
   Game -> lab: {t:'campaign', open:[stages], won:[stages], chapter} (stages are 1-based global campaign numbers) on lab ready and whenever the state changes.
   Lab -> game: {t:'venue', id} when a shut door is tapped (forwarded to ST.venue(id) if the story engine has one). Source of truth: ST.campaignOpen(stage) when the story engine
   (round 14 `chapters`) is present, else the plain rule "the next match after the last one won" from PROG.camp, so the two always agree with the menu. Poker Only never loads the lab. */
{const gCh=()=>{try{return window.ST&&ST.chapter?(+ST.chapter()||0):0}catch(e){return 0}};
 const gState=()=>{const n=(typeof CAMP!=='undefined'&&CAMP.length)||35,camp=Math.max(0,Math.min(n,+(PROG&&PROG.camp)||0)),won=[],open=[];
  for(let s=1;s<=n;s++){if(s<=camp)won.push(s);let o=s<=camp+1;
   try{if(window.ST&&typeof ST.campaignOpen==='function')o=s<=camp||!!ST.campaignOpen(s)}catch(e){}
   if(o)open.push(s)}
  return{t:'campaign',open,won,chapter:gCh()}};
 let sig='';
 const gPush=force=>{try{const fr=TW3&&TW3.fr&&TW3.fr.contentWindow;if(!fr)return;const m=gState(),k=m.open.join(',')+'|'+m.won.length+'|'+m.chapter;if(!force&&k===sig)return;sig=k;fr.postMessage(m,'*')}catch(e){}};
 window.G105={state:gState,push:()=>gPush(true)};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='guideok'||d.t==='ready')gPush(true);
  else if(d.t==='venue'){try{if(window.ST&&typeof ST.venue==='function')ST.venue(d.id)}catch(x){}}});
 setInterval(()=>{try{if(TW3&&TW3.on)gPush(false)}catch(e){}},900)}
