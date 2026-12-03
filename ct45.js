/* ---------- v45: Pip does vaudeville. Corny jokes, pratfalls and a rimshot ---------- */
const PIPQ={
 'Hi, I’m Pip!':['Ladies and gentlechips, welcome to the show!','tip'],
 'Play now':['Why don’t I play poker in the jungle? Too many cheetahs!','take'],
 'The Campaign':['Every great career starts at the bottom. Watch me.','fall'],
 'So many games':['I tried Razz once. I’m still seeing stars. Not the good kind.','take'],
 'Weekly Showdown':['It’s free! My favorite price, after “two for one”.','juggle'],
 'Collection':['New felt, new look. I’m a card-carrying fashion icon.','bow'],
 'Poker Town':['Population: you, plus a few hundred bad bluffs.','tip'],
 'Tap to walk':['Walk like you hold pocket aces. Or a really good excuse.','spit'],
 'Every door is a game':['Behind every door, a game. Behind this one? Also a game. Tough crowd.','take'],
 'Say hello':['Tap someone. They love it. Mostly. One of them owes me chips.','tip'],
 'The world map':['All roads lead somewhere. Mostly to bad decisions, but fun ones!','juggle'],
 'You’ve got this!':['Thank you, you’ve been a wonderful audience! Tip your dealer!','bow']};
const PIPT=['Fold early, fold often. That’s my retirement plan.','Even I figured this out, and I’m a chip.','A flush! The card kind. Thankfully.','Ba-dum-tss! I’ll be here all week.','Pairs are great. I’m a pair of eyes and a bad attitude.','Don’t worry, nobody’s watching. Except me. And the dealer.'];
const PIPG=['g-tip','g-fall','g-take','g-spit','g-juggle','g-bow'];
const pipAC=()=>{try{if(!pipAC.c&&navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;return pipAC.c||(pipAC.c=new(window.AudioContext||window.webkitAudioContext)())}catch(e){return null}};/* v76: never created before a user gesture (was an autoplay warning on load) */
function pipRim(){try{if(typeof SND!=='undefined'&&!SND)return;const a=pipAC();if(!a)return;if(a.state==='suspended')a.resume();const t=a.currentTime,g=a.createGain();g.gain.value=.16;g.connect(a.destination);
 const dr=(f,t0,d)=>{const o=a.createOscillator(),e=a.createGain();o.type='triangle';o.frequency.setValueAtTime(f*2.2,t+t0);o.frequency.exponentialRampToValueAtTime(f,t+t0+d*.6);e.gain.setValueAtTime(.9,t+t0);e.gain.exponentialRampToValueAtTime(.001,t+t0+d);o.connect(e);e.connect(g);o.start(t+t0);o.stop(t+t0+d+.02)};
 dr(160,0,.14);dr(110,.16,.16);
 const n=a.createBuffer(1,a.sampleRate*.5,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.4);
 const s=a.createBufferSource(),h=a.createBiquadFilter(),e=a.createGain();s.buffer=n;h.type='highpass';h.frequency.value=5200;e.gain.setValueAtTime(.8,t+.34);s.connect(h);h.connect(e);e.connect(g);s.start(t+.34)}catch(e){}}
{const st=document.createElement('style');st.textContent=`
#gt .gtq{margin:8px 0 0 62px;padding:7px 10px;border-radius:12px 12px 12px 3px;background:#ffffff14;border:1px dashed #e3b23c66;font-style:italic;font-size:13.5px;line-height:1.4;color:#ffe9a8;display:none;position:relative}
#gt .gtq.on{display:block;animation:gtqin .35s cubic-bezier(.3,1.6,.5,1)}
#gt .gtq b{font-style:normal;color:var(--gold,#e3b23c);font-size:11px;letter-spacing:.06em;margin-right:5px}
@keyframes gtqin{from{opacity:0;transform:translateY(6px) scale(.92)}to{opacity:1;transform:none}}
#gt .rim{position:absolute;right:12px;top:-14px;font-weight:800;font-size:13px;color:#111;background:var(--gold,#e3b23c);padding:3px 9px;border-radius:99px;transform:rotate(6deg);animation:gtrim .9s ease-out forwards;pointer-events:none}
@keyframes gtrim{0%{opacity:0;transform:scale(.4) rotate(-10deg)}25%{opacity:1;transform:scale(1.15) rotate(6deg)}80%{opacity:1}100%{opacity:0;transform:translateY(-8px) rotate(6deg)}}
#coach .pq{margin-top:6px;font-style:italic;font-size:12.5px;color:#ffe9a8;opacity:.95}
#welcome .pipjoke{font-style:italic;font-size:13px;color:#ffe9a8;max-width:300px;margin:-2px auto 2px}
@media(prefers-reduced-motion:reduce){#gt .gtq.on,#gt .rim{animation:none}}`;document.head.append(st)}
{const c=document.querySelector('#gt .gtc'),p=$('gtp');if(c&&p){const q=document.createElement('div');q.className='gtq';q.id='gtq';p.after(q)}}
{const _g=gtShow;gtShow=async function(i,d){const r=await _g.apply(this,arguments);try{const s=GTS[GT.i],q=$('gtq'),pb=document.querySelector('#gt .pipw .pbud');if(!s||!q||!pb)return r;const tok=GT.tok;
  q.classList.remove('on');const o=PIPQ[s.t];if(!o){q.style.display='none';return r}
  pb.classList.remove(...PIPG);setTimeout(()=>{if(GT.tok!==tok||!GT.on)return;q.innerHTML='<b>PIP:</b>'+o[0].replace(/</g,'&lt;');q.classList.add('on');void pb.getBoundingClientRect();pb.classList.add('g-'+o[1]);
   const c=document.querySelector('#gt .gtc');const old=c.querySelector('.rim');if(old)old.remove();const rm=document.createElement('span');rm.className='rim';rm.textContent='ba-dum-tss!';c.append(rm);setTimeout(()=>rm.remove(),1000);pipRim();try{duoChirp('p')}catch(e){}},900)}catch(e){}return r}}
/* a joke on the welcome screen and a quip in the tutorial hints */
{const ch=document.querySelector('#welcome .wch');if(ch){const j=document.createElement('div');j.className='pipjoke';j.textContent='“Don’t worry, I only fold under pressure.”';const h=ch.querySelector('.wh');if(h)h.after(j)}}
{const co=$('coach'),tx=$('ctext');if(co&&tx){const q=document.createElement('div');q.className='pq';q.id='cq';tx.after(q);let n=0;const _n=nextTip;nextTip=function(){_n.apply(this,arguments);try{const on=MP&&MP.tut&&tipShowing;q.textContent='';if(on&&(++n%2===0)){q.textContent='Pip: '+PIPT[(n>>1)%PIPT.length];const pb=co.querySelector('.pbud');if(pb){pb.classList.remove(...PIPG);void pb.getBoundingClientRect();pb.classList.add(['g-take','g-tip','g-bow'][(n>>1)%3])}}}catch(e){}}}}
