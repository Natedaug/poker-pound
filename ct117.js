
/* ---------- v107 (round 22, gamefix): audit fixes on the game page. Day-one menu (Profile, one Next up row, Quick Seat, Town) with Hand Coach / Pound / Lilly / Mini Games unlocking by progress,
   Tournaments live in the Compete tab, one stable next-step label, no mascot bubbles over a table. CSS + one 1 s class sync; nothing is built until the menu exists. ---------- */
(function(){
const q=id=>document.getElementById(id);
const tf=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(e){return d}};
const hands=()=>tf(()=>PROG.hands|0,0);
const st=document.createElement('style');
st.textContent=`
body:not(.ps-poker) :is(#storycard,#bitcard,#worldcard,#disco,#climb,#thwk){display:none!important}
body:not(.ps-poker):not(.u-h3) :is(#campcard,#hotdcard){display:none!important}
body:not(.ps-poker):not(.u-coach) #ccmenu{display:none!important}
body:not(.ps-poker):not(.u-pound) #poundcard{display:none!important}
body:not(.ps-poker):not(.u-lilly) #lillycard{display:none!important}
body:not(.ps-poker):not(.u-games) :is(#mgames,#arcrow){display:none!important}
body:not(.ps-poker).u-h5 .trow.learn{display:none!important}
body:not(.ps-poker) .trow.learn{padding:8px 12px;min-height:44px}
body:not(.ps-poker) #tourhub{display:none!important}
body:not(.ps-poker).cmp-tab #tourhub,body.ps-poker.cmp-tab #tourhub{display:flex!important}
body:not(.ps-poker):not(.d1fr-open) .d1fr{display:none!important}
#d1town,#d1frb{width:100%;min-height:48px;border-radius:14px;font-weight:800;font-size:15px;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#d1town{background:#e8135f;color:#fff}
#d1frb{background:#ffffff14;color:var(--cream);border:1px solid #ffffff22;font-weight:700;font-size:14px;text-align:left;padding:10px 14px}
body.ps-poker :is(#d1town,#d1frb){display:none!important}
body.ps-poker #d1frb{display:none!important}
#nextup .nx2{display:none!important}#nextup.all .nx2{display:flex!important}
#nextup #nxmore{width:100%;min-height:44px;background:none!important;box-shadow:none!important;color:var(--cream);opacity:.75;font-size:13px;font-weight:700;border:0!important;border-radius:0;margin-top:2px;padding:6px}
`;
document.head.appendChild(st);

/* ---- the one next step: a pending decision or invitation, else the open campaign match, else the chapter task, else the daily ---- */
function goal(){
 const T=tf(()=>CAMP.length,0),cp=tf(()=>PROG.camp|0,0);let pend=null,probe=null;
 try{if(window.ST&&ST.nextUp)ST.nextUp((ic,t,s,fn)=>(probe={ic,t,s,fn}))}catch(e){}
 try{if(window.ST&&ST.pending&&ST.pending())pend=probe}catch(e){}
 if(pend)return{ic:pend.ic,label:pend.t,sub:pend.s,fn:pend.fn,kind:'story'};
 let open=cp<T;try{if(open&&window.ST&&ST.campaignOpen)open=!!ST.campaignOpen(cp+1)}catch(e){}
 if(open){const c=CAMP[cp];return{ic:'🏕️',label:'Match '+(cp%7+1)+' of 7 · '+c.n,sub:'Chapter '+(Math.floor(cp/7)+1)+(c.boss?' · vs '+c.boss:'')+' · tap to play',fn:()=>{if(!tf(()=>MP,0))startCamp(cp)},kind:'match'}}
 if(probe)return{ic:probe.ic,label:probe.t,sub:probe.s,fn:probe.fn,kind:'story'};
 return{ic:'🎯',label:'Play a hand',sub:'Quick Seat',fn:()=>{const b=q('heroplay');b&&b.click()},kind:'play'}}
window.ppGoal=goal;
{const o=drawHomeProg;drawHomeProg=function(){const r=o.apply(this,arguments);try{const e=q('pcdc');if(e)e.textContent='Next: '+goal().label}catch(x){}return r}}

/* ---- Next up: ONE primary row, the rest behind "N more" ---- */
let busy=0,nxSig='';
function tidyNext(){const n=q('nextup');if(!n||busy)return;busy=1;
 try{const g=goal();let p=q('nxp');
  const kids=[...n.children].filter(e=>!e.classList.contains('nh')&&e.id!=='nxmore'&&e.id!=='nxp');
  if(g.kind==='match'){
   if(!p){p=document.createElement('button');p.className='nr';p.id='nxp';p.type='button';p.innerHTML='<span></span><div><b></b><small></small></div>';const h=n.querySelector('.nh');h?h.after(p):n.prepend(p)}
   p.children[0].textContent=g.ic;p.querySelector('b').textContent=g.label;p.querySelector('small').textContent=g.sub;p.onclick=g.fn;
   kids.forEach(k=>k.classList.add('nx2'));
   /* the story row for the same match would be a second campaign card */
  }else{if(p)p.remove();const pr=kids.find(k=>{const b=k.querySelector('b');return b&&b.textContent===g.label})||kids[0];
   if(pr&&kids[0]!==pr){const h=n.querySelector('.nh');h?h.after(pr):n.prepend(pr)}
   kids.forEach(k=>k.classList.toggle('nx2',k!==pr))}
  const extra=n.querySelectorAll('.nx2').length;let m=q('nxmore');
  if(extra>0){if(!m){m=document.createElement('button');m.id='nxmore';m.type='button';m.onclick=()=>{n.classList.toggle('all');tidyNext()};n.append(m)}
   m.textContent=n.classList.contains('all')?'Show less':extra+' more'}else if(m)m.remove();
  const nh=n.querySelector('.nh');if(nh&&nh.textContent!=='Next up')nh.textContent='Next up'}catch(e){}
 busy=0}
let obs=null;
function hookNext(){const n=q('nextup');if(!n||obs)return;obs=new MutationObserver(()=>{if(!busy)tidyNext()});obs.observe(n,{childList:true});tidyNext()}

/* ---- unlock flags (CSS does the hiding) ---- */
let seen={},first=1;try{seen=JSON.parse(localStorage.getItem('pp_unl')||'null');first=!seen;seen=seen||{}}catch(e){}
const NAMES={coach:'Hand Coach',pound:'The Pound',lilly:'Lilly',games:'Mini Games'};
function flags(){const h=hands(),L=tf(()=>lvl(),1);
 return{h3:h>=3||tf(()=>PROG.camp|0,0)>0,h5:h>=5||tf(()=>PROG.camp|0,0)>0,coach:h>=10,games:L>=2,
  pound:tf(()=>!!(window.ST&&ST.decided&&ST.decided(1))||(PROG.story&&PROG.story.pound>0)||(PROG.story&&PROG.story.ending),false),
  lilly:tf(()=>!!((PROG.pets&&PROG.pets.lilly&&(PROG.pets.lilly.pets>0||PROG.pets.lilly.tot>0))||L>=3),false)}}
function syncFlags(){const f=flags(),b=document.body;
 for(const k in f){const on=!!f[k];if(b.classList.contains('u-'+k)!==on){b.classList.toggle('u-'+k,on);
   if(on&&NAMES[k]&&!seen[k]){seen[k]=1;if(!first)tf(()=>toast('New in the menu: '+NAMES[k]))}}
  if(on&&NAMES[k]&&first)seen[k]=1}
 if(first&&hands()>0){try{localStorage.setItem('pp_unl',JSON.stringify(seen))}catch(e){}first=0}
 else if(!first)try{localStorage.setItem('pp_unl',JSON.stringify(seen))}catch(e){}}

/* ---- build the few DOM bits the day-one menu needs (once, when the cards exist) ---- */
function build(){
 const hero=q('hero');if(!hero)return;
 if(!q('d1town')){const t=document.createElement('button');t.id='d1town';t.type='button';t.textContent='🏘 Town';t.onclick=()=>{try{if(!MP)openTown()}catch(e){}};hero.after(t)}
 else{const t=q('d1town');if(hero.nextElementSibling!==t)hero.after(t)}
 const learn=document.querySelector('.trow.learn');if(learn&&learn.previousElementSibling&&learn.previousElementSibling.id!=='d1town'&&!learn.dataset.mv){learn.dataset.mv=1;const t=q('d1town');t&&t.after(learn)}
 const live=q('live'),err=q('err');
 if(live&&err&&!q('d1frb')&&live.parentNode===err.parentNode){const b=document.createElement('button');b.id='d1frb';b.type='button';
  const paint=()=>{b.textContent=(document.body.classList.contains('d1fr-open')?'▾ ':'▸ ')+'Friends and private tables'};paint();
  b.onclick=()=>{document.body.classList.toggle('d1fr-open');paint()};live.before(b);
  for(let e=live;e;e=e.nextElementSibling){e.classList.add('d1fr');if(e===err)break}}
 /* the hero is the Quick Seat; the campaign button there would repeat the Next up row */
 const sm=hero.querySelector('small');if(sm&&/^Next: stage/.test(sm.textContent))sm.textContent='Six seats with friendly bots. Pick a random game, or take your Next up.';
 const go=[...hero.querySelectorAll('.hrow button')].find(x=>/Continue campaign/.test(x.textContent));if(go)go.style.display='none'}

/* ---- Compete tab: the Tournaments card shows there, not on the Menu tab ---- */
function tabWatch(){const bar=q('tabbar');if(!bar||bar.dataset.w)return;bar.dataset.w=1;
 const f=()=>{const on=!!bar.querySelector('button.on[data-t=weekly]');document.body.classList.toggle('cmp-tab',on)};
 new MutationObserver(f).observe(bar,{subtree:true,attributes:true,attributeFilter:['class']});f()}

/* ---- no mascot bubbles over a table ---- */
/* the cameo code lives in a late chunk, so wrap it once the chunks are in (PPL_R) */
PPL_R(()=>{try{const o=duoPlay;duoPlay=function(){if(tf(()=>!!MP,false))return;return o.apply(this,arguments)}}catch(e){}
 try{const o=newHand;newHand=function(){try{if(duoEl.classList.contains('on'))duoHide()}catch(e){}return o.apply(this,arguments)}}catch(e){}});

function tick(){try{syncFlags();build();hookNext();tidyNext();tabWatch()}catch(e){}}
syncFlags();
setTimeout(tick,300);
setInterval(()=>{if(document.hidden)return;const m=q('menu');if(m&&getComputedStyle(m).display==='none'){syncFlags();return}tick()},1500);
})();
