/* ---------- v102: Table Tells (ct85). Optional minigame: bots give small tells (a sip, a sigh, a grin) after the flop. Before showdown the player may tap "Read"
   and guess strong / weak / bluff for any opponent still in. Right reads give small XP, grow trust with named regulars (metBump) and unlock a story line; wrong reads cost nothing.
   Tells are cosmetic output computed AFTER each bot has acted: they never feed back into bot decisions, deals, pots or payouts. XP and story lines only, never bankroll.
   Truth at showdown: strong = won a share of the pot, bluff = bet or raised after the flop and lost, weak = lost without betting. No showdown = no result.
   Content: story/tells.json (embedded at build). State: PROG.story.tells. Hooks: act, newHand, endHand, render (wrapped, additive). Only the table host sees tells (they need the bots' cards). ---------- */
(function(){
 const D=/*__TELLS_DATA__*/null;if(!D)return;
 const R=D.rules,CL=D.classes,K=['strong','weak','bluff'];
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const pick=a=>a[Math.random()*a.length|0];
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
 const day=()=>new Date().toISOString().slice(0,10);
 const subs=[];
 /* ---- persistent state ---- */
 function S(){const st=ST.get();let t=st.tells;if(!t||typeof t!=='object'||Array.isArray(t))t=st.tells={};
  const z={on:1,n:0,ok:0,streak:0,best:0,intro:0,xpDay:'',xpToday:0,who:{},lines:{},naite:0};
  for(const k in z){if(t[k]===undefined||(typeof z[k]==='object'?(typeof t[k]!=='object'||t[k]===null):typeof t[k]!==typeof z[k]))t[k]=z[k]}
  if(t.xpDay!==day()){t.xpDay=day();t.xpToday=0}return t}
 const on=()=>{try{return S().on!==0&&!!MP&&MP.isHost&&!SPEC&&!G_().st&&!G_().dr&&!G_().lo}catch(e){return false}};
 /* ---- per-hand state ---- */
 let H={g:-1,per:{},rd:{},res:null};
 const hand=()=>{if(H.g!==G)H={g:G,per:{},rd:{},res:null};return H};
 const per=n=>{const h=hand();return h.per[n]||(h.per[n]={tells:[],agg:false,st:{}})};
 const reg=n=>D.regulars[n]||null;
 const relOf=p=>{const r=reg(p.n);return r?r.rel:(R.relBySkill[p.sk]||R.rel)};
 /* gesture for a bot: a regular has a signature, everybody else gets a stable personal pick (same bot, same tell, hand after hand) */
 function gest(p,k){const r=reg(p.n);if(r&&r.sig[k])return r.sig[k];const a=D.gestures[k];return a[hash(p.n+'|'+k)%a.length]}
 /* ---- emit a tell after a bot acts (display only) ---- */
 const FLIP={strong:'weak',weak:'strong',bluff:'strong'};
 function emit(i,t){try{
  if(!on())return;const p=P[i];if(!p||!p.bot||p.empty||p.fold||phase<1||!p.hand.length)return;
  const h=hand(),o=per(p.n);if(t==='raise')o.agg=true;
  if(o.st[phase]||Math.random()>R.fire)return;
  const nOpp=Math.max(1,live().length-1),e=equity(p.hand,board,nOpp,0,undefined,36);
  let k=e>=.62?'strong':(t==='raise'&&e<.4)?'bluff':e<.42?'weak':null,g;
  if(k){if(Math.random()>relOf(p))k=FLIP[k];g=gest(p,k)}
  else{if(Math.random()>R.idle)return;g=pick(D.gestures.idle);k='idle'}
  o.st[phase]=1;o.tells.push({ph:phase,k,g:g.g,s:g.s,t:g.t.replace('{n}',p.n)});
  float(i,g);if(!S().intro){S().intro=1;setTimeout(()=>{try{toast('👀 '+D.pip.first)}catch(e){}},900)}
  sync()}catch(e){}}
 function float(i,g){try{const N=P.length,sp=SP[(i-ME+N)%N];if(!sp)return;const d=el('div','tltell');d.append(el('b','',g.g),el('span','',g.s));
  d.style.left=sp[0]+'%';d.style.top=(sp[1]-((i-ME+N)%N===0?14:10))+'%';$('bets').append(d);setTimeout(()=>d.remove(),2600)}catch(e){}}
 /* ---- wrapped engine hooks ---- */
 {const a=act;act=function(i,t){const r=a.apply(this,arguments);try{const p=P[i];if(p&&p.bot&&phase>=1&&!p.fold&&t==='raise')per(p.n).agg=true;emit(i,t)}catch(e){}return r}}
 {const a=newHand;newHand=function(){try{closeSheet(1);resCard(null);hand()}catch(e){}return a.apply(this,arguments)}}
 {const a=endHand;endHand=function(){const r=a.apply(this,arguments);try{resolve()}catch(e){}return r}}
 {const a=render;render=function(){const r=a.apply(this,arguments);try{sync()}catch(e){}return r}}
 /* ---- the Read button ---- */
 const foes=()=>P.map((p,i)=>({p,i})).filter(x=>x.p.bot&&!x.p.empty&&!x.p.fold&&x.p.hand.length&&x.i!==ME);
 let btn=null,lastBadge='';
 function sync(){
  const can=on()&&!over&&phase>=1&&foes().length>0;
  if(!btn){const t=$('table');if(!t)return;btn=el('button','','👀 Read');btn.id='tlread';btn.setAttribute('aria-label','Read the table');btn.onclick=openSheet;t.append(btn)}
  btn.style.display=can?'flex':'none';
  if(can){const n=foes().reduce((s,x)=>s+per(x.p.n).tells.length,0),b=n?'👀 Read · '+n:'👀 Read';if(b!==lastBadge){lastBadge=b;btn.textContent=b;btn.classList.toggle('hot',n>0)}}
  if(!can&&sheetOpen&&over)closeSheet(1)}
 /* ---- the sheet ---- */
 let ov=null,sheetOpen=false;
 function mkSheet(){if(ov)return ov;ov=el('div');ov.id='tlov';
  const sh=el('div','tlsh'),hd=el('div','tlhd');const tt=el('div','tltx');tt.append(el('b','','👀 Read the table'),el('small','',''));const x=el('button','','✕');x.id='tlx';x.setAttribute('aria-label','Close');x.onclick=()=>closeSheet(1);hd.append(tt,x);
  const bd=el('div','tlbd');bd.id='tlbd';sh.append(hd,bd);ov.append(sh);ov.addEventListener('click',e=>{if(e.target===ov)closeSheet(1)});document.body.appendChild(ov);
  try{if(window.PPF&&PPF.sheets&&!PPF.sheets.some(c=>c.root==='#tlov'))PPF.sheets.push({root:'#tlov',sheet:'#tlov .tlsh',scroll:'#tlov .tlsh',handle:'.tlhd',open:r=>r.style.display==='flex',close:()=>$('tlx').click(),req:t=>t.id==='tlov'||t.closest('#tlx'),drag:1,fadeRoot:1})}catch(e){}
  return ov}
 function openSheet(){if(!on()||over)return;mkSheet();sheetOpen=true;ov.style.display='flex';drawSheet();try{sfx('chip')}catch(e){}}
 function closeSheet(q){if(!ov)return;sheetOpen=false;ov.style.display='none';ov.classList.remove('ppf-fade');ov.style.opacity='';const s=ov.querySelector('.tlsh');if(s){s.style.transform='';s.classList.remove('ppf-out')}}
 function drawSheet(){const b=$('tlbd');if(!b)return;b.innerHTML='';const h=hand(),T=S();
  ov.querySelector('.tltx small').textContent=pick(Math.random()<.25?D.pop.open:D.pip.open);
  const rule=el('p','tlrule','Strong = wins the showdown · Weak = loses quietly · Bluff = bets, then loses. Optional: a wrong read costs nothing.');b.append(rule);
  const fs=foes();if(!fs.length){b.append(el('p','tlrule','Everyone has folded. Nothing left to read this hand.'))}
  fs.forEach(({p,i})=>{const o=per(p.n),g=h.rd[p.n],c=el('div','tlfoe'+(g?' done':''));
   const top=el('div','tlft');top.append(el('span','tlav',p.em||'🙂'),el('b','',p.n));const r=reg(p.n);if(r)top.append(el('i','tlreg','Regular'));
   const w=T.who[p.n];if(w&&w.n)top.append(el('small','',w.ok+'/'+w.n+' read'));c.append(top);
   const lst=el('div','tllog');if(!o.tells.length)lst.append(el('em','','Nothing noticed yet. Watch them act.'));
   o.tells.slice(-3).forEach(t=>{const q=el('div','tlline');q.append(el('span','',t.g),el('span','',t.t));lst.append(q)});c.append(lst);
   if(g){c.append(el('div','tllock','Locked in: '+CL[g].icon+' '+CL[g].label+'. Revealed at showdown.'))}
   else{const row=el('div','tlg');K.forEach(k=>{const q=el('button','',CL[k].icon+' '+CL[k].label);q.setAttribute('aria-label',CL[k].label+' read on '+p.n);q.onclick=()=>guess(p.n,k);row.append(q)});c.append(row)}
   b.append(c)});
  const ft=el('div','tlft2');ft.append(el('span','','Reads right: '+T.ok+' of '+T.n+(T.best>1?' · best streak '+T.best:'')));const nb=el('button','','📓 Notebook');nb.onclick=()=>notebook();ft.append(nb);b.append(ft)}
 function guess(n,k){if(over||!foes().some(x=>x.p.n===n))return;const h=hand();if(h.rd[n])return;h.rd[n]=k;try{sfx('chip');if(navigator.vibrate)navigator.vibrate(8)}catch(e){}drawSheet();sync()}
 /* ---- resolution at hand end ---- */
 function resolve(){const h=hand(),names=Object.keys(h.rd);if(!names.length)return;
  const T=S(),out=[],noSd=!WIN||!WIN.w.length||WIN.w.every(x=>/Everyone else folded/.test(x.s||''));
  names.forEach(n=>{const p=P.find(q=>q.n===n&&q.bot),k=h.rd[n];if(!p){return}
   if(noSd||!p.show||p.fold){out.push({n,k,un:1});return}
   const won=WIN.w.some(x=>P[x.i]===p),agg=per(n).agg,truth=won?'strong':agg?'bluff':'weak',ok=truth===k;
   let why='';try{const hv=hiLo(p.hand,board);why=HN[cat(hv.hi)].replace(/^a /,'')}catch(e){}
   out.push({n,k,truth,ok,why,won,agg})});
  h.res=out;const got=[];
  out.forEach(r=>{if(r.un)return;T.n++;const w=T.who[r.n]||(T.who[r.n]={n:0,ok:0});w.n++;
   if(r.ok){T.ok++;T.streak++;T.best=Math.max(T.best,T.streak);w.ok++;let xp=0;
    if(T.xpToday<R.dayCap){xp=(r.truth==='bluff'?R.xpBluff:R.xpRight)+R.xpStreak*Math.min(T.streak-1,R.streakCap);T.xpToday++;try{addXp(xp)}catch(e){}}
    r.xp=xp;if(reg(r.n)){try{metBump(r.n,R.trust)}catch(e){}}got.push(r.n)}
   else T.streak=0;
   try{ev('read',{n:r.n,ok:!!r.ok,k:r.k,truth:r.truth})}catch(e){}});
  const lines=unlock();try{saveProg(true)}catch(e){}
  resCard(out,lines);}
 /* regular story lines + the Naite line: idempotent, safe to re-run when intensity changes. Story lines need Standard or Deep. */
 function unlock(){const T=S(),lines=[];let std=true;try{std=ST.visible({lvl:'standard'})}catch(e){}const deep=(()=>{try{return ST.visible({lvl:'deep'})}catch(e){return false}})();
  Object.keys(D.regulars).forEach(n=>{const w=T.who[n];if(!w)return;const r=D.regulars[n];
   R.trustSteps.forEach((need,ix)=>{const key=n+':'+(ix+1);if(w.ok>=need&&!T.lines[key]&&std){T.lines[key]=1;const l=r.lines[String(need)];if(l)lines.push(l);if(ix===2&&deep&&r.deep)T.lines[n+':deep']=1}})});
  const who=Object.keys(T.who).filter(n=>T.who[n].ok>0).length;
  if(!T.naite&&T.ok>=R.naiteAt&&who>=R.naiteWho&&std){T.naite=1;try{ST.flag('tells_naite',true);ST.sol(1)}catch(e){}lines.push(['Pip',D.naite.line.replace(/^Pip: /,'')],['Pop',D.naite.pop.replace(/^Pop: /,'')]);try{toast('📜 Naite read the table: added to your notebook')}catch(e){}}
  return lines}
 try{ST.sub((k)=>{if(k==='intensity'){try{unlock();saveProg(false)}catch(e){}}})}catch(e){}
 /* ---- results card (non-blocking, sits under the table until the next hand) ---- */
 let rc=null;
 function resCard(out,lines){if(!rc){const m=$('msg');if(!m)return;rc=el('div');rc.id='tlres';m.after(rc)}
  rc.innerHTML='';if(!out||!out.length){rc.style.display='none';return}
  rc.style.display='flex';const x=el('button','','✕');x.setAttribute('aria-label','Dismiss');x.onclick=()=>{rc.style.display='none'};
  const hd=el('div','tlrh');hd.append(el('b','','👀 Your reads'),x);rc.append(hd);
  const T=S();out.forEach(r=>{const l=el('div','tlrl'+(r.ok?' ok':''));
   if(r.un){l.textContent='🤐 '+r.n+': '+CL[r.k].label+'. '+D.pip.none[0].replace(/^Pip: /,'')}
   else if(r.ok){l.textContent='🎯 '+r.n+': '+CL[r.k].label+'. Right! '+(r.xp?'+'+r.xp+' XP':'(daily XP limit reached)')+(T.streak>1?' · streak '+T.streak:'')}
   else{l.textContent='🙈 '+r.n+': you said '+CL[r.k].label+', it was '+CL[r.truth].label+(r.why?' ('+r.why+')':'')+'. Nothing lost.'}
   rc.append(l)});
  const any=out.some(r=>r.ok),bad=out.some(r=>!r.un&&!r.ok);
  if(any||bad){const L=Math.random()<.3?D.pop:D.pip,v=any&&!bad?L.right:bad&&!any?L.wrong:(Math.random()<.5?L.right:L.wrong);rc.append(el('div','tlsay',pick(v)))}
  (lines||[]).forEach(q=>{const d=el('div','tlsay st');d.textContent=q[0]+': '+q[1];rc.append(d)});
  const nb=el('button','tlnb','📓 Notebook');nb.onclick=()=>notebook();rc.append(nb)}
 /* ---- notebook: your read history and the story lines you have earned ---- */
 function notebook(){closeSheet(1);const T=S();let std=true,deep=false;try{std=ST.visible({lvl:'standard'});deep=ST.visible({lvl:'deep'})}catch(e){}
  const open=()=>{if(typeof twPanel==='function'){twPanel('📓 Table Tells',b=>{
   twNote(b,'Your reads',T.ok+' right out of '+T.n+' · best streak '+T.best+'. Reading is optional and never changes the cards, the pot or the payouts.');
   const names=Object.keys(D.regulars).filter(n=>T.who[n]);
   names.forEach(n=>{const w=T.who[n],r=D.regulars[n],sg=r.sig;let txt='Reads: '+w.ok+'/'+w.n+'.';
    if(w.ok>=2)txt+=' Their tells: '+['strong','weak','bluff'].map(k=>sg[k].g+' '+sg[k].s+' = '+CL[k].label.toLowerCase()).join(' · ')+'.';else txt+=' Read them right twice to learn their signature.';
    R.trustSteps.forEach((need,ix)=>{if(T.lines[n+':'+(ix+1)]&&std){const l=r.lines[String(need)];if(l)txt+='\n“'+l[1]+'”'}});
    if(deep&&T.lines[n+':deep']&&r.deep)txt+='\n'+r.deep;twNote(b,n,txt)});
   if(!names.length)twNote(b,'No regulars yet',D.notebookHint);
   if(T.naite&&std)twNote(b,'📜 '+D.naite.title,D.naite.text);
   const on=T.on!==0;twNote(b,'Show tells at the table',on?'On. Switch off in Settings or here if you would rather just play.':'Off. Tells and the Read button are hidden.',on?'Turn off':'Turn on',()=>{T.on=on?0:1;try{saveProg(false)}catch(e){}$('twpanel').style.display='none';sync();drawSet()})})}};
  /* twPanel lives in the town layer: use it when it exists, otherwise a small own sheet */
  const tp=$('twpanel');if(tp&&typeof twPanel==='function'){open();return}
  mkSheet();sheetOpen=true;ov.style.display='flex';const b=$('tlbd');b.innerHTML='';b.append(el('p','tlrule','Reads: '+T.ok+' right out of '+T.n+'.'))}
 /* ---- settings toggle + Codex section ---- */
 function drawSet(){const b=$('tltg');if(b){const v=S().on!==0;b.textContent=v?'On':'Off';b.classList.toggle('on',v)}}
 function mkSet(){if($('tltg'))return true;const r=$('hlp')&&$('hlp').closest('.srow');if(!r)return false;
  const n=r.cloneNode(true);n.firstElementChild.textContent='Table tells (optional)';const b=n.querySelector('button');b.id='tltg';b.className='tg';b.onclick=()=>{const T=S();T.on=T.on!==0?0:1;try{saveProg(false)}catch(e){}drawSet();sync()};r.after(n);drawSet();return true}
 let q=0;const iv=setInterval(()=>{if(mkSet()||++q>40)clearInterval(iv)},500);
 function codexSec(){const c=$('cxb');if(!c||c.querySelector('.tlcx'))return;const T=S();if(!T.n&&!T.naite)return;
  const w=el('div','tlcx');w.append(el('div','sec','TABLE TELLS'));const d=el('div','fr');d.append(el('b','',T.ok+' reads right of '+T.n),el('small','','Best streak '+T.best));
  let std=true;try{std=ST.visible({lvl:'standard'})}catch(e){}if(T.naite&&std)d.append(el('p','',D.naite.text));c.append(w);w.append(d)}
 {let m=0;const iv2=setInterval(()=>{const c=$('cxb');if(c){clearInterval(iv2);new MutationObserver(()=>{try{codexSec()}catch(e){}}).observe(c,{childList:true})}else if(++m>60)clearInterval(iv2)},700)}
 /* ---- API + events for other modules (lessons can watch 'read') ---- */
 function ev(k,x){subs.forEach(f=>{try{f(k,x||{})}catch(e){}});try{document.dispatchEvent(new CustomEvent('pp:tell',{detail:Object.assign({k},x||{})}))}catch(e){}}
 window.TELLS={data:()=>D,get:S,sub:f=>{subs.push(f)},open:openSheet,notebook,hand,_resolve:resolve,_emit:emit,_guess:guess,unlock};
 /* ---- styles ---- */
 {const st=document.createElement('style');st.textContent=
  '#table #tlread{position:absolute;right:8px;bottom:6px;z-index:6;min-height:44px;min-width:92px;padding:6px 14px;border-radius:22px;border:1px solid #e3b23c99;background:linear-gradient(#2a1d44,#150e24);color:#ffe28a;font-weight:800;font-size:14px;align-items:center;justify-content:center;gap:6px;box-shadow:0 3px 0 #0008,0 8px 14px -6px #000c;display:none}'+
  '#table #tlread.hot{border-color:#ffd25a;animation:tlpulse 1.6s ease-in-out infinite}@keyframes tlpulse{50%{box-shadow:0 3px 0 #0008,0 0 0 5px #ffd25a33}}'+
  '#table #tlread:active{transform:translateY(2px)}'+
  '.tltell{position:absolute;z-index:7;transform:translate(-50%,-50%);pointer-events:none;display:flex;align-items:center;gap:4px;background:#150e24e8;border:1px solid #e3b23c88;border-radius:14px;padding:3px 8px;font-size:11px;color:#ffe28a;white-space:nowrap;animation:tlfl 2.6s ease-out forwards}.tltell b{font-size:16px;font-weight:400}'+
  '@keyframes tlfl{0%{opacity:0;transform:translate(-50%,-30%)}12%{opacity:1;transform:translate(-50%,-50%)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-90%)}}'+
  '#tlov{position:fixed;inset:0;z-index:8800;display:none;align-items:flex-end;justify-content:center;background:#080610b8;-webkit-tap-highlight-color:transparent}'+
  '#tlov .tlsh{width:100%;max-width:430px;max-height:88vh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-radius:22px 22px 0 0;background:linear-gradient(#2a1d44,#150e24);border-top:3px solid #e3b23c;color:#fff;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;box-shadow:0 -14px 40px #000a;box-sizing:border-box}'+
  '#tlov .tlhd{display:flex;gap:10px;align-items:center;touch-action:none}#tlov .tltx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#tlov .tltx b{font-size:18px}#tlov .tltx small{font-size:12.5px;opacity:.85;line-height:1.3}'+
  '#tlx{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff1a;color:#fff;font-size:18px}'+
  '#tlov .tlrule{margin:0;font-size:12.5px;line-height:1.4;opacity:.8}'+
  '#tlov .tlfoe{border:1px solid #ffffff26;background:#ffffff0d;border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:8px}#tlov .tlfoe.done{border-color:#e3b23c88}'+
  '#tlov .tlft{display:flex;align-items:center;gap:8px}#tlov .tlft b{font-size:15px}#tlov .tlft small{margin-left:auto;font-size:11.5px;opacity:.75}#tlov .tlav{font-size:22px}#tlov .tlreg{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.05em;padding:2px 7px;border-radius:99px;background:#e3b23c;color:#1a1200}'+
  '#tlov .tllog{display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:1.35}#tlov .tllog em{opacity:.65}#tlov .tlline{display:flex;gap:8px;align-items:flex-start}#tlov .tlline span:first-child{font-size:18px;flex:0 0 24px;text-align:center}'+
  '#tlov .tlg{display:flex;gap:6px}#tlov .tlg button{flex:1;min-height:48px;border-radius:12px;background:#ffffff14;border:1px solid #ffffff2e;color:#fff;font-weight:700;font-size:13.5px;padding:6px 4px;transition:transform .12s}#tlov .tlg button:active{transform:scale(.96);background:#e3b23c;color:#111}'+
  '#tlov .tllock{font-size:13px;font-weight:700;color:#ffe28a;min-height:44px;display:flex;align-items:center}'+
  '#tlov .tlft2{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;opacity:.9}#tlov .tlft2 button{min-height:44px;padding:6px 12px;border-radius:12px;background:#ffffff1a;color:#fff;font-weight:700}'+
  '#tlres{display:none;flex-direction:column;gap:5px;margin:4px 0 4px 46px;padding:8px 10px;border-radius:14px;border:1px solid #e3b23c66;background:#150e24f0;color:#fff;font-size:12.5px;line-height:1.35;text-align:left}'+
  '#tlres .tlrh{display:flex;align-items:center;justify-content:space-between}#tlres .tlrh b{font-size:13px;color:#ffe28a}#tlres .tlrh button{min-width:44px;min-height:44px;margin:-8px -8px -8px 0;background:transparent;color:#fff;font-size:16px}'+
  '#tlres .tlrl.ok{color:#9fe8b6}#tlres .tlsay{opacity:.9;font-style:italic}#tlres .tlsay.st{font-style:normal;color:#ffe28a}#tlres .tlnb{align-self:flex-start;min-height:44px;padding:6px 12px;border-radius:12px;background:#ffffff1a;color:#fff;font-weight:700}'+
  '@media (max-height:640px){#tlres .tlrl:nth-of-type(n+3){display:none}}'+
  '@media (prefers-reduced-motion:reduce){.tltell,#table #tlread.hot{animation:none!important}.tltell{opacity:1}}';
  document.head.appendChild(st)}
})();
