/* ===== v35: hidden hole cards. The host no longer broadcasts anybody's hole cards; each player gets only their own, privately.
   Showdown (p.show) and stud up-cards are still public. Opponents can no longer read cards out of the network traffic. ===== */
const _snap35=snap;
snap=function(){const s=_snap35.apply(this,arguments);try{s.P.forEach(p=>{if(!p||!p.hand||p.show)return;p.hand=p.hand.map(c=>c&&c.u?c:{r:0,s:0})})}catch(e){}return s};
function sendHands35(force){try{if(!MP||!MP.isHost||!MP.started||MP.local||!MP.ch)return;MP.hs=MP.hs||{};const now=Date.now();
 P.forEach(p=>{if(!p||p.empty||!p.uid||p.uid===MP.uid||p.bot)return;const k=G+':'+JSON.stringify(p.hand);const e=MP.hs[p.uid];
  if(force||!e||e.k!==k||now-e.t>4000){MP.hs[p.uid]={k,t:now};send({to:p.uid,t:'hand',G,hand:p.hand})}})}catch(e){}}
const _sync35=sync;
sync=function(){_sync35.apply(this,arguments);if(MP&&MP.isHost&&MP.started&&!MP.local)setTimeout(()=>sendHands35(false),90)};
setInterval(()=>sendHands35(false),1000);
const _onMsg35=onMsg;
onMsg=function(m){
 if(MP&&!MP.isHost&&m&&m.t==='hand'&&m.to===MP.uid&&Array.isArray(m.hand)&&m.hand.length<=8&&m.hand.every(c=>c&&Number.isInteger(c.r)&&Number.isInteger(c.s))){
  MP.mine={G:m.G,hand:m.hand};if(P[ME]&&P[ME].uid===MP.uid&&G===m.G){P[ME].hand=m.hand;try{render()}catch(e){}}return}
 return _onMsg35.apply(this,arguments)};
const _apply35=applyState;
applyState=function(d){
 try{if(MP&&!MP.isHost&&MP.mine&&MP.mine.G===d.G&&d.P){const mi=d.P.findIndex(p=>p&&p.uid===MP.uid);if(mi>=0&&d.P[mi].hand&&d.P[mi].hand.length===MP.mine.hand.length)d.P[mi].hand=MP.mine.hand}}catch(e){}
 return _apply35.apply(this,arguments)};
