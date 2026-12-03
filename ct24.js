/* ===== v24: weekly community season — everyone vs the bots ===== */
{const st=document.createElement('style');st.textContent=`.szn{background:linear-gradient(135deg,#1d3b78aa,#0006);border:1px solid #6aa0ff66;border-radius:12px;padding:12px;margin-bottom:8px;text-align:left}.szn b{font-size:15px}.szn small{display:block;opacity:.75;font-size:12px;margin-top:2px}.szn .bar{height:8px;background:#0008;border-radius:5px;margin:8px 0 6px;overflow:hidden}.szn .bar i{display:block;height:100%;background:linear-gradient(90deg,#6aa0ff,var(--gold))}.szn button{margin-top:6px;width:100%;padding:9px;font-size:14px}`;document.head.append(st)}
/* track my net against bots, report it in batches */
let szPend=0,szHands=0;
{const _h=handDone;handDone=function(){let d=null;try{const me=P[ME];if(ACC&&me&&!SPEC&&WIN&&me.hand&&me.hand.length&&doneG!==G&&!MP.tour&&!MP.camp&&P.some((q,i)=>i!==ME&&q.bot&&!q.empty&&q.hand&&q.hand.length)){const w=WIN.w.find(x=>x.i===ME);d=(w?w.a:0)-(me.tot||0)}}catch(e){}
  _h.apply(this,arguments);if(d!=null&&isFinite(d)){szPend+=d;szHands++;if(szHands>=8)szFlush()}}}
function szFlush(){if(!ACC||!sb||!szHands)return;const d=Math.round(szPend),n=szHands;szPend=0;szHands=0;rpc('season_add',{delta:d,nh:n}).catch(()=>{szPend+=d;szHands+=n})}
setInterval(()=>{try{szFlush()}catch(e){}},60000);
{const _e=exitTable;exitTable=function(){try{szFlush()}catch(e){}return _e.apply(this,arguments)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{szFlush()}catch(e){}});
/* card at the top of the Feed tab */
async function szCard(){let t;try{t=await rpc('season_totals')}catch(e){return null}if(!t)return null;
 const goal=+t.goal,tot=+t.total,pct=Math.max(0,Math.min(100,Math.round(tot/goal*100))),met=tot>=goal,can=met&&!t.claimed&&t.myhands>=15;
 const d=document.createElement('div');d.className='szn';
 d.innerHTML='<b>🏟 Community vs the bots</b><small>This week, everyone’s combined winnings against bots · '+t.players+' player'+(t.players===1?'':'s')+'</small><div class="bar"><i style="width:'+pct+'%"></i></div><small style="margin:0">'+(tot<0?'−':'')+cmMoney(Math.abs(tot))+' of '+cmMoney(goal)+' goal · you '+(t.mynet>=0?'+':'−')+cmMoney(Math.abs(t.mynet))+' over '+t.myhands+' hands</small>'
  +(met?(t.claimed?'<small>✅ Goal beaten! Reward claimed.</small>':can?'<button id="szclaim">🎁 Goal beaten: claim $1,500</button>':'<small>🎉 Goal beaten! Play '+Math.max(0,15-t.myhands)+' more hands this week to share the reward.</small>'):'<small>Beat the goal and everyone who played 15+ hands gets $1,500.</small>');
 const b=d.querySelector('#szclaim');if(b)b.onclick=async()=>{b.disabled=true;try{const nb=await rpc('season_claim');if(typeof nb==='number'){ACC.bankroll=nb;drawAcct()}toast('🎁 $1,500 added');b.remove()}catch(e){b.textContent=e.message||'Could not claim'}};return d}
{const _d=drawLb;drawLb=async function(){await _d.apply(this,arguments);if(lbTab!=='feed'||!ACC||!sb)return;const c=await szCard();const l=$('lblist');if(c&&lbTab==='feed'&&!l.querySelector('.szn'))l.prepend(c)}}
