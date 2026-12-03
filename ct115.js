/* ---------- v115 (round 21, skeet): Skeet's Run and the final table, game-page half. The 3D half is lab-src/t3/game/skeet.js; the data is story/cast.json `skeetRun` (built to story/skeet.json by pct115.py, fetched lazily).
   State: PROG.story.skeet = {done:[scene ids], n:0..4}. Lab -> game {t:'skeet', id:'bay'|'port'|'fair'|'sov'} (an errand finished; XP only, once each). Game -> lab {pp3d:1,t:'skeet',done,n} on ready / tasks ask / change.
   Poker Only: no 3D, so the chapter briefing gets Skeet's note and one button (a text errand, same payoff). Skeet's Run is neutral: it never changes the ending, nothing is lost by skipping it.
   The Main Event (campaign stage 35, the last): a thin "rail" above the table shows who came, from the world state (PROG.story.world[town] = 'alive'|'rot', read through ST.world when worldstate has merged, default alive):
   an Alive town sends its people with a line, a Rotting town leaves an empty seat with one small prop, and if skeet.n > 0 his church bus pulls up and adds faces (three per errand, from the people you have met).
   Cost: one small block, loaded as a late chunk; the JSON is fetched on first use only. Rewards are XP only. ---------- */
(function(){
 if(!window.ST||!ST.get||typeof CAMP==='undefined')return;
 const IDS=['bay','port','fair','sov'],TOWNS=['town','bay','port','fair','sov'],TN={town:'Poker Town',bay:'Neon Bay',port:'Port Meridian',fair:'Carnival Row',sov:'Sovereign City'};
 const PO=()=>{try{return !!(window.PS&&PS.poker())}catch(e){return false}};
 const S=()=>{try{return ST.get()}catch(e){return PROG.story||(PROG.story={})}};
 const SK=()=>{const s=S();let k=s.skeet;if(!k||typeof k!=='object'||!Array.isArray(k.done))k=s.skeet={done:[],n:0};return k};
 const world=k=>{try{if(ST.world)return ST.world(k)==='rot'?'rot':'alive'}catch(e){}try{return ((S().world||{})[k])==='rot'?'rot':'alive'}catch(e){return 'alive'}};
 const labWin=()=>{try{return TW3&&TW3.fr&&TW3.fr.contentWindow}catch(e){return null}};
 let J=null,JP=null;const load=()=>JP||(JP=fetch('story/skeet.json').then(r=>r.json()).then(j=>(J=j)).catch(()=>null));
 const push=()=>{try{const w=labWin(),k=SK();if(w)w.postMessage({pp3d:1,t:'skeet',done:k.done.slice(),n:k.n|0},'*')}catch(e){}};
 const face=n=>{try{const r=ROSTER.find(x=>x[0]===n);if(r&&r[1])return r[1]}catch(e){}return '\u{1F642}'};
 function done(id,quiet){
  if(IDS.indexOf(id)<0)return false;const k=SK();if(k.done.indexOf(id)>=0)return false;
  k.done.push(id);k.n=k.done.length;try{addXp(10);if(!quiet)toast('\u{1F33F} Skeet’s Run · +10 XP')}catch(e){}
  try{saveProg(true)}catch(e){}push();return true}
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='ready'||(d.t==='tasks'&&d.k==='ask'))setTimeout(push,250);
  else if(d.t==='skeet'&&typeof d.id==='string')done(d.id)});

 /* ---- Poker Only: Skeet's note in the chapter briefing, with one button (text errand) ---- */
 const SCN={2:'bay',3:'port',4:'fair',5:'sov'};
 function briefNote(){
  const c=ST.chapter();if(!PO()||!SCN[c])return;const o=document.getElementById('chov');if(!o||!o.querySelector('.lg')||!/^Chapter \d of 5/.test((o.querySelector('.h')||{}).textContent||''))return;
  load().then(j=>{const T=j&&j.towns&&j.towns[SCN[c]];if(!T||document.getElementById('sknote'))return;const lg=o.querySelector('.lg'),ft=o.querySelector('.ft');if(!lg||!ft)return;
   const d=document.createElement('div');d.className='ln';d.id='sknote';const i=document.createElement('i');i.textContent=face('Skeet');const b=document.createElement('div'),sm=document.createElement('small'),p=document.createElement('p');
   sm.textContent='Skeet';const dn=SK().done.indexOf(SCN[c])>=0;p.textContent=dn?T.done:T.pitch;b.append(sm,p);d.append(i,b);lg.append(d);
   const ac=ST.data().acts.find(a=>a.id===c);if(!dn&&!(ac&&ST.won(ac.finale))){const x=document.createElement('button');x.type='button';x.className='o';x.textContent='\u{1F33F} '+T.t;const s=document.createElement('small');s.textContent='Optional. No effect on your ending.';x.append(s);
    x.onclick=()=>{if(done(SCN[c],1)){p.textContent=T.done;x.remove();toast('\u{1F33F} Skeet’s Run · +10 XP')}};ft.insertBefore(x,ft.firstChild)}})}
 try{new MutationObserver(m=>{for(const r of m)for(const n of r.addedNodes)if(n.id==='chov'){briefNote();return}}).observe(document.body,{childList:true})}catch(e){}   /* the chapter briefing sheet (ct104) opens from several places: watch for it instead of wrapping each */

 /* ---- the rail at the Main Event ---- */
 const rm=()=>{const e=document.getElementById('skrail');if(e)e.remove();clearInterval(rm.t)};
 function who(j){const F=j.final,side=(()=>{try{return ST.side()==='wildman'?'wildman':'dennis'}catch(e){return 'dennis'}})(),a=[],g=[];
  TOWNS.forEach(k=>{if(world(k)==='rot'){const r=F.rot[k];g.push({k,prop:r.prop,line:r.line});return}let e=F.alive[k];if(k==='bay')e=e[side]||e.dennis;a.push({k,who:e.who,line:e.line})});return{a,g}}
 function build(j){
  rm();const w=who(j),F=j.final,k=SK(),n=k.n|0,r=document.createElement('div');r.id='skrail';r.setAttribute('role','group');r.setAttribute('aria-label',F.head||'The rail');
  const btn=document.createElement('button');btn.type='button';btn.className='skb';const strip=document.createElement('span');strip.className='sks';
  const add=(t,cls)=>{const s=document.createElement('i');s.textContent=t;if(cls)s.className=cls;strip.append(s)};
  w.a.forEach(x=>x.who.forEach(p=>add(p[1])));w.g.forEach(x=>{add('\u{1FA91}','ske');add(x.prop,'skp')});
  const lines=w.a.map(x=>x.line).concat(w.g.map(x=>x.line));
  let faces=[];if(n>0){const met=Object.keys((PROG&&PROG.met)||{}).sort((a,b)=>(PROG.met[b]||0)-(PROG.met[a]||0)).filter(x=>x!=='Skeet'),want=Math.min(12,n*3);faces=met.slice(0,want).map(face);while(faces.length<want)faces.push(['\u{1F64B}','\u{1F9D1}‍\u{1F33E}','\u{1F9D3}'][faces.length%3]);
   strip.append(Object.assign(document.createElement('b'),{className:'skbr'}));add(F.bus.e,'skbus');faces.forEach(f=>add(f,'skf'));lines.push(F.bus.line);const mo=F.bus.more||[];if(mo.length)lines.push(mo[(n-1)%mo.length])}
  btn.append(strip);const cap=document.createElement('div');cap.className='skc';
  const names=w.a.map(x=>x.who.map(p=>p[0]).join(' and ')).join(', '),gone=w.g.length?'Empty seats: '+w.g.map(x=>TN[x.k]).join(', ')+'.':'',bus=n>0?F.bus.line:'';
  const txt=(F.poker||'{who} {gone} {bus}').replace('{who}',names||'nobody').replace('{gone}',gone).replace('{bus}',bus).replace(/\s+/g,' ').trim();
  cap.textContent=PO()?txt:lines.join(' ');btn.setAttribute('aria-label',(F.head||'The rail')+': '+txt);btn.setAttribute('aria-expanded','false');
  r.classList.toggle('po',PO());btn.onclick=()=>{const o=r.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false')};
  r.append(btn,cap);document.body.appendChild(r);try{const cp=document.getElementById('camp'),cb=cp&&cp.offsetParent!==null?cp.getBoundingClientRect().bottom:0;if(cb)r.style.top=Math.max(84,Math.round(cb)+4)+'px'}catch(e){}   /* just under the stage status line */
  if(n>0)r.classList.add('bus');
  rm.t=setInterval(()=>{try{if(!MP||!MP.camp||MP.camp.i!==CAMP.length-1||!document.getElementById('table')||document.getElementById('table').offsetParent===null)rm()}catch(e){rm()}},1500)}
 const css=document.createElement('style');css.textContent=`#skrail{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top) + 84px);z-index:9;display:flex;flex-direction:column;align-items:center;pointer-events:none}
#skrail .skb{pointer-events:auto;min-height:44px;max-width:100%;padding:4px 12px;border-radius:22px;border:1px solid #ffd25a66;background:#0b1026cc;color:#fff;font:600 13px system-ui,sans-serif;overflow:hidden;touch-action:manipulation}
#skrail .sks{display:flex;align-items:center;justify-content:center;gap:2px 3px;flex-wrap:wrap}#skrail .sks i{font-style:normal;font-size:18px;line-height:22px}#skrail .sks .skbr{flex-basis:100%;height:0}
#skrail .sks .ske{opacity:.45;font-size:15px;margin-left:3px}#skrail .sks .skp{font-size:13px;margin-right:3px;opacity:.8}#skrail .sks .skbus{font-size:20px;margin-right:4px}#skrail .sks .skf{font-size:13px}
#skrail .skc{display:none;pointer-events:auto;margin-top:6px;max-width:min(360px,100%);padding:8px 12px;border-radius:14px;background:#0b1026ee;border:1px solid #ffd25a44;color:#f5ebd0;font:500 12.5px/1.4 system-ui,sans-serif}
#skrail.open .skc,#skrail.po .skc{display:block}#skrail.po:not(.open) .skc{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:min(360px,100%)}
#skrail.bus .skbus{animation:skbus 1.1s ease-out both}@keyframes skbus{from{transform:translateX(90px);opacity:0}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){#skrail.bus .skbus{animation:none}}`;document.head.appendChild(css);
 try{const sc=window.startCamp;if(typeof sc==='function')window.startCamp=function(i){const r=sc.apply(this,arguments);try{rm();if(i===CAMP.length-1)load().then(j=>{if(j&&j.final&&MP&&MP.camp&&MP.camp.i===i)build(j)})}catch(e){}return r}}catch(e){}
 window.SK115={done,push,build:()=>load().then(j=>j&&build(j)),state:SK,rm};
})();
