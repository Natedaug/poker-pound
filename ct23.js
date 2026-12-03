/* ===== v23: ask-to-sit (host picks which bot goes) + friends' tables ===== */
{const st=document.createElement('style');st.textContent=`
#sitreq{position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top,0px));width:min(94vw,400px);z-index:55;background:#0b1a16;border:1.5px solid var(--gold);border-radius:18px;padding:14px;box-shadow:0 14px 40px #000c;display:none;flex-direction:column;gap:10px;color:var(--cream);text-align:left}
#sitreq .t{font-size:16px;font-weight:800;line-height:1.3}#sitreq .m{font-size:13.5px;opacity:.85}
#sitreq .bl{display:grid;grid-template-columns:1fr 1fr;gap:6px}#sitreq .bl button{padding:10px 6px;font-size:14px;background:#ffffff1f;color:var(--cream);display:flex;flex-direction:column;align-items:center;gap:2px;line-height:1.15}#sitreq .bl small{opacity:.65;font-size:11px}
#sitreq .r{display:flex;gap:8px}#sitreq .r button{flex:1;padding:10px;font-size:14px}`;document.head.append(st)}
const sitBox=(()=>{const d=document.createElement('div');d.id='sitreq';document.body.append(d);return d})();
function sitRender(){const R=MP&&MP.req||[];if(!MP||!MP.isHost||!R.length){sitBox.style.display='none';return}
 const r=R[0],bots=P.map((p,i)=>({p,i})).filter(o=>o.p.bot&&!o.p.empty);
 sitBox.innerHTML='<div class="t">'+CM_E(r.av||'🙂')+' '+CM_E(r.name)+' wants to sit down'+(R.length>1?' <span style="opacity:.6;font-weight:600">(+'+(R.length-1)+' waiting)</span>':'')+'</div><div class="m">Every seat is taken. Pick a bot to send home:</div><div class="bl">'+bots.map(o=>'<button data-s="'+o.i+'">'+CM_E(o.p.em||'🤖')+' '+CM_E(o.p.n)+'<small>$'+(+o.p.chips||0).toLocaleString('en-US')+'</small></button>').join('')+'</div><div class="r"><button class="g" id="sitno" style="background:#ffffff1f;color:var(--cream)">Decline</button>'+(r.aid&&typeof comShow==='function'?'<button id="sitpf" style="background:#ffffff1f;color:var(--cream)">Profile</button>':'')+'</div>';
 sitBox.style.display='flex';
 sitBox.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>sitAccept(r.uid,+b.dataset.s));
 $('sitno').onclick=()=>sitDecline(r.uid);const pf=$('sitpf');if(pf)pf.onclick=()=>comShow(r.aid)}
function askSit(m,u){if(!MP.req)MP.req=[];let r=MP.req.find(x=>x.uid===u);
 if(!r){r={uid:u,name:String(m.name||'Player').slice(0,12),av:String(m.av||'').slice(0,8),col:m.col,acct:m.acct,fr:m.fr,cx:m.cx,aid:m.aid,t:Date.now()};MP.req.push(r);
  r.timer=setTimeout(()=>{/* host didn't answer: send the shortest stack home so the guest isn't stuck */
   if(!MP||!MP.req||MP.req.indexOf(r)<0)return;const bots=P.map((p,i)=>({p,i})).filter(o=>o.p.bot&&!o.p.empty).sort((a,b)=>a.p.chips-b.p.chips);if(bots.length)sitAccept(u,bots[0].i);else sitDecline(u)},30000);
  try{if(typeof toast==='function')toast('🪑 '+r.name+' wants to sit down')}catch(e){}}
 send({to:u,t:'ask'});sitRender()}
function sitDone(u){if(!MP.req)return;const r=MP.req.find(x=>x.uid===u);if(r){clearTimeout(r.timer);MP.req=MP.req.filter(x=>x!==r)}sitRender()}
function sitAccept(u,seat){const r=MP.req&&MP.req.find(x=>x.uid===u);if(!r)return;
 if(!P[seat]||!P[seat].bot){sitRender();return}
 const free=P.filter(p=>p.empty).length;
 MP.q.push({k:'join',uid:u,name:r.name,av:r.av,col:r.col,acct:r.acct,fr:r.fr,cx:r.cx,aid:r.aid,seat});
 const nm=P[seat].n;send({to:u,t:'wait'});try{log(r.name+' takes '+nm+'’s seat next hand',false)}catch(e){}sitDone(u);try{render()}catch(e){}}
function sitDecline(u){send({to:u,t:'declined'});sitDone(u)}
/* a guest who leaves while waiting clears the request */
setInterval(()=>{try{if(MP&&MP.isHost&&MP.req&&MP.req.length)sitRender()}catch(e){}},2000);
/* ---- friends' tables ---- */
function cmTables(){const out=[];try{if(LB)Object.values(LB.presenceState()).forEach(a=>a.forEach(x=>{if(x.code)out.push(x)}))}catch(e){}return out}
function cmHosting(id){return id?cmTables().find(x=>x.aid===id):null}
function cmJoinTable(x){cmClose();$('lbpanel').style.display='none';if(MP){toast('Leave your table first');return}
 const go=()=>{try{joinTable(x.code)}catch(e){toast('Could not join')}};
 if(typeof TW!=='undefined'&&TW.open){toast('Joining '+x.host+'’s table…');try{sessionStorage.setItem('pp_backtown','1')}catch(e){}location.reload();return}
 go()}
