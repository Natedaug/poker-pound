/* ===== v29: Weekly Showdown surfaced calmly (menu row, Tournament Hall, world notes). No badges, no popups. ===== */
let WKS=null,WKT=0;
function wkLine(noClaim){const s=WKS;
 if(!ACC)return ['Free tournament, same field for everyone. Play any time this week. Sign in to post a score.','Play'];
 if(!s)return ['A free tournament any time this week','Play'];
 if(s.claim&&!noClaim)return ['Last week you placed #'+s.claim.rk+'. Your prize is ready.','Claim'];
 const m=s.mine;
 if(m&&m.done)return ['You are #'+m.rk+' this week ('+ord(m.place)+' of '+m.field+'). Resets in '+wkEnds()+'.','Board'];
 if(m)return ['Your scored run is done for the week. Practice runs are free.','Board'];
 return ['Free · '+WK.field+' players · play any time this week. Resets in '+wkEnds()+'.','Play']}
function wkRow(){let r=$('wkrow');const hd=$('hotdcard');if(!hd)return;
 if(!r){r=document.createElement('div');r.className='trow';r.id='wkrow';r.innerHTML='<div><b>🏁 Weekly Showdown</b><small></small></div><button></button>';hd.after(r)}
 const L=wkLine();r.querySelector('small').textContent=L[0];const b=r.querySelector('button');b.textContent=L[1];
 b.onclick=async()=>{if(L[1]==='Claim'){b.disabled=true;try{const x=await rpc('tourney_claim');ACC.bankroll=+x.bankroll;drawAcct();toast('🎁 $'+x.amount.toLocaleString('en-GB')+' added');WKS.claim=null;WKT=0}catch(e){}b.disabled=false;wkRow()}
  else if(L[1]==='Board'){$('blb').click();setTimeout(()=>{lbTab='wk';drawLb()},60)}else wkPlay()}}
async function wkLoad(force){if(!ACC||!sb){WKS=null;wkRow();return}if(!force&&Date.now()-WKT<12e4){wkRow();return}WKT=Date.now();
 try{const B=await rpc('tourney_board'),pw=new Date(B.week+'T00:00:00Z');pw.setUTCDate(pw.getUTCDate()-7);let claim=null;
  try{const L=await rpc('tourney_board',{wk:pw.toISOString().slice(0,10)});if(L&&L.mine&&L.mine.done&&!L.mine.claimed)claim=L.mine}catch(e){}
  WKS={mine:B.mine,claim}}catch(e){WKS=null}wkRow()}
wkRow();
{const _a=drawAcct;drawAcct=function(){_a.apply(this,arguments);try{wkRow();wkLoad()}catch(e){}}}
setTimeout(function t(){try{if(sb&&ACC){wkLoad();return}wkRow()}catch(e){}setTimeout(t,3000)},1500);
/* after a scored run finishes, refresh */
{const _f=wkFinish;wkFinish=function(){const r=_f.apply(this,arguments);return Promise.resolve(r).then(()=>{WKT=0})}}
/* Tournament Hall: choose between Sit & Go and the Weekly Showdown */
{const _t=twAct;twAct=async function(id){
 if(id==='tourney'&&!MP&&TW.sc&&!CT[TW.sc]&&TW.sc!=='hike'&&TW.sc!=='bay'&&TW.sc!=='sov'&&!isRd()){
  return twPanel('🏆 Tournament Hall',b=>{twNote(b,'🏁 Weekly Showdown',wkLine(1)[0],'Play',async()=>{$('twpanel').style.display='none';TW.fromTown=1;hideTown();await wkPlay(true);if(!MP){TW.fromTown=0;openTown()}else{$('tbtown').style.display='inline-block';townHint()}});
   twNote(b,'🏆 Sit & Go','$500 entry, 1,500 chips, rising blinds, knockout bounties and prizes.','Sit down',()=>{$('twpanel').style.display='none';_t.call(this,'tourney_sng')})})}
 if(id==='tourney_sng')id='tourney';return _t.call(this,id)}}
/* the world guide gets a quiet note at the top */
{const _w=worldFill;worldFill=function(b,menu){if(!menu){twNote(b,'🏁 Weekly Showdown',wkLine(1)[0],'Play',()=>{$('twpanel').style.display='none';TW.fromTown=1;hideTown();wkPlay(true).then(()=>{if(!MP){TW.fromTown=0;openTown()}else{$('tbtown').style.display='inline-block';townHint()}})})}return _w.apply(this,arguments)}}
/* Claude-orange styling for the Weekly Showdown */
{const st=document.createElement('style');st.textContent=`#wkrow{border:2px solid #D97757;background:#2a1710;border-radius:12px}#wkrow b{color:#f3b79f}#wkrow button,.wkc button{background:#D97757;color:#1a0d07;font-weight:800}#wkrow button:disabled,.wkc button:disabled{opacity:.6}.wkc{border-color:#D97757;background:linear-gradient(135deg,#D9775733,#0006)}`;document.head.append(st)}
