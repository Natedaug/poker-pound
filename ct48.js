/* ---------- v48: the duo travels with you. They hop to what they are showing, chatter, and cheer when you do it ---------- */
function duoChirp(who){try{if(typeof SND!=='undefined'&&!SND)return;const a=pipAC();if(!a)return;if(a.state==='suspended')a.resume();const t=a.currentTime,g=a.createGain();g.gain.value=.045;g.connect(a.destination);const base=who==='p'?820:430,n=3+((Math.random()*3)|0);
 for(let i=0;i<n;i++){const o=a.createOscillator(),e=a.createGain(),t0=t+i*.075,f=base*(.75+Math.random()*.7);o.type=who==='p'?'triangle':'sine';o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*(Math.random()<.5?1.35:.78),t0+.06);e.gain.setValueAtTime(.9,t0);e.gain.exponentialRampToValueAtTime(.001,t0+.07);o.connect(e);e.connect(g);o.start(t0);o.stop(t0+.08)}}catch(e){}}
{const st=document.createElement('style');st.textContent=`
#gt .pipw,#gt .popw{position:absolute;right:auto;margin:0;transition:left .8s cubic-bezier(.3,1.35,.5,1),top .8s cubic-bezier(.3,1.35,.5,1);will-change:left,top}
#gt .pipw.hop>.pbud,#gt .popw.hop>.pbud{animation:pghop .75s ease-in-out}
@keyframes pghop{0%,100%{transform:none}30%{transform:translateY(-22px) scaleY(1.07)}60%{transform:translateY(-8px) scaleY(1.02)}82%{transform:translateY(0) scaleY(.9)}}
@media(prefers-reduced-motion:reduce){#gt .pipw,#gt .popw{transition:none}#gt .pipw.hop>.pbud,#gt .popw.hop>.pbud{animation:none}}`;document.head.append(st)}
const gtDuo={pp:null,qq:null};
{const gt=$('gt'),pw=gt.querySelector('.pipw'),qw=gt.querySelector('.popw');if(pw&&qw){gt.append(pw,qw)}}
function gtDuoPlace(){if(!GT.on)return;const gt=$('gt'),pw=gt.querySelector('.pipw'),qw=gt.querySelector('.popw'),card=gt.querySelector('.gtc'),h=gt.querySelector('.gth');if(!pw||!qw||!card)return;
 const cr=card.getBoundingClientRect(),W=innerWidth,H=innerHeight,Z=62,hr=h&&h.style.opacity==='1'?h.getBoundingClientRect():null;let pp=[cr.left+10,cr.top-24],qq=[cr.right-Z-12,cr.top-24];
 if(hr&&hr.width>0){const narrow=hr.width<150,mid=hr.left+hr.width/2,cl=x=>Math.max(4,Math.min(W-Z-4,x)),
   mk=y=>narrow?{pp:[cl(mid-Z-2),y],qq:[cl(mid+2),y],y}:{pp:[cl(hr.left+6),y],qq:[cl(hr.right-Z-6),y],y},
   cands=[mk(hr.top-Z+8),mk(hr.bottom-8)].filter(c=>c.y>=60&&c.y+Z<=H-72&&!(c.y+Z>cr.top+8&&c.y<cr.bottom-8));
   if(cands.length){pp=cands[0].pp;qq=cands[0].qq}}
 const mv=(el,xy,key)=>{const old=gtDuo[key];if(!old||Math.hypot(old[0]-xy[0],old[1]-xy[1])>28){el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');clearTimeout(el._h);el._h=setTimeout(()=>el.classList.remove('hop'),800)}gtDuo[key]=xy;el.style.left=xy[0]+'px';el.style.top=xy[1]+'px'};
 mv(pw,pp,'pp');mv(qw,qq,'qq')}
setInterval(()=>{if(GT.on)gtDuoPlace()},140);
/* do-it-yourself steps: the duo cheers when you do it */
{const find=t=>GTS.find(s=>s.t===t);
 const SAY=find('Say hello'),MAP=find('The world map');
 if(SAY){SAY.p='Tap the glowing person to say hi. Chatting is how the regulars open up to you, and it powers the story.';SAY.pass=1;SAY.nodim=1;
  SAY.pre=()=>{try{gtTown();const ns=TW.npcs||[],c=ns.filter(n=>!TW_POI.some(p=>n.x>p.x-.5&&n.x<p.x+p.w+.5&&n.y>p.y-.5&&n.y<p.y+p.h+.5)).sort((a,b)=>Math.hypot(a.x-TW.px,a.y-TW.py)-Math.hypot(b.x-TW.px,b.y-TW.py))[0]||ns[0];GT.npc=c}catch(e){}};
  SAY.ok=()=>{const b=TW.bub;return !!(b&&b.who&&b.who!=='me'&&b.until>(TW.clock||0))}}
 if(MAP){MAP.p='Tap the 🗺 button to open it. Roads unlock as you clear campaign stages.';MAP.pass=1;MAP.ok=()=>{const e=$('twpanel');return !!e&&getComputedStyle(e).display==='flex'};MAP.done=()=>{setTimeout(()=>{const e=$('twpanel');if(e)e.style.display='none'},1700)}}
 const _g=gtShow;gtShow=async function(i,d){clearInterval(GT.okT);const r=await _g.apply(this,arguments);try{const idx=GT.i,s=GTS[idx];setTimeout(gtDuoPlace,30);if(s&&s.ok){$('gtd').textContent='(or tap Next)';GT.okT=setInterval(()=>{if(!GT.on||GT.i!==idx){clearInterval(GT.okT);return}try{if(s.ok()){clearInterval(GT.okT);$('gtok').style.display='block';const pb=document.querySelector('#gt .pipw .pbud'),pop=document.querySelector('#gt .popw .pbud');
      if(pb){pb.classList.remove('pwave','pspk','g-tip','g-fall','g-take','g-spit','g-juggle','g-bow');void pb.getBoundingClientRect();pb.classList.add('pcheer')}if(pop){pop.classList.remove('pr-roll');pop.classList.add('pr-slap')}
      try{duoChirp('p');setTimeout(()=>duoChirp('o'),450);pipRim()}catch(e){}s.done&&s.done();setTimeout(()=>{if(GT.on&&GT.i===idx)gtGo(idx+1)},1800)}}catch(e){}},250)}}catch(e){}return r}}
