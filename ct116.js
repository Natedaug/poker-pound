/* ---------- v115a (round 21): menu skin stub. The menu mood follows the world (cosmetic only: CSS variables, no text, no logic). A few hundred bytes so the first paint is already right; the rest of the world state loads lazily. ---------- */
(function(){
 const st=document.createElement('style');
 st.textContent=':root[data-ws=warm] #menu{--bg:#0b2b21;--gold:#f2c14a;--cream:#fff4d8}'+
  ':root[data-ws=mid] #menu{--bg:#0a1d18;--gold:#cdaa48;--cream:#e8dec2}'+
  ':root[data-ws=dim] #menu{--bg:#0b1310;--gold:#9a8754;--cream:#bcb6a2}'+
  ':root[data-ws=warm] #menu::before,:root[data-ws=dim] #menu::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0}'+
  ':root[data-ws=warm] #menu::before{background:radial-gradient(90% 55% at 50% 0%,#f2c14a2e,transparent 70%)}'+
  ':root[data-ws=dim] #menu::before{background:linear-gradient(113deg,transparent 41.6%,#ffffff12 42%,transparent 42.5%),linear-gradient(64deg,transparent 71.6%,#00000066 72%,transparent 72.6%),linear-gradient(98deg,transparent 18.6%,#ffffff0d 19%,transparent 19.4%),radial-gradient(120% 90% at 50% 45%,transparent 50%,#000000b3 100%)}'+
  '#menu .mbox{position:relative;z-index:1}';
 document.head.appendChild(st);
 let last='';
 window.wsSkin=function(){try{const S=PROG&&PROG.story,w=S&&S.world;let r=0,n=0;if(w)for(const k in w)if(w[k]==='rot')r++;if(S&&S.wset)n=Object.keys(S.wset).length;
  const v=r>=3?'dim':r>0?'mid':n>=2?'warm':'';if(v===last)return;last=v;if(v)document.documentElement.setAttribute('data-ws',v);else document.documentElement.removeAttribute('data-ws')}catch(e){}};
 wsSkin();
 try{const lp=loadProg;loadProg=function(){const r=lp.apply(this,arguments);wsSkin();return r}}catch(e){}   /* PROG is replaced when the save (storage or the account) loads */
})();
/* ---------- v115 (round 21): world state. Per-town alive/rot, ST.world / ST.setWorld, the lab mirror, the run counter and the replay loop, cast greetings that change by run,
   worn lines for people in a rotting town, the returning tempter's better offer. Data: story/world.json (lazy). State: PROG.story.world {town,bay,port,fair,sov: 'alive'|'rot'} (default alive),
   PROG.story.run (1 first run), PROG.story.wset {town:1..} (towns whose fate has been decided; only the menu skin reads it), PROG.story.skeet {done:[],n:0} (created here, read by Skeet's Run).
   pp3d: game -> lab {t:'world', w:{town,bay,port,fair,sov}} on ready and on change. Rewards are XP and cosmetics only. ---------- */
(function(){
 if(!window.ST||!ST.get||!ST.decide)return;
 const KEYS=['town','bay','port','fair','sov'],NAMES={town:'Poker Town',bay:'Neon Bay',port:'Port Meridian',fair:'Carnival Row',sov:'Sovereign City'};
 const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
 let D=null,dl=0;
 function load(){if(dl)return;dl=1;fetch('story/world.json').then(r=>r.json()).then(j=>{D=j}).catch(()=>{dl=0})}
 (window.requestIdleCallback||(f=>setTimeout(f,1500)))(load,{timeout:5000});
 function W(){const s=ST.get();if(!isO(s.world))s.world={};KEYS.forEach(k=>{if(s.world[k]!=='rot'&&s.world[k]!=='alive')s.world[k]='alive'});if(!isO(s.wset))s.wset={};if(!isO(s.skeet))s.skeet={done:[],n:0};if(!(s.run>=1))s.run=1;return s.world}
 const world=k=>{try{return W()[k]==='rot'?'rot':'alive'}catch(e){return'alive'}};
 const run=()=>{try{W();return ST.get().run|0}catch(e){return 1}};
 const labWin=()=>{try{return TW3&&TW3.fr&&TW3.fr.contentWindow}catch(e){return null}};
 const push=()=>{try{const w=labWin();if(w)w.postMessage({pp3d:1,t:'world',w:Object.assign({},W())},'*')}catch(e){}};
 const skin=()=>{try{window.wsSkin&&wsSkin()}catch(e){}};
 function setWorld(k,v){if(KEYS.indexOf(k)<0||(v!=='alive'&&v!=='rot'))return false;const w=W(),s=ST.get(),ch=w[k]!==v;w[k]=v;s.wset[k]=1;if(ch){try{saveProg(true)}catch(e){}}push();skin();return ch}
 /* a decision flips its own town (share = alive, shortcut = rot); a shared table also starts reviving the nearest earlier town that has rotted */
 function worldDecide(n,k){n=n|0;const key=KEYS[n-1];if(!key||(k!=='share'&&k!=='short'))return;
  setWorld(key,k==='share'?'alive':'rot');
  if(k==='share'){for(let i=n-2;i>=0;i--){if(world(KEYS[i])==='rot'){setWorld(KEYS[i],'alive');try{toast('🌆 '+((D&&D.ripple)||'{town} is coming back to life.').replace('{town}',NAMES[KEYS[i]]))}catch(e){}break}}}}
 /* the decision sheet: a thriving town on a later run gets the tempter's better offer; a rotted town says the shared table could bring it back */
 function worldOffer(n,B){const key=KEYS[n-1];if(!key||!D||!B)return;
  if(world(key)==='rot'){const t=(D.revive||{})[key];if(t&&B.share)B.share.sub=(B.share.sub||'')+' '+t;return}
  if(run()>1){const o=(D.offers||{})[n];if(!o)return;let tp=null;try{tp=ST.tempter&&ST.tempter()}catch(e){}const v=tp==='iron'?o.i:o.g;if(!v)return;
   B.scene.push(['Narrator',v[0]]);if(B.short){B.short.label=v[1];B.short.sub=v[2]}}}
 /* ---- the replay loop: world, XP, wardrobe and friendships stay; the story starts over ---- */
 const fmt=(t,n)=>String(t||'').replace('{n}',n);
 function newRun(){const s=ST.get();if(!s.ending)return false;
  s.prev={run:run(),ending:s.ending,camp:PROG.camp|0};s.lastEnding=s.ending;s.ending=null;s.run=run()+1;
  s.decisions={};s.invited={};s.told={};s.pieces={};s.side=null;s.tempter=null;s.chapter=1;s.act=1;s.ch=1;delete s.finale;s.skeet={done:[],n:0};
  const F=s.flags||{};Object.keys(F).forEach(k=>{if(/^(task_|town_c|c\d_)/.test(k))delete F[k]});
  PROG.camp=0;try{saveProg(true)}catch(e){}try{toast('🔁 '+fmt((D&&D.newrun&&D.newrun.began)||'Run {n} begins.',s.run))}catch(e){}
  /* no page reload: a signed-in save goes to the cloud asynchronously and a reload could beat it. Redraw what shows story state instead. */
  try{campPage=0}catch(e){}
  ['drawHomeProg','drawCamp','drawCampHero','drawStory','drawWorld','updName'].forEach(f=>{try{window[f]&&window[f]()}catch(e){}});
  try{ST.draw()}catch(e){}try{ST.pushCampaign()}catch(e){}try{push()}catch(e){}try{skin()}catch(e){}
  return true}
 function openNewRun(){if(!ST.get().ending||document.getElementById('wsov'))return;load();const N=(D&&D.newrun)||{},n=run()+1;
  const o=document.createElement('div');o.id='wsov';o.style.cssText='position:fixed;inset:0;z-index:99990;display:flex;align-items:flex-end;justify-content:center;background:#0a0614e6;padding:12px 12px calc(12px + env(safe-area-inset-bottom));box-sizing:border-box';
  const c=document.createElement('div');c.style.cssText='width:min(100%,460px);border-radius:20px;border:1px solid #e8b53a88;background:linear-gradient(160deg,#2a1748,#120b22 75%);color:#f4ecd8;padding:18px 16px 14px;box-sizing:border-box;font:15px/1.45 system-ui,sans-serif';
  const h=document.createElement('div');h.textContent=N.title||'Another run?';h.style.cssText='font-weight:800;font-size:20px;color:#f6e6b8;margin-bottom:8px';
  const p=document.createElement('div');p.textContent=N.text||'The towns stay as you left them. The story starts over.';p.style.marginBottom='14px';
  const mk=(t,go,pri)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='display:block;width:100%;min-height:48px;margin-top:8px;border-radius:14px;border:1px solid #e8b53a99;font:700 16px system-ui;color:'+(pri?'#1a1408':'#f6e6b8')+';background:'+(pri?'#e8b53a':'#ffffff14');b.onclick=go;return b};
  c.append(h,p,mk(fmt(N.go||'Start run {n}',n),()=>{o.remove();newRun()},1),mk(N.later||'Not yet',()=>o.remove(),0));o.append(c);document.body.appendChild(o)}
 /* ---- people talk: worn lines in a rotting town, greetings that change by run ---- */
 const hs=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
 const FALL=['Quiet. Always quiet.','I had something to say. It went.','Mm. Yes. Mm.'];
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const scn=()=>{try{return (TW3&&TW3.sc)||TW.sc}catch(e){return null}};
 const isRot=()=>{const sc=scn();return !!sc&&KEYS.indexOf(sc)>=0&&world(sc)==='rot'};
 function rotLine(name){const R=(D&&D.rot)||{},own=R.people&&R.people[name],d=(R.default&&R.default.length?R.default:FALL);
  if(own&&own.length)return own[hs(name)%own.length];return d[hs(String(name))%d.length]}
 const greeted={};
 function greetLine(){const r=run();if(r<2||!D||!D.runs)return null;const a=D.runs[String(Math.min(r,4))];return a&&a.length?pick(a):null}
 const sayLab=(name,text)=>{try{const w=labWin();if(w)w.postMessage({t:'say',n:name,text},'*')}catch(e){}};
 {const g=window.tw3Talk;if(typeof g==='function')window.tw3Talk=function(name){
   try{if(isRot()&&name!=='Pip'&&name!=='Pop'){sayLab(name,rotLine(name));return}
    if(run()>1&&!greeted[name]){greeted[name]=1;const l=greetLine();if(l&&Math.random()<.7)sayLab(name,l)}}catch(e){}
   return g.apply(this,arguments)}}
 {const t=window.twLine;if(typeof t==='function')window.twLine=function(n){try{if(n&&isRot())return rotLine(n.n);if(n&&run()>1&&Math.random()<.2){const l=greetLine();if(l)return l}}catch(e){}return t.apply(this,arguments)}}
 /* ---- Next Up after an ending: the next run ---- */
 {const o=ST.nextUp;if(typeof o==='function')ST.nextUp=function(row){const r=o.apply(this,arguments);if(r)return r;try{if(ST.get().ending&&row){load();const N=(D&&D.newrun)||{};return row('🔁',fmt(N.row||'Run {n} awaits',run()+1),N.sub||'The world stays as you left it.',openNewRun)}}catch(e){}return r}}
 /* ---- wiring ---- */
 {const s=saveProg;saveProg=function(){const r=s.apply(this,arguments);skin();return r}}
 try{ST.sub(()=>skin())}catch(e){}
 addEventListener('message',e=>{const d=e.data;if(d&&d.pp3d&&d.t==='ready')setTimeout(push,200)});
 Object.assign(ST,{world,setWorld,worldDecide,worldOffer,run,newRun,openNewRun,runBtn:()=>fmt(((D&&D.newrun&&D.newrun.go)||'Start run {n}'),run()+1),worldData:()=>D,worldAll:()=>Object.assign({},W()),rotLine});
 try{W()}catch(e){}skin();setTimeout(push,600);
})();
