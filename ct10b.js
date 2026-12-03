/* ===== v10b: collection, story, rival, daily board hub, fast travel, quick enter ===== */
const COLL=[{id:'ace',sc:'town',e:'🂡',n:'Lucky Ace'},{id:'chip',sc:'town',e:'🪙',n:'Brass Chip'},{id:'die',sc:'town',e:'🎲',n:'Loaded Die'},
 {id:'pearl',sc:'bay',e:'🦪',n:'Neon Pearl'},{id:'orb',sc:'bay',e:'🔮',n:'Fortune Orb'},{id:'anchor',sc:'port',e:'⚓',n:'Brass Anchor'},{id:'shell',sc:'port',e:'🐚',n:'Whisper Shell'},
 {id:'ticket',sc:'fair',e:'🎟️',n:'Golden Ticket'},{id:'mask',sc:'fair',e:'🎭',n:'Dealer’s Mask'},{id:'crown',sc:'sov',e:'👑',n:'Tin Crown'},{id:'gem',sc:'sov',e:'💎',n:'Cut Diamond'},{id:'gator',sc:'shack',e:'🐊',n:'Gator Tooth'}];
const ZCOLLRW={3:['felt:slate','Slate felt'],6:['back:violet','Violet card back'],9:['frame:neon','Neon avatar frame'],12:['felt:gold','Gold rush felt']};
function zSpot(c){const W=TW_WAY;if(!W||W.length<4)return null;const bad=w=>TW_POI.some(p=>Math.hypot(p.dx-w[0],p.dy-w[1])<1.7);let i=zHash(c.id)%W.length;for(let k=0;k<W.length;k++,i=(i+1)%W.length)if(!bad(W[i]))return W[i];return null}
function zPlaceColl(){COLL.forEach(c=>{if(c.sc!==TW.sc||Z().coll.indexOf(c.id)>=0||TW_POI.some(p=>p.id==='col:'+c.id))return;const s=zSpot(c);if(!s)return;
 TW_POI.push({id:'col:'+c.id,n:c.n,e:c.e,x:s[0]-.4,y:s[1]-.6,w:.8,h:.8,dx:s[0],dy:s[1],ns:1,a:'A lucky find',btn:'✨ Pick up the '+c.n,draw:(cx,p,night,t)=>{const X=p.x*TT+p.w*TT/2,Y=p.y*TT+p.h*TT/2;cx.save();cx.globalAlpha=.28+.25*Math.sin(t*4);cx.fillStyle='#ffe28a';cx.beginPath();cx.arc(X,Y,9,0,7);cx.fill();cx.restore();twText(cx,c.e,X,Y+Math.sin(t*3)*1.5,9)}})})}
{const _ts=twScene;twScene=function(n,f){_ts(n,f);zPlaceColl()}}
function zGetColl(id){const c=COLL.find(x=>x.id===id),z=Z();if(!c||z.coll.indexOf(id)>=0)return;z.coll.push(id);for(let i=TW_POI.length-1;i>=0;i--)if(TW_POI[i].id==='col:'+id)TW_POI.splice(i,1);TW.near=null;$('twgo').style.display='none';
 addXp(25);toast('✨ Found the '+c.n+' ('+z.coll.length+'/'+COLL.length+') +25 XP');const rw=ZCOLLRW[z.coll.length];if(rw)zUnlock(rw[0],rw[1]);saveProg(true);zCheck()}
/* story drip */
const ZSTORY=['Dennis taps his glass twice before every big hand. Nobody asks why. Nobody has to.','A letter with a Sovereign City stamp is pinned under the board. Someone tore the name off the front.','Vega has never lost a heads-up match in public. Dennis has never played her in public. Those facts are related.','Rita swears Dennis used to dress sharper and sit taller. “Before the Gilded Highway,” she says, and goes quiet.','Sady found a poker chip with a V engraved on it. Dennis took it from her hand and pocketed it without a word.','At the Bay, a dealer admits Vega tips in hundred-dollar chips and asks one question: “Is he still in Poker Town?”','Ronnie’s tractor radio picked up a late-night broadcast. Two voices. One of them was Dennis, years younger.','The Hall of Fame has a blank spot where a plaque used to hang. The brass screws are still there.','Wildman says he saw them once, back to back, on the road at midnight. Neither turned around.','The next page has not been written yet. Keep playing. Something is coming north.'];
function zStoryPanel(){const z=Z();twPanel('📖 The Rumor Mill',b=>{const n=Math.min(z.story,ZSTORY.length);
 if(z.storyDay!==zDay()&&z.story<ZSTORY.length){z.storyDay=zDay();z.story++;addXp(20);saveProg(true);toast('📖 A new page. +20 XP')}
 const k=Math.min(z.story,ZSTORY.length);for(let i=k-1;i>=0;i--)twNote(b,'Page '+(i+1),ZSTORY[i]);if(!k)twNote(b,'Nothing yet','Check back.')})}
/* rival of the week */
function zRival(){const z=Z(),wk=zWeek();if(!z.rival||z.rival.wk!==wk){const n=ZRES[zHash('rv'+wk)%ZRES.length];z.rival={wk,n,w:0,l:0,done:0,acc:0};saveProg(false)}return z.rival}
/* daily board hub */
function zHub(){const z=Z(),r=zRun();zCheck();twPanel('📋 Daily Board',b=>{
 const st=zStreak(),nx=Object.keys(ZSTREAK).map(Number).find(k=>k>st);
 twNote(b,'🔥 Streak: '+st+' day'+(st===1?'':'s'),nx?'Finish the daily run each day. Day '+nx+' unlocks the '+ZSTREAK[nx][1]+'.':'You have unlocked every streak prize. Keep it alive.');
 const dn=r.ids.filter(i=>r.done[i]).length;twNote(b,'📋 Today’s run · '+dn+'/'+r.ids.length,'Everything here is open to you right now. Finish all three for a 150 XP chest and a streak day.');
 r.ids.forEach(id=>{const j=ZJOBS.find(x=>x.id===id);if(!j)return;const v=Math.min(j.g,j.m(r.base));twNote(b,(r.done[id]?'✅ ':'⬜ ')+j.t,j.g>1?v+' / '+j.g+' · +60 XP':'+60 XP')});
 twNote(b,'🔥 Hot regular: '+zHot(),'Find '+zHot()+' in Poker Town. Chat for 30 XP, then beat them at a Penny or Standard table for 50 XP.');
 twNote(b,'⭐ Daily special: '+(GAMES[zSpecial()]?GAMES[zSpecial()].n:zSpecial()),'Double XP on every hand of this game today, from the classic menu or the world.');
 const rv=zRival();twNote(b,'⚔️ Rival of the week: '+rv.n,rv.done===1?'You won the week. Well played.':rv.done===2?rv.n+' took the week. Next one starts Monday.':rv.acc?'Win 3 hands with '+rv.n+' at the table before they win 3. Score: you '+rv.w+' · '+rv.n+' '+rv.l:'Accept to start. Win 3 hands with them at the table (Penny or Standard) before they win 3. Prize: 300 XP and the Gold avatar frame.',rv.acc||rv.done?null:'Accept',()=>{rv.acc=1;saveProg(true);zHub()});
 const g=document.createElement('div');g.className='twnote';g.innerHTML='<b>🧿 Lucky chips · '+z.coll.length+'/'+COLL.length+'</b><p>Hidden in every town. Prizes at 3, 6, 9 and 12.</p>';const w=document.createElement('div');w.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';
 COLL.forEach(c=>{const has=z.coll.indexOf(c.id)>=0,s=document.createElement('span');s.style.cssText='width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;background:'+(has?'#e3b23c33':'#ffffff10')+';border:1px solid '+(has?'#e3b23c':'#ffffff22');s.textContent=has?c.e:'?';s.title=has?c.n:c.sc==='town'||zLegit(c.sc)?'Not found yet':'Locked';if(!has&&c.sc!=='town'&&!zLegit(c.sc))s.style.opacity='.35';w.append(s)});g.append(w);b.append(g);
 twNote(b,'📖 The Rumor Mill',z.story+' of '+ZSTORY.length+' pages. One new page every day.','Read',zStoryPanel);
 twNote(b,'📌 Town bulletin board','The regular notices.','Open',()=>twAct('board_orig'))})}
{const _t=twAct;twAct=async function(id){
 if(id==='board'&&TW.sc==='town'&&!TW.zorig)return zHub();
 if(id==='board_orig'){TW.zorig=1;try{return await _t('board')}finally{TW.zorig=0}}
 if(id.indexOf('col:')===0)return zGetColl(id.slice(4));
 return _t(id)}}
/* chips */
function zChips(){let c=$('zchips');if(!c){c=document.createElement('div');c.id='zchips';c.style.cssText='position:fixed;top:132px;right:10px;z-index:6;display:none;flex-direction:column;align-items:flex-end;gap:6px';
 c.innerHTML='<button id="zdaily" style="background:#000b;border:1px solid var(--gold);color:var(--gold);border-radius:12px;padding:4px 10px;font-size:12px"></button><div id="zkey" style="display:none;background:#000b;border:1px solid var(--gold);color:var(--gold);border-radius:12px;padding:3px 9px;font-size:11px;font-weight:800"></div>';document.body.append(c);$('zdaily').onclick=zHub}
 const show=TW.open&&!MP&&$('twpanel').style.display!=='flex'&&!TW.hold&&TW.sc!=='hike';c.style.display=show?'flex':'none';if(!show)return;
 const r=zRun(),dn=r.ids.filter(i=>r.done[i]).length;$('zdaily').textContent='📋 '+dn+'/'+r.ids.length+(zStreak()?' · 🔥'+zStreak():'');
 const q=ctQ(),z=Z(),k=$('zkey');if(q.v.mk&&z.mkUntil>Date.now()){const s=Math.max(0,Math.round((z.mkUntil-Date.now())/1000));k.style.display='block';k.textContent='🗝️ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}else k.style.display='none'}
setInterval(()=>{try{zKeyTick();zCheck();zChips()}catch(e){}},2000);
/* fast travel + quick enter */
const ZTRAVEL=[['town','🏘️','Poker Town'],['bay','🌃','Neon Bay'],['port','⚓','Port Meridian'],['fair','🎪','Carnival Row'],['sov','👑','Sovereign City'],['shack','🐊','The Shack']];
{const _m=twMap;twMap=function(){_m();const b=$('twpbody');if(!b)return;const l=ZTRAVEL.filter(t=>t[0]!==TW.sc&&(t[0]==='town'||(zLegit(t[0])&&ctSeen(t[0]))||(hasKey()&&ctSeen(t[0]))));
 if(!l.length)return;const h=document.createElement('div');h.className='twnote';h.innerHTML='<b>⚡ Fast travel</b><p>Towns you have unlocked and visited.</p>';b.append(h);
 l.forEach(t=>twNote(b,t[1]+' '+t[2],'',  'Go',()=>{$('twpanel').style.display='none';twFade(()=>twScene(t[0]))}))}}
{let first=1;const _o=openTown;openTown=function(){const was=TW.open;_o.apply(this,arguments);if(first&&!was&&TW.open){first=0;let s=null;try{s=localStorage.getItem('pp_lastsc')}catch(e){}if(s&&s!=='town'&&ZTRAVEL.some(t=>t[0]===s)&&(zLegit(s)||hasKey())&&ctSeen(s))twScene(s)}}}
function zEnterLabel(){let s=null;try{s=localStorage.getItem('pp_lastsc')}catch(e){}const t=ZTRAVEL.find(x=>x[0]===s);const b=$('twenter');if(b)b.textContent=t&&s!=='town'?'Resume · '+t[2]:'Enter'}
zEnterLabel();setInterval(zEnterLabel,5000);
