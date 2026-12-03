/* ---------- v102: Poker Only play style + the solid poker loop (ct92).
   PS (window.PS) is the public hook: PS.poker() -> true in Poker Only; PS.set('poker'|'full'); PS.goalSources.push(()=>({ic,t,s,fn})) adds a row to the poker Next Up card
   (Pip's lessons patch: push your "today's lesson" row here); PS.onHand.push(info=>{}) observes every finished hand.
   State: localStorage pp_style ('poker'|'full') mirrored to PROG.pf.style (cloud). Everything else of this block lives in PROG.pf: skills (sk, st), weekly goals (wk), poker-side
   collection routes (cx), poker rooms unlocked by level (rooms), invitation pacing (lastEnc, lastRival). PROG.story is never touched except through the existing ST / TMP80 / ENDINGS APIs
   and the same lab-message handlers (fr_greet, fr_q, fr_help, fr_tell, fr_trust, pilgrim, ending-done), so Town and Poker Only share one save.
   Rewards are XP and cosmetics only, never bankroll. Poker rules, odds and payouts are untouched. ---------- */
(()=>{
const $$=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,fn)=>{const b=el('button',c,x);b.type='button';if(fn)b.onclick=fn;return b};
const J=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const W=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const RK={light:0,standard:1,deep:2};
const PFD=()=>({style:'',sk:{},st:{},wk:{k:'',p:{},done:[],g:[]},cx:{},rooms:{},games:[],sess:0,best:{streak:0,pot:0},lastEnc:0,lastRival:0,last:'holdem',stk:0,day:{d:'',h:0,w:0,bs:0},pq:{}});
function PF(){if(!PROG.pf||typeof PROG.pf!=='object')PROG.pf={};const d=PFD(),p=PROG.pf;for(const k in d){if(p[k]===undefined||typeof p[k]!==typeof d[k]||Array.isArray(p[k])!==Array.isArray(d[k]))p[k]=d[k]}return p}
const mode=()=>{const l=J('pp_style','');if(l==='poker'||l==='full')return l;try{const s=PF().style;if(s==='poker'||s==='full')return s}catch(e){}return ''};
const poker=()=>mode()==='poker';
const ST_=()=>window.ST||null;
const day=()=>new Date().toISOString().slice(0,10);
const L_=()=>{try{return lvl()}catch(e){return 1}};
const atTable=()=>{try{return !!MP&&!MP.tut&&!SPEC}catch(e){return false}};
const PS={poker,mode,set:(m,q)=>setMode(m,q),goalSources:[],onHand:[],goals:()=>goals(),quick:g=>quick(g),skills:()=>SK.map(s=>({id:s.id,n:s.n,c:cnt(s),tier:PF().st[s.id]|0})),stars:()=>stars(),invites:()=>invites(),openStory:()=>storySheet(),openGoals:()=>goalsSheet(),avail:sc=>avail(sc)};
window.PS=PS;

/* ================= styles ================= */
{const st=el('style');st.textContent=`
#pfmenu,#pfnext,#pfstory{display:none;flex:0 0 auto;text-align:left;flex-direction:column;gap:8px;color:#fff}
body.ps-poker #pfmenu,body.ps-poker #pfnext,body.ps-poker #pfstory{display:flex}
body.ps-poker #hero,body.ps-poker #storycard,body.ps-poker #bitcard,body.ps-poker #mgames,body.ps-poker #disco,body.ps-poker #nextup,body.ps-poker #worldcard,body.ps-poker #arcrow,body.ps-poker #wmapbtn,body.ps-poker #townlist,body.ps-poker #menu .townrow,body.ps-poker #tabbar button[data-t=town]{display:none!important}
body.ps-poker:not(.pf-camp) #campcard,body.ps-poker:not(.pf-pound) #poundcard{display:none!important}
#pfquick{min-height:84px;border-radius:22px;border:1.5px solid var(--gold);background:linear-gradient(160deg,#2f7a4f,#17402f 70%);color:#fff;display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:14px 18px;text-align:left;box-shadow:0 10px 26px -10px #000c,inset 0 1px 0 #ffffff30}
#pfquick .pq1{font-size:24px;font-weight:900;letter-spacing:.02em}#pfquick small{font-size:13px;opacity:.88}
#pfquick:active{transform:translateY(1px) scale(.995)}
.pfss{font-size:12.5px;opacity:.85;min-height:18px;padding:0 4px}
#pfgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
@media(max-width:359px){#pfgrid{grid-template-columns:repeat(3,1fr)}}
#pfgrid .pft{min-height:64px;border-radius:14px;border:1px solid #ffffff26;background:linear-gradient(160deg,#ffffff1a,#ffffff08);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px;font-size:11.5px;font-weight:700}
#pfgrid .pft span{font-size:22px;line-height:1}
#pfmenu .pflink,.pflink{height:auto!important;min-height:44px!important;min-height:44px;flex:0 0 auto;padding:10px 14px;background:none;border:0;color:var(--cream);opacity:.78;font-size:13px;text-decoration:underline;align-self:center}
#pfnext,#pfstory{border-radius:20px;padding:14px;background:linear-gradient(135deg,#2a1745,#161027 75%);border:1px solid #e3b23c66;box-shadow:0 12px 28px -10px #000c,inset 0 1px 0 #ffffff1f}
#pfnext .nh,#pfstory .nh{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.14em;color:#e3b23c;font-weight:800;text-transform:uppercase}
.pfr{display:flex;align-items:center;gap:12px;min-height:56px;width:100%;border-radius:14px;border:1px solid #ffffff26;background:linear-gradient(160deg,#ffffff1a,#ffffff08);color:#fff;text-align:left;padding:8px 12px}
.pfr>span{font-size:26px;flex:0 0 32px;text-align:center}.pfr div{display:flex;flex-direction:column;min-width:0;gap:1px;flex:1}.pfr b{font-size:14.5px;line-height:1.25}.pfr small{font-size:12px;opacity:.82;line-height:1.3}
.pfr.inv{border-color:#e3b23c99;background:linear-gradient(160deg,#e3b23c33,#e3b23c11)}
.pfbr{display:flex;gap:8px;flex-wrap:wrap}.pfbr button{flex:1 1 40%;min-height:46px;border-radius:12px;border:1px solid #ffffff2e;background:#ffffff14;color:#fff;font-weight:700;font-size:13.5px;padding:8px 10px}
.pfbr button.g{background:var(--gold);color:#111;border:0}
#pfstory p{margin:0;font-size:13px;line-height:1.4;opacity:.9}
#pre button{min-height:44px}
#pfst{display:none;font-size:11.5px;opacity:.85;text-align:center;line-height:1.2;padding:1px 10px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.ps-poker.pf-tbl #pfst{display:block}
.pfov{position:fixed;inset:0;z-index:9000;display:none;align-items:flex-end;justify-content:center;background:#080610c0;-webkit-tap-highlight-color:transparent}
.pfov.on{display:flex}
.pfsh{width:100%;max-width:460px;max-height:92vh;overflow-y:auto;-webkit-overflow-scrolling:touch;border-radius:22px 22px 0 0;background:linear-gradient(#2a1d44,#150e24);border-top:3px solid var(--gold);color:#fff;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;box-shadow:0 -14px 40px #000a;text-align:left}
.pfsh>*{flex:0 0 auto}
.pfsh .hd{display:flex;align-items:center;gap:10px}.pfsh .hd b{flex:1;font-size:18px}.pfsh .hd .x{width:44px;height:44px;border-radius:50%;border:1px solid #ffffff33;background:#ffffff14;color:#fff;font-size:20px;padding:0}
.pfsh .sec{font-size:12px;letter-spacing:.14em;color:var(--gold);font-weight:800;margin-top:4px}
.pfsh .row{display:flex;align-items:center;gap:10px;min-height:52px;border-radius:14px;border:1px solid #ffffff22;background:#ffffff0f;padding:8px 10px}
.pfsh .row>i{font-style:normal;font-size:24px;flex:0 0 30px;text-align:center}.pfsh .row>div{flex:1;min-width:0;display:flex;flex-direction:column}.pfsh .row b{font-size:14px}.pfsh .row small{font-size:12px;opacity:.8;line-height:1.3}
.pfsh .row button{flex:0 0 auto;min-height:44px;min-width:76px;border-radius:12px;border:0;background:var(--gold);color:#111;font-weight:800;font-size:13px;padding:6px 12px}
.pfsh .row button:disabled{opacity:.45}.pfsh .row.lk{opacity:.55}
.pfsh .pips{display:inline-flex;gap:4px;margin-left:6px}.pfsh .pips u{width:9px;height:9px;border-radius:50%;background:#ffffff33;display:inline-block;text-decoration:none}.pfsh .pips u.on{background:var(--gold)}
.pfsh .bar{height:6px;border-radius:4px;background:#ffffff22;overflow:hidden;margin-top:4px}.pfsh .bar i{display:block;height:100%;background:var(--gold)}
.pfsh .kk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.pfsh .kk div{background:#0007;border-radius:10px;padding:8px 4px;text-align:center}.pfsh .kk b{display:block;font-size:17px;color:var(--gold)}.pfsh .kk span{font-size:10.5px;opacity:.7;letter-spacing:.06em;text-transform:uppercase}
.pfsh .bt{display:flex;flex-direction:column;gap:8px;position:sticky;bottom:-1px;background:linear-gradient(#150e2400,#150e24 12px);padding-top:12px}
.pfsh .bt button,.pfsh .big{min-height:48px;border-radius:14px;border:1px solid #ffffff2e;background:#ffffff14;color:#fff;font-weight:800;font-size:15px;padding:8px 14px}
.pfsh .bt button.g{background:linear-gradient(#ffd25a,#e0a21a);color:#2a1a00;border:0}
.pfsh .dlog{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow-y:auto}
.pfsh .bub{display:flex;gap:8px;align-items:flex-start;font-size:14.5px;line-height:1.42}.pfsh .bub i{font-style:normal;font-size:24px;flex:0 0 28px;text-align:center}.pfsh .bub span{flex:1;padding:8px 11px;border-radius:13px;background:#ffffff16}.pfsh .bub.you{flex-direction:row-reverse}.pfsh .bub.you span{background:#ed407333}.pfsh .bub small{display:block;font-size:11px;opacity:.65;font-weight:700}
.pfsh .plq{background:#cdbf94;color:#2a1d08;border-radius:12px;padding:16px 10px;text-align:center;font-family:Georgia,serif;display:flex;flex-direction:column;gap:6px;box-shadow:inset 0 0 20px #0004}.pfsh .plq .ln{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-weight:800;letter-spacing:.06em;font-size:15px}.pfsh .plq .ln.big{font-size:24px}.pfsh .plq .ln.small{font-size:12.5px}.pfsh .plq u{text-decoration:none;opacity:.28;letter-spacing:0}
.pfsh .cap{font-size:18px;line-height:1.5;font-style:italic;text-align:center;padding:18px 4px;min-height:96px}
#pfchoose{position:fixed;inset:0;z-index:99995;background:radial-gradient(ellipse at 50% 0,#1b5c4c,#07130f 70%);display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px 18px calc(20px + env(safe-area-inset-bottom,0px));color:#fff;text-align:center;overflow:auto}
#pfchoose.on{display:flex}
#pfchoose h2{margin:0;font-size:26px}#pfchoose p{margin:0;font-size:14px;opacity:.85;max-width:340px;line-height:1.45}
#pfchoose button.opt{width:100%;max-width:360px;min-height:92px;border-radius:20px;border:1.5px solid #ffffff33;background:linear-gradient(160deg,#ffffff1c,#ffffff0a);color:#fff;display:flex;flex-direction:column;gap:4px;align-items:flex-start;text-align:left;padding:14px 18px}
#pfchoose button.opt b{font-size:19px}#pfchoose button.opt small{font-size:13px;opacity:.85;line-height:1.35}
#pfchoose button.opt.g{border-color:var(--gold);background:linear-gradient(160deg,#2f7a4f,#17402f 70%)}
#pfinv{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:30;display:none;min-height:44px;border-radius:22px;border:1px solid #e3b23c;background:#1c1230ee;color:#f6e6b8;font-weight:800;font-size:13.5px;padding:8px 16px;box-shadow:0 6px 18px #000a}
#pfinv.on{display:block}
.pfset{display:flex;flex-direction:column;gap:2px}
#pfend{position:fixed;inset:0;z-index:99992;background:linear-gradient(#0a0614,#1a1030);display:none;align-items:flex-end;justify-content:center}#pfend.on{display:flex}
`;document.head.appendChild(st)}

/* ================= generic bottom sheet ================= */
let curOv=null;
function sheet(build,opts){opts=opts||{};if(curOv&&curOv.parentNode)curOv.remove();const o=el('div','pfov on');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 const s=el('div','pfsh');o.appendChild(s);document.body.appendChild(o);curOv=o;
 const close=()=>{if(o.parentNode)o.remove();if(curOv===o)curOv=null;if(opts.onClose)opts.onClose()};
 if(!opts.sticky)o.addEventListener('click',e=>{if(e.target===o)close()});
 build(s,close);return{o,s,close}}
function head(s,title,close,emoji){const h=el('div','hd');if(emoji)h.appendChild(el('i','',emoji));h.appendChild(el('b','',title));const x=btn('x','✕',close);x.setAttribute('aria-label','Close');h.appendChild(x);s.appendChild(h)}
const row=(ic,t,sub,label,fn,dis)=>{const r=el('div','row');r.appendChild(el('i','',ic));const d=el('div');d.appendChild(el('b','',t));if(sub)d.appendChild(el('small','',sub));r.appendChild(d);if(label){const b=btn('',label,fn);if(dis)b.disabled=true;r.appendChild(b)}return r};

/* ================= play style ================= */
function setMode(m,quiet){if(m!=='poker'&&m!=='full')return;W('pp_style',m);try{PF().style=m;saveProg(true)}catch(e){}apply();
 if(!quiet)try{toast(m==='poker'?'Poker only: Town and story are tucked away. Your progress is kept.':'Poker + Town and story: everything is back. Same save.')}catch(e){}}
function apply(){const p=poker();document.body.classList.toggle('ps-poker',p);const b=$$('pfstyle');if(b){b.textContent=p?'Poker only':'Poker + Town';b.classList.toggle('on',p)}
 if(p)draw();try{window.menuTab&&p&&sessionStorage.getItem('pp_tab')==='town'&&menuTab('play')}catch(e){}}
function chooser(){if($$('pfchoose'))return;const o=el('div');o.id='pfchoose';o.setAttribute('role','dialog');o.setAttribute('aria-label','How do you want to play?');
 o.innerHTML='<div style="font-size:40px">♠</div><h2>How do you want to play?</h2><p>You can switch any time in Settings. Your progress is the same either way.</p>';
 const a=btn('opt g','',null);a.innerHTML='<b>♠ Poker only</b><small>Tables, tournaments, ranks, daily and weekly challenges. Town and the story stay out of the way.</small>';
 const b=btn('opt','',null);b.innerHTML='<b>🏘 Poker + Town and story</b><small>Everything: the 3D town, Pip &amp; Pop, the story of Naite.</small>';
 a.id='pfopt-poker';b.id='pfopt-full';
 a.onclick=()=>{setMode('poker',1);try{SEEN.welcome=1;SEEN.tour=1;SEEN.tourPending=0;saveSeen();const w=$$('welcome');if(w)w.style.display='none'}catch(e){}
  if(J('pp_spd','')===''){W('pp_spd','Fast');try{SPDN='Fast';SPD=SPDS.Fast}catch(e){}}o.classList.remove('on');setTimeout(()=>o.remove(),50)};
 b.onclick=()=>{setMode('full',1);o.classList.remove('on');setTimeout(()=>o.remove(),50)};
 o.append(a,b);document.body.appendChild(o);o.classList.add('on')}
function firstRun(){try{if(mode()!==''||$$('pfchoose'))return;if((PROG.hands|0)>0||SEEN.welcome||SEEN.tour)return;if(window.__pfnochoose)return;chooser()}catch(e){}}

/* ================= table skills (earned from real hands) ================= */
const SK=[
 {id:'patience',n:'Patience',e:'🧘',d:'Fold before the flop',t:[10,40,120]},
 {id:'smartfold',n:'Smart fold',e:'🛑',d:'Fold after the flop',t:[8,30,80]},
 {id:'closer',n:'Closer',e:'🔔',d:'Win at showdown',t:[5,20,60]},
 {id:'pressure',n:'Pressure',e:'😈',d:'Win when everyone folds',t:[3,12,40]},
 {id:'bigpot',n:'Big pots',e:'💰',d:'Win a pot of 10+ big blinds',t:[3,12,40]},
 {id:'made',n:'Made hands',e:'🃏',d:'Win with two pair or better',t:[3,15,50]},
 {id:'straight',n:'Straight shooter',e:'📈',d:'Win with a straight or better',t:[1,5,15]},
 {id:'allin',n:'All-in nerve',e:'💥',d:'Win a showdown while all-in',t:[1,4,12]},
 {id:'streak',n:'Hot streak',e:'🔥',d:'Best win streak',t:[3,5,8]},
 {id:'variety',n:'Variety',e:'🎲',d:'Different games played',t:[3,6,10]},
 {id:'marathon',n:'Marathon',e:'⏱️',d:'Sessions of 10+ hands',t:[1,5,20]}];
const XPT=[25,50,100],ROM=['I','II','III'];
const cnt=s=>PF().sk[s.id]|0;
const tiersDone=s=>{const c=cnt(s);return s.t.filter(x=>c>=x).length};
const stars=()=>SK.reduce((a,s)=>a+(PF().st[s.id]|0),0);
const MAXSTARS=SK.length*3;
function checkSkills(newly){const pf=PF();SK.forEach(s=>{const d=tiersDone(s),o=pf.st[s.id]|0;if(d>o){for(let i=o;i<d;i++){try{addXp(XPT[i])}catch(e){}try{toast('🎯 Table skill: '+s.n+' '+ROM[i]+' · +'+XPT[i]+' XP')}catch(e){}if(newly)newly.push(s.n+' '+ROM[i])}pf.st[s.id]=d}});
 checkAlt()}
function bump(id,n){const pf=PF();pf.sk[id]=(pf.sk[id]|0)+(n==null?1:n)}
/* ---- poker-side ✦ routes for Collection items that otherwise need Town/arcade/story-chapter play ---- */
const TOWNACH=['bay','act1','side','act2','home1','home4','wayfarer','sov','act3','hiker','hiker_find','hike3','port','fair','tourist','carny','highroller','shack','shack1','swampking','foosking'];
let ALT=null;
function townOnly(it){const h=String(it.how||'');if(h==='f'||h[0]==='p')return false;const q=h.split(':');if(q[0]==='a')return TOWNACH.indexOf(q[1])>=0;if(q[0]==='x'&&q[1]==='arc')return true;if(q[0]==='g')return true;return false}
function altMap(){if(ALT)return ALT;try{const rr={common:0,rare:1,epic:2,legendary:3},base=[3,8,16,26],idx=[0,0,0,0],m={};
  CX.filter(townOnly).sort((a,b)=>(rr[a.r]-rr[b.r])).forEach(it=>{const r=rr[it.r]||0;m[it.k+':'+it.id]=Math.min(MAXSTARS,base[r]+idx[r]++);});ALT=m}catch(e){ALT={}}return ALT}
function checkAlt(){try{const pf=PF(),m=altMap(),s=stars();Object.keys(m).forEach(k=>{if(s>=m[k]&&!pf.cx[k]){const it=CX.find(x=>x.k+':'+x.id===k);if(it&&!cxRule(it).ok){pf.cx[k]=1;try{toast('✦ Collection: '+it.n+' earned at the table')}catch(e){}}else pf.cx[k]=1}})}catch(e){}}
{const _cr=cxRule;cxRule=function(it){const r=_cr.apply(this,arguments);try{const key=it.k+':'+it.id;if(!r.ok){if(PF().cx[key])return Object.assign({},r,{ok:true});
  if(poker()&&townOnly(it)){const t=altMap()[key];if(t)return Object.assign({},r,{txt:'Table mastery: '+stars()+'/'+t+' skill stars (poker route)',cur:Math.min(stars(),t),max:t})}}}catch(e){}return r}}

/* ================= weekly goals ================= */
const WPOOL=[{id:'w_hands',n:'Play 60 hands',t:60,ev:'hand'},{id:'w_win',n:'Win 15 hands',t:15,ev:'win'},{id:'w_sd',n:'Win 6 showdowns',t:6,ev:'sd'},{id:'w_big',n:'Win 3 big pots (10+ big blinds)',t:3,ev:'big'},{id:'w_unc',n:'Win 5 pots when everyone folds',t:5,ev:'unc'},{id:'w_var',n:'Play 3 different games',t:3,ev:'var'},{id:'w_fold',n:'Fold well: 12 folds after the flop',t:12,ev:'pf2'}];
function weekKey(){const d=new Date(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),new Date().getUTCDate()));const n=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-n);const y=new Date(Date.UTC(d.getUTCFullYear(),0,1));return d.getUTCFullYear()+'-W'+Math.ceil(((d-y)/864e5+1)/7)}
function weekly(){const pf=PF(),k=weekKey();if(pf.wk.k!==k)pf.wk={k,p:{},done:[],g:[]};let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))>>>0;const idx=[];let j=0;while(idx.length<3){h=(h*1664525+1013904223+j++)>>>0;const i=h%WPOOL.length;if(idx.indexOf(i)<0)idx.push(i)}
 return idx.map(i=>{const g=WPOOL[i];return Object.assign({},g,{p:Math.min(g.t,pf.wk.p[g.id]|0),done:pf.wk.done.indexOf(g.id)>=0})})}
function wkEvent(ev){const pf=PF();weekly().forEach(g=>{if(g.ev!==ev||g.done)return;pf.wk.p[g.id]=(pf.wk.p[g.id]|0)+1;if(pf.wk.p[g.id]>=g.t){pf.wk.done.push(g.id);try{addXp(120);toast('📅 Weekly goal: '+g.n+' · +120 XP')}catch(e){}}})}

/* ================= poker rooms (poker-side route to the towns' stories) ================= */
const ROOMS=[['bay','Neon Bay',4],['port','Port Meridian',6],['fair','Carnival Row',8],['shack','The Swamp',10],['sov','Sovereign City',13]];
function checkRooms(){const pf=PF(),L=L_();ROOMS.forEach(r=>{if(pf.rooms[r[0]])return;const act=(()=>{try{return ST_()?ST_().get().act:1}catch(e){return 1}})();if(L>=r[2]&&(r[0]!=='sov'||act>=3)){pf.rooms[r[0]]=1;if(poker())try{toast('🏘️ '+r[1]+' rooms are open')}catch(e){}}})}
function avail(sc){if(sc==='town')return true;try{if(PF().rooms[sc])return true}catch(e){}try{const T=TOWNS.find(t=>t.id===sc);return !!(T&&T.ok())}catch(e){return false}}
const TN={town:'Poker Town',port:'Port Meridian',fair:'Carnival Row',bay:'Neon Bay',shack:'The Swamp',sov:'Sovereign City'};
const needTxt=sc=>{const r=ROOMS.find(x=>x[0]===sc);return r?'Opens at level '+r[2]+(sc==='sov'?' (after Act II)':''):'Open'};

/* ================= hand observer ================= */
const SES=()=>{let s=null;try{s=JSON.parse(sessionStorage.getItem('pp_pfs')||'null')}catch(e){}return s};
const SESW=s=>{try{sessionStorage.setItem('pp_pfs',JSON.stringify(s))}catch(e){}};
let fp=-1,fpG=-1,lastLine='';
{const _a=act;act=function(i,t){try{if(i===ME&&t==='fold'&&MP&&!SPEC){fp=phase;fpG=G}}catch(e){}return _a.apply(this,arguments)}}
{const _hd=handDone;handDone=function(){let pre=null;try{const me=P[ME];if(!SPEC&&me&&!me.empty&&me.hand&&me.hand.length&&WIN&&doneG!==G){const w=WIN.w.find(x=>x.i===ME);let rr=-1;if(w)for(let k=8;k>=0;k--)if((w.s||'').indexOf(hname(k))>=0){rr=k;break}
   pre={won:!!w,s:w?(w.s||''):'',a:w?(w.a|0):0,fold:!!me.fold,all:!!me.all,fp:fpG===G?fp:-1,rr,gm:(MP&&MP.game)||'holdem',bb:BB,tour:!!(MP&&MP.tour),streak:0}}}catch(e){}
  const n=PROG.hands,r=_hd.apply(this,arguments);try{if(pre&&PROG.hands>n){pre.streak=PROG.streak|0;onHand(pre)}}catch(e){}return r}}
function onHand(h){const pf=PF(),unc=h.won&&h.s==='Everyone else folded',sd=h.won&&!unc;
 if(h.fold&&h.fp===0)bump('patience');else if(h.fold&&h.fp>0){bump('smartfold');wkEvent('pf2')}
 if(sd){bump('closer');wkEvent('sd')}if(unc){bump('pressure');wkEvent('unc')}
 if(h.won&&h.a>=10*h.bb){bump('bigpot');wkEvent('big')}if(h.won&&h.rr>=2)bump('made');if(h.won&&h.rr>=4)bump('straight');if(sd&&h.all)bump('allin');
 if(h.streak>(pf.sk.streak|0))pf.sk.streak=h.streak;
 if(pf.games.indexOf(h.gm)<0){pf.games.push(h.gm);pf.sk.variety=pf.games.length}
 {const wk=pf.wk;if(wk.g.indexOf(h.gm)<0){wk.g.push(h.gm);wkEvent('var')}}
 wkEvent('hand');if(h.won)wkEvent('win');
 if(!pf.day||pf.day.d!==day())pf.day={d:day(),h:0,w:0,bs:0};pf.day.h++;if(h.won)pf.day.w++;if(h.streak>pf.day.bs)pf.day.bs=h.streak;
 if(h.streak>pf.best.streak)pf.best.streak=h.streak;if(h.a>pf.best.pot)pf.best.pot=h.a;
 /* session */
 let s=SES();if(!s||s.d!==day()||!atTable()){s={d:day(),h:0,w:0,xp0:(PROG.xp|0),bs:0,bp:0,sk:[],g:h.gm,tm:Date.now(),m10:0}}
 s.h++;if(h.won)s.w++;if(h.streak>s.bs)s.bs=h.streak;if(h.a>s.bp&&h.won)s.bp=h.a;
 if(s.h===10&&!s.m10){s.m10=1;bump('marathon')}
 const nw=[];checkSkills(nw);s.sk=(s.sk||[]).concat(nw);SESW(s);
 lastLine=h.won?('Won '+h.a+(h.s&&h.s!=='Everyone else folded'?' · '+h.s.split(' · ')[0]:'')):(h.fold?'Folded':'Lost');
 checkRooms();try{PS.onHand.forEach(f=>{try{f(h)}catch(e){}})}catch(e){}
 try{saveProg(false)}catch(e){}paintStrip();draw()}

/* ================= quick seat ================= */
let seating=false;
async function quick(g){if(seating||MP)return;seating=true;try{const pf=PF();g=(typeof g==='string'&&GAMES[g])?g:(pf.last&&GAMES[pf.last]?pf.last:'holdem');pf.last=g;
  let stk=+pf.stk||0;while(stk>0&&L_()<STAKES[stk].lvl)stk--;
  await createTable(g,6,stk);if(MP&&MP.isHost){const n=GAMES[g].st?3:4;for(let i=0;i<n;i++)MP.q.push({k:'bot'});setTimeout(()=>{try{if(MP&&MP.idle&&over)newHand()}catch(e){}},300)}
  document.querySelectorAll('.pfov').forEach(o=>o.remove());curOv=null}catch(e){try{toast('Could not seat you: '+(e&&e.message||e))}catch(x){}}finally{seating=false}}
{const sel=$$('stsel');if(sel)sel.addEventListener('change',()=>{try{PF().stk=+sel.value||0}catch(e){}})}
/* poker-only tables lean on the four regulars first so Act I can finish without the town */
{const _pb=pickBot;pickBot=function(){try{if(poker()){const met=PROG.met||{},use=P.map(p=>p.n),w=['Wildman','Sady','Dennis','Ronnie'].filter(n=>!(met[n]>0)&&use.indexOf(n)<0);
   if(w.length&&Math.random()<.8){const r=ROSTER.find(x=>x[0]===w[0]);if(r)return mk(r[0],null,true,r)}}}catch(e){}return _pb.apply(this,arguments)}}

/* ================= goals / Next Up (poker only) ================= */
function nextSkill(){let best=null,bf=-1;SK.forEach(s=>{const d=tiersDone(s);if(d>=3)return;const c=cnt(s),prev=d?s.t[d-1]:0,f=(c-prev)/(s.t[d]-prev);if(f>bf){bf=f;best={s,d,c,need:s.t[d]}}});return best}
function goals(){const G=[],L=L_();
 try{const dl=dcList(),c=dl.find(x=>PROG.dc.done.indexOf(x.id)<0);
  if(c)G.push({ic:'🎯',t:c.n,s:'Daily · '+Math.min(c.t,PROG.dc.p[c.id]||0)+'/'+c.t+' · +30 XP',fn:c.ev==='camp'?(()=>{document.body.classList.add('pf-camp');scrollTo_('campcard')}):(()=>quick())});
  else G.push({ic:'✅',t:'Daily challenges done',s:'Three new ones tomorrow. Weekly goals and skills are still open.',fn:()=>goalsSheet()})}catch(e){}
 try{const w=weekly().find(g=>!g.done);if(w)G.push({ic:'📅',t:w.n,s:'This week · '+w.p+'/'+w.t+' · +120 XP',fn:()=>quick()})}catch(e){}
 try{const k=nextSkill();if(k)G.push({ic:k.s.e,t:k.s.n+' '+ROM[k.d],s:k.s.d+' · '+Math.min(k.c,k.need)+'/'+k.need+' · +'+XPT[k.d]+' XP',fn:()=>goalsSheet()})}catch(e){}
 try{const nx=lvlBase(L+1)-PROG.xp;G.push({ic:'⬆️',t:'Reach level '+(L+1),s:nx+' XP to go · '+rankName(),fn:()=>quick()})}catch(e){}
 try{const m=altMap(),s=stars();const k=Object.keys(m).filter(x=>!PF().cx[x]&&m[x]>s).sort((a,b)=>m[a]-m[b])[0];if(k){const it=CX.find(x=>x.k+':'+x.id===k);G.push({ic:'✦',t:'Earn '+it.n+' (Collection)',s:'Table mastery '+s+'/'+m[k]+' skill stars',fn:()=>goalsSheet()})}}catch(e){}
 PS.goalSources.forEach(f=>{try{const r=f();if(r)G.unshift(r)}catch(e){}});
 return G}
function paintRow(g,cls){const b=el('button','pfr'+(cls?' '+cls:''));b.type='button';b.appendChild(el('span','',g.ic));const d=el('div');d.appendChild(el('b','',g.t));d.appendChild(el('small','',g.s));b.appendChild(d);b.onclick=g.fn;return b}

/* ================= menu ================= */
const TILES=[['🎲','Games',()=>gamesSheet()],['🏆','Tournaments',()=>scrollTo_('tourhub')],['🔒','Private',()=>{const d=$$('more');if(d)d.open=true;scrollTo_('more')}],['📊','Stats',()=>{const b=$$('btro');b&&b.click()}],['🏅','Boards',()=>{const b=$$('blb');b&&b.click()}],['🎨','Collection',()=>{try{menuTab('coll')}catch(e){const b=$$('bshop');b&&b.click()}}],['🎯','Goals',()=>goalsSheet()],['🏕','Campaign',()=>{document.body.classList.toggle('pf-camp');if(document.body.classList.contains('pf-camp'))scrollTo_('campcard')}]];
function scrollTo_(id){const e=$$(id);if(e)e.scrollIntoView({behavior:'smooth',block:'start'})}
function mkMenu(){if($$('pfmenu'))return true;const pc=$$('progcard');if(!pc)return false;
 const m=el('div');m.id='pfmenu';const q=el('button');q.id='pfquick';q.type='button';q.innerHTML='<span class="pq1">♠ Quick Seat</span><small id="pfq2"></small>';q.onclick=()=>quick();
 const ss=el('div','pfss');ss.id='pfss';const gr=el('div');gr.id='pfgrid';TILES.forEach(t=>{const b=el('button','pft');b.type='button';b.innerHTML='<span>'+t[0]+'</span>'+t[1];b.onclick=t[2];gr.appendChild(b)});
 const tl=btn('pflink','🏘 Town and the wider world');tl.id='pftown';tl.onclick=()=>{try{menuTab('town')}catch(e){}};m.append(q,ss,gr,tl);
 const n=el('div');n.id='pfnext';const s=el('div');s.id='pfstory';pc.after(m);m.after(n);n.after(s);
 const mb=document.querySelector('#menu .mbox');
 /* Next Up in the full mode is untouched; keep our cards from being hidden by the tab logic */
 draw();return true}
/* r24 flashfix: the table keeps one height: when the action bar shows, remember its height so the waiting bar and Next hand reserve the same space (no 100 px jump of the whole table on every turn) */
{const c=$$('ctl');if(c&&window.ResizeObserver){let last=0;new ResizeObserver(()=>{const h=Math.round(c.getBoundingClientRect().height);if(h>60&&h!==last){last=h;document.documentElement.style.setProperty('--ctlh',h+'px')}}).observe(c)}}
/* r24 flashfix: nothing in the menu is rebuilt while a table or town covers it; it repaints once when the menu comes back (window.PPMENU.later(fn) queues a repaint) */
const menuUp=()=>{const m=$$('menu');return !m||getComputedStyle(m).display!=='none'};
{const pend=new Set();window.PPMENU={up:menuUp,later:f=>{pend.add(f)}};const m0=$$('menu');
 if(m0&&window.MutationObserver)new MutationObserver(()=>{if(pend.size&&menuUp()){const l=[...pend];pend.clear();l.forEach(f=>{try{f()}catch(e){}})}}).observe(m0,{attributes:true,attributeFilter:['style','class']})}
function draw(){if(!menuUp()){PPMENU.later(draw);return}try{const q2=$$('pfq2');if(q2){const g=PF().last;q2.textContent=(GAMES[g]?GAMES[g].n:"Texas Hold'em")+' · 6 seats · bots · one tap'}
 const ss=$$('pfss');if(ss){const d=PF().day||{};const t=d.d===day()?d:{h:0,w:0,bs:0};ss.textContent='Today: '+t.h+' hands · '+t.w+' won'+(t.bs>1?' · best streak '+t.bs:'')+' · ⭐ '+stars()+'/'+MAXSTARS+' skills'}
 const n=$$('pfnext');if(n&&poker()){n.innerHTML='';const h=el('div','nh');h.appendChild(el('span','','Next up'));const m=btn('','Goals ▸',()=>goalsSheet());m.style.cssText='background:none;border:0;color:#e3b23c;font-weight:800;min-height:44px;font-size:12px';h.appendChild(m);n.appendChild(h);goals().slice(0,3).forEach(g=>n.appendChild(paintRow(g)))}
 drawStoryCard()}catch(e){}}

/* ================= game list ================= */
function gamesSheet(){const sel=$$('gsel');sheet((s,close)=>{head(s,'Pick a game',close,'🎲');s.appendChild(el('div','sec','TAP TO SIT DOWN · 6 SEATS WITH BOTS'));
 [...sel.options].forEach(o=>{const r=el('div','row');const d=el('div');d.appendChild(el('b','',o.textContent));r.appendChild(d);r.appendChild(btn('','Sit',()=>quick(o.value)));s.appendChild(r)});
 s.appendChild(el('div','sec','MORE'));s.appendChild(row('🏆','Tournaments','Sit & Go and field events','Open',()=>{close();scrollTo_('tourhub')}));s.appendChild(row('🔒','Private table','Stakes, password, tournaments','Open',()=>{close();const d=$$('more');if(d)d.open=true;scrollTo_('more')}))})}

/* ================= goals sheet ================= */
function goalsSheet(){sheet((s,close)=>{head(s,'Goals and table skills',close,'🎯');
 s.appendChild(el('div','sec','TODAY'));try{dcList().forEach(c=>{const d=PROG.dc.done.indexOf(c.id)>=0,p=Math.min(c.t,PROG.dc.p[c.id]||0);s.appendChild(row(d?'✅':'🎯',c.n,'Daily · '+p+'/'+c.t+' · +30 XP'))})}catch(e){}
 s.appendChild(el('div','sec','THIS WEEK'));weekly().forEach(g=>s.appendChild(row(g.done?'✅':'📅',g.n,g.p+'/'+g.t+' · +120 XP')));
 s.appendChild(el('div','sec','TABLE SKILLS · ⭐ '+stars()+'/'+MAXSTARS));
 SK.forEach(k=>{const d=tiersDone(k),c=cnt(k),nx=d<3?k.t[d]:k.t[2],r=el('div','row');r.appendChild(el('i','',k.e));const dv=el('div');const b=el('b','',k.n);const p=el('span','pips');for(let i=0;i<3;i++){const u=el('u');if(i<d)u.className='on';p.appendChild(u)}b.appendChild(p);dv.appendChild(b);dv.appendChild(el('small','',k.d+' · '+Math.min(c,nx)+'/'+nx+(d<3?' · +'+XPT[d]+' XP':' · mastered')));const bar=el('div','bar'),i=el('i');i.style.width=Math.round(Math.min(1,c/nx)*100)+'%';bar.appendChild(i);dv.appendChild(bar);r.appendChild(dv);s.appendChild(r)});
 s.appendChild(el('div','sec','COLLECTION ✦ AT THE TABLE'));const m=altMap(),ks=Object.keys(m).sort((a,b)=>m[a]-m[b]);const have=ks.filter(k=>PF().cx[k]).length;s.appendChild(el('small','',have+'/'+ks.length+' town-only items earned through table mastery. Everything in the Collection is already open to wear; this adds the ✦.'));
 ks.filter(k=>!PF().cx[k]).slice(0,4).forEach(k=>{const it=CX.find(x=>x.k+':'+x.id===k);if(it)s.appendChild(row('✦',it.n,it.r+' · needs '+m[k]+' skill stars ('+Math.min(stars(),m[k])+'/'+m[k]+')'))});
 s.appendChild(el('div','sec','POKER ROOMS'));ROOMS.forEach(r=>{const o=avail(r[0]);s.appendChild(row(o?'🏘️':'🔒',r[1],o?'Open · its regular and statue are in the Story sheet':needTxt(r[0])))});
 const bt=el('div','bt');bt.appendChild(btn('g','▶ Quick Seat',()=>{close();quick()}));s.appendChild(bt)})}

/* ================= story from the poker side ================= */
const D_=()=>{try{return ST_().data()}catch(e){return null}};
const S_=()=>ST_().get();
const frS=()=>{const S=S_();if(!S.fr||typeof S.fr!=='object')S.fr={};if(!S.fr.q||typeof S.fr.q!=='object')S.fr.q={};if(!S.fr.pq||typeof S.fr.pq!=='object')S.fr.pq={};return S.fr};
const decided=id=>S_().deals.some(d=>String(d.id||d).split(':')[0]===id);
function fire(k,o){let src=null;try{src=TW3&&TW3.fr&&TW3.fr.contentWindow||null}catch(e){}try{window.dispatchEvent(new MessageEvent('message',{data:Object.assign({pp3d:1,t:'story',k},o||{}),source:src}))}catch(e){}}
function pilgrim(sc){try{window.dispatchEvent(new MessageEvent('message',{data:{pp3d:1,t:'pilgrim',sc}}))}catch(e){}}
function invites(){const out=[];if(!poker()&&!window.__pfInvAll)return out;try{const S=S_(),T=window.TMP80,pf=PF();if(!T)return out;
  if(PROG.hands-(pf.lastEnc|0)>=20||!pf.lastEnc){T.data.f.encounters.forEach(e=>{if(!e.final&&!decided(e.id)&&avail(e.scene)&&S.act>=2&&!out.some(o=>o.kind==='enc'))out.push({kind:'enc',id:e.id,who:e.who.n,e:e.who.e,sub:e.who.role,fn:()=>T.openEnc(e.id)})})}
  const R=T.data.r;if(R&&R.who&&S.act>=2&&PROG.hands>=(R.minHands||10)&&PROG.hands-(pf.lastRival|0)>=15&&!S.flags.rival_beaten)out.push({kind:'rival',id:'rival',who:R.who.n.split(' ')[0],e:R.who.e,sub:'Rival',fn:()=>T.openRival()})}catch(e){}return out}
/* pace the invitations: remember when the last one was answered */
{let lastDeals=-1,lastRv=-1;setInterval(()=>{try{const S=S_();if(lastDeals<0){lastDeals=S.deals.length;lastRv=S.rival.n|0;return}
  if(S.deals.length!==lastDeals){lastDeals=S.deals.length;PF().lastEnc=PROG.hands|0}if((S.rival.n|0)!==lastRv){lastRv=S.rival.n|0;PF().lastRival=PROG.hands|0}}catch(e){}},900)}

const HINT={a1_meet:'They sit at the tables. Play a few hands with Wildman, Sady, Dennis and Ronnie.',a1_plaque:'Pay your respects at the Poker Town statue (Friends & statues).',a2_frag:'Befriend the regulars and hear their stories (Friends & statues).',a2_all:'Port, Carnival Row, the Swamp and the Bay rooms each have a regular with a story.',a3_stub:'Ivey asks for a word every so often. Sit with him three times.'};
const hintOf=nb=>nb?(HINT[nb.id]||nb.hint||''):'';
function storyBits(){const S=S_(),Dd=D_(),a=Dd.acts.find(x=>x.id===S.act)||Dd.acts[Dd.acts.length-1];let nb=null;try{nb=ST_().nextBeat()}catch(e){}return{S,a,nb}}
function ctaFor(nb){try{const q=ST_().cta&&ST_().cta(nb);if(q)return q}catch(e){}const id=nb&&nb.id||'';if(/^a1_(sit|win)$/.test(id)||!id)return{t:'Play a hand',fn:()=>quick()};if(id==='a1_meet')return{t:'Sit with the regulars',fn:()=>quick()};if(id==='a1_plaque')return{t:'Visit the statue',fn:()=>storySheet()};
 if(/^a2_/.test(id))return{t:'Meet the regulars',fn:()=>storySheet()};if(id==='a3_stub')return{t:'Story',fn:()=>storySheet()};if(id==='a4_stub')return{t:'Codex',fn:()=>ST_().openCodex()};return{t:'The top table',fn:()=>finale()}}
function drawStoryCard(){const c=$$('pfstory');if(!c||!poker()||!ST_()||!D_())return;try{const{S,a,nb}=storyBits();c.innerHTML='';
 const h=el('div','nh');h.appendChild(el('span','','📖 Story · Chapter '+a.id));h.appendChild(el('span','',a.title));c.appendChild(h);
 c.appendChild(el('p','',S.ending?('The ending: '+(S.ending==='A'?'The Commons':'The Dissolve')+'. The long table stays open.'):nb?(nb.t+(hintOf(nb)?' · '+hintOf(nb):'')):a.blurb));
 const inv=invites();inv.slice(0,2).forEach(i=>c.appendChild(paintRow({ic:i.e,t:(i.kind==='rival'?i.who+' would like a word':i.who+' has an offer'),s:i.sub+' · optional, nothing is locked',fn:i.fn},'inv')));
 try{ST_().cardHook&&ST_().cardHook(c,'poker')}catch(e){}
 const br=el('div','pfbr');const cta=ctaFor(nb);if(!S.ending||S.act<5)br.appendChild(btn('g',cta.t,cta.fn));br.appendChild(btn('','Friends & statues',()=>storySheet()));br.appendChild(btn('','📜 Codex',()=>{try{ST_().openCodex()}catch(e){}}));br.appendChild(btn('','🪙 Pound',()=>{document.body.classList.toggle('pf-pound');if(document.body.classList.contains('pf-pound'))scrollTo_('poundcard')}));
 if(S.act>=5||S.ending)br.appendChild(btn('g',S.ending?'Revisit the final choice':'🏙 The top table',()=>finale()));c.appendChild(br)}catch(e){}}

/* ---- 2D dialogue (same scripts as the lab: story/fragments.json, story/regulars.json) ---- */
const SPK={pip:['Pip','🪙'],pop:['Pop','🥸'],you:['You','🙂']};
function dialog(title,emoji,spk,nodes,done){const ctx={picks:[],skipped:false};let fin=false;const inten=()=>{try{return S_().intensity||'standard'}catch(e){return 'standard'}};
 const sh=sheet((s,close)=>{head(s,title,()=>{ctx.skipped=true;finish()},emoji);const lg=el('div','dlog');s.appendChild(lg);const bt=el('div','bt');s.appendChild(bt);s._lg=lg;s._bt=bt},{sticky:true});
 function finish(){if(fin)return;fin=true;sh.close();try{done&&done(ctx)}catch(e){}}
 const lg=sh.s._lg,bt=sh.s._bt;
 function bubble(n){const k=SPK[n.s]||spk[n.s]||[String(n.s||'').replace(/^./,c=>c.toUpperCase()),'💬'];const b=el('div','bub'+(n.s==='you'?' you':''));b.appendChild(el('i','',k[1]));const sp=el('span');sp.appendChild(el('small','',k[0]));sp.appendChild(document.createTextNode(n.t));b.appendChild(sp);lg.appendChild(b);lg.scrollTop=lg.scrollHeight}
 function play(list,after){let i=0;const step=()=>{if(fin)return;if(i>=list.length)return after&&after();const n=list[i++];
   if(n.ch){bt.innerHTML='';n.ch.forEach((c,ci)=>{bt.appendChild(btn(ci===0?'g':'',c.t,()=>{ctx.picks.push(ci);bubble({s:'you',t:c.t});bt.innerHTML='';play(c.then||[],step)}))});return}
   if(n.lv&&RK[n.lv]>RK[inten()])return step();bubble(n);bt.innerHTML='';const last=i>=list.length&&!after;bt.appendChild(btn('g','Continue ▸',step));try{bt.firstChild.focus({preventScroll:true})}catch(e){}};step()}
 play(nodes,()=>{bt.innerHTML='';bt.appendChild(btn('g','Done',finish))})}
const settle=fn=>setTimeout(()=>{try{fn&&fn()}catch(e){}draw();refreshStory()},90);

/* ---- Friends, statues, plaque ---- */
let fragsData=null;const loadFrags=()=>fragsData?Promise.resolve(fragsData):fetch('story/fragments.json').then(r=>r.json()).then(d=>fragsData=d).catch(()=>null);
const poker2=R=>({w:2,h:12,label:R.quest&&R.quest.label||'the errand'});
function errandProg(R){const fr=frS(),b=fr.pq[R.id];if(!b)return{w:0,h:0,done:false};const w=Math.max(0,(PROG.wins|0)-(b.w|0)),h=Math.max(0,(PROG.hands|0)-(b.h|0));return{w,h,done:w>=2||h>=12}}
function spkMap(R){const m={};m[R.key]=[R.n,R.e];return m}
function friendRow(s,R,reopen){const S=S_(),cur=S.friends[R.id]|0,q=frS().q[R.id]|0,tf=R.tell&&S.frags.indexOf(R.tell)>=0,frag=R.tell&&D_().fragments.find(f=>f.id===R.tell);
 const ok=avail(R.town),sub0=R.role+' · '+TN[R.town];
 if(!ok)return row('🔒',R.n,sub0+' · '+needTxt(R.town));
 const mk=(sub,label,fn,dis)=>row(R.e,R.n+'  '+'●'.repeat(cur)+'○'.repeat(3-cur),sub,label,fn,dis);
 const after=()=>{settle(()=>{});setTimeout(()=>reopen&&reopen(),200)};
 if(cur<1)return mk(sub0,'Say hello',()=>dialog(R.n,R.e,spkMap(R),R.greet,()=>{fire('fr_greet',{id:R.id});after()}));
 if(cur===1){
  if(q===0)return mk('Has a favour to ask','Ask',()=>dialog(R.n,R.e,spkMap(R),R.ask,c=>{if(c.picks[0]===0){fire('fr_q',{id:R.id,st:1});const fr=frS();fr.pq[R.id]={w:PROG.wins|0,h:PROG.hands|0};try{saveProg(true)}catch(e){}}after()}));
  const e=errandProg(R);
  if(q===1&&!e.done)return mk('Errand at the table: win 2 hands ('+Math.min(2,e.w)+'/2) or play 12 ('+Math.min(12,e.h)+'/12). Needed: '+poker2(R).label+'.','Busy',null,true);
  if(q===1&&e.done||q===2)return mk('The errand is done. Report back.','Report back',()=>dialog(R.n,R.e,spkMap(R),(R.found||[]).concat(R.done||[]),()=>{if(q===1)fire('fr_q',{id:R.id,st:2});setTimeout(()=>fire('fr_help',{id:R.id}),20);after()}))}
 if(cur===2){
  if(frag&&!tf)return mk('Willing to tell you a story','Listen',()=>dialog(frag.title,R.e,spkMap(R),frag.script||[],()=>{fire('fr_tell',{id:frag.id});(frag.after||[]).forEach((l,i)=>setTimeout(()=>{try{toast(l)}catch(e){}},1800+i*3200));after()}));
  if(!trustOk(R,S))return mk('Needs '+(R.trustNeeds==='frags:2'?'two of Naite’s Tells':'a story from the town first')+' before they open up','Soon',null,true);
  return mk('Trust is one conversation away','Talk',()=>dialog(R.n,R.e,spkMap(R),R.trust||[],()=>{fire('fr_trust',{id:R.id});after()}))}
 return mk('Trusted friend · '+(R.reward&&R.reward.item?R.reward.item.n+' in your Wardrobe':'thank you'))}
const trustOk=(R,S)=>{const n=String(R.trustNeeds||'');if(n==='tell')return S.frags.indexOf(R.tell)>=0;if(n.indexOf('frag:')===0)return S.frags.indexOf(n.slice(5))>=0;if(n.indexOf('frags:')===0)return S.frags.length>=+n.slice(6);return true};
function plaqueEl(P_){const S=S_(),box=el('div','plq');P_.lines.forEach(l=>{const d=el('div','ln'+(l.big?' big':l.small?' small':''));l.words.forEach(w=>{const by=String(w.by||''),on=by.indexOf('frag:')===0?S.frags.indexOf(by.slice(5))>=0:by.indexOf('pound:')===0?S.pound>=+by.slice(6):true;if(on)d.appendChild(el('span','',w.w));else{const u=el('u','','▒'.repeat(Math.max(2,Math.min(6,w.w.length))));d.appendChild(u)}});box.appendChild(d)});return box}
function plaqueSheet(){loadFrags().then(d=>{if(!d||!d.plaque)return;sheet((s,close)=>{head(s,'The plaque',close,'🗿');s.appendChild(plaqueEl(d.plaque));s.appendChild(el('small','','Words come back as you find Naite’s Tells and top up the Pound.'))})})}
function shrineRow(sc,reopen){const p=PROG.pilg&&PROG.pilg[sc],ok=avail(sc),S=S_();
 if(p)return row('🗿',TN[sc]+' statue','Visited');if(!ok)return row('🔒',TN[sc]+' statue',needTxt(sc));
 return row('🗿',TN[sc]+' statue','Pay your respects',  'Visit',()=>{
  const go=()=>{pilgrim(sc);settle();setTimeout(()=>reopen&&reopen(),250)};
  if(sc==='town'&&S.frags.indexOf('f_plaque')<0){const f=D_().fragments.find(x=>x.id==='f_plaque');if(f&&f.script){dialog(f.title,'🗿',{},f.script,()=>{fire('fr_tell',{id:'f_plaque'});(f.after||[]).forEach((l,i)=>setTimeout(()=>{try{toast(l)}catch(e){}},1800+i*3200));setTimeout(go,150)});return}}
  go()})}
function storySheet(){if(!ST_()||!D_())return;const reopen=()=>storySheet();sheet((s,close)=>{const{S,a,nb}=storyBits();head(s,'Story · Chapter '+a.id+': '+a.title,close,'📖');
 s.appendChild(el('small','',a.blurb));
 s.appendChild(el('div','sec','THIS ACT'));ST_().beats().forEach(x=>s.appendChild(row(x.done?'✅':'⬜',x.b.t,hintOf(x.b))));
 const inv=invites();if(inv.length){s.appendChild(el('div','sec','WANTS A WORD'));inv.forEach(i=>s.appendChild(row(i.e,i.kind==='rival'?i.who+' would like a word':i.who,i.sub+' · optional','Open',()=>{close();i.fn()})))}
 s.appendChild(el('div','sec','THE REGULARS AT THE TABLES'));const met=PROG.met||{};['Wildman','Sady','Dennis','Ronnie'].forEach(n=>s.appendChild(row(met[n]>0?'✅':'🃏',n,met[n]>0?'Met · '+met[n]+' hands together':'Sit at a table and play a few hands with them')));
 s.appendChild(el('div','sec','FRIENDS'));D_().regulars.forEach(R=>s.appendChild(friendRow(s,R,()=>{close();reopen()})));
 s.appendChild(el('div','sec','STATUES · NAITE PILGRIMAGE '+Object.keys(PROG.pilg||{}).filter(k=>PROG.pilg[k]).length+'/6'));['town','port','fair','shack','bay','sov'].forEach(sc=>s.appendChild(shrineRow(sc,()=>{close();reopen()})));
 const bt=el('div','bt');bt.appendChild(btn('','🗿 View the plaque',()=>plaqueSheet()));bt.appendChild(btn('','📜 Open the Codex',()=>{close();try{ST_().openCodex()}catch(e){}}));if(S.act>=5||S.ending)bt.appendChild(btn('g',S.ending?'Revisit the final choice':'🏙 The top table',()=>{close();finale()}));s.appendChild(bt)})}
function refreshStory(){}

/* ---- the finale from the menu, with a 2D fallback for the ending cutscene ---- */
function finale(){const E=window.ENDINGS;if(!E)return;try{const S=S_();if(S.ending)E.replay();else E.start()}catch(e){}}
let cut=false,handled=null;
function endScene(e,preview,after){if(cut)return;cut=true;const E=window.ENDINGS,X=E.data()[e],slides=[];
 try{(e==='A'?X.timeline.map(t=>t.cap):X.stages.map(t=>t.cap)).forEach(c=>slides.push(c));if(e==='A')(X.cast||[]).filter(c=>c.line).forEach(c=>slides.push(c.line));slides.push(X.name)}catch(x){}
 const o=el('div');o.id='pfend';o.className='on';const s=el('div','pfsh');s.style.borderTopColor='#e8b53a';o.appendChild(s);document.body.appendChild(o);let i=0;
 const fin=()=>{o.remove();cut=false;after()};
 const show=()=>{s.innerHTML='';const hd=el('div','hd');hd.appendChild(el('b','',(preview?'Preview · ':'')+'Ending '+e+' · '+X.name));hd.appendChild(btn('x','✕',fin));s.appendChild(hd);s.appendChild(el('div','cap',slides[i]||''));const bt=el('div','bt');bt.appendChild(btn('g',i<slides.length-1?'Next ▸':'Continue',()=>{if(++i>=slides.length)fin();else show()}));bt.appendChild(btn('','Skip',fin));s.appendChild(bt)};show()}
setInterval(()=>{try{const E=window.ENDINGS;if(!E||cut)return;if(typeof TW!=='undefined'&&TW.open)return;const st=E._state();if(!st||!st.END||st.F)return;const lab=(()=>{try{return TW3&&TW3.fr&&TW3.fr.contentWindow&&TW3.ready}catch(x){return false}})();if(lab)return;
  if(st.END===handled)return;const sk=$$('endskip');if(sk)sk.remove();const END=st.END;endScene(END.e,END.preview,()=>{handled=END;window.dispatchEvent(new MessageEvent('message',{data:{pp3d:1,t:'story',k:'ending-done',e:END.e,preview:END.preview}}))})}catch(e){}},500);

/* ---- plaque inside the existing Codex ---- */
{const add=b=>{if(b.querySelector('.pfplq'))return;loadFrags().then(d=>{if(!d||!d.plaque||b.querySelector('.pfplq'))return;const w=el('div','pfplq');w.appendChild(el('div','sec','THE PLAQUE'));const pl=plaqueEl(d.plaque);pl.className='plq';pl.style.cssText='background:#cdbf94;color:#2a1d08;border-radius:12px;padding:16px 10px;text-align:center;font-family:Georgia,serif;display:flex;flex-direction:column;gap:6px';pl.querySelectorAll('.ln').forEach(l=>{l.style.cssText='display:flex;gap:6px;justify-content:center;flex-wrap:wrap;font-weight:800;letter-spacing:.06em;font-size:'+(l.classList.contains('big')?'24px':l.classList.contains('small')?'12.5px':'15px')});pl.querySelectorAll('u').forEach(u=>{u.style.cssText='text-decoration:none;opacity:.3'});w.appendChild(pl);b.appendChild(w)})};
 const watch=()=>{const b=$$('cxb');if(!b)return;if(!b._pfo){b._pfo=1;new MutationObserver(()=>add(b)).observe(b,{childList:true})}add(b)};
 new MutationObserver(watch).observe(document.body,{childList:true});setTimeout(watch,500)}

/* ================= story stays out of the way in Poker Only ================= */
{const _sc=storyCheck;storyCheck=function(){if(poker())return;return _sc.apply(this,arguments)}}
{const held=[],RX=/^(📖|📜|💛|🗿|🤝 (You helped|.* trusts)|🪙 You put)/; const _t=toast;toast=function(m){try{if(poker()&&atTable()&&!over&&RX.test(String(m))){held.push(m);return}}catch(e){}return _t.apply(this,arguments)};
 setInterval(()=>{try{if(held.length&&(!atTable()||over)){while(held.length)_t.call(window,held.shift())}}catch(e){}},700)}

/* ================= recap after a session ================= */
{const _e=exitTable;exitTable=function(){try{const s=SES();if(s&&s.h>=1&&poker()){let n=null;try{n=JSON.parse(sessionStorage.getItem('pp_recap')||'null')}catch(e){}if(n)s.net=n.net;s.show=1;SESW(s)}}catch(e){}
 const r=_e.apply(this,arguments);try{const s=SES();if(s&&s.h>=1&&poker()){let n=null;try{n=JSON.parse(sessionStorage.getItem('pp_recap')||'null')}catch(e){}if(n&&n.net!=null)s.net=n.net;s.show=1;SESW(s)}}catch(e){}return r}}
function recap(){const s=SES();if(!s||!s.show)return;try{sessionStorage.removeItem('pp_pfs');sessionStorage.removeItem('pp_recap')}catch(e){}
 sheet((sh,close)=>{head(sh,'Session recap',close,'📋');const k=el('div','kk');const net=s.net==null?'':(s.net>=0?'+':'−')+'$'+Math.abs(s.net).toLocaleString('en-US');
  [[s.h,'Hands'],[s.w,'Won'],['+'+Math.max(0,(PROG.xp|0)-(s.xp0|0)),'XP'],[s.bs||0,'Best streak'],[s.bp||0,'Biggest pot'],[net||'-','Net']].forEach(x=>{const d=el('div');d.appendChild(el('b','',String(x[0])));d.appendChild(el('span','',x[1]));k.appendChild(d)});sh.appendChild(k);
  if(s.sk&&s.sk.length)sh.appendChild(row('🎯','Skills earned',s.sk.join(' · ')));
  const g=goals()[0];if(g){sh.appendChild(el('div','sec','YOUR NEXT GOAL'));sh.appendChild(paintRow({ic:g.ic,t:g.t,s:g.s,fn:()=>{close();g.fn()}}))}
  try{if(ST_()&&D_()){const{S,a,nb}=storyBits();sh.appendChild(el('div','sec','STORY · ACT '+a.id+': '+a.title.toUpperCase()));sh.appendChild(row('📖',S.ending?'The long table is open':nb?nb.t:a.blurb,hintOf(nb),'Codex',()=>{try{ST_().openCodex()}catch(e){}}));
   invites().slice(0,1).forEach(i=>sh.appendChild(row(i.e,i.kind==='rival'?i.who+' would like a word':i.who+' has an offer',i.sub+' · optional, nothing is locked','Open',()=>{close();i.fn()})));
   sh.appendChild(btn('big','Friends & statues',()=>{close();storySheet()}))}}catch(e){}
  const bt=el('div','bt');const go=btn('g','▶ Another session',()=>{close();quick()});go.id='pfagain';bt.appendChild(go);bt.appendChild(btn('','Back to the menu',close));sh.appendChild(bt)})}
setTimeout(()=>{try{if(poker())recap()}catch(e){}},1400);

/* ================= table loop polish ================= */
{const c=$$('ctl'),q0=$$('q0');if(c&&q0&&!$$('q5')){const b=el('button','q','Min');b.id='q5';b.type='button';b.setAttribute('aria-label','Minimum raise');b.onclick=()=>{try{setTo(+$$('sl').min)}catch(e){}};q0.before(b)}}
function paintStrip(){try{let e=$$('pfst');if(!e){const sub=$$('sub');if(!sub)return;e=el('div');e.id='pfst';sub.after(e)}
 const s=SES(),tbl=atTable();document.body.classList.toggle('pf-tbl',tbl);if(!tbl||!s)return void(e.textContent='Session · ready');
 e.textContent='Session · '+s.h+' hands · '+s.w+' won'+(s.bs>1?' · 🔥 '+s.bs:'')+' · +'+Math.max(0,(PROG.xp|0)-(s.xp0|0))+' XP'+(lastLine?' · Last: '+lastLine:'')}catch(x){}}
/* auto-fold when stalling, auto-muck prompt, rebuy label: small interval, no render hooks */
const AF=()=>+J('pp_pf_af','0')|0,AM=()=>J('pp_pf_am','0')==='1';
let turnG=-1,turnAt=0,warned=false;
setInterval(()=>{try{const q5=$$('q5');if(q5){const r=$$('raise');q5.disabled=!!(r&&r.disabled)||getComputedStyle($$('ctl')).display==='none'}
  document.body.classList.toggle('pf-am',AM());
  const nx=$$('next');if(nx&&over&&MP&&P[ME]&&!P[ME].empty&&(P[ME].chips|0)<=0&&!MP.tour&&!MP.camp&&/Next hand/.test(nx.textContent))nx.textContent='Rebuy & next hand';
  paintStrip();
  const af=AF();if(af>0&&MP&&!SPEC&&!MP.tut&&cur===ME&&!over){const key=G*1000+step;if(key!==turnG){turnG=key;turnAt=Date.now();warned=false}const el_=(Date.now()-turnAt)/1000;
   if(!warned&&el_>=af-5){warned=true;toast('Auto-fold in 5 seconds')}
   if(el_>=af){turnAt=Date.now()+99999;const c=$$('call');if(c&&/Check/.test(c.textContent))c.click();else{const f=$$('fold');f&&f.click()}}}
  /* invitation pill: only between hands, never mid-hand */
  const pill=$$('pfinv')||(()=>{const b=btn('','',null);b.id='pfinv';document.body.appendChild(b);return b})();const iv=poker()&&atTable()&&over&&!curOv?invites()[0]:null;
  if(iv){pill.textContent='✉ '+(iv.kind==='rival'?iv.who+' would like a word':iv.who+' has an offer');pill.onclick=()=>{pill.classList.remove('on');iv.fn()};pill.classList.add('on')}else pill.classList.remove('on')}catch(e){}},500);
/* hand history: readable results */
{const _dh=drawHist;drawHist=function(){const r=_dh.apply(this,arguments);try{const l=$$('hlist'),me=P[ME]&&P[ME].n;if(l){const s=SES();if(s&&!l.querySelector('.pfhs')){const d=el('div','pfhs','Session: '+s.h+' hands · '+s.w+' won'+(s.bs>1?' · best streak '+s.bs:''));d.style.cssText='font-weight:800;padding:6px 2px;color:var(--gold)';l.prepend(d)}
 l.querySelectorAll('details>summary').forEach(sm=>{if(me&&sm.textContent.indexOf(me+' won')>=0&&sm.textContent.indexOf('🏆')<0){sm.textContent='🏆 '+sm.textContent;sm.style.color='var(--gold)'}})}}catch(e){}return r}}

/* ================= settings rows ================= */
function mkSettings(){if($$('pfstyle'))return true;const t=$$('tipt');const r0=t&&t.closest('.srow');if(!r0)return false;
 const mk=(label,id,fn)=>{const r=el('div','srow');r.appendChild(el('span','',label));const b=el('button','tg');b.id=id;b.type='button';b.onclick=fn;r.appendChild(b);return r};
 const h=el('div','sh','PLAY STYLE & POKER');
 const a=mk('Play style','pfstyle',()=>setMode(poker()?'full':'poker'));
 const b=mk('Auto-fold if I stall','pfaf',()=>{const v=AF(),n=v===0?20:v===20?40:0;W('pp_pf_af',String(n));paintSet()});
 const c=mk('Auto-muck (no “show cards” prompt)','pfam',()=>{W('pp_pf_am',AM()?'0':'1');paintSet()});
 r0.after(h);h.after(a);a.after(b);b.after(c);paintSet();apply();return true}
function paintSet(){const af=$$('pfaf'),am=$$('pfam'),st=$$('pfstyle');if(af){const v=AF();af.textContent=v?v+'s':'Off';af.classList.toggle('on',!!v)}if(am){am.textContent=AM()?'On':'Off';am.classList.toggle('on',AM())}if(st){st.textContent=poker()?'Poker only':'Poker + Town';st.classList.toggle('on',poker())}}
{let n=0;const iv=setInterval(()=>{try{if((mkMenu()&mkSettings())||++n>60)clearInterval(iv)}catch(e){if(++n>60)clearInterval(iv)}},400)}
setInterval(()=>{try{checkRooms();apply();paintSet();if(poker()){draw()}}catch(e){}},2500);
setTimeout(firstRun,1500);setTimeout(firstRun,4200);
apply();
})();
