/* ---------- v73: Lilly Fluff, a scruffy terrier mutt who rushes in at random, barks about what is nearby, and slinks off when petted ---------- */
{const LF={off:()=>{try{return localStorage.getItem('pp_lilly')==='0'}catch(e){return false}}};
 const GEN=['a squirrel!','a deer!','someone walking a dog!','a pigeon!','a cat on a fence!','a bunny!','the mail carrier!','a tennis ball!'],
 SC={town:['a squirrel up the oak!','a deer by the park!','someone walking a dog!'],port:['a seagull with a chip!','a dockside cat!','a dog walking a sailor!'],fair:['a runaway balloon!','a cotton candy thief!','a pony ride!'],bay:['a raccoon in the rain!','a wet cat!','a fish on the pier!'],shack:['a gator!','a heron!','a possum!'],sov:['a very fancy poodle!','a peacock!','a gold-plated squirrel!']};
 const st=document.createElement('style');st.textContent=
 '#lilly{position:fixed;left:0;top:58%;width:96px;height:78px;z-index:8500;display:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transform:translateX(-120px)}'+
 '#lilly.on{display:block}#lilly svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 6px 4px #0007)}#lilly .tail{transform-origin:12px 40px;animation:lfw .22s ease-in-out infinite alternate}'+
 '#lilly .bd{animation:lfb .32s ease-in-out infinite}#lilly.pet .bd{animation:none;transform:translateY(8px)}'+
 '@keyframes lfw{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}@keyframes lfb{50%{transform:translateY(-5px)}}'+
 '#lillyb{position:fixed;z-index:8501;max-width:210px;background:#fff7e1;color:#2a1a0a;border:2px solid #e3b23c;border-radius:16px;padding:8px 12px;font-weight:800;font-size:14px;line-height:1.25;display:none;pointer-events:none;box-shadow:0 8px 18px #0006}'+
 '#lillyb.on{display:block;animation:lfp .25s ease-out}@keyframes lfp{from{transform:scale(.6);opacity:0}}'+
 '.lfh{position:fixed;z-index:8502;font-size:22px;pointer-events:none;animation:lfh 1.1s ease-out forwards}@keyframes lfh{to{transform:translateY(-60px);opacity:0}}';
 document.head.appendChild(st);
 const dog='<svg viewBox="0 0 96 78"><g class="bd"><path class="tail" d="M14 40 Q-2 26 6 14 Q10 24 20 34Z" fill="#c9a66b"/><ellipse cx="42" cy="46" rx="28" ry="17" fill="#d8b77c"/><path d="M20 44 q-4 6 0 10 q6 -2 6 -8Z M32 58 q-2 5 2 7 q4-2 3-7Z M52 58 q-2 5 2 7 q4-2 3-7Z M62 52 q2 8 8 6 q1 -6 -3 -8Z" fill="#f4ead2"/><ellipse cx="54" cy="55" rx="10" ry="4" fill="#f4ead2" opacity=".0"/><circle cx="70" cy="30" r="17" fill="#e4c48d"/><path d="M56 16 q-12 -2 -12 14 q8 4 14 -4Z" fill="#8a5a2a"/><path d="M84 17 q12 0 10 15 q-8 3 -13 -4Z" fill="#8a5a2a"/><path d="M60 14 l-3 -9 l7 5 l4 -8 l5 8 l7 -5 l-2 10Z" fill="#cfa86a"/><ellipse cx="82" cy="37" rx="11" ry="8" fill="#f4ead2"/><circle cx="92" cy="34" r="3.2" fill="#1a1210"/><circle cx="72" cy="27" r="3" fill="#1a1210"/><circle cx="73" cy="26" r="1" fill="#fff"/><circle cx="62" cy="28" r="2.6" fill="#1a1210"/><path d="M80 44 q4 3 8 0" stroke="#1a1210" stroke-width="1.6" fill="none"/><path d="M82 44 q1 7 5 4" fill="#e86a7a"/><path d="M66 42 l-6 6 l8 -2 l2 6 l3 -6Z" fill="#cfa86a"/></g></svg>';
 const el=document.createElement('div');el.id='lilly';el.innerHTML=dog;document.body.append(el);
 const bub=document.createElement('div');bub.id='lillyb';document.body.append(bub);
 let busy=0,tm=0;const W=()=>innerWidth,H=()=>innerHeight;
 const bark=()=>{try{if(typeof tone!=='function')return;tone(420,.09,'sawtooth',.16,0,-220);tone(380,.1,'square',.1,.04,-200);tone(460,.09,'sawtooth',.14,.18,-240);tone(400,.1,'square',.09,.22,-200)}catch(e){}};
 const place=(x)=>{el.style.transform='translateX('+x+'px)';const r=el.getBoundingClientRect();bub.style.left=Math.max(8,Math.min(W()-218,x+10))+'px';bub.style.top=(r.top-52)+'px'};
 const where=()=>{try{return (typeof TW!=='undefined'&&TW.open&&TW.sc)||'town'}catch(e){return 'town'}};
 const say=t=>{bub.textContent='🐾 Woof! '+t;bub.classList.add('on')};
 const leave=(slink)=>{if(!busy)return;busy=0;clearTimeout(tm);bub.classList.remove('on');el.classList.remove('pet');el.style.transition='transform '+(slink?1.6:.8)+'s ease-in';place(-130);setTimeout(()=>{el.classList.remove('on');el.style.transition='';sched()},1700)};
 const DK='pp_lilly_d',day=()=>new Date().toISOString().slice(0,10),cnt=()=>{try{const [d,n]=(localStorage.getItem(DK)||'').split(':');return d===day()?+n||0:0}catch(e){return 0}},bump=()=>{try{localStorage.setItem(DK,day()+':'+(cnt()+1))}catch(e){}};
 /* round 15: in the 3D town Lilly is a real roaming animal; this 2D cameo only visits the main menu (Poker Only has no town), honours the Settings toggle and the Pip & Pop guidance level */
 const menuOn=()=>{try{const m=document.getElementById('menu');return !!m&&getComputedStyle(m).display!=='none'&&!(typeof TW3!=='undefined'&&TW3.on)}catch(e){return false}},gOff=()=>{try{return window.PPGUIDE&&PPGUIDE.get()==='off'}catch(e){return false}};
 const visit=()=>{if(cnt()>=3)return sched(30*60e3);if(busy||LF.off()||document.hidden||gOff()||!menuOn())return sched(8e3);
  const w=document.getElementById('welcome');if(w&&getComputedStyle(w).display!=='none')return sched(10e3);
  busy=1;bump();const fromL=Math.random()<.5,top=Math.round(H()*(.5+Math.random()*.12));el.style.top=top+'px';el.classList.remove('pet');el.style.transition='none';el.classList.add('on');
  /* mirror the dog when she comes from the right */
  el.querySelector('svg').style.transform=fromL?'':'scaleX(-1)';place(fromL?-130:W()+40);void el.offsetWidth;
  const tx=fromL?14:W()-110;el.style.transition='transform .7s cubic-bezier(.2,.8,.3,1)';place(tx);
  const lst=(SC[where()]||[]).concat(GEN);setTimeout(()=>{bark();say(lst[Math.floor(Math.random()*lst.length)]);try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}},650);
  setTimeout(()=>{if(busy)bark()},2600);tm=setTimeout(()=>leave(0),9000)};
 el.addEventListener('click',e=>{e.stopPropagation();if(!busy||el.classList.contains('pet'))return;el.classList.add('pet');clearTimeout(tm);bub.textContent='🐾 *happy wiggles*';bub.classList.add('on');
  try{tone(700,.08,'sine',.1,0,300);tone(900,.1,'sine',.08,.08,200)}catch(x){}
  const r=el.getBoundingClientRect();for(let i=0;i<4;i++){const h=document.createElement('div');h.className='lfh';h.textContent=['💛','🐾','💖','✨'][i];h.style.left=(r.left+20+i*16)+'px';h.style.top=(r.top-6)+'px';h.style.animationDelay=i*.1+'s';document.body.append(h);setTimeout(()=>h.remove(),1500)}
  try{if(window.lillyPet)window.lillyPet('lilly');else{const p=PROG.lilly=Object.assign({pets:0,day:'',n:0},PROG.lilly||{}),d=new Date().toISOString().slice(0,10);p.pets++;if(p.day!==d){p.day=d;p.n=0}if(p.n<3){p.n++;addXp(5);toast('🐶 Lilly Fluff loves you. +5 XP')}saveProg()}}catch(x){}
  setTimeout(()=>{bub.textContent='🐾 ...';leave(1)},1200)});
 function sched(ms){clearTimeout(LF.t);LF.t=setTimeout(visit,ms||(3*60e3+Math.random()*5*60e3))}
 sched(30e3+Math.random()*60e3);addEventListener('resize',()=>{if(!busy)place(-130)});
 window.lillyVisit=()=>{if(!busy)visit()};window.lillyVisitsToday=cnt}
