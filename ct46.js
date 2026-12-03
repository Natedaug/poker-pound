/* ---------- v46: Pop, Pip's long-suffering buddy and straight man ---------- */
const popSvg=(cls)=>'<svg class="pbud pop '+(cls||'')+'" viewBox="0 0 64 74" aria-hidden="true"><g class="bd">'
 +'<ellipse cx="22" cy="68" rx="7" ry="3.6" fill="#2b2118"/><ellipse cx="42" cy="68" rx="7" ry="3.6" fill="#2b2118"/>'
 +'<ellipse cx="6" cy="46" rx="4.6" ry="3.2" fill="#fff7e6" stroke="#cfc0a0" stroke-width="1" transform="rotate(25 6 46)"/><g class="ar"><ellipse cx="58" cy="46" rx="4.6" ry="3.2" fill="#fff7e6" stroke="#cfc0a0" stroke-width="1" transform="rotate(-25 58 46)"/></g>'
 +'<rect x="9" y="20" width="46" height="47" rx="11" fill="#fff7e6" stroke="#cfc0a0" stroke-width="1.4"/><rect x="11.5" y="22.5" width="41" height="42" rx="9" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/>'
 +'<g class="peye"><g class="pg"><circle cx="23.5" cy="38" r="5" fill="#1b1b2b"/><circle cx="40.5" cy="38" r="5" fill="#1b1b2b"/><circle cx="25" cy="36.4" r="1.5" fill="#fff"/><circle cx="42" cy="36.4" r="1.5" fill="#fff"/></g></g>'
 +'<g class="brw"><path d="M17 30.5 L29 33" stroke="#3a2a1c" stroke-width="2.2" stroke-linecap="round"/><path d="M47 30.5 L35 33" stroke="#3a2a1c" stroke-width="2.2" stroke-linecap="round"/></g>'
 +'<path d="M16 49 q8 -7 16 -2 q8 -5 16 2 q-6 4.4 -16 1.4 q-10 3 -16 -1.4z" fill="#4a2f1a" stroke="#2b1a0e" stroke-width="1"/>'
 +'<path class="mo" d="M27 56 Q32 58.4 37 56" fill="none" stroke="#3a2a1c" stroke-width="1.6" stroke-linecap="round"/>'
 +'<g class="hat"><ellipse cx="32" cy="20.5" rx="19" ry="3.4" fill="#2b2b36" stroke="#14141c" stroke-width="1"/><path d="M19.5 20 q0-15 12.5-15 q12.5 0 12.5 15z" fill="#34343f" stroke="#14141c" stroke-width="1"/><rect x="19.6" y="14.4" width="24.8" height="3.4" fill="#d7263d"/></g>'
 +'</g></svg>';
const POPQ={
 'Hi, I’m Pip!':'And I’m Pop. I’m here to keep him out of trouble. Good luck to us both.',
 'Play now':'Please ignore him. Yes, it’s a real game. No, there are no cheetahs.',
 'The Campaign':'He fell on purpose. He does that. We keep a doctor on speed dial.',
 'So many games':'Stars? Those are the ceiling lights, Pip.',
 'Weekly Showdown':'It is free. First time he’s been right about a price.',
 'Collection':'The bow tie is from a cereal box. We don’t talk about it.',
 'Poker Town':'Population: you, Pip, me, and one pigeon with opinions.',
 'Tap to walk':'The excuse is the strategy. Please don’t copy him.',
 'Every door is a game':'The crowd is a phone. Be nice.',
 'Say hello':'He doesn’t owe me chips. I owe HIM chips. Don’t tell him.',
 'The world map':'Roads lead to adventure. Please wear shoes.',
 'You’ve got this!':'Thanks for coming. Pip, put the hat down. PIP. THE HAT.'};
const POPT=['Don’t encourage him.','Just play the hand, kid.','I’ve seen worse. Barely.','He’s not wrong. He’s never wrong. Only loud.'];
function popWah(){try{if(typeof SND!=='undefined'&&!SND)return;const a=pipAC();if(!a)return;if(a.state==='suspended')a.resume();const t=a.currentTime,g=a.createGain();g.gain.value=.07;g.connect(a.destination);[[233,0,.24],[220,.26,.24],[208,.52,.26],[185,.8,.55]].forEach(n=>{const o=a.createOscillator(),e=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(n[0],t+n[1]);if(n[1]>.7)o.frequency.linearRampToValueAtTime(150,t+n[1]+.5);e.gain.setValueAtTime(.9,t+n[1]);e.gain.exponentialRampToValueAtTime(.001,t+n[1]+n[2]);const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=900;o.connect(f);f.connect(e);e.connect(g);o.start(t+n[1]);o.stop(t+n[1]+n[2]+.02)})}catch(e){}}
{const st=document.createElement('style');st.textContent=`
.pbud.pop{width:100%}
.pbud.pop .peye{transform-origin:32px 38px;animation:pipblink 5.3s infinite}
.pbud.pop .brw{transform-origin:32px 32px}
.pbud.pop.pr-roll .pg{animation:poproll 1.3s ease-in-out}.pbud.pop.pr-roll .brw{animation:popbrw 1.3s ease-in-out}
.pbud.pop.pr-slap .bd{animation:popslap .5s ease-out 2}
@keyframes poproll{0%{transform:translate(0,0)}25%{transform:translate(0,-3px)}50%{transform:translate(3px,0)}75%{transform:translate(0,3px)}100%{transform:translate(0,0)}}
@keyframes popbrw{50%{transform:translateY(-3px)}}
@keyframes popslap{0%,100%{transform:none}50%{transform:translateX(-5px) rotate(-6deg)}}
#gt .popw{position:absolute;right:10px;top:-24px;width:64px;filter:drop-shadow(0 4px 6px #0008);pointer-events:none;transform:scale(0) translateY(20px);opacity:0;transform-origin:50% 100%}
#gt .popw.in{animation:popin .55s cubic-bezier(.2,1.7,.4,1) forwards}#gt .popw.out{animation:popout .25s ease-in forwards}
@keyframes popin{from{transform:scale(0) translateY(20px);opacity:0}to{transform:none;opacity:1}}
@keyframes popout{to{transform:scale(0) translateY(20px);opacity:0}}
#gt .gtq.pq2{margin-top:6px;border-radius:12px 12px 3px 12px;border-color:#9fc4ff66;color:#d9e8ff;background:#9fc4ff12}#gt .gtq.pq2 b{color:#9fc4ff}
#gt .rim{right:auto;left:50%;margin-left:-40px}
#gt .gtc.mid .popw,#gt .gtc.top .popw,#gt .gtc.bot .popw{top:-24px}
#welcome .pduo{display:flex;align-items:flex-end;justify-content:center;gap:2px;margin:0 auto -4px}#welcome .pduo .pipbig{margin:0;width:104px}#welcome .pduo .popbig{width:88px;filter:drop-shadow(0 6px 10px #000a)}
#welcome .pipjoke2{font-style:italic;font-size:13px;color:#d9e8ff;max-width:300px;margin:0 auto}
#coach .popc{position:absolute;right:10px;top:-16px;width:46px;filter:drop-shadow(0 3px 5px #0008);pointer-events:none;display:none}#coach.hasPop .popc{display:block;animation:popin .45s cubic-bezier(.2,1.7,.4,1)}
#coach .pq.pp{color:#d9e8ff}
@media(prefers-reduced-motion:reduce){#gt .popw.in{animation:none;opacity:1;transform:none}.pbud.pop *{animation:none!important}}`;document.head.append(st)}
/* tour card */
{const c=document.querySelector('#gt .gtc');if(c){const w=document.createElement('div');w.className='popw';w.innerHTML=popSvg();c.prepend(w);const q=document.createElement('div');q.className='gtq pq2';q.id='gtq2';$('gtq').after(q)}
 const _g=gtShow;gtShow=async function(i,d){const r=await _g.apply(this,arguments);try{const s=GTS[GT.i],w=document.querySelector('#gt .popw'),q2=$('gtq2'),pop=w&&w.querySelector('.pbud');if(!s||!w||!q2)return r;const tok=GT.tok;
   q2.classList.remove('on');q2.style.display='none';if(w.classList.contains('in')){w.classList.remove('in');w.classList.add('out')}
   const line=POPQ[s.t];if(!line)return r;
   setTimeout(()=>{if(GT.tok!==tok||!GT.on)return;w.classList.remove('out');void w.offsetWidth;w.classList.add('in');pop&&pop.classList.remove('pr-roll','pr-slap');void(pop&&pop.getBoundingClientRect());
     setTimeout(()=>{if(GT.tok!==tok||!GT.on)return;q2.style.display='';q2.innerHTML='<b>POP:</b>'+line.replace(/</g,'&lt;');q2.classList.add('on');try{duoChirp('o')}catch(e){}pop&&pop.classList.add(GT.i%3===1?'pr-slap':'pr-roll');
       const pb=document.querySelector('#gt .pipw .pbud');if(pb&&(GT.i%3===1||s.fin)){pb.classList.remove('g-tip','g-fall','g-take','g-spit','g-juggle','g-bow');void pb.getBoundingClientRect();pb.classList.add(s.fin?'g-bow':'g-take')}
       if(!(typeof SND!=='undefined'&&!SND)&&GT.i%2===0)popWah()},520)},2500)}catch(e){}return r}}
/* welcome screen: the duo */
{const ch=document.querySelector('#welcome .wch'),pb=ch&&ch.querySelector('.pipbig');if(pb){const d=document.createElement('div');d.className='pduo';pb.before(d);d.append(pb);const p=document.createElement('div');p.className='popbig';p.innerHTML=popSvg();d.append(p);const j=ch.querySelector('.pipjoke');if(j){const k=document.createElement('div');k.className='pipjoke2';k.textContent='“And I’m Pop. I’m the responsible one.”';j.after(k)}}}
/* tutorial hints: Pop chimes in now and then */
{const co=$('coach');if(co){const d=document.createElement('div');d.className='popc';d.innerHTML=popSvg();co.prepend(d);let n=0;const _n=nextTip;nextTip=function(){_n.apply(this,arguments);try{const q=$('cq');co.classList.remove('hasPop');if(q){q.classList.remove('pp');if(/^Pip:/.test(q.textContent)&&(++n%2===0)){q.textContent='Pop: '+POPT[(n>>1)%POPT.length];q.classList.add('pp');co.classList.add('hasPop')}}}catch(e){}}}}
