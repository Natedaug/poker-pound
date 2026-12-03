/* ---------- v53: Pip & Pop at the table. A live double act during real hands: tips, pot odds, reactions and vaudeville gags. ---------- */
const PPS={mode:'chat',q:[],busy:0,last:0,lastTip:0,g:-1,folds:0,shown:0,tipG:-1,turnKey:''};
try{PPS.mode=localStorage.getItem('pp_pps')||'chat'}catch(e){}
const ppsEl=(()=>{const d=document.createElement('div');d.id='pps';d.setAttribute('role','status');d.innerHTML='<div class="pv p">'+pipSvg('pspk')+'</div><div class="pb"><div class="pl"></div><button class="pq" aria-label="Quiet Pip and Pop">Quiet</button></div><div class="pv o">'+popSvg()+'</div>';document.body.append(d);return d})();
{const st=document.createElement('style');st.textContent=`
#pps{position:fixed;left:8px;right:8px;margin:0 auto;max-width:410px;z-index:38;display:none;align-items:flex-start;gap:4px;pointer-events:none}
#pps.on{display:flex}
#pps .pv{width:40px;flex:0 0 40px;filter:drop-shadow(1.4px 0 0 #fff8) drop-shadow(-1.4px 0 0 #fff8) drop-shadow(0 1.4px 0 #fff8) drop-shadow(0 -1.4px 0 #fff8) drop-shadow(0 4px 5px #000b);transform:translateY(-34px);opacity:0;transition:transform .42s cubic-bezier(.2,1.5,.4,1),opacity .2s;pointer-events:auto}
#pps .pv.up{transform:none;opacity:1}
#pps .pv.p.off,#pps .pv.o.off{visibility:hidden}
#pps .pb{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px}
#pps .pl{background:#0f2620f5;border:1px solid #ffffff2e;border-radius:13px;padding:6px 10px;font-size:12.5px;line-height:1.3;color:var(--cream,#f5ebd0);box-shadow:0 6px 16px #000b;opacity:0;transform:translateY(8px) scale(.94);transition:opacity .2s,transform .3s cubic-bezier(.3,1.6,.5,1);max-width:100%;text-align:left}
#pps .pl.in{opacity:1;transform:none}#pps .pl b{font-size:10px;letter-spacing:.06em;margin-right:5px}
#pps .pl.p{border-color:#e3b23c88}#pps .pl.p b{color:#e3b23c}#pps .pl.o{border-color:#9fc4ff88;color:#e6efff}#pps .pl.o b{color:#9fc4ff}
#pps .pl.tip{border-style:dashed}
#pps .pq{pointer-events:auto;font-size:10px;padding:3px 9px;min-height:22px;border-radius:10px;background:#0009;color:#fff9;border:1px solid #fff2;opacity:0;transition:opacity .3s}
#pps.on.ready .pq{opacity:1}
@media(prefers-reduced-motion:reduce){#pps .pv,#pps .pl{transition:none}}`;document.head.append(st)}
function ppsPos(){try{const t=$('table').getBoundingClientRect();ppsEl.style.top=Math.max(52,t.top-6)+'px';ppsEl.style.bottom=''}catch(e){}}
function ppsOk(){try{return PPS.mode!=='off'&&DUO.on!==false&&!GT.on&&!SPEC&&MP&&!MP.tut&&!MP.tour&&P[ME]&&!P[ME].empty&&document.body.contains($('ctl'))&&getComputedStyle($('table')).display!=='none'}catch(e){return false}}
function ppsHide(done){const L=ppsEl.querySelector('.pl'),pv=[...ppsEl.querySelectorAll('.pv')];L.classList.remove('in');ppsEl.classList.remove('ready');pv.forEach(a=>a.classList.remove('up'));setTimeout(()=>{ppsEl.classList.remove('on');PPS.busy=0;done&&done();ppsNext()},430)}
function ppsLine(who,txt,cls){const L=ppsEl.querySelector('.pl');L.className='pl '+who+' '+(cls||'');L.innerHTML='<b>'+(who==='p'?'PIP':'POP')+'</b>'+txt.replace(/</g,'&lt;');void L.offsetWidth;L.classList.add('in');try{duoChirp(who)}catch(e){}
 const av=ppsEl.querySelector('.pv.'+who+' .pbud');if(av&&who==='o'){av.classList.remove('pr-roll');void av.getBoundingClientRect();av.classList.add('pr-roll')}}
function ppsHook(then){/* vaudeville: the hook yanks Pip mid-line, then he sneaks back */
 const pip=ppsEl.querySelector('.pv.p');try{ppOff([pip])}catch(e){}
 setTimeout(()=>{pip.classList.add('off')},520);
 setTimeout(()=>ppsLine('o',['Hold on. Where did Pip go?','He’ll be back. They always come back.','Nobody saw that. Nobody.'][(Math.random()*3)|0]),900);
 setTimeout(()=>{pip.classList.remove('off');try{pip.animate([{transform:'translateX(-90px) rotate(-22deg)',opacity:0},{transform:'translateX(6px) rotate(4deg)',opacity:1,offset:.7},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,1.4,.4,1)'});ppsLine('p',['I’m fine! Still here!','Worth it. Dealer, where’s my hat?','That hook has a grudge.'][(Math.random()*3)|0])}catch(e){}},2800);
 setTimeout(then,4600)}
function ppsPlay(ev){/* ev:{l:[[who,text],…], tip:bool, hook:bool} */
 if(!ppsOk()){PPS.q=[];return}PPS.busy=1;PPS.last=Date.now();PPS.shown++;ppsPos();
 const pv=[...ppsEl.querySelectorAll('.pv')];ppsEl.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>{pv.forEach((a,i)=>setTimeout(()=>a.classList.add('up'),i*90));ppsEl.classList.add('ready')}));
 let i=0;const step=()=>{if(!ppsOk()){ppsHide();return}if(i>=ev.l.length){if(ev.hook){const fin=()=>setTimeout(ppsHide,900);if(ev.brk)ppsBreak(ev.brk,fin);else if(Math.random()<.5)ppsHook(fin);else ppsBreak(null,fin)}else setTimeout(ppsHide,2600);return}const l=ev.l[i++];ppsLine(l[0],l[1],ev.tip?'tip':'');setTimeout(step,Math.max(1900,l[1].length*48))};setTimeout(step,420)}
function ppsNext(){if(PPS.busy||!PPS.q.length)return;const ev=PPS.q.shift();if(Date.now()-ev.at>(ev.ttl||8000)){ppsNext();return}ppsPlay(ev)}
function ppsPush(ev,force){try{if(!ppsOk())return;if(PPS.mode==='tips'&&!ev.tip)return;const gap=ev.tip?9000:ev.big?7000:22000;if(!force&&Date.now()-PPS.last<gap)return;if(PPS.q.length>1)PPS.q.shift();ev.at=Date.now();PPS.q.push(ev);ppsNext()}catch(e){}}
const R_=a=>a[(Math.random()*a.length)|0];
function ppsHole(){const h=P[ME]&&P[ME].hand;if(!h||h.length!==2||typeof h[0].r!=='number')return null;const [a,b]=h[0].r>=h[1].r?[h[0],h[1]]:[h[1],h[0]],pair=a.r===b.r,su=a.s===b.s,gap=a.r-b.r;
 if(pair&&a.r>=11)return 'prem';if(a.r===14&&b.r>=12)return 'prem';if(pair)return 'pair';if(a.r>=12&&b.r>=10)return 'good';if(su&&a.r===14)return 'good';if(su&&gap<=2&&b.r>=6)return 'draw';if(gap<=1&&b.r>=7)return 'draw';if(a.r<=9&&!su&&gap>=3)return 'trash';return 'meh'}
const PPS_PRE={prem:[[['p','Ooooh, look at those! Big ones!'],['o','Strong hand. Raise it, don’t just limp along.']],[['p','Pocket rockets? Or close enough!'],['o','Premium holding. Bet it and build the pot.']]],
 pair:[[['p','A pair! Two of a kind, two times the fun!'],['o','Pairs can flop a set. Play it, but watch for big boards.']]],
 good:[[['p','Fancy cards! Pop, they’re fancy!'],['o','Two big cards or ace-suited. Good to raise, careful against heavy betting.']]],
 draw:[[['p','Connected! Like a little ladder!'],['o','Suited or connected hands win big when they hit. Cheap flops only.']]],
 trash:[[['p','These look like… a wet napkin.'],['o','Weak and unconnected. Folding is not shameful, it’s thrifty.']]],
 meh:[[['p','Medium cards! Medium fun!'],['o','Playable late, fold-able early. Position matters.']]]};
{const _n=newHand;newHand=function(){const r=_n.apply(this,arguments);try{PPS.turnKey='';PPS.g=G;if(PPS.tipG!==G&&ppsOk()&&MP&&!MP.local||ppsOk()){setTimeout(()=>{try{if(G!==PPS.g||!ppsOk()||phase!==0)return;PPS.tipG=G;const k=ppsHole();if(!k)return;const n=PPS.shown;if(PPS.mode==='tips'||(k==='prem'||k==='trash')||n<3||Math.random()<.35)ppsPush({tip:true,l:R_(PPS_PRE[k]),ttl:6000})}catch(e){}},1500)}}catch(e){}return r}}
/* helpful: pot odds when facing a bet, free-check reminder */
setInterval(()=>{try{if(!ppsOk()||over||cur!==ME||PPS.busy)return;const me=P[ME],need=curBet-me.bet,key=G+'|'+phase+'|'+curBet;if(PPS.turnKey===key)return;
 const ready=$('ctl')&&getComputedStyle($('ctl')).display!=='none';if(!ready)return;PPS.turnKey=key;const pot=potOf();
 if(need>0&&need<me.chips&&phase>0&&pot>0){const pc=Math.round(need/(pot+need)*100);ppsPush({tip:true,ttl:5000,l:[['p',R_(['Pop! Math time!','Quick, somebody count!'])],['o','Calling '+need+' to win '+(pot+need)+'. You need to win about '+pc+'% of the time for that to pay.']]})}
 else if(need===0&&phase>0&&PPS.shown%3===1)ppsPush({tip:true,ttl:4000,l:[['o','Nobody has bet. Checking is free.'],['p','Free is my favorite price!']]})}catch(e){}},1200);
/* reactions: all-in, big pots, results, fold streaks, slow decisions */
{const _a=act;act=function(i,t,to,auto){const r=_a.apply(this,arguments);try{if(t==='fold'&&i===ME){PPS.folds++}else if(i===ME&&t!=='fold')PPS.folds=0;
 const me=P[ME];if(me&&me.chips===0&&(t==='raise'||t==='call'||t==='allin'||t==='bet')&&i===ME)ppsPush({big:1,ttl:4000,l:[['p','ALL IN! ALL IN! Somebody hold my hat!'],['o','Don’t. That is how we lost the last one.']]},true);
 else if(i!==ME&&P[i]&&P[i].chips===0&&P[i].tot>BB*8)ppsPush({big:1,ttl:4000,l:[['p','Ooh! '+P[i].n+' just shoved!'],['o','Breathe. Count the pot before you decide.']]});
 if(PPS.folds===3){PPS.folds=0;ppsPush({hook:1,l:[['p','Fold, fold, fold… Are we even playing?'],['o','Patience is a strategy.']]})}}catch(e){}return r}}
{const _h=handDone;handDone=function(){const c0=P[ME]?P[ME].chips:0,g0=doneG;const r=_h.apply(this,arguments);try{setTimeout(()=>{try{const me=P[ME];if(!ppsOk()||!me||g0===G&&false)return;const d=me.chips-c0;if(d>=BB*6)ppsPush({big:1,hook:Math.random()<.3,l:R_([[['p','Cha-CHING! Did you SEE that?!'],['o','Fine play. Tell no one I said so.']],[['p','Winner winner, chicken dinner!'],['o','There has never been chicken.']],[['p','The table is OURS!'],['o','Easy. Stacks are borrowed, not owned.']]])},true);
 else if(d<=-BB*6)ppsPush({big:1,l:R_([[['p','Ouch. That one owed us money!'],['o','Next hand. The felt forgets quickly.']],[['p','Was that a bad beat?'],['o','Sometimes the deck just hates you. Reload.']]])},true)}catch(e){}},1800)}catch(e){}return r}}
setInterval(()=>{try{if(!ppsOk()||over||cur!==ME||PPS.busy||PPS.mode==='tips')return;const key='slow'+G+phase;if(PPS.slowKey===key)return;if(!PPS.t0||PPS.tk!==key){PPS.tk=key;PPS.t0=Date.now();return}if(Date.now()-PPS.t0>16000){PPS.slowKey=key;ppsPush({hook:Math.random()<.5,l:[['p','Tick tock! Is the table asleep?'],['o','Think it through. Take the time you need.']]})}}catch(e){}},2000);
ppsEl.querySelector('.pq').onclick=()=>{PPS.mode='off';try{localStorage.setItem('pp_pps','off')}catch(e){}PPS.q=[];ppsHide();ppsLab&&ppsLab();try{toast('Pip & Pop at the table: Off (Settings brings them back)')}catch(e){}};
/* settings: chatty / tips only / off */
let ppsLab;{const b=document.createElement('button');b.id='ppsb';ppsLab=()=>{b.textContent='🎭 Pip & Pop at the table: '+({chat:'Chatty',tips:'Tips only',off:'Off'}[PPS.mode]||'Chatty')};ppsLab();($('duob')||$('fxb')||$('tutb')).before(b);b.onclick=()=>{PPS.mode={chat:'tips',tips:'off',off:'chat'}[PPS.mode]||'chat';try{localStorage.setItem('pp_pps',PPS.mode)}catch(e){}if(PPS.mode==='off'){PPS.q=[];if(ppsEl.classList.contains('on'))ppsHide()}ppsLab()}}
/* breaking the 3D reality: Pip and Pop step out of the scene, knock on the screen, grab the camera, get flattened */
{const st=document.createElement('style');st.textContent=`
#ppglass{position:fixed;inset:0;z-index:70;pointer-events:none;display:none}#ppglass.on{display:block}
#ppglass .gp{position:absolute;left:50%;top:46%;width:230px;margin:-115px 0 0 -115px;transform:scale(.15);opacity:0;filter:drop-shadow(0 14px 22px #000b)}
#ppglass .gc{position:absolute;inset:0;opacity:0;transition:opacity .08s}
#ppglass.on .gc.on{opacity:1}
@keyframes ppwob{0%{rotate:0deg;translate:0 0}18%{rotate:-2.6deg;translate:-10px 8px}38%{rotate:2.2deg;translate:9px -6px}58%{rotate:-1.3deg;translate:-5px 4px}78%{rotate:.6deg;translate:3px -2px}100%{rotate:0deg;translate:0 0}}
#table.ppwob{animation:ppwob 1.15s ease-in-out}
@media(prefers-reduced-motion:reduce){#table.ppwob{animation:none}}`;document.head.append(st)}
const ppgEl=(()=>{const d=document.createElement('div');d.id='ppglass';d.innerHTML='<svg class="gc" viewBox="0 0 100 100" preserveAspectRatio="none"><g stroke="#fff" stroke-opacity=".75" stroke-width=".35" fill="none" stroke-linecap="round"><path d="M50 46 L31 28 L22 31 M31 28 L26 14"/><path d="M50 46 L72 33 L83 37 M72 33 L78 20"/><path d="M50 46 L58 70 L52 82 M58 70 L74 76"/><path d="M50 46 L36 62 L26 60 M36 62 L34 78"/><path d="M50 46 L61 48 L70 56"/><circle cx="50" cy="46" r="3.2"/><circle cx="50" cy="46" r="7" stroke-opacity=".35"/></g></svg><div class="gp"></div>';document.body.append(d);return d})();
function ppsBreak(kind,then){
 kind=kind||R_(['glass','cam','flat']);const pip=ppsEl.querySelector('.pv.p'),pop=ppsEl.querySelector('.pv.o');
 if(kind==='glass'){const gp=ppgEl.querySelector('.gp'),cr=ppgEl.querySelector('.gc');gp.innerHTML=pipSvg('pspk');
  ppsLine('p','Is this thing on?');pip.classList.add('off');ppgEl.classList.add('on');cr.classList.remove('on');
  gp.animate([{transform:'scale(.15) translateY(120px)',opacity:0},{transform:'scale(1.02)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:700,easing:'cubic-bezier(.2,1.3,.4,1)',fill:'forwards'});
  const knock=(d)=>setTimeout(()=>{gp.animate([{transform:'scale(1)'},{transform:'scale(1.07) rotate(-3deg)'},{transform:'scale(1)'}],{duration:180});try{duoChirp('p')}catch(e){}},d);knock(1000);knock(1350);
  setTimeout(()=>cr.classList.add('on'),1400);
  setTimeout(()=>ppsLine('o','Pip. That is the screen. It is not a door.'),2000);
  setTimeout(()=>{gp.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.15) translateY(120px)',opacity:0}],{duration:520,easing:'ease-in',fill:'forwards'});setTimeout(()=>{cr.classList.remove('on');ppgEl.classList.remove('on');pip.classList.remove('off');ppsLine('p','It felt like a door.')},520)},3800);
  setTimeout(then,6000);return}
 if(kind==='cam'){ppsLine('p','Ooh, what does this lever do?');setTimeout(()=>{const t=$('table');if(t){t.classList.remove('ppwob');void t.offsetWidth;t.classList.add('ppwob');setTimeout(()=>t.classList.remove('ppwob'),1200)}try{popWah()}catch(e){}},1500);
  setTimeout(()=>ppsLine('o','Pip, get OFF the camera!'),2900);setTimeout(()=>ppsLine('p','Sorry! Sorry! It was just sitting there.'),4600);setTimeout(then,6300);return}
 /* flat */
 ppsLine('o','Pip sat on me.');setTimeout(()=>{try{pop.animate([{transform:'none'},{transform:'scaleX(.07) scaleY(1.05)'},{transform:'scaleX(.07) scaleY(1.05)',offset:.75},{transform:'none'}],{duration:2600,easing:'ease-in-out'})}catch(e){}},500);
 setTimeout(()=>ppsLine('p','He is paper now! Cute!'),1700);setTimeout(()=>ppsLine('o','Seven dimensions, and I only get two.'),3500);setTimeout(then,5600)}
{const _p=ppsPlay;ppsPlay=function(ev){if(ev&&ev.brk&&!ev.hook)ev.hook=1;return _p.apply(this,arguments)}}
/* tips and guides: first-time table walkthrough, rolling strategy tips, and screen guides */
const PPS_TIPS=[
 [['p','Pop, give them a tip!'],['o','Position beats cards. Acting last means you see what everyone else does first.']],
 [['p','Should I call?'],['o','Count your outs, then compare. If the price is bigger than your odds, fold.']],
 [['o','Do not chase a draw at any price. Odds first, hope second.'],['p','Hope is free though!']],
 [['o','A bet tells a story. Ask which hands would bet that way, not what you hold.']],
 [['p','Bluff! Bluff!'],['o','Bluff when the story makes sense and fewer players are left. Not into three callers.']],
 [['o','Bet sizes: half pot to push a draw out, a bigger bet when you are crushing them.'],['p','Or all in!'],['o','Not that.']],
 [['o','Lost a big pot? Take a breath. Tilt costs more chips than bad cards ever do.']],
 [['o','Fold more from early seats, play more from the button. The seat changes the hand.']],
 [['p','What is a good bankroll?'],['o','Enough to lose ten buy-ins without caring. Move up when you are comfortably above it.']],
 [['o','Pairs on the board? Someone might have trips. Watch the pot, not just your cards.']],
 [['o','Strong hand and a scary board: bet, so they pay to draw.']],
 [['o','Two big cards of the same suit? Play them. Two small mismatched cards? Let them go.']]
];
const PPS_FIRST=[['o','First table? Fold gives up the hand, Call matches the bet, Raise sets a new price.'],['p','The slider and the ⅓ ½ ¾ Pot buttons size it for you!'],['o','Your cards are at the bottom. The best five-card hand wins the pot.']];
const PPG_SCREEN={
 menu:[['p','Welcome back! Need a hand?'],['o','Play starts a table. Town is a world to walk around. Collection changes your look.']],
 town:[['o','Tap the ground to walk. Tap a glowing building to go inside.'],['p','Campaign Lodge has your next stage! Shop has hats!']],
 coll:[['o','Tap an item to preview it, then equip it. Your table looks the way you set it.']],
 hall:[['o','The Hall of Fame shows the leaderboard. Tap a name to see their profile.']]
};
{const _h=handDone;handDone=function(){const r=_h.apply(this,arguments);try{PPS.hands=(PPS.hands||0)+1;if(PPS.mode!=='off'&&PPS.hands%4===3)setTimeout(()=>ppsPush({tip:true,ttl:7000,l:R_(PPS_TIPS)}),4200)}catch(e){}return r}}
{const _n=newHand;newHand=function(){const r=_n.apply(this,arguments);try{let f=0;try{f=localStorage.getItem('pp_gd1')}catch(e){}if(!f&&ppsOk()&&PPS.mode!=='off'){try{localStorage.setItem('pp_gd1','1')}catch(e){}setTimeout(()=>ppsPush({tip:true,ttl:12000,l:PPS_FIRST},true),2600)}}catch(e){}return r}}
/* screen guides reuse the cameo stage, once per screen */
{const seen={};function ppsGuide(k){try{if(PPS.mode==='off'||DUO.on===false||seen[k]||!PPG_SCREEN[k])return;let f=0;try{f=localStorage.getItem('pp_gs_'+k)}catch(e){}if(f)return;seen[k]=1;try{localStorage.setItem('pp_gs_'+k,'1')}catch(e){}DUOB['g_'+k]=[PPG_SCREEN[k]];duoPlay('g_'+k,true)}catch(e){}}
 const _s=twScene;twScene=function(n,f){const r=_s.apply(this,arguments);try{if(n==='town')setTimeout(()=>{if(TW.open&&TW.sc==='town')ppsGuide('town')},1800)}catch(e){}return r};
 const _d=drawShop;drawShop=function(){const r=_d.apply(this,arguments);try{setTimeout(()=>ppsGuide('coll'),1200)}catch(e){}return r};
 setTimeout(()=>{try{const m=$('menu');if(m&&getComputedStyle(m).display!=='none'&&!TW.open&&!GT.on&&!MP)ppsGuide('menu')}catch(e){}},3500)}
