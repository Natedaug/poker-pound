/* ---------- v78: story core. PROG.story state, window.ST API, JSON content (embedded at build time), lab mirroring, Next Up card, Pound meter,
   Story intensity setting and the Codex. Content is DATA (story/*.json). Rewards are XP only; the Pound top-up spends session XP, never bankroll. ---------- */
(function(){
 const D=/*__ST_DATA__*/null;
 const LV={light:0,standard:1,deep:2},LVN=['light','standard','deep'],TOWN={town:'Poker Town',port:'Port Meridian',fair:'Carnival Row',bay:'River Bay',shack:'The Swamp',sov:'Sovereign City'};
 const sess={earned:0},subs=[];let busy=0,xfr=null;
 const defs=()=>({act:1,frags:[],deals:[],solidarity:0,pound:0,friends:{},rival:{},ending:null,intensity:'standard',flags:{},given:0,xfrags:{},run:1,world:{town:'alive',bay:'alive',port:'alive',fair:'alive',sov:'alive'},wset:{},skeet:{done:[],n:0}});
 const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
 /* ---- state ---- */
 function get(){if(!isO(PROG.story))PROG.story={};const S=PROG.story,d=defs();
  for(const k in d){const t=d[k];if(S[k]===undefined||(Array.isArray(t)?!Array.isArray(S[k]):isO(t)?!isO(S[k]):t!==null&&typeof t!==typeof S[k]))S[k]=t}
  if(LV[S.intensity]===undefined)S.intensity='standard';S.pound=Math.max(0,Math.min(100,S.pound|0));return S}
 const lvIdx=()=>LV[get().intensity];
 const shown=o=>LV[o.lvl||'light']<=lvIdx();
 const frags=()=>D.fragments.concat(Object.values(get().xfrags||{}));
 const fragById=id=>frags().find(f=>f.id===id);
 /* ---- conditions (data driven: {hands,wins,met:[..],frag:id|[ids],frags:n,pilg:sc,sol:n,flag:k,ending:1,level:n}) ---- */
 function ok(w){if(!w)return true;const S=get();
  for(const k in w){const v=w[k];let r=true;
   if(k==='hands')r=(PROG.hands||0)>=v;else if(k==='wins')r=(PROG.wins||0)>=v;
   else if(k==='met')r=v.every(n=>(PROG.met&&PROG.met[n]||0)>0);
   else if(k==='frag')r=[].concat(v).every(i=>S.frags.indexOf(i)>=0);
   else if(k==='frags')r=S.frags.filter(i=>!/^f_deep_|_deep$/.test(i)).length>=v;else if(k==='pilg')r=!!(PROG.pilg&&PROG.pilg[v]);
   else if(k==='sol')r=v>=0?S.solidarity>=v:S.solidarity<=v;else if(k==='flag')r=!!S.flags[v];
   else if(k==='ending')r=!!S.ending;else if(k==='level')r=lvl()>=v;else r=(window.ST&&ST.cond2)?ST.cond2(k,v):false;   /* chapter conditions (stage, dec, side, friend, visit, task, rival) live in ct104; until it loads they are not met */
   if(!r)return false}return true}
 /* ---- mirror to the lab ---- */
 const snap=()=>{const S=get();return{act:S.act,frags:S.frags.length,pound:S.pound,mood:mood(),ending:S.ending,intensity:S.intensity,sol:S.solidarity}};
 function mirror(k,extra){try{const f=TW3&&TW3.fr;if(f&&f.contentWindow)f.contentWindow.postMessage(Object.assign({pp3d:1,t:'story',k,s:snap()},extra||{}),'*')}catch(e){}}
 function emit(k,x){mirror(k,x);subs.forEach(f=>{try{f(k,x||{})}catch(e){}});try{draw()}catch(e){}}
 const mood=()=>{const s=get().solidarity;return s>=6?'warm':s<=-6?'cold':'neutral'};
 const sv=f=>{try{saveProg(!!f)}catch(e){}};
 /* ---- mutators ---- */
 function add(fr,o){const S=get(),id=typeof fr==='string'?fr:fr&&fr.id;if(!id||S.frags.indexOf(id)>=0)return false;
  if(isO(fr)&&!fragById(id)){if(!fr.text)return false;S.xfrags[id]={id,title:String(fr.title||'A fragment'),text:String(fr.text),town:fr.town||'',by:fr.by||'',lvl:fr.lvl||'light',act:fr.act||2}}
  const f=fragById(id);if(!f)return false;S.frags.push(id);
  if(!o||o.xp!==false)addXp(15);toast('📜 Naite’s Tell: '+f.title);sv(1);emit('frag',{id});return true}
 function sol(n){const S=get();S.solidarity=Math.max(-50,Math.min(50,S.solidarity+(n|0)));sv();emit('sol');return S.solidarity}
 function flag(k,v){const S=get();if(v===undefined)return S.flags[k];S.flags[k]=v;sv();emit('flag',{k});return v}
 function deal(id,taken){const S=get(),key=taken===false?id+':no':id;if(S.deals.indexOf(key)>=0)return false;S.deals.push(key);sol(taken===false?1:-3);sv(1);emit('deal',{id,taken:taken!==false});return true}
 function friend(name,n){const S=get(),o=S.friends[name]|0,v=Math.max(0,Math.min(3,o+(n==null?1:n)));if(v===o)return v;S.friends[name]=v;if(v>o)sol(1);sv(1);
  if(v===3&&o<3){const r=(D.regulars.find(x=>x.id===name)||{}).reward;toast('🤝 '+name+' trusts you now'+(r&&r.title?' · title: '+r.title:''))}emit('friend',{name,v});return v}
 function rival(k,v){const S=get();if(v===undefined)return S.rival[k];S.rival[k]=v;sv();emit('rival',{k});return v}
 function ending(id){const S=get();if(id===undefined)return S.ending;S.ending=id;sv(1);emit('ending',{id});return id}
 function act(n){const S=get();if(n===undefined)return S.act;if(n>S.act){S.act=n;sv(1);emit('act',{n});}return S.act}
 function setInt(v){const S=get();if(LV[v]===undefined)return;S.intensity=v;sv(1);emit('intensity');drawInt()}
 /* ---- pound: voluntary top-up from SESSION xp (costs a little progress; never bankroll, never below your level base) ---- */
 const STEP=5; /* xp per pound point */
 const allow=()=>Math.max(0,Math.min(sess.earned-get().given,PROG.xp-lvlBase(lvl())));
 function topUp(xp){const S=get();let a=Math.min(xp|0,allow(),(100-S.pound)*STEP);a-=a%STEP;if(a<STEP)return 0;
  PROG.xp-=a;S.given+=a;S.pound=Math.min(100,S.pound+a/STEP);if(a>=25)sol(1);sv(1);try{updName();drawHomeProg()}catch(e){}
  toast('🪙 You put '+a+' XP into the Pound');emit('pound',{v:S.pound});return a}
 const poundLine=p=>p<=0?'The pound is empty. Nobody is sure what it was for.':p<25?'A few coins in the hat. The bar has a little more light on it.':p<60?'The square is busier. Someone has left the lamps on.':p<100?'People linger at the bar. The statue’s plaque has begun to show letters.':'The pound is full. Everyone at the table has a chair.';
 /* ---- progress: acts, beats, auto fragments ---- */
 const actDef=()=>D.acts.find(a=>a.id===get().act)||D.acts[D.acts.length-1];
 function beats(){const a=actDef();return a.beats.filter(shown).map(b=>({b,done:ok(b.when)}))}
 const isPO=()=>{try{return !!(window.PS&&PS.poker())}catch(e){return false}};
 function nextBeat(){const x=beats().find(q=>!q.done&&!(q.b.opt&&isPO()));return x?x.b:null}
 function check(){if(busy)return;busy=1;try{const S=get();
  D.fragments.forEach(f=>{if(f.when&&shown(f)&&S.frags.indexOf(f.id)<0&&ok(f.when))add(f.id)});
  const a=actDef();if(a.done&&a.done.act>S.act&&beats().every(x=>x.done||x.b.opt)){const n=a.done.act;S.act=n;sv(1);toast('📖 Chapter '+n+': '+actDef().title);emit('act',{n})}
 }finally{busy=0}}
 const api={get,add,sol,flag,deal,friend,rival,ending,act,setIntensity:setInt,intensity:()=>get().intensity,pound:()=>get().pound,topUp,allow,mood,check,data:()=>D,frag:fragById,
  visible:shown,nextBeat,beats,cond:ok,mirror:()=>mirror('state'),sub:f=>{subs.push(f)},sessionXp:()=>sess.earned,openCodex:()=>codex(1),draw:()=>draw()};
 window.ST=api;
 /* ---- hooks: session XP, storyInit, save ---- */
 {const a=addXp;addXp=function(n){if(n>0)sess.earned+=n;return a.apply(this,arguments)}}
 {const s=storyInit;storyInit=function(){const r=s.apply(this,arguments);try{get()}catch(e){}return r}}
 {const s=saveProg;saveProg=function(){const r=s.apply(this,arguments);try{check()}catch(e){}return r}}
 try{get()}catch(e){}
 /* ---- styles ---- */
 {const st=document.createElement('style');st.textContent=
  '#nextup,#poundcard{flex:0 0 auto;text-align:left;border-radius:20px;padding:14px 14px;display:flex;flex-direction:column;gap:8px;background:linear-gradient(135deg,#2a1745,#161027 75%);border:1px solid #e3b23c66;box-shadow:0 12px 28px -10px #000c,inset 0 1px 0 #ffffff1f;color:#fff}'+
  '#nextup .nh,#poundcard .nh{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.14em;color:#e3b23c;font-weight:800;text-transform:uppercase}'+
  '#nextup .nr{display:flex;align-items:center;gap:12px;min-height:56px;width:100%;border-radius:14px;border:1px solid #ffffff26;background:linear-gradient(160deg,#ffffff1a,#ffffff08);color:#fff;text-align:left;padding:8px 12px;cursor:pointer}'+
  '#nextup .nr>span{font-size:26px;flex:0 0 32px;text-align:center}#nextup .nr div{display:flex;flex-direction:column;min-width:0;gap:1px}#nextup .nr b{font-size:14.5px;line-height:1.25}#nextup .nr small{font-size:12px;opacity:.82;line-height:1.3}'+
  '#poundcard .pb{height:14px;border-radius:9px;background:#ffffff18;overflow:hidden;border:1px solid #ffffff22}#poundcard .pb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#b8862a,#e3b23c,#ffe28a);transition:width .5s}'+
  '#poundcard p{margin:0;font-size:13px;line-height:1.4;opacity:.9}#poundcard .pr{display:flex;gap:8px}#poundcard .pr button{flex:1;min-height:48px;border-radius:12px;font-weight:700;font-size:14px;padding:8px 10px}'+
  '#poundcard #pdtop{background:#e3b23c;color:#111}#poundcard #pdtop:disabled{opacity:.45}#poundcard #pdcx{background:#ffffff1f;color:#fff;border:1px solid #ffffff2e}#poundcard small{font-size:11.5px;opacity:.75}'+
  '#codex{display:none;position:fixed;inset:0;z-index:12;background:var(--bg);color:var(--cream);flex-direction:column;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)}'+
  '#codex .ch{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #e3b23c55;font-weight:800;letter-spacing:.1em;color:var(--gold)}#codex .ch button{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff1a;color:var(--cream);font-size:18px}'+
  '#codex .cb{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;max-width:520px;width:100%;margin:0 auto;box-sizing:border-box}'+
  '#codex .fr{border-radius:14px;border:1px solid #ffffff22;background:#ffffff0d;padding:12px;text-align:left;display:flex;flex-direction:column;gap:6px}#codex .fr.lk{opacity:.55;border-style:dashed}'+
  '#codex .fr b{font-size:15px}#codex .fr small{font-size:11.5px;opacity:.7;letter-spacing:.05em}#codex .fr p{margin:0;font-size:14px;line-height:1.5}#codex .sec{font-size:12px;letter-spacing:.14em;color:var(--gold);font-weight:800;margin-top:4px;text-align:left}'+
  '#stint{min-height:44px;min-width:84px}#codex .ir{display:flex;gap:6px}#codex .ir button{flex:1;min-height:44px;border-radius:12px;background:#ffffff14;color:var(--cream);font-weight:700;font-size:13px;border:1px solid #ffffff22}#codex .ir button.on{background:var(--gold);color:#111}#codex .nt{font-size:12px;opacity:.75;text-align:left;margin:0}';
  document.head.appendChild(st)}
 /* ---- menu: Next Up card and Pound meter ---- */
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 function row(ic,t,s,fn){const b=el('button','nr');b.append(el('span','',ic));const d=el('div');d.append(el('b','',t),el('small','',s));b.append(d);b.onclick=fn;return b}
 const goCard=id=>{const e=$(id);if(e)e.scrollIntoView({behavior:'smooth',block:'center'})};
 function qStory(){try{if(window.ST&&ST.nextUp){const r=ST.nextUp(row);if(r)return r}}catch(e){}const S=get(),nb=nextBeat(),a=actDef(),lg=PROG.story&&PROG.story.ch&&typeof STORY!=='undefined'?STORY[PROG.story.ch-1]:null;
  const t=nb?nb.t:(a.title+' continues'),s=('Chapter '+a.id+' · '+a.title)+(nb&&nb.hint?' · '+nb.hint:'');
  return row('📖',t,s,()=>{if(lg&&PROG.story.intro)goCard('storycard');else if(nb&&nb.id==='a1_plaque'||nb&&nb.id==='a1_meet'){try{openTown()}catch(e){}}else goCard('storycard')})}
 function qDaily(){let c=null;try{c=dcList().find(x=>PROG.dc.done.indexOf(x.id)<0)}catch(e){}
  if(!c)return row('✅','Daily challenges done','Come back tomorrow for three new ones.',()=>{const b=$('btro');b&&b.click()});
  return row('🎯',c.n,'Today’s quest · '+Math.min(c.t,PROG.dc.p[c.id]||0)+'/'+c.t+' · +30 XP',()=>{const h=$('heroplay');h?h.click():0})}
 function qColl(){const S=get(),vis=D.fragments.filter(shown),left=vis.filter(f=>S.frags.indexOf(f.id)<0),pil=PROG.pilg||{},np=Object.keys(pil).filter(k=>pil[k]).length;
  if(left.length)return row('📜','Collect Naite’s Tells',S.frags.length+'/'+vis.length+' fragments · '+(left[0].town&&TOWN[left[0].town]?'next: '+TOWN[left[0].town]:'tap to open the codex'),()=>codex(1));
  if(np<6)return row('🗿','Visit every statue',np+'/6 shrines on the Naite Pilgrimage',()=>{try{openTown()}catch(e){}});
  return row('🏅','Earn every badge',PROG.ach.length+'/'+ACH.length+' badges',()=>{const b=$('btro');b&&b.click()})}
 function draw(){const n=$('nextup');if(n){n.innerHTML='';n.append(el('div','nh','Next up'));n.append(qStory(),qDaily(),qColl());try{window.LT&&LT.nextUp(n)}catch(e){}}
  const p=$('poundcard');if(p){const S=get(),a=allow();p.querySelector('.pb i').style.width=S.pound+'%';p.querySelector('.pb').setAttribute('aria-label','Pound level '+S.pound+' of 100');p.querySelector('p').textContent=poundLine(S.pound);
   const tb=$('pdtop');tb.disabled=!(a>=25&&S.pound<100);tb.textContent=S.pound>=100?'The pound is full':'Top up 25 XP';
   p.querySelector('small').textContent=S.pound>=100?'Nothing more to add right now.':a>=25?'Optional. Comes from XP you earned this session; it never touches your bankroll.':'Optional. Earn some XP this session and you can add to it.';const nn=$('pdn');if(nn)nn.textContent=S.frags.length+' fragments'}
  drawCodex();drawInt()}
 function mk(){if($('nextup'))return true;const h=$('hero');if(!h)return false;
  const n=el('div');n.id='nextup';const p=el('div');p.id='poundcard';
  const hd=el('div','nh');hd.append(el('span','','🪙 The Pound'),el('span','',''));hd.lastChild.id='pdn';
  const pb=el('div','pb');pb.append(el('i'));const pr=el('div','pr'),t=el('button','','Top up 25 XP');t.id='pdtop';const c=el('button','','📜 Codex');c.id='pdcx';pr.append(t,c);
  p.append(hd,pb,el('p'),pr,el('small'));t.onclick=()=>{topUp(25)};c.onclick=()=>codex(1);
  h.after(n);n.after(p);draw();return true}
 /* ---- codex ---- */
 function cx(){let c=$('codex');if(c)return c;c=el('div');c.id='codex';c.setAttribute('role','dialog');c.setAttribute('aria-label','Codex');
  const h=el('div','ch');h.append(el('span','','📜 CODEX'));const x=el('button','','✕');x.setAttribute('aria-label','Close codex');x.onclick=()=>codex(0);h.append(x);
  const b=el('div','cb');b.id='cxb';c.append(h,b);document.body.appendChild(c);return c}
 function drawCodex(){const c=$('codex');if(!c||c.style.display!=='flex')return;const b=$('cxb'),S=get();b.innerHTML='';
  b.append(el('div','sec','STORY INTENSITY'));const ir=el('div','ir');LVN.forEach(k=>{const q=el('button',k===S.intensity?'on':'',k[0].toUpperCase()+k.slice(1));q.onclick=()=>setInt(k);ir.append(q)});b.append(ir);
  b.append(el('p','nt','Light: Pip and Pop banter and fragments only. Standard: the full arc. Deep: extra letters and regular backstories.'));
  const a=actDef();b.append(el('div','sec','CHAPTER '+a.id+' · '+a.title.toUpperCase()));const ac=el('div','fr');ac.append(el('p','',a.blurb));beats().forEach(x=>ac.append(el('p','',(x.done?'✅ ':'⬜ ')+x.b.t+(x.b.opt?' (optional)':''))));b.append(ac);
  b.append(el('div','sec','NAITE’S TELLS · '+S.frags.length));
  const all=frags().filter(f=>shown(f)||S.frags.indexOf(f.id)>=0).sort((x,y)=>(x.act-y.act)||0);
  all.forEach(f=>{const got=S.frags.indexOf(f.id)>=0,d=el('div','fr'+(got?'':' lk'));
   if(got){d.append(el('b','',f.title),el('small','',(TOWN[f.town]||f.town||'')+(f.by?' · '+f.by:'')),el('p','',f.text))}
   else{d.append(el('b','','🔒 ???'),el('small','','Found in '+(TOWN[f.town]||'the world')))}b.append(d)});
  try{if(window.ST&&ST.codexExtra)ST.codexExtra(b)}catch(e){}
  const fs=D.regulars.filter(r=>(S.friends[r.id]|0)>0);if(fs.length){b.append(el('div','sec','REGULARS'));fs.forEach(r=>{const d=el('div','fr'),n=S.friends[r.id]|0;d.append(el('b','',r.id+' · '+'●'.repeat(n)+'○'.repeat(3-n)),el('small','',TOWN[r.town]||''),el('p','',n>=3?r.steps[2]:r.need));b.append(d)})}}
 function codex(on){const c=cx();c.style.display=on?'flex':'none';if(on){drawCodex();const b=$('cxb');if(b)b.scrollTop=0}}
 /* ---- settings row ---- */
 function mkInt(){if($('stint'))return true;const r=$('hlp')&&$('hlp').closest('.srow');if(!r)return false;
  const n=r.cloneNode(true);n.firstElementChild.textContent='Story intensity';const b=n.querySelector('button');b.id='stint';b.className='tg';b.onclick=()=>setInt(LVN[(lvIdx()+1)%3]);r.after(n);drawInt();return true}
 function drawInt(){const b=$('stint');if(!b)return;const v=get().intensity;b.textContent=v[0].toUpperCase()+v.slice(1);b.classList.toggle('on',v!=='standard')}
 let n=0;const iv=setInterval(()=>{if((mk()&mkInt())||++n>40)clearInterval(iv)},450);
 setInterval(()=>{try{const m=$('menu');if(m&&getComputedStyle(m).display!=='none'&&!document.hidden){check();draw()}}catch(e){}},4000);
 /* ---- lab messages ---- */
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='ready'){mirror('state')}
  else if(d.t==='pilgrim'){setTimeout(()=>{try{check()}catch(x){}},50)}
  else if(d.t==='story'&&d.k==='pound'){try{
   twPanel('🪙 The Pound',b=>{const S=get(),a=allow();twNote(b,'The Pound · '+S.pound+'/100',poundLine(S.pound)+' Topping up is your choice and costs a little session XP. It never touches your bankroll.',
    a>=25&&S.pound<100?'Top up 25 XP':null,()=>{topUp(25);$('twpanel').style.display='none'});
    twNote(b,'📜 Codex','Re-read Naite’s Tells you have found ('+S.frags.length+').','Open',()=>{$('twpanel').style.display='none';codex(1)})})}catch(x){}}});
 try{check()}catch(e){}
})();
