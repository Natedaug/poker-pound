/* ---------- v102: weekly rotating event. One of six themed weeks (story/weekly.json), chosen by ISO week number so every player sees the same one.
   Shows a banner on the Next Up card, mirrors the theme to the 3D town (lamp halos, garlands, props via lab-src/t3/game/weekly.js), and tracks 3 quests from real play.
   Rewards are XP and one cosmetic only, never bankroll. State: PROG.story.wk = {key,ev,b:{h,w},c:{pound,xp,visit},done:[],claimed,seen}. Test override: ?wk=<n>. ---------- */
(function(){
 const boot=()=>{
 const D=/*__WK_DATA__*/null;
 if(!D||!D.length)return;
 const $q=id=>document.getElementById(id);
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const QXP=40;
 /* ISO 8601 week of a date (UTC) */
 function isoWeek(d){const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);
  const y=t.getUTCFullYear(),w=Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7);return{y,w}}
 function current(){let o=null;try{const q=new URLSearchParams(location.search).get('wk');if(q!==null&&q!=='')o=parseInt(q,10)}catch(e){}
  const now=new Date(),iw=isoWeek(now),w=o!=null&&!isNaN(o)?o:iw.w,y=o!=null&&!isNaN(o)?'T':iw.y;
  const idx=((w%D.length)+D.length)%D.length,mon=(8-(now.getUTCDay()||7))%7||7;
  return{key:y+'-W'+w,ev:D[idx],days:mon}}
 const cur=current();
 let live=false;const T0={key:'',b:{h:0,w:0},c:{pound:0,xp:0,visit:0},done:[],claimed:0,seen:0};
 function W(){if(!live)return T0;const S=ST.get();let k=S.wk;
  if(!k||typeof k!=='object'||k.key!==cur.key){k=S.wk={key:cur.key,ev:cur.ev.id,b:{h:PROG.hands|0,w:PROG.wins|0},c:{pound:0,xp:0,visit:0},done:[],claimed:0,seen:0}}
  if(!k.c||typeof k.c!=='object')k.c={pound:0,xp:0,visit:0};if(!k.b||typeof k.b!=='object')k.b={h:PROG.hands|0,w:PROG.wins|0};if(!Array.isArray(k.done))k.done=[];return k}
 const prog=q=>{const k=W();if(!live)return 0;return q.k==='hands'?(PROG.hands|0)-k.b.h:q.k==='wins'?(PROG.wins|0)-k.b.w:(k.c[q.k]|0)};
 const val=q=>Math.max(0,Math.min(q.n,prog(q)));
 const total=()=>cur.ev.quests.length,ndone=()=>W().done.length;
 let busy=0;
 function give(r){try{if(!r.cos)return false;const q=r.cos.split(':');if(typeof cxGet==='function'&&!cxGet(q[0],q[1]))return false;PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];
  if(PROG.shop.own.indexOf(r.cos)<0){PROG.shop.own.push(r.cos);return true}}catch(e){}return false}
 function sync(){if(busy||!live)return;busy=1;try{const k=W(),e=cur.ev;let fin=false;
  e.quests.forEach(q=>{if(k.done.indexOf(q.id)<0&&prog(q)>=q.n){k.done.push(q.id);fin=true;try{addXp(QXP);toast(e.icon+' '+e.name+': '+q.t+' · +'+QXP+' XP')}catch(x){}}});
  if(!k.claimed&&k.done.length>=e.quests.length){k.claimed=1;const r=e.reward||{};try{if(r.xp)addXp(r.xp)}catch(x){}const g=give(r);
   try{toast('🎉 '+e.name+' complete! +'+(r.xp||0)+' XP'+(g?' · '+r.name+' added to your Wardrobe':''))}catch(x){}}
  if(fin||!k.seen){if(!k.seen){k.seen=1;try{toast(e.icon+' This week: '+e.name)}catch(x){}}try{saveProg(true)}catch(x){}}
  mirror();paint()}finally{busy=0}}
 /* ---- lab mirror ---- */
 function mirror(){try{const f=TW3&&TW3.fr,e=cur.ev;if(f&&f.contentWindow)f.contentWindow.postMessage({pp3d:1,t:'story',k:'weekly',w:{id:e.id,name:e.name,icon:e.icon,palette:e.palette,props:e.props,done:ndone(),total:total()}},'*')}catch(x){}}
 /* ---- styles ---- */
 {const st=document.createElement('style');st.textContent=
  '#wkb{display:flex;align-items:center;gap:12px;min-height:56px;width:100%;border-radius:14px;border:1px solid #ffd25a88;background:linear-gradient(135deg,#3b2a12,#241a3a);color:#fff;text-align:left;padding:8px 12px;cursor:pointer;transition:transform .12s}#wkb:active{transform:scale(.985)}'+
  '#wkb>span{font-size:26px;flex:0 0 32px;text-align:center}#wkb div{display:flex;flex-direction:column;min-width:0;gap:1px;flex:1}#wkb b{font-size:14.5px;line-height:1.25}#wkb small{font-size:12px;opacity:.85;line-height:1.3}#wkb em{font-style:normal;font-weight:800;font-size:12px;color:#ffe28a}#wkb.dn{border-color:#9fe8b8aa}#wkb.dn em{color:#9fe8b8}'+
  '#wksheet{display:none;position:fixed;inset:0;z-index:8600;background:#000a;align-items:flex-end;justify-content:center}#wksheet.on{display:flex}'+
  '#wksheet .wkp{width:100%;max-width:520px;max-height:88vh;overflow-y:auto;box-sizing:border-box;background:linear-gradient(160deg,#2a1745,#161027);color:#fff;border:1px solid #e3b23c66;border-bottom:0;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0));display:flex;flex-direction:column;gap:10px;text-align:left}'+
  '@media (prefers-reduced-motion:no-preference){#wksheet.on .wkp{animation:wkup .25s ease-out}}@keyframes wkup{from{transform:translateY(40px);opacity:.4}}'+
  '#wksheet .wkh{display:flex;align-items:center;gap:10px}#wksheet .wkh>span{font-size:30px}#wksheet .wkh div{flex:1;display:flex;flex-direction:column}#wksheet .wkh b{font-size:17px}#wksheet .wkh small{font-size:12px;color:#e3b23c;letter-spacing:.08em;font-weight:800;text-transform:uppercase}'+
  '#wksheet .wkx{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff1a;color:#fff;font-size:18px;border:0}#wksheet p{margin:0;font-size:13.5px;line-height:1.45;opacity:.92}#wksheet .wkv{border-radius:12px;background:#ffffff0f;padding:8px 10px;font-size:13px;line-height:1.4}#wksheet .wkv b{color:#ffe28a}'+
  '#wksheet .wkq{display:flex;align-items:center;gap:10px;min-height:48px;border-radius:12px;border:1px solid #ffffff22;background:#ffffff0d;padding:6px 10px;font-size:14px}#wksheet .wkq.ok{border-color:#9fe8b8aa;background:#2a7a4a33}#wksheet .wkq i{flex:0 0 26px;font-style:normal;text-align:center;font-size:18px}#wksheet .wkq span{flex:1}#wksheet .wkq small{opacity:.8;font-weight:700}'+
  '#wksheet .wkr{font-size:12.5px;opacity:.85}';
  document.head.appendChild(st)}
 /* ---- banner on the Next Up card ---- */
 function paint(){const n=$q('nextup');if(!n)return;let b=$q('wkb');
  if(!b){b=el('button');b.id='wkb';b.type='button';b.onclick=()=>sheet(1);const h=n.querySelector('.nh');if(h)h.after(b);else n.prepend(b)}
  const e=cur.ev,d=ndone(),t=total(),left=cur.days;b.className=d>=t?'dn':'';b.innerHTML='';
  const dv=el('div');dv.append(el('b','',e.name+' · this week'),el('small','',d>=t?'All done. Enjoy the rest of the week.':e.tag));b.append(el('span','',e.icon),dv,el('em','',d+'/'+t));
  b.setAttribute('aria-label',e.name+', weekly event: '+d+' of '+t+' quests done, '+left+' day'+(left>1?'s':'')+' left. Tap for details.')}
 {const n=()=>$q('nextup');let ob=null;const hook=()=>{const e=n();if(!e)return false;if(ob)return true;ob=new MutationObserver(()=>{if(!$q('wkb')||$q('wkb').parentNode!==e)paint()});ob.observe(e,{childList:true});paint();return true};
  let k=0;const iv=setInterval(()=>{if(hook()||++k>60)clearInterval(iv)},500)}
 /* ---- sheet ---- */
 function sheet(on){let s=$q('wksheet');if(!s){s=el('div');s.id='wksheet';s.setAttribute('role','dialog');s.setAttribute('aria-label','Weekly event');s.onclick=e=>{if(e.target===s)sheet(0)};document.body.appendChild(s)}
  if(!on){s.classList.remove('on');return}
  const e=cur.ev,k=W(),p=el('div','wkp');s.innerHTML='';
  const h=el('div','wkh');const dv=el('div');dv.append(el('small','','This week · '+cur.days+' day'+(cur.days>1?'s':'')+' left'),el('b','',e.name));const x=el('button','wkx','✕');x.setAttribute('aria-label','Close');x.onclick=()=>sheet(0);h.append(el('span','',e.icon),dv,x);
  p.append(h,el('p','',e.blurb));
  const v=el('div','wkv');v.innerHTML='';const a=el('div');a.append(el('b','','Pip: '),document.createTextNode(e.pip));const c=el('div');c.style.marginTop='4px';c.append(el('b','','Pop: '),document.createTextNode(e.pop));v.append(a,c);p.append(v);
  e.quests.forEach(q=>{const ok=k.done.indexOf(q.id)>=0,r=el('div','wkq'+(ok?' ok':''));r.append(el('i','',ok?'✅':'⬜'),el('span','',q.t),el('small','',ok?'+'+QXP+' XP':val(q)+'/'+q.n));p.append(r)});
  const r=e.reward||{};p.append(el('div','wkr',k.claimed?'Event reward collected: '+(r.name||'')+'.':'Finish all '+total()+' for +'+(r.xp||0)+' XP and '+(r.name||'a cosmetic')+'. Quests are XP and cosmetics only.'));
  s.append(p);s.classList.add('on')}
 /* ---- hooks: xp earned, pound events, hands (saveProg), lab messages ---- */
 {const a=addXp;addXp=function(n){if(n>0&&!busy){try{W().c.xp+=n}catch(x){}}return a.apply(this,arguments)}}
 {const s=saveProg;saveProg=function(){const r=s.apply(this,arguments);try{sync()}catch(x){}return r}}
 ST.sub((k)=>{if(k==='pound'){try{W().c.pound++;sync()}catch(x){}}});
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='ready'){mirror()}
  else if(d.t==='story'&&d.k==='wk_visit'){try{W().c.visit=1;sync()}catch(x){}}
  else if(d.t==='story'&&d.k==='wk_open'){try{sheet(1)}catch(x){}}});
 window.WKEV={event:()=>cur.ev,key:()=>cur.key,state:W,sync,open:()=>sheet(1),all:D,week:isoWeek};
 /* wait for the profile/progress to finish loading before taking the week's baseline (hands and wins count from here) */
 setTimeout(()=>{live=true;try{sync()}catch(e){}},4000);
 };
 if(typeof ST!=='undefined'&&ST&&ST.sub)boot();else{let n=0;const w=setInterval(()=>{if(typeof ST!=='undefined'&&ST&&ST.sub){clearInterval(w);boot()}else if(++n>100)clearInterval(w)},100)}
})();
