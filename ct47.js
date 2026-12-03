/* ---------- v47: the Pip & Pop show. An ongoing double act that pops up across the whole app ---------- */
const DUO={on:true,last:0,n:0,lc:null,lcCode:null,seen:{},idleAt:Date.now()};
try{DUO.on=localStorage.getItem('pp_duo')!=='0'}catch(e){}
const DUOB={
 win:[[['p','Cha-CHING! Did you see that? I did that.'],['o','You watched from the rail. Eating a chip.']],[['p','Winner winner, chicken dinner!'],['o','There is no chicken. There has never been chicken.']],[['p','They never saw it coming!'],['o','Neither did you. You thought it was a fold.']]],
 lose:[[['p','That hand owed us money!'],['o','It owes everyone money. Shake it off, kid.']],[['p','Is it too late to say I was bluffing?'],['o','It’s always too late, Pip.']],[['p','We call that a learning experience!'],['o','We call it a dollar experience. Next hand.']]],
 level:[[['p','LEVEL UP! Pop, did you see?!'],['o','I saw. Beautiful. Please get off the furniture.']],[['p','Higher level, bigger hat!'],['o','That is not how hats work.']]],
 unlock:[[['p','A shiny new thing! Can I have it?'],['o','It’s theirs, Pip. Look with your eyes.']]],
 'town':[[['p','Welcome home! I made you a sign.'],['o','He made it out of a bar napkin.']]],
 'bay':[[['p','Neon! Everything glows! Even Pop!'],['o','I do not glow. That is a reflection.']]],
 'port':[[['p','Smells like fish and fortune!'],['o','Mostly fish.']]],
 'fair':[[['p','Cotton candy! Ferris wheel! Clowns!'],['o','Pip. We talked about the clowns.']]],
 'sov':[[['p','Fancy! Do I look fancy? Check the bow tie!'],['o','It’s still from a cereal box.']]],
 'shack':[[['p','Why are we whispering?'],['o','Because the gator can hear you.']]],
 coll:[[['p','Ooh, felts! Get the pink one!'],['o','There is no pink one.'],['p','Make one!'],['o','No.']]],
 idle:[[['p','Is this thing on? *taps the glass*'],['o','He’s tapping the screen again. Please play something.']],[['p','Psst. Wanna see a magic trick?'],['o','No.'],['p','Ta-da! It’s gone!'],['o','What is?'],['p','Your free time.']]],
 bit:[[['p','What do you call a poker player who loves the sea?'],['o','Don’t.'],['p','A river rat!'],['o','That’s actually a real term. You got one right by accident.']],[['p','Why did the chip go to therapy?'],['o','I’m not going to ask.'],['p','Too many stack issues!'],['o','I asked for none of this.']],[['p','Pop, what’s a poker player’s favorite dance?'],['o','Pip.'],['p','The Fold-Step!'],['o','I’m going to lie down now.']],[['p','I tried to pay my rent with chips.'],['o','And?'],['p','Landlord said I was all in on a bad deal.'],['o','He’s correct. Stop.']],[['p','I’d tell you a joke about a flush…'],['o','Please.'],['p','…but it’s a bit run-down.'],['o','That was a plumbing joke. At a card game.']],[['p','Pop, am I a good bluffer?'],['o','You’re wearing a straw hat in a casino.'],['p','So… yes!'],['o','Everyone knows exactly what you hold.']]]};
const DUOG=['g-tip','g-fall','g-take','g-spit','g-juggle','g-bow'];
const duoEl=(()=>{const d=document.createElement('div');d.id='duo';d.setAttribute('role','status');d.innerHTML='<div class="dav p">'+pipSvg('pspk')+'</div><div class="dc"></div><div class="dav o">'+popSvg()+'</div>';document.body.append(d);return d})();
{const st=document.createElement('style');st.textContent=`
#duo{position:fixed;left:10px;right:10px;margin:0 auto;max-width:430px;z-index:40;display:none;gap:6px;align-items:flex-end;cursor:pointer;-webkit-tap-highlight-color:transparent}
#duo.on{display:flex;animation:duoin .45s cubic-bezier(.2,1.5,.4,1)}#duo.out{animation:duoout .3s ease-in forwards}
@keyframes duoin{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}@keyframes duoout{to{transform:translateY(40px);opacity:0}}
#duo .dav{width:50px;flex:0 0 50px;filter:drop-shadow(0 4px 6px #0009)}#duo .dc{flex:1;display:flex;flex-direction:column;gap:5px;min-width:0}
#duo .dl{background:#0f2620f2;border:1px solid #ffffff26;border-radius:14px;padding:7px 11px;font-size:13px;line-height:1.35;box-shadow:0 6px 16px #000a;color:var(--cream,#f5ebd0);animation:dlin .3s cubic-bezier(.3,1.6,.5,1);max-width:92%}
#duo .dl b{font-size:10.5px;letter-spacing:.06em;margin-right:5px}#duo .dl.p{border-color:#e3b23c77;align-self:flex-start}#duo .dl.p b{color:#e3b23c}#duo .dl.o{border-color:#9fc4ff77;align-self:flex-end;color:#e6efff}#duo .dl.o b{color:#9fc4ff}
@keyframes dlin{from{opacity:0;transform:scale(.85) translateY(6px)}to{opacity:1;transform:none}}
#bitcard{display:flex;gap:10px;align-items:center;text-align:left;border-radius:18px;padding:10px 12px;background:linear-gradient(160deg,#ffffff12,#ffffff06) #14291f!important;border:1px solid #ffffff22!important;box-shadow:0 8px 20px -8px #000b}
#bitcard .bav{display:flex;gap:0;flex:0 0 76px}#bitcard .bav>div{width:38px}#bitcard .bbt{flex:1;min-width:0}#bitcard .bbt small{display:block;font-size:10.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--gold,#e3b23c);font-weight:800}#bitcard .bbl{font-size:12.5px;line-height:1.35;margin-top:2px}#bitcard .bbl i{font-style:normal;font-weight:800;color:#e3b23c}#bitcard .bbl i.o{color:#9fc4ff}
#bitcard button{flex:0 0 auto;padding:10px 12px;min-height:40px;border-radius:12px;background:var(--gold,#e3b23c);color:#111;font-size:12.5px}
#gt .gtk button{margin-right:64px}
@media(prefers-reduced-motion:reduce){#duo.on,#duo .dl{animation:none}}`;document.head.append(st)}
function duoLines(sk,box,gap,done){let i=0;const next=()=>{if(i>=sk.length){done&&done();return}const l=sk[i++],d=document.createElement('div');d.className='dl '+l[0];d.innerHTML='<b>'+(l[0]==='p'?'PIP':'POP')+'</b>'+l[1].replace(/</g,'&lt;');box.append(d);try{duoChirp(l[0])}catch(e){}
  const av=duoEl.querySelector('.dav.'+l[0]+' .pbud');if(av){av.classList.remove(...DUOG);void av.getBoundingClientRect();if(l[0]==='p'&&i===1)av.classList.add(DUOG[(Math.random()*DUOG.length)|0]);else if(l[0]==='o')av.classList.add('pr-roll')}
  setTimeout(next,gap)};next()}
let duoTO=0;
function duoHide(){clearTimeout(duoTO);if(!duoEl.classList.contains('on'))return;duoEl.classList.add('out');setTimeout(()=>{duoEl.classList.remove('on','out')},300)}
function duoPlay(ctx,force){try{if(!force&&(!DUO.on||GT.on||Date.now()-DUO.last<140000||DUO.n>=10))return;if(duoEl.classList.contains('on'))return;
  const bank=DUOB[ctx];if(!bank)return;const sk=bank[(Math.random()*bank.length)|0];DUO.last=Date.now();DUO.n++;
  const box=duoEl.querySelector('.dc');box.innerHTML='';duoEl.style.bottom='';duoEl.style.top='';
  if(typeof MP!=='undefined'&&MP&&!MP.local||(typeof MP!=='undefined'&&MP)){duoEl.style.top='calc(64px + env(safe-area-inset-top,0px))'}else duoEl.style.bottom='calc(78px + env(safe-area-inset-bottom,0px))';
  duoEl.classList.remove('out');duoEl.classList.add('on');duoLines(sk,box,1700,()=>{duoTO=setTimeout(duoHide,4200)});
  setTimeout(()=>{try{if(ctx==='lose')popWah();else if(Math.random()<.4)pipRim()}catch(e){}},900+1700*(sk.length-1))}catch(e){}}
duoEl.onclick=duoHide;
/* triggers */
{const _t=toast;toast=function(m){const r=_t.apply(this,arguments);try{if(/Level\s\d/.test(m)&&/⬆/.test(m))setTimeout(()=>duoPlay('level'),1600);else if(/new cosmetic|New in your Collection|unlocked/i.test(String(m)))setTimeout(()=>duoPlay('unlock'),1600)}catch(e){}return r}}
{const _h=handDone;handDone=function(){const r=_h.apply(this,arguments);try{setTimeout(()=>{try{const me=P[ME];if(!MP||MP.tut||MP.tour||!me||me.empty)return;if(DUO.lcCode!==MP.code){DUO.lcCode=MP.code;DUO.lc=me.chips;return}const d=me.chips-DUO.lc;DUO.lc=me.chips;if(d>=BB*10)duoPlay('win');else if(d<=-BB*10)duoPlay('lose')}catch(e){}},2200)}catch(e){}return r}}
{const _s=twScene;twScene=function(n,f){const r=_s.apply(this,arguments);try{if(DUOB[n]&&!DUO.seen[n]&&n!=='town'||n==='town'&&!DUO.seen.town&&DUO.n>0){DUO.seen[n]=1;setTimeout(()=>{if(TW.open&&TW.sc===n)duoPlay(n)},2500)}else DUO.seen[n]=1}catch(e){}return r}}
{const _d=drawShop;let first=1;drawShop=function(){const r=_d.apply(this,arguments);try{if(first){first=0;setTimeout(()=>duoPlay('coll'),1800)}}catch(e){}return r}}
['pointerdown','keydown'].forEach(e=>addEventListener(e,()=>{DUO.idleAt=Date.now()},{passive:true}));
setInterval(()=>{try{if(!DUO.on||GT.on)return;const m=$('menu');if(!m||getComputedStyle(m).display==='none'||(typeof MP!=='undefined'&&MP)||TW.open)return;if(Date.now()-DUO.idleAt>80000){DUO.idleAt=Date.now();duoPlay('idle')}}catch(e){}},5000);
/* the daily bit on the Play tab */
{const hero=$('hero');if(hero){const c=document.createElement('div');c.id='bitcard';c.innerHTML='<div class="bav"><div>'+pipSvg()+'</div><div>'+popSvg()+'</div></div><div class="bbt"><small>🎭 Pip &amp; Pop · Today’s bit</small><div class="bbl" id="bitl"></div></div><button id="bitb">Another</button>';hero.after(c);
 let k=(()=>{const d=new Date();return (d.getFullYear()*400+d.getMonth()*31+d.getDate())%DUOB.bit.length})();
 const show=()=>{const sk=DUOB.bit[k%DUOB.bit.length];$('bitl').innerHTML=sk.slice(0,2).map(l=>'<i class="'+l[0]+'">'+(l[0]==='p'?'Pip':'Pop')+':</i> '+l[1].replace(/</g,'&lt;')).join('<br>')};show();
 $('bitb').onclick=()=>{k++;show();const bx=[...c.querySelectorAll('.pbud')];bx.forEach(s=>s.classList.remove(...DUOG,'pr-roll'));void c.offsetWidth;bx[0].classList.add(DUOG[k%DUOG.length]);bx[1].classList.add('pr-roll');duoPlay('bit',true)}}}
/* settings switch */
{const b=document.createElement('button');b.id='duob';const lab=()=>{b.textContent='🎭 Pip & Pop cameos: '+(DUO.on?'On':'Off')};lab();($('fxb')||$('tutb')).before(b);b.onclick=()=>{DUO.on=!DUO.on;try{localStorage.setItem('pp_duo',DUO.on?'1':'0')}catch(e){}if(!DUO.on)duoHide();lab()}}
