/* ---------- v104 (round 14): Story Structure v2, the chapter engine. Five linear chapters (arrive, 2-3 optional town tasks, win the finale match, a decision, the Naite piece,
   the road opens). Content is data: story/acts.json (chapters, briefings, tasks) and story/decisions.json (five decisions, tempter variants, ending tally, invitations).
   State (all in PROG.story): chapter 1..5, decisions {c1..c5:'share'|'short'}, side 'dennis'|'wildman'|null, tempter 'gilded'|'iron'|null, invited {<stage>:true}, told {...}, pieces {...}.
   Public API on window.ST (additive): chapter(), decide(n,choice), decided(n), side(v?), tempter(), invited(stage), invite(stage), campaignOpen(stage), won(stage), tally(),
   openDecision(n), openBrief(), openInvite(), openSide(), moment(), nextUp(row), cta(beat), cardHook(el,mode), objectives(id), codexExtra(el), cond2(k,v).
   pp3d: game -> lab {t:'campaign', open:[stages], won:[stages], chapter, side, tempter, changes:[flags]} on ready and after any change; lab -> game {t:'venue', id, stage?} (a shut venue was tapped),
   {t:'task', id} (a town task happened), {t:'chapter', k:'open'} (open whatever moment is waiting).
   Rewards are XP and cosmetics only; the Pound gift costs a little progress and never goes below your level base, never bankroll. ---------- */
(function(){
 if(!window.ST||!ST.data)return;
 const DEC=/*__CH_DATA__*/null;
 if(!DEC)return;
 const LAST=35,isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const acts=()=>ST.data().acts,AC=c=>acts().find(a=>a.id===c)||acts()[acts().length-1];
 const PO=()=>{try{return !!(window.PS&&PS.poker())}catch(e){return false}};
 const sv=f=>{try{saveProg(!!f)}catch(e){}};
 const TOWNN={town:'Poker Town',bay:'Neon Bay',port:'Port Meridian',fair:'Carnival Row',sov:'Sovereign City',shack:'The Shack'};
 /* ---------------- state ---------------- */
 function X(){let s;try{s=ST.get()}catch(e){return {decisions:{},invited:{},told:{},pieces:{},chapter:1,side:null,tempter:null}}
  if(!isO(s.decisions))s.decisions={};if(!isO(s.invited))s.invited={};if(!isO(s.told))s.told={};if(!isO(s.pieces))s.pieces={};
  if(s.side==='veg'+'a')s.side='wildman';if(s.side!=='dennis'&&s.side!=='wildman')s.side=null;
  const t=s.side?DEC.tempters[s.side]:null;if(s.tempter!==t)s.tempter=t;
  const camp=PROG.camp|0;
  let c=1;while(c<5&&s.decisions['c'+c])c++;
  if(!s.v14){s.v14=1;s.intro=1;s.act=c;for(let k=2;k<=Math.min(LAST,camp+1);k++)s.invited[k]=true}   /* once: the old nine-act progress is re-derived from the decisions; the old act number is not trusted */
  if(s.chapter!==c)s.chapter=c;if((s.act|0)<c)s.act=c;if(s.ch!==c)s.ch=c;s.intro=1;
  return s}
 const chapter=()=>X().chapter;
 const won=st=>(PROG.camp|0)>=st;
 const invited=st=>st<=1||!!X().invited[st];
 const campaignOpen=st=>st>=1&&st<=LAST&&won(st-1)&&invited(st);
 const finOf=c=>AC(c).finale;
 const decided=n=>X().decisions['c'+n]||null;
 function invite(st){const s=X();if(st>=2&&st<=LAST&&!s.invited[st]){s.invited[st]=true;sv(1);push(1);try{ST.draw()}catch(e){}return true}return false}
 function side(v){const s=X();if(v===undefined)return s.side;if(v!=='dennis'&&v!=='wildman')return s.side;
  const first=!s.side;s.side=v;s.flags=s.flags||{};s.flags.c2_heard=1;X();if(first){try{grant('side')}catch(e){}}sv(1);push(1);try{ST.draw()}catch(e){}return s.side}
 const tempter=()=>X().tempter;
 function tally(){const s=X(),w=DEC.ending.weights;let sh=0,so=0,sc=0;for(let i=1;i<=5;i++){const d=s.decisions['c'+i];if(d==='share'){sh++;sc+=w[i-1]}else if(d==='short'){so++;sc-=w[i-1]}}
  return{share:sh,short:so,score:sc,n:sh+so,last:s.decisions.c5||null}}
 /* what is waiting for the player right now (derived from state, so nothing is ever lost) */
 function pending(){const s=X(),c=s.chapter;
  if(c<=5&&won(finOf(c))&&!s.decisions['c'+c])return{t:'decide',c};
  const camp=PROG.camp|0;if(camp>=1&&camp<LAST&&!s.invited[camp+1]&&!(FINALES.indexOf(camp)>=0&&!s.decisions['c'+(FINALES.indexOf(camp)+1)]))return{t:'invite',stage:camp+1};
  return null}
 const FINALES=[7,14,21,28,35];
 /* ---------------- conditions for story/acts.json beats ---------------- */
 function cond2(k,v){const s=X(),F=s.flags||{};
  if(k==='stage')return won(v);if(k==='dec')return !!s.decisions[v];if(k==='side')return !!s.side;
  if(k==='friend')return Object.keys(v).every(n=>(s.friends[n]|0)>=v[n]);
  if(k==='visit')return !!F['visit_'+v]||!!(PROG.pilg&&PROG.pilg[v])||(v==='bay'&&!!(PROG.bay&&PROG.bay.visited))||(v==='sov'&&!!(PROG.sov&&PROG.sov.visited));
  if(k==='task')return !!F['task_'+v];if(k==='rival')return (s.rival&&s.rival.n|0)>=v;return true}
 function objectives(c){const a=AC(c),o=[];a.beats.forEach(b=>{if(!ST.visible(b))return;o.push({t:b.t+(b.opt&&!PO()?' (optional)':''),d:ST.cond(b.when),id:b.id,b})});return PO()?o.filter(x=>!x.b.opt):o}
 /* ---------------- ui plumbing ---------------- */
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 {const st=document.createElement('style');st.textContent=
  '#chov{position:fixed;inset:0;z-index:99980;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(0deg,#0a0614f5 0%,#0a0614b3 60%,#0a061466 100%);padding:12px 12px calc(12px + env(safe-area-inset-bottom));box-sizing:border-box}'+
  '#chov .c{width:min(100%,480px);max-height:min(88vh,100%);display:flex;flex-direction:column;border-radius:20px;border:1px solid #e8b53a88;background:linear-gradient(160deg,#2a1748,#120b22 75%);box-shadow:0 14px 40px #000c,inset 0 1px 0 #ffffff22;color:#f4ecd8;overflow:hidden}'+
  '#chov .h{padding:14px 16px 6px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#e8b53a;font-weight:800}'+
  '#chov h3{margin:0;padding:0 16px 6px;font-size:20px;color:#f6e6b8;line-height:1.25}'+
  '#chov .lg{flex:1 1 auto;overflow-y:auto;padding:4px 16px 8px;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}'+
  '#chov .ln{display:flex;gap:10px;align-items:flex-start}#chov .ln i{font-style:normal;font-size:26px;line-height:1.1;flex:0 0 32px;text-align:center}'+
  '#chov .ln small{display:block;font-size:11.5px;letter-spacing:.06em;opacity:.75;font-weight:700}#chov .ln p{margin:0;font-size:15px;line-height:1.45}#chov .ln.nar p{font-style:italic;opacity:.92}'+
  '#chov .ln.fr{background:#ffffff0f;border-radius:12px;padding:8px 10px}'+
  '#chov .bx{border-radius:12px;border:1px dashed #e8b53a88;background:#e8b53a14;padding:10px 12px;font-size:14px;line-height:1.45}#chov .bx b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#e8b53a;margin-bottom:4px}'+
  '#chov .tw{font-size:13px;line-height:1.4;opacity:.85;font-style:italic}#chov .gn{font-size:13px;color:#8ee6a2;font-weight:700}'+
  '#chov .ft{flex:0 0 auto;padding:10px 16px 14px;display:flex;flex-direction:column;gap:8px;border-top:1px solid #ffffff14}'+
  '#chov button{min-height:48px;border-radius:14px;border:1px solid #ffffff33;background:linear-gradient(160deg,#ffffff1c,#ffffff0a);color:#fff;font:600 15px/1.3 system-ui,sans-serif;text-align:left;padding:10px 14px;cursor:pointer}'+
  '#chov button small{display:block;font-weight:500;font-size:12.5px;opacity:.82;margin-top:2px;line-height:1.35}'+
  '#chov button.g{background:linear-gradient(160deg,#e8b53a,#b8861a);color:#241a05;border-color:#ffe27a;text-align:center;font-weight:800}#chov button.g small{opacity:.8}'+
  '#chov button.o{min-height:64px}#chov button.s{min-height:44px;background:none;border:0;text-align:center;opacity:.8;font-size:13px;text-decoration:underline}'+
  '#chov button:disabled{opacity:.5}#chov button:focus-visible{outline:3px solid #ffe27a;outline-offset:2px}'+
  '#storycard .chb{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#storycard .chb button,.pfbr.chb button{min-height:44px}'+
  '@media(prefers-reduced-motion:no-preference){#chov .c{animation:chup .22s ease-out}@keyframes chup{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}}';
  document.head.appendChild(st)}
 const EMO={Narrator:'📖',Pip:'🪙',Pop:'🥸',Dennis:'🤵',Wildman:'👴',Sady:'🧓',Mags:'🧶',Nell:'🍜',Teodor:'🎣',Pepper:'🎪','Mr. Okafor':'🚪',Ivey:'😏','Marguerite Vale':'🧐','Edda Strand':'🛡️','Brannock Hale':'🛡️',Raymond:'🎩'};
 const emo=n=>EMO[n]||((typeof ROSTER!=='undefined'&&(ROSTER.find(r=>r[0]===n)||[])[1])||'💬');
 let OV=null,OVK=null;
 const closeOv=()=>{const e=document.getElementById('chov');if(e)e.remove();OV=null;OVK=null;document.removeEventListener('keydown',onKey,true)};
 function onKey(e){if(e.key==='Escape'&&OV&&OV.esc){e.preventDefault();e.stopPropagation();OV.esc()}}
 function sheet(kind,head,title,esc){closeOv();const r=el('div');r.id='chov';r.setAttribute('role','dialog');r.setAttribute('aria-modal','true');r.setAttribute('aria-label',title||head);
  const c=el('div','c');if(head)c.append(el('div','h',head));if(title)c.append(el('h3','',title));const lg=el('div','lg'),ft=el('div','ft');c.append(lg,ft);r.append(c);document.body.appendChild(r);
  OV={kind,lg,ft,esc};OVK=kind;document.addEventListener('keydown',onKey,true);return OV}
 const line=(o,w,t,cls)=>{const d=el('div','ln'+(w==='Narrator'?' nar':'')+(cls?' '+cls:''));d.append(el('i','',emo(w)));const b=el('div');if(w!=='Narrator')b.append(el('small','',w));b.append(el('p','',t));d.append(b);o.lg.append(d);o.lg.scrollTop=o.lg.scrollHeight;return d};
 const btn=(o,cls,label,sub,fn)=>{const b=el('button',cls);b.type='button';b.append(document.createTextNode(label));if(sub)b.append(el('small','',sub));b.onclick=fn;o.ft.append(b);if(o.ft.children.length===1){try{b.focus({preventScroll:true})}catch(e){}}return b};
 const clear=o=>{o.ft.innerHTML=''};
 /* run a list of lines one at a time, then call done; Skip jumps straight to done */
 function play(o,lines,done,skipLabel){let i=0;const more=()=>{clear(o);const l=lines[i++];line(o,l[0],l[1]);
   if(i>=lines.length){btn(o,'g','Continue ▸','',done);return}
   btn(o,'g','Next ▸','',more);btn(o,'s',skipLabel||'Skip ▸▸','',()=>{clear(o);done()})};more()}
 const stageName=st=>{try{return CAMP[st-1].n}catch(e){return 'stage '+st}};
 /* ---------------- merged decision data ---------------- */
 function build(n){const d=DEC.decisions[n-1],s=X(),bs=(d.bySide||{})[s.side]||{},bt=(d.byTempter||{})[s.tempter]||{};
  const mk=k=>Object.assign({},d[k],bs[k]||{},bt[k]||{});
  return{d,scene:d.scene.concat(bs.scene||[],bt.scene||[]),share:mk('share'),short:mk('short')}}
 /* ---------------- side pick ---------------- */
 function openSide(after){const o=sheet('side','Chapter 2 · The Boardwalk','Whose side are you on?',()=>{closeOv();after&&0});
  line(o,'Pip','You get to back one of them. Neither is the wrong one, and you can still reach either ending, I promise!');
  [['dennis','🤵','Back Dennis','The whisperer. “Never raise the table; nudge it.” Smooth, generous with advice, and really is good.'],['wildman','👴','Back Wildman','The caller. “If we all call together, nobody goes broke alone, wildman!” Warm, steady, and sometimes too gentle to act.']].forEach(q=>{
   btn(o,'o',q[1]+' '+q[2],q[3],()=>{side(q[0]);try{toast(q[0]==='dennis'?'🤵 You are backing Dennis':'👴 You are backing Wildman')}catch(e){}closeOv();try{ST.draw()}catch(e){}after&&after()})});
  btn(o,'s','Not yet','',()=>closeOv())}
 /* ---------------- arrival scene (town) and briefing (Poker Only / menu) ---------------- */
 function openArrive(c,done){const a=AC(c),s=X();const o=sheet('arrive','Chapter '+c+' · '+(TOWNN[a.town]||''),a.title,()=>{finishArrive();closeOv()});
  const finishArrive=()=>{s.told['a'+c]=1;s.flags=s.flags||{};a.beats.forEach(b=>{if(b.opt&&b.when&&typeof b.when.flag==='string'&&b.when.flag!=='c2_side')s.flags[b.when.flag]=1});sv(1);push(1);try{ST.draw()}catch(e){}};
  const go=()=>{finishArrive();closeOv();if(c===2&&!s.side)openSide();done&&done()};
  if(a.arriveShort&&window.G103&&G103.live()){a.arriveShort.forEach(l=>line(o,l[0],l[1]));btn(o,'g','Let\u2019s go \u25B8','',go);try{labWin().postMessage({pp3d:1,t:'entry'},'*')}catch(e){}return}   /* the 3D town: one short card (the long text is the Journal's chapter briefing); the lab drops its own welcome cards */
  play(o,a.arrive,go)}
 function openBrief(c){c=c||chapter();const a=AC(c),s=X();const o=sheet('brief','Chapter '+c+' of 5 · '+(TOWNN[a.town]||''),a.title,()=>{mark();closeOv()});
  const mark=()=>{s.told['b'+c]=1;sv();try{ST.draw()}catch(e){}};
  line(o,'Pip',a.blurb);a.brief.forEach((t,i)=>line(o,i===1?'Pop':'Pip',t));
  const p=pending(),w=(PROG.camp|0);
  if(c===2&&!s.side)btn(o,'o','🤝 Pick whose side to back','Dennis or Wildman. Either can reach either ending.',()=>{mark();openSide()});
  if(p&&p.t==='decide')btn(o,'g','📖 Make your decision','The finale is won. Time to decide.',()=>{mark();openDecision(p.c)});
  else if(p&&p.t==='invite')btn(o,'g','✉ Open your invitation','Stage '+p.stage+' · '+stageName(p.stage),()=>{mark();openInvite(p.stage)});
  else if(c<=5&&!won(finOf(c))&&campaignOpen(w+1))btn(o,'g','▶ Play stage '+(w+1),stageName(w+1),()=>{mark();closeOv();try{startCamp(w)}catch(e){}});
  btn(o,'s','Close','',()=>{mark();closeOv()})}
 /* ---------------- invitation ---------------- */
 function openInvite(st){st=st||(pending()&&pending().stage);if(!st)return;const c=CAMP[st-1]||{},L=DEC.invites.lines[st%DEC.invites.lines.length][0].replace(/\{boss\}/g,c.boss||'The host').replace(/\{name\}/g,c.n||'the next table');
  const o=sheet('invite',DEC.invites.intro,'Stage '+st+' · '+(c.n||''),()=>closeOv());
  line(o,'Narrator',L);
  btn(o,'g','Accept: open stage '+st,'',()=>{invite(st);closeOv();try{toast('✉ Stage '+st+' is open: '+(c.n||''))}catch(e){}});btn(o,'s','Later','',()=>closeOv())}
 /* ---------------- the decision scene (one UI for the menu, Poker Only and the town) ---------------- */
 function openDecision(n,opt){opt=opt||{};n=n||(pending()&&pending().c)||chapter();const s=X();
  if(n===2&&!s.side)return openSide(()=>openDecision(n,opt));
  const B=build(n),d=B.d,replay=!!opt.replay;try{ST.worldOffer&&ST.worldOffer(n,B)}catch(e){}   /* r21: a returning tempter / a town that can be revived */
  const o=sheet('decide','Chapter '+n+' · The decision',d.title,()=>{closeOv()});
  const choose=k=>{o.ft.querySelectorAll('button').forEach(b=>b.disabled=true);setTimeout(()=>outcome(k),250)};
  const choices=()=>{clear(o);o.lg.innerHTML='';line(o,'Pip',d.pip,'fr');line(o,'Pop',d.pop,'fr');
   btn(o,'o','🤝 '+B.share.label,B.share.sub,()=>choose('share'));btn(o,'o','🗝️ '+B.short.label,B.short.sub,()=>choose('short'));
   btn(o,'s',replay?'Keep my old choice':'Decide later','',()=>closeOv())};
  const outcome=k=>{const O=B[k];if(!replay)decide(n,k);else{const was=s.decisions['c'+n];try{ST.worldDecide&&ST.worldDecide(n,k)}catch(e){}s.decisions['c'+n]=k;s.flags=s.flags||{};s.flags['town_c'+n+'_'+was]=0;s.flags['town_c'+n+'_'+k]=1;sv(1);push(1)}
   o.lg.innerHTML='';clear(o);(O.result||[]).forEach(r=>line(o,r[0],r[1]));line(o,'Pip',O.pip||B.d[k].pip||'','fr');line(o,'Pop',O.pop||B.d[k].pop||'','fr');
   const f=ST.frag&&ST.frag(AC(n).piece),bx=el('div','bx');bx.append(el('b','','📜 Naite’s Tell'+(f?' · '+f.title:'')),document.createTextNode(O.piece||(f&&f.text)||''));o.lg.append(bx);
   if(O.town)o.lg.append(el('div','tw','🏘️ In town: '+O.town));
   if(!replay){const g=[];if(O.xp)g.push('+'+O.xp+' XP');if(s.lastGive)g.push(s.lastGive+' XP went into the Pound');o.lg.append(el('div','gn',g.join(' · ')))}
   if(n<5&&!replay)o.lg.append(el('div','tw','✉ The road opens: '+(AC(n).opens||'')+' Stage '+(finOf(n)+1)+', '+stageName(finOf(n)+1)+', is open.'));
   o.lg.scrollTop=0;
   if(n===5){btn(o,'g','See how it ends','',()=>{closeOv();try{ENDINGS.start({plain:true,replay:replay})}catch(e){}});
    if(!PO())btn(o,'','Take it to the statue','The ending plays in Sovereign City.',()=>{closeOv();try{toTown('sov')}catch(e){}});btn(o,'s','Later','',()=>closeOv())}
   else btn(o,'g','Continue','',()=>closeOv())};
  play(o,B.scene,choices,'Skip to the choice ▸▸')}
 function decide(n,k){const s=X();n=+String(n).replace(/\D/g,'');if(k!=='share'&&k!=='short')return false;
  if(!n||n>5||s.decisions['c'+n])return false;if(n!==s.chapter)return false;if(!won(finOf(n)))return false;
  if(n===2&&!s.side)return false;
  const B=build(n),O=B[k];s.decisions['c'+n]=k;s.flags=s.flags||{};s.flags['town_c'+n+'_'+k]=1;s.lastGive=0;
  if(k==='share'){const base=(typeof lvlBase==='function'?lvlBase(lvl()):0),room=Math.max(0,(PROG.xp|0)-base);let a=Math.min(O.give|0,room);a-=a%5;if(a>0){PROG.xp-=a;s.given=(s.given|0)+a;s.pound=Math.min(100,(s.pound|0)+a/5);s.lastGive=a;try{updName();drawHomeProg()}catch(e){}}}
  ST.sol(O.sol!=null?O.sol:(k==='share'?3:-3));if(O.xp)addXp(O.xp);
  s.pieces['c'+n]={k,t:O.piece||''};try{ST.add(AC(n).piece)}catch(e){}try{ST.worldDecide&&ST.worldDecide(n,k)}catch(e){}   /* r21: the town goes alive (share) or rots (shortcut) */
  if(n<5)invite(finOf(n)+1);
  try{const bg=['act1','act2','act3'][n-1];if(bg)grant(bg)}catch(e){}
  X();sv(1);push(1);try{ST.draw()}catch(e){}return true}
 /* ---------------- moments: show what is waiting, once, right after a win ---------------- */
 const autoOk=()=>!(typeof GT!=='undefined'&&GT.on)&&!document.getElementById('chov')&&!document.getElementById('endov')&&!(document.getElementById('twpanel')&&document.getElementById('twpanel').style.display==='flex');
 const guideOff=()=>{try{return localStorage.getItem('pp_guide')==='off'}catch(e){return false}};
 function moment(force){const p=pending();if(!p)return false;
  if(p.t==='decide'){openDecision(p.c);return true}
  if(p.t==='invite'){if(!force&&PO()&&guideOff()){invite(p.stage);try{toast('✉ Stage '+p.stage+' is open: '+stageName(p.stage))}catch(e){}return true}openInvite(p.stage);return true}
  return false}
 /* ---------------- menu surfaces ---------------- */
 function goBeat(go){try{if(!go||!go.sc)return;if(MP)return;if(TW.open&&TW.sc!==go.sc)twScene(go.sc);else TW.sc=go.sc;if(!TW.open)openTown()}catch(e){}}
 const toTown=sc=>goBeat({sc});
 function curBeat(){const c=chapter(),b=objectives(c);const u=b.find(x=>!x.d&&!(x.b.opt&&PO()));return u&&u.b}
 function nextUp(row){const p=pending(),s=X(),c=s.chapter,a=AC(c);
  if(p&&p.t==='decide')return row('📖','A decision is waiting','Chapter '+c+' · '+BUILDT(c)+' · both sides cost something',()=>openDecision(p.c));
  if(p&&p.t==='invite')return row('✉','You have an invitation','Stage '+p.stage+' · '+stageName(p.stage),()=>openInvite(p.stage));
  if(s.ending)return null;
  if(c===2&&!s.side&&!PO()&&won(7))return row('🤝','Dennis or Wildman?','Chapter 2 · pick whose side to back',()=>openSide());
  const b=curBeat();if(!b)return null;
  const isF=/_finale$/.test(b.id);
  return row(isF?'🏕️':'📖',b.t,'Chapter '+c+' · '+a.title+(b.hint?' · '+b.hint:''),()=>{if(isF){const w=PROG.camp|0;if(campaignOpen(w+1)){try{startCamp(w)}catch(e){}}else moment()||openBrief(c)}else if(PO())openBrief(c);else{const t=a.beats.indexOf(b)>=0&&b.go;t?goBeat(t):openBrief(c)}})}
 const BUILDT=c=>DEC.decisions[c-1].title;
 function cta(nb){const id=nb&&nb.id||'',m=/^c(\d)_(\w+)$/.exec(id);if(!m)return null;const c=+m[1],k=m[2];
  if(k==='finale')return{t:campaignOpen((PROG.camp|0)+1)?'Play stage '+((PROG.camp|0)+1):'Open the briefing',fn:()=>{const w=PROG.camp|0;if(campaignOpen(w+1)){try{startCamp(w)}catch(e){}}else openBrief(c)}};
  if(k==='decide')return{t:'Make the decision',fn:()=>openDecision(c)};if(k==='end')return{t:'The top table',fn:()=>{try{ENDINGS.start({plain:PO()})}catch(e){}}};
  return{t:'Open the briefing',fn:()=>openBrief(c)}}
 function cardHook(c,mode){const s=X(),p=pending(),br=el('div','pfbr chb');
  if(p&&p.t==='decide'){const b=el('button','g','📖 Decide: '+BUILDT(p.c));b.type='button';b.onclick=()=>openDecision(p.c);br.append(b)}
  else if(p&&p.t==='invite'){const b=el('button','g','✉ Open your invitation');b.type='button';b.onclick=()=>openInvite(p.stage);br.append(b)}
  if(s.chapter===2&&!s.side&&won(7)){const b=el('button','','🤝 Dennis or Wildman?');b.type='button';b.onclick=()=>openSide();br.append(b)}
  const b2=el('button','','📖 Chapter '+s.chapter+' briefing');b2.type='button';b2.onclick=()=>openBrief(s.chapter);br.append(b2);c.append(br)}
 function codexExtra(b){const s=X(),ks=Object.keys(s.decisions);if(!ks.length)return;
  b.append(el('div','sec','YOUR DECISIONS'));ks.forEach(k=>{const n=+k.slice(1),B=build(n),O=B[s.decisions[k]],d=el('div','fr');d.append(el('b','','Chapter '+n+' · '+B.d.title),el('small','',O.label+(s.decisions[k]==='share'?' · shared table':' · the shortcut')),el('p','',(s.pieces[k]&&s.pieces[k].t)||O.piece||''));b.append(d)})}
 /* the #storycard on the standard menu (replaces the legacy nine-chapter card) */
 function drawStory(){const e=$('storycard');if(!e)return;if(window.PPMENU&&!PPMENU.up()){PPMENU.later(drawStory);return}e.innerHTML='';const s=X(),c=s.chapter,a=AC(c);
  const add=(tag,txt,cls)=>{const x=el(tag,cls,txt);e.append(x);return x};
  add('div','Chapter '+c+' of 5 · '+(TOWNN[a.town]||''),'sh');add('h3',a.title);add('p',s.ending?'The road is walked and the ending is written. The long table stays open.':a.blurb);
  objectives(c).forEach(o=>{const r=el('div','ob'),sp=el('span','',(o.d?'✅ ':'⬜ ')+o.t);r.append(sp);
   if(!o.d&&o.b.go&&o.b.opt&&!MP){const b=el('button','','Show me');b.type='button';b.onclick=()=>goBeat(o.b.go);r.append(b)}e.append(r)});
  const p=pending(),br=el('div','chb');
  if(p&&p.t==='decide'){const b=el('button','go','📖 Make your decision');b.type='button';b.onclick=()=>openDecision(p.c);br.append(b)}
  else if(p&&p.t==='invite'){const b=el('button','go','✉ Open your invitation');b.type='button';b.onclick=()=>openInvite(p.stage);br.append(b)}
  if(c===2&&!s.side&&won(7)){const b=el('button','','🤝 Dennis or Wildman?');b.type='button';b.onclick=()=>openSide();br.append(b)}
  const b2=el('button','','Briefing');b2.type='button';b2.onclick=()=>openBrief(c);br.append(b2);e.append(br);
  if(typeof JH!=='undefined'&&JH[c-1])add('div','💡 '+JH[c-1],'hint')}
 try{window.drawStory=drawStory}catch(e){}
 /* ---------------- campaign gates in the menu ---------------- */
 {if(typeof startCamp==='function'){const o=startCamp;startCamp=function(i){const n=PROG.camp|0;if(i>n)return;if(i===n&&!campaignOpen(i+1)){if(!moment(1))try{toast('Win the earlier match first.')}catch(e){}return}return o.apply(this,arguments)}}}
 if(typeof drawCampHero==='function'){const o=drawCampHero;drawCampHero=function(){const r=o.apply(this,arguments);try{
   const n=PROG.camp|0,p=pending(),T=CAMP.length;if(n>=T||!p)return r;
   const l=$('camplist');if(l){[].forEach.call(l.children,(row,idx)=>{const k=PAGES[campPage].from+idx;if(k!==n)return;const b=row.querySelector('button');if(b){b.disabled=false;b.textContent=p.t==='decide'?'Decide':'Invitation';b.onclick=()=>moment(1);const sm=row.querySelector('small');if(sm)sm.textContent=(p.t==='decide'?'A decision comes first. ':'Waiting for your invitation. ')+sm.textContent;row.querySelector('i').textContent='✉'}})}
   const pl=$('ccplay');if(pl){pl.textContent=p.t==='decide'?'📖 Make your decision':'✉ Open your invitation';pl.onclick=()=>moment(1)}}catch(e){}return r}}
 /* ---------------- the Naite codex, the story card and Next Up ---------------- */
 try{PS.goalSources.push(()=>{const p=pending(),s=X();
   if(p&&p.t==='decide')return{ic:'📖',t:'A decision is waiting',s:'Chapter '+p.c+' · '+BUILDT(p.c),fn:()=>openDecision(p.c)};
   if(p&&p.t==='invite')return{ic:'✉',t:'You have an invitation',s:'Stage '+p.stage+' · '+stageName(p.stage),fn:()=>openInvite(p.stage)};
   if(!s.told['b'+s.chapter]&&!s.ending)return{ic:'📖',t:'Chapter '+s.chapter+': '+AC(s.chapter).title,s:'A short briefing, then the finale match',fn:()=>openBrief(s.chapter)};return null})}catch(e){}
 /* ---------------- campaign message to the 3D town ---------------- */
 let lastPush='';
 let aw=0;const live3=sc=>{try{return !(TW3.want&&TW3_SC[sc]&&tw3Gl())||G103.live()}catch(e){return true}};   /* in the 3D town the arrival waits for the lab (about 12 s at most) so it is the one short card */
 const labWin=()=>{try{return TW3&&TW3.fr&&TW3.fr.contentWindow}catch(e){return null}};
 function snapC(){const s=X(),open=[],wn=[];for(let k=1;k<=LAST;k++){if(campaignOpen(k))open.push(k);if(won(k))wn.push(k)}
  const ch=Object.keys(s.flags||{}).filter(k=>/^town_c\d_/.test(k)&&s.flags[k]);
  return{pp3d:1,t:'campaign',open,won:wn,chapter:s.chapter,side:s.side,tempter:s.tempter,changes:ch,decisions:Object.assign({},s.decisions),pending:pending()}}
 function push(force){try{const m=snapC(),j=JSON.stringify(m);if(!force&&j===lastPush)return;lastPush=j;const w=labWin();if(w)w.postMessage(m,'*')}catch(e){}}
 /* ---------------- town tasks and scene watching ---------------- */
 const curScene=()=>{try{return TW.open?(TW3&&TW3.sc)||TW.sc:null}catch(e){return null}};
 let lastCamp=PROG.camp|0;
 function tick(){try{const s=X(),sc=curScene();
  if(sc){s.flags=s.flags||{};if(!s.flags['visit_'+sc]){s.flags['visit_'+sc]=1;sv()}}
  const camp=PROG.camp|0;
  if(camp!==lastCamp){const inc=camp>lastCamp;lastCamp=camp;if(inc&&MP&&MP.camp&&MP.camp.done&&pending()&&autoOk())setTimeout(()=>{try{if(autoOk())moment()}catch(e){}},400)}
  const c=s.chapter,a=AC(c);
  if(!PO()&&sc&&sc===a.scene&&!s.told['a'+c]&&!s.ending&&autoOk()&&!MP&&(live3(sc)||++aw>15)){aw=0;openArrive(c)}   /* in the 3D town wait for the lab, so the arrival is the one short card */
  push();try{ST.check()}catch(e){}
 }catch(e){}}
 setInterval(tick,800);
 try{const o=saveProg;saveProg=function(){const r=o.apply(this,arguments);try{X()}catch(e){}return r}}catch(e){}
 /* the legacy cutscene runner is replaced by this engine; keep the name so wrappers still call something harmless */
 /* entry handshake (round 22): when the lab says ready, tell it whether THIS visit gets the chapter arrival sheet (show:1, the lab then lets no other entry card through) or not (show:0, the lab may show its one welcome). No timers, so the two can never race. */
 function entryPlan(){try{const s=X(),sc=curScene(),a=AC(s.chapter),w=labWin();if(!w)return;const sheet=!PO()&&sc&&sc===a.scene&&!s.told['a'+s.chapter]&&!s.ending&&!MP;w.postMessage({pp3d:1,t:'entry',show:sheet?1:0},'*')}catch(e){}}
 /* ---------------- lab messages ---------------- */
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='ready'){setTimeout(()=>push(1),150);setTimeout(entryPlan,60)}
  else if(d.t==='venue'){try{const w=PROG.camp|0,p=pending(),st=+d.stage||w+1;
    if(p&&p.t==='invite'){openInvite(p.stage)}else if(p&&p.t==='decide'){openDecision(p.c)}
    else if(!won(st-1))toast('Closed. Win stage '+(st-1)+' first: '+stageName(st-1));else toast('Closed. Wait for an invitation.')}catch(x){}}
  else if(d.t==='task'&&typeof d.id==='string'){try{const a=AC(chapter());if(a.tasks.indexOf(d.id)>=0){const s=X();s.flags=s.flags||{};if(!s.flags['task_'+d.id]){s.flags['task_'+d.id]=1;sv(1)}}}catch(x){}}
  else if(d.t==='chapter'&&d.k==='open'){try{if(!moment()){const s=X();if(!s.told['a'+s.chapter]&&!PO())openArrive(s.chapter)}}catch(x){}}});
 /* ---------------- extend ST ---------------- */
 /* the arrow in the legacy 2D town: where the current chapter wants you next */
 function goal(){const p=pending();if(p)return null;const b=curBeat();if(!b||!b.go)return null;return Object.assign({desc:b.t},b.go)}
 Object.assign(ST,{goal,chapter,decide,decided,side,tempter,invited,invite,campaignOpen,won,tally,openDecision,openBrief,openInvite,openSide,moment,nextUp,cta,cardHook,objectives,codexExtra,cond2,pending,
  openArrive:c=>openArrive(c||chapter()),campaign:snapC,pushCampaign:()=>push(1),brief:c=>AC(c||chapter()).brief.slice(),decisionData:build,legacyObjectives:objectives});
 /* migrate once now, keep the legacy nine-chapter arrays in step, then refresh */
 try{X()}catch(e){}
 try{if(typeof JH!=='undefined'){JH.length=0;acts().forEach(a=>JH.push(a.brief[2]||a.blurb))}}catch(e){}
 try{drawStory()}catch(e){}
 setTimeout(()=>{try{ST.draw();push(1)}catch(e){}},1200);
})();
