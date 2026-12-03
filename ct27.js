/* ===== v27: Weekly Showdown — a free tournament everyone plays any time this week ===== */
const WK={id:'wk',n:'Weekly Showdown',field:45,buy:0,start:5000,every:4,seats:9,lvl:0,free:1};
{const _b=buyIn;buyIn=async function(tb){if(typeof TCFG!=='undefined'&&TCFG&&TCFG.free)return true;return _b.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`.wkc{background:linear-gradient(135deg,#6a3d00cc,#0006);border:1px solid #ffbf5a77;border-radius:12px;padding:12px;margin-bottom:8px;text-align:left;display:flex;flex-direction:column;gap:6px}.wkc b{font-size:15px}.wkc small{opacity:.85;line-height:1.4}.wkc button{padding:11px;font-size:15px}`;document.head.append(st)}
const wkEnds=()=>{const d=new Date(),n=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+((8-d.getUTCDay())%7||7)));const ms=n-d,h=Math.floor(ms/36e5);return h>=48?Math.floor(h/24)+' days':h+' hours'};
async function wkPlay(fromTown){
 if(MP)return;if(!fromTown)TW.fromTown=0;TCFG=WK;$('tour').checked=true;$('err').textContent='';
 try{await createTable('holdem',WK.seats)}finally{TCFG=null;$('tour').checked=false}
 if(!MP||!MP.tour){const e=$('err').textContent;if(e)toast(e);return}
 MP.tour.wk=0;
 if(ACC&&sb){try{MP.tour.wk=(await rpc('tourney_enter'))?1:0}catch(e){}}
 toast(MP.tour.wk?'🏁 Scored run! One per week. Good luck':ACC?'Practice run: you already have a score this week':'Practice run: sign in to post scores')}
/* report the finish */
function wkFinish(place,quit){if(!MP||!MP.tour||!MP.tour.wk||MP.tour.fin)return Promise.resolve();MP.tour.fin=1;
 return rpc('tourney_finish',{p:Math.max(1,Math.min(place,WK.field)),f:WK.field,h:MP.hn||0}).then(ok=>{if(ok&&!quit)toast(place===1?'🏆 You won the Showdown! Posted to the Weekly board':place<=3?'🥉 Podium finish! Posted to the Weekly board':place<=10?'🔥 Top 10! Posted to the Weekly board':'🏁 Nice run. Posted to the Weekly board')}).catch(()=>{})}
{const _s=showTourEnd;showTourEnd=function(){try{const me=P[ME];if(MP.tour.name===WK.n&&me&&me.place)wkFinish(me.place)}catch(e){}return _s.apply(this,arguments)}}
{const _e=exitTable;exitTable=async function(){try{if(MP&&MP.tour&&MP.tour.name===WK.n&&MP.tour.wk&&!MP.tour.fin){const me=P[ME];await Promise.race([wkFinish(me&&me.place?me.place:WK.field,true),new Promise(r=>setTimeout(r,1500))])}}catch(e){}return _e.apply(this,arguments)}}
/* leaderboard tab */
{const tabs=document.querySelector('#lbpanel .tabs');if(tabs&&!$('lbt-wk')){const b=document.createElement('button');b.id='lbt-wk';b.textContent='🏁 Weekly';b.onclick=()=>{lbTab='wk';drawLb()};tabs.append(b)}}
async function wkView(l){
 if(!ACC||!sb){l.innerHTML='<div class="dim">Sign in to enter the Weekly Showdown. Everyone plays the same free tournament any time this week, and the best finishes win prizes.</div>';return}
 let B,L=null;try{B=await rpc('tourney_board')}catch(e){l.innerHTML='<div class="dim">Weekly board not set up yet (run supabase-update-12.sql).</div>';return}
 try{const pw=new Date(B.week+'T00:00:00Z');pw.setUTCDate(pw.getUTCDate()-7);L=await rpc('tourney_board',{wk:pw.toISOString().slice(0,10)})}catch(e){}
 const m=B.mine,c=document.createElement('div');c.className='wkc';
 let h='<b>🏁 Weekly Showdown</b><small>Free · '+WK.field+' players · '+WK.start.toLocaleString('en-GB')+' chips · same field for everyone · one scored run per week · resets in '+wkEnds()+'. Prizes: 🥇 $50,000 · 🥈 $25,000 · 🥉 $10,000 · top 10 $2,500 · everyone who finishes $500.</small>';
 if(!m)h+='<button id="wkgo">▶ Play your scored run</button>';
 else if(m.done)h+='<small>Your run: <b>'+ord(m.place)+'</b> of '+m.field+' · '+m.hands+' hands · ranked #'+m.rk+' this week</small><button id="wkgo" class="alt">Play a practice run</button>';
 else h+='<small>You started a run this week but left early, so it counts as a last place finish. Practice runs are still free.</small><button id="wkgo" class="alt">Play a practice run</button>';
 c.innerHTML=h;l.append(c);$('wkgo').onclick=()=>{$('lbpanel').style.display='none';wkPlay()};
 if(L&&L.mine&&L.mine.done&&!L.mine.claimed){const k=document.createElement('div');k.className='wkc';k.innerHTML='<b>🎁 Last week’s prize</b><small>You finished #'+L.mine.rk+' of '+L.entrants+'.</small><button id="wkclaim">Claim your prize</button>';l.append(k);
  $('wkclaim').onclick=async()=>{const bt=$('wkclaim');bt.disabled=true;try{const r=await rpc('tourney_claim');ACC.bankroll=+r.bankroll;drawAcct();toast('🎁 $'+r.amount.toLocaleString('en-GB')+' added');k.remove()}catch(e){bt.textContent=e.message||'Could not claim'}}}
 const hd=document.createElement('div');hd.className='dim';hd.style.margin='6px 0';hd.textContent=B.rows.length?'This week’s results ('+B.entrants+' entered)':'Nobody has finished yet. Be the first on the board.';l.append(hd);
 B.rows.forEach((x,i)=>{const d=document.createElement('div');d.className='lbrow'+(x.id===ACC.id?' me':'');const a=document.createElement('span');a.innerHTML=cmMed(i)+' '+CM_E(x.avatar)+' '+CM_E(x.username)+'<small>'+x.hands+' hands</small>';const v=document.createElement('b');v.textContent=ord(x.place)+' / '+x.field;d.append(a,v);d.onclick=()=>comShow(x.id);l.append(d)})}
{const _d=drawLb;drawLb=async function(){
 if(lbTab!=='wk'){await _d.apply(this,arguments);if(lbTab==='feed'&&ACC&&sb){const l=$('lblist');if(l&&!l.querySelector('.wkn')){const c=document.createElement('div');c.className='wkc wkn';c.innerHTML='<b>🏁 Weekly Showdown</b><small>A free tournament, same field for everyone. Play any time this week.</small><button>See the board</button>';c.querySelector('button').onclick=()=>{lbTab='wk';drawLb()};l.prepend(c)}}['wk'].forEach(t=>{const e=$('lbt-'+t);if(e)e.classList.remove('on')});return}
 const l=$('lblist');l.innerHTML='';$('lberr').textContent='';['bank','week','friends','bots','feed','wk'].forEach(t=>{const e=$('lbt-'+t);if(e)e.classList.toggle('on',t==='wk')});$('lbadd').style.display='none';
 await wkView(l)}}
