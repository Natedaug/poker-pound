/* ===== v19: community — player profiles, bot directory, wall, feed, presence ===== */
PREFK.push('pp_cw');
{const st=document.createElement('style');st.textContent=`
#cmsheet{position:fixed;inset:0;background:#0A1F1A;z-index:14;display:none;align-items:flex-start;justify-content:center;padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px));overflow-y:auto}
#cmsheet .pbox{max-width:400px;gap:12px;text-align:left;margin:0 auto}#cmbody{display:flex;flex-direction:column;gap:10px}
.cm-top{display:flex;align-items:center;gap:14px}.cm-av{width:68px;height:68px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;border:3px solid var(--gold);flex:none}
.cm-nm{font-size:22px;font-weight:800;line-height:1.1}.cm-sub{font-size:13px;opacity:.75;margin-top:3px}.cm-on{color:#6fe38a;font-weight:700}
.cm-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cm-grid>div{background:#0006;border-radius:10px;padding:9px 6px;text-align:center}.cm-grid b{display:block;font-size:17px;color:var(--gold);line-height:1.15}.cm-grid span{font-size:10.5px;letter-spacing:.06em;opacity:.7;text-transform:uppercase}
.cm-sec{font-size:11px;letter-spacing:.14em;color:var(--gold);opacity:.85;margin-top:4px}
.cm-acts{display:flex;flex-wrap:wrap;gap:6px}.cm-acts button{flex:1 1 30%;padding:9px 6px;font-size:13px;background:#ffffff1f;color:var(--cream)}.cm-acts button.p{background:var(--gold);color:#111}
.cm-w{background:#0006;border-radius:8px;padding:8px 10px;font-size:13px;display:flex;gap:8px;align-items:center;cursor:pointer}.cm-w i{font-style:normal;font-size:18px}.cm-w small{opacity:.6;margin-left:auto;font-size:11px;white-space:nowrap}
.cm-bio{font-size:14px;line-height:1.5;opacity:.92}.cm-q{font-style:italic;opacity:.85;font-size:14px;border-left:3px solid var(--gold);padding-left:10px}
.cm-msg{font-size:12.5px;min-height:16px;color:#ffd47a}
.lbrow{cursor:pointer}.lbrow .pd{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:#777}.lbrow .pd.on{background:#6fe38a}
.lbrow small{opacity:.65;font-size:11px;display:block}
#lbpanel .tabs{flex-wrap:wrap}#lbpanel .tabs button{flex:1 1 28%}
#blb{position:relative}#blb .bdg{position:absolute;top:-6px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#e5484d;color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 4px}
`;document.head.append(st)}
const CM_E=a=>String(a==null?'':a).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cmAgo=t=>{if(!t)return'';const s=(Date.now()-new Date(t))/1000;if(s<90)return'just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';return Math.floor(s/86400)+'d ago'};
const cmOn=t=>t&&Date.now()-new Date(t)<6*60000;
const cmLvl=p=>Math.floor(Math.sqrt(((p&&p.xp)||0)/100))+1;
const cmTitle=L=>L>=13?'Sovereign contender':L>=6?'Neon Bay high roller':'Poker Town regular';
const CM_W={cheer:['🔥','cheered','cheered you on'],gg:['👏','said GG to','said GG'],respect:['🎩','tipped a hat to','tipped their hat'],rematch:['🔁','wants a rematch with','wants a rematch'],challenge:['⚔️','challenged','challenged you to a heads-up']};
const CM_F={bigpot:n=>'won a $'+(+n).toLocaleString('en-US')+' pot 💰',level:n=>'reached level '+n+' ⬆️',camp:n=>'cleared campaign stage '+n+' 🏁',streak:n=>'is on a '+n+'-hand win streak 🔥',tourney:()=>'won a tournament 🏆',hof:()=>'had the Hand of the Day ⭐'};
const cmMoney=n=>typeof money==='function'?money(n):'$'+(+n).toLocaleString('en-US');
function cmSheet(){let s=$('cmsheet');if(!s){s=document.createElement('div');s.id='cmsheet';s.innerHTML='<div class="pbox"><div style="display:flex;justify-content:flex-end"><button id="cmx" style="width:44px;height:44px;border-radius:50%;padding:0;background:#ffffff1f;color:var(--cream);font-size:18px">✕</button></div><div id="cmbody"></div></div>';document.body.append(s);$('cmx').onclick=cmClose}return s}
function cmClose(){const s=$('cmsheet');if(s)s.style.display='none'}
function cmOpen(html){const s=cmSheet();$('cmbody').innerHTML=html;s.style.display='flex';s.scrollTop=0}
async function cmGet(t,q){try{const r=await q;if(r.error)return null;return r.data||[]}catch(e){return null}}
/* ---------- player profile ---------- */
async function comShow(id){if(!sb||!ACC){return}
 cmOpen('<div class="dim" style="text-align:center;padding:40px 0">Loading…</div>');
 let r;try{r=await sb.from('profiles').select('*').eq('id',id).single()}catch(e){}
 if(!r||r.error||!r.data){cmOpen('<div class="dim" style="text-align:center;padding:40px 0">Could not load that player.</div>');return}
 const p=r.data,pr=(p.progress&&typeof p.progress==='object')?p.progress:{},me=p.id===ACC.id,L=cmLvl(pr);
 const [wall,feed,fr]=await Promise.all([cmGet('wall',sb.from('wall').select('*').eq('to_id',id).order('created_at',{ascending:false}).limit(8)),cmGet('feed',sb.from('feed').select('*').eq('user_id',id).order('created_at',{ascending:false}).limit(4)),me?Promise.resolve([]):cmGet('f',sb.from('friendships').select('friend_id').eq('user_id',ACC.id).eq('friend_id',id))]);
 let names={};if(wall&&wall.length){const ids=[...new Set(wall.map(x=>x.from_id))];const n=await cmGet('p',sb.from('profiles').select('id,username,avatar').in('id',ids));(n||[]).forEach(x=>names[x.id]=x)}
 const isF=fr&&fr.length>0,wr=p.hands_played>=5?Math.round(p.hands_won/p.hands_played*100)+'%':'–',h=(PROG.h2h||{})[id],on=cmOn(p.last_seen);
 const hn=typeof hname==='function'&&p.best_rank>=0&&p.best_rank<=8?hname(p.best_rank):'–';
 let h2='<div class="cm-top"><div class="cm-av" style="background:'+CM_E(p.color||'#123')+'33;'+cmFr(pr)+'">'+CM_E(p.avatar)+'</div><div><div class="cm-nm">'+CM_E(p.username)+(me?' <small style="font-size:12px;opacity:.6">(you)</small>':'')+'</div><div class="cm-sub">Level '+L+' · '+cmTitle(L)+'</div>'+cmTi(pr)+'<div class="cm-sub">'+(p.last_seen?(on?'<span class="cm-on">● Online now</span>':'Last seen '+cmAgo(p.last_seen)):'Member since '+new Date(p.created_at).toLocaleDateString('en-US',{month:'short',year:'numeric'}))+'</div></div></div>';
 h2+='<div class="cm-grid"><div><b>'+cmMoney(p.bankroll)+'</b><span>Bankroll</span></div><div><b>'+wr+'</b><span>Win rate</span></div><div><b>'+(p.hands_played||0).toLocaleString('en-US')+'</b><span>Hands</span></div><div><b>'+cmMoney(p.biggest_pot||0)+'</b><span>Biggest pot</span></div><div><b>'+CM_E(hn.replace(/^a /,''))+'</b><span>Best hand</span></div><div><b>'+((p.week_start===weekStart()?p.week_net:0)>0?'+':'')+(p.week_start===weekStart()?p.week_net:0)+'</b><span>This week</span></div><div><b>'+((pr.ach||[]).length)+'</b><span>Badges</span></div><div><b>'+Math.min(pr.camp||0,35)+'</b><span>Campaign</span></div><div><b>'+(p.streak||0)+'</b><span>Day streak</span></div></div>';
 if(h)h2+='<div class="cm-bio">Head-to-head: you <b>'+h.w+'</b> – <b>'+h.l+'</b> them</div>';
 const hx=typeof cmHosting==='function'?cmHosting(id):null;if(hx&&!MP)h2+='<div class="cm-acts"><button class="p" id="cmjoin">🃏 Join '+CM_E(p.username)+'\u2019s table'+(hx.bots>0&&hx.humans+hx.bots>=hx.size?' (ask to sit)':'')+'</button></div>';
 if(!me){h2+='<div class="cm-sec">SAY SOMETHING</div><div class="cm-acts">'+['cheer','gg','respect','rematch','challenge'].map(k=>'<button data-k="'+k+'">'+CM_W[k][0]+' '+({cheer:'Cheer',gg:'GG',respect:'Respect',rematch:'Rematch?',challenge:'Challenge'})[k]+'</button>').join('')+'</div><div class="cm-sec">SEND A GIFT <span style="opacity:.6;letter-spacing:0">(they get 90%)</span></div><div class="cm-acts">'+[50,100,250].map(a=>'<button data-g="'+a+'">🎁 $'+a+'</button>').join('')+'</div><div class="cm-msg" id="cmmsg"></div><div class="cm-acts"><button class="p" id="cmfr">'+(isF?'✓ Friends · tap to remove':'➕ Add friend')+'</button></div>'}
 if(feed&&feed.length)h2+='<div class="cm-sec">RECENT</div>'+feed.map(f=>'<div class="cm-w"><i>•</i><span>'+(CM_F[f.kind]?CM_F[f.kind](f.n):'')+'</span><small>'+cmAgo(f.created_at)+'</small></div>').join('');
 h2+='<div class="cm-sec">WALL</div>'+(wall===null?'<div class="dim">The wall opens once <b>supabase-update-9.sql</b> has been run.</div>':wall.length?wall.map(w=>{const f=names[w.from_id]||{username:'Someone',avatar:'🙂'};const t=w.kind==='gift'?'gifted '+(me?'you':CM_E(p.username))+' '+cmMoney(w.amount)+' 🎁':(CM_W[w.kind]?(me?CM_W[w.kind][2]:CM_W[w.kind][1]+' '+CM_E(p.username)):'');return'<div class="cm-w" data-u="'+w.from_id+'"><i>'+CM_E(f.avatar)+'</i><span><b>'+CM_E(f.username)+'</b> '+t+'</span><small>'+cmAgo(w.created_at)+'</small></div>'}).join(''):'<div class="dim">Nothing here yet'+(me?'.':'. Be the first.')+'</div>');
 $('cmbody').innerHTML=h2;if(me)cmSeen();
 const msg=t=>{const m=$('cmmsg');if(m)m.textContent=t};
 $('cmbody').querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{try{await rpc('post_wall',{to_id:id,kind:b.dataset.k});msg(CM_W[b.dataset.k][0]+' Sent!');comShow(id)}catch(e){msg(/function|does not exist/i.test(e.message||'')?'Run supabase-update-9.sql first.':(e.message||'Could not send'))}});
 $('cmbody').querySelectorAll('[data-g]').forEach(b=>b.onclick=async()=>{const a=+b.dataset.g;if(ACC.bankroll<a){msg('Not enough bankroll.');return}try{const nb=await rpc('send_gift',{to_id:id,amount:a});if(typeof nb==='number'){ACC.bankroll=nb;drawAcct()}msg('🎁 Sent $'+a+' (they got $'+Math.floor(a*.9)+')');if(typeof toast==='function')toast('🎁 Gift sent to '+p.username);comShow(id)}catch(e){msg(/function|does not exist/i.test(e.message||'')?'Run supabase-update-9.sql first.':(e.message||'Could not send'))}});
 $('cmbody').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>comShow(b.dataset.u));
 const jb=$('cmjoin');if(jb){const hx2=cmHosting(id);jb.onclick=()=>hx2&&cmJoinTable(hx2)}
 const fb=$('cmfr');if(fb)fb.onclick=async()=>{try{if(isF)await sb.from('friendships').delete().eq('user_id',ACC.id).eq('friend_id',id);else{const a=await sb.from('friendships').insert({user_id:ACC.id,friend_id:id});if(a.error&&!/duplicate|unique/i.test(a.error.message))throw a.error}comShow(id);if($('lbpanel').style.display==='flex')drawLb()}catch(e){msg(e.message||'Could not update')}}}
/* ---------- bot directory ---------- */
const CM_SH={nate:1,ben:1,matty:1,todd:1,jake:1,loyd:1,chris:1,pete:1};
function cmBots(){const m=new Map();ROSTER.forEach(r=>{if(!m.has(r[0]))m.set(r[0],{n:r[0],e:r[1],t:r[2]})});SHN.forEach(s=>m.set(s[0],{n:s[0],e:s[1],t:'shack',bio:s[3]}));return[...m.values()]}
function cmBotInfo(b){const sty=STY[b.t],bh=(PROG.bh||{})[b.n]||{w:0,l:0},met=(PROG.met||{})[b.n]||0;const lv=typeof trustLv==='function'?trustLv(met):0,at=[1,5,25,80];
 const bio=b.bio||(typeof TW_BIO!=='undefined'&&TW_BIO[b.n])||(sty?sty.desc+'.':'Hangs around the tables.');
 const q=(typeof TALKN!=='undefined'&&TALKN[b.n]&&TALKN[b.n].w)?TALKN[b.n].w[0]:'';return{sty,bh,met,lv,next:at[lv]||null,bio,q}}
function botShow(name){const b=cmBots().find(x=>x.n===name);if(!b){return}const i=cmBotInfo(b),res=['Wildman','Sady','Dennis','Ronnie'].indexOf(b.n)>=0;
 const LN=typeof TR_LN!=='undefined'?TR_LN:['Not met','Just met','Acquaintance','Friend','Regular'];
 const tot=i.bh.w+i.bh.l;
 cmOpen('<div class="cm-top"><div class="cm-av" style="background:#ffffff14">'+CM_E(b.e)+'</div><div><div class="cm-nm">'+CM_E(b.n)+'</div><div class="cm-sub">'+(b.t==='shack'?'Shack regular':res?'Resident regular':'Table regular')+' · 🤖 bot</div><div class="cm-sub">'+LN[i.lv]+(i.next?' · '+(i.next-i.met)+' more hands to level up':'')+'</div></div></div>'
 +'<div class="cm-bio">'+CM_E(i.bio)+'</div>'+(i.q?'<div class="cm-q">“'+CM_E(i.q)+'”</div>':'')
 +(i.sty?'<div class="cm-sec">PLAYING STYLE</div><div class="cm-bio">'+CM_E(i.sty.desc)+'</div>':'')
 +'<div class="cm-grid"><div><b>'+i.met+'</b><span>Hands together</span></div><div><b>'+i.bh.w+'–'+i.bh.l+'</b><span>You vs them</span></div><div><b>'+(tot?Math.round(i.bh.w/tot*100)+'%':'–')+'</b><span>Your edge</span></div></div>'
 +'<div class="cm-bio" style="opacity:.7">'+(res?'You can find '+CM_E(b.n)+' wandering Poker Town. Chat with them and sit down at their table: they remember how you play.':b.t==='shack'?'Usually around The Shack. They remember how you play.':'Sits down at tables all over the app. The more you play with them, the better they know you.')+'</div>');}
/* record your results against each bot */
{const _h=handDone;handDone=function(){let pre=null;try{const me=P[ME];if(me&&!SPEC&&WIN&&me.hand&&me.hand.length&&doneG!==G){const w=WIN.w.find(x=>x.i===ME);pre={w:!!w,bots:P.map((q,i)=>({q,i})).filter(o=>o.i!==ME&&o.q.bot&&!o.q.empty&&o.q.hand&&o.q.hand.length).map(o=>({n:o.q.n,w:WIN.w.some(x=>x.i===o.i)})),amt:w?w.a:0}}}catch(e){}
  _h.apply(this,arguments);try{if(pre){if(!PROG.bh)PROG.bh={};pre.bots.forEach(b=>{if(pre.w===b.w)return;const r=PROG.bh[b.n]||(PROG.bh[b.n]={w:0,l:0});if(pre.w)r.w++;else r.l++});
   if(pre.w&&pre.amt>=3000)cmFeed('bigpot',pre.amt);if(pre.w&&[5,10,15,20,30].indexOf(PROG.streak)>=0)cmFeed('streak',PROG.streak)}}catch(e){}}}
{const _a=addXp;addXp=function(n){const b=lvl();_a.apply(this,arguments);if(lvl()>b&&b>=1)cmFeed('level',lvl())}}
let cmCamp=-1;setInterval(()=>{try{if(!ACC)return;if(cmCamp<0){cmCamp=PROG.camp||0;return}if(PROG.camp>cmCamp){cmCamp=PROG.camp;cmFeed('camp',PROG.camp)}}catch(e){}},4000);
function cmFeed(k,n){if(!sb||!ACC)return;rpc('post_feed',{kind:k,n:Math.round(n)}).catch(()=>{})}
/* ---------- leaderboards: new tabs + clickable rows ---------- */
{const tabs=document.querySelector('#lbpanel .tabs');[['bots','🤖 Bots'],['feed','📰 Feed']].forEach(a=>{if($('lbt-'+a[0]))return;const b=document.createElement('button');b.id='lbt-'+a[0];b.textContent=a[1];b.onclick=()=>{lbTab=a[0];drawLb()};tabs.append(b)});
 $('lbt-bank').textContent='🏆 Bankroll';$('lbt-week').textContent='📈 This week';$('lbt-friends').textContent='👥 Friends'}
function cmFr(pr){try{const id=pr&&pr.shop&&pr.shop.eq&&pr.shop.eq.frame;return id&&/^[a-z]{2,8}$/.test(id)?frameCss(id):''}catch(e){return ''}}
function cmTi(pr){try{const id=pr&&pr.shop&&pr.shop.eq&&pr.shop.eq.title,it=id&&/^[a-z]{2,8}$/.test(id)&&typeof cxGet==='function'&&cxGet('title',id);return it&&id!=='rookie'?'<div class="cm-sub" style="color:#e3b23c">“'+CM_E(it.n)+'”</div>':''}catch(e){return ''}}
const cmMed=i=>i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1)+'.';
drawLb=async function(){
 const l=$('lblist'),err=$('lberr');l.innerHTML='';err.textContent='';
 ['bank','week','friends','bots','feed'].forEach(t=>{const e=$('lbt-'+t);if(e)e.classList.toggle('on',lbTab===t)});
 $('lbadd').style.display=lbTab==='friends'&&ACC?'flex':'none';
 if(lbTab==='bots'){cmBots().map(b=>({b,i:cmBotInfo(b)})).sort((a,c)=>(c.i.met-a.i.met)||a.b.n.localeCompare(c.b.n)).forEach(o=>{const d=document.createElement('div');d.className='lbrow';const tot=o.i.bh.w+o.i.bh.l;
   d.innerHTML='<span>'+CM_E(o.b.e)+' <b style="color:inherit">'+CM_E(o.b.n)+'</b><small>'+(o.i.sty?CM_E(o.i.sty.desc.split(/[,.]/)[0]):'Shack regular')+'</small></span><b>'+(tot?o.i.bh.w+'–'+o.i.bh.l:(o.i.met?o.i.met+' hands':'new'))+'</b>';d.onclick=()=>botShow(o.b.n);l.append(d)});return}
 if(!sb||!ACC){l.innerHTML='<div class="dim">Sign in to see leaderboards, friends and the community feed.</div>';return}
 try{let rows=[],val,sub=()=>'';
  const sel=async(f)=>{let r=await f('id,username,avatar,color,bankroll,last_seen');if(r.error)r=await f('id,username,avatar,color,bankroll');return r};
  if(lbTab==='bank'){const r=await sel(c=>sb.from('profiles').select(c).order('bankroll',{ascending:false}).limit(20));rows=r.data||[];val=x=>money(x.bankroll)}
  else if(lbTab==='week'){const r=await sb.from('profiles').select('id,username,avatar,color,week_net').eq('week_start',weekStart()).order('week_net',{ascending:false}).limit(20);if(r.error)throw r.error;rows=r.data||[];val=x=>(x.week_net>0?'+':'')+x.week_net+' chips'}
  else if(lbTab==='feed'){const [f,fr]=await Promise.all([sb.from('feed').select('*').order('created_at',{ascending:false}).limit(40),sb.from('friendships').select('friend_id').eq('user_id',ACC.id)]);if(f.error)throw f.error;const fs=new Set((fr.data||[]).map(x=>x.friend_id));
    const ids=[...new Set((f.data||[]).map(x=>x.user_id))];const n=ids.length?await sb.from('profiles').select('id,username,avatar').in('id',ids):{data:[]};const nm={};(n.data||[]).forEach(x=>nm[x.id]=x);
    if(!(f.data||[]).length){l.innerHTML='<div class="dim">Quiet so far. Win a big pot, level up or clear a campaign stage and you will show up here.</div>';cmSeen();return}
    (f.data).forEach(x=>{const u=nm[x.user_id]||{username:'Someone',avatar:'🙂'};const d=document.createElement('div');d.className='lbrow'+(x.user_id===ACC.id?' me':'');d.innerHTML='<span>'+CM_E(u.avatar)+' <b style="color:inherit">'+CM_E(u.username)+'</b>'+(fs.has(x.user_id)?' ★':'')+'<small>'+(CM_F[x.kind]?CM_F[x.kind](x.n):'')+'</small></span><small>'+cmAgo(x.created_at)+'</small>';d.onclick=()=>comShow(x.user_id);l.append(d)});cmSeen();return}
  else{const f=await sb.from('friendships').select('friend_id').eq('user_id',ACC.id);if(f.error)throw f.error;const ids=(f.data||[]).map(x=>x.friend_id).concat([ACC.id]);
   const r=await sel(c=>sb.from('profiles').select(c).in('id',ids));rows=(r.data||[]).sort((a,b)=>(new Date(b.last_seen||0))-(new Date(a.last_seen||0))||b.bankroll-a.bankroll);val=x=>money(x.bankroll)+(PROG.h2h[x.id]?' · you '+PROG.h2h[x.id].w+'–'+PROG.h2h[x.id].l:'');sub=x=>{const h=typeof cmHosting==='function'?cmHosting(x.id):null;return (h?'<span class="pd on"></span>🃏 Hosting a table · tap to join':x.last_seen?(cmOn(x.last_seen)?'<span class="pd on"></span>Online now':'<span class="pd"></span>Active '+cmAgo(x.last_seen)):'')}}
  if(!rows.length){l.innerHTML='<div class="dim">'+(lbTab==='friends'?'No friends yet. Tap any player on the leaderboard and add them.':'Nobody here yet.')+'</div>';return}
  rows.forEach((x,i)=>{const d=document.createElement('div');d.className='lbrow'+(x.id===ACC.id?' me':'');
   const a=document.createElement('span');a.innerHTML=(lbTab==='friends'?'':cmMed(i)+' ')+CM_E(x.avatar)+' '+CM_E(x.username)+(sub(x)?'<small>'+sub(x)+'</small>':'');const v=document.createElement('b');v.textContent=val(x);d.append(a,v);
   if(lbTab==='friends'&&x.id!==ACC.id){const rm=document.createElement('button');rm.textContent='✕';rm.onclick=e=>{e.stopPropagation();rmFriend(x.id)};d.append(rm)}
   d.onclick=()=>{const h=lbTab==='friends'&&typeof cmHosting==='function'?cmHosting(x.id):null;if(h&&!MP&&!(typeof TW!=='undefined'&&TW.open))cmJoinTable(h);else comShow(x.id)};l.append(d)})}
 catch(e){err.textContent='Could not load. Did you run the latest supabase-update files?'}};
/* ---------- presence + "while you were away" ---------- */
function cmSeen(){try{localStorage.setItem('pp_cw',new Date().toISOString())}catch(e){}cmBadge(0)}
function cmBadge(n){const b=$('blb');if(!b)return;let e=b.querySelector('.bdg');if(!n){if(e)e.remove();return}if(!e){e=document.createElement('span');e.className='bdg';b.append(e)}e.textContent=n>9?'9+':n}
let cmDone=0;
async function cmDigest(){if(!sb||!ACC||cmDone)return;cmDone=1;
 let since;try{since=localStorage.getItem('pp_cw')}catch(e){}if(!since){cmSeen();return}
 const w=await cmGet('w',sb.from('wall').select('*').eq('to_id',ACC.id).gt('created_at',since).order('created_at',{ascending:false}).limit(30));
 const fr=await cmGet('f',sb.from('friendships').select('friend_id').eq('user_id',ACC.id));let fe=[];
 if(fr&&fr.length)fe=await cmGet('fe',sb.from('feed').select('*').in('user_id',fr.map(x=>x.friend_id)).gt('created_at',since).limit(20))||[];
 const nw=(w||[]).length,gift=(w||[]).filter(x=>x.kind==='gift').reduce((s,x)=>s+x.amount,0);
 if(nw||fe.length){cmBadge(nw+fe.length);const bits=[];if(nw)bits.push(nw+' on your wall'+(gift?' (incl. '+cmMoney(gift)+' in gifts)':''));if(fe.length)bits.push(fe.length+' friend moment'+(fe.length>1?'s':''));if(typeof toast==='function')setTimeout(()=>toast('💌 While you were away: '+bits.join(', ')),1500);
  if(gift){try{const r=await sb.from('profiles').select('bankroll').eq('id',ACC.id).single();if(r.data){ACC.bankroll=r.data.bankroll;drawAcct()}}catch(e){}}}}
setInterval(()=>{try{if(!sb||!ACC)return;cmDigest();rpc('touch_seen').catch(()=>{})}catch(e){}},4*60000);
setTimeout(function t(){try{if(sb&&ACC){cmDigest();rpc('touch_seen').catch(()=>{});return}}catch(e){}setTimeout(t,2500)},2500);
/* tap an opponent at the table to see who they are */
{const sc=$('seats'),old=sc.onclick;sc.onclick=function(e){try{const el=e.target.closest('.seat');if(el&&MP&&!e.target.closest('.card')){const i=(+el.id.slice(1)+ME)%P.length,q=P[i];if(q&&!q.empty&&i!==ME){if(q.aid&&ACC){comShow(q.aid);return}if(q.bot&&cmBots().some(b=>b.n===q.n)){botShow(q.n);return}}}}catch(x){}return old.call(this,e)}}
