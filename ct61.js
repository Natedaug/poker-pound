/* ---------- v71: The Climb — an American-dream ladder (satire). XP-only; Pip believes, Pop reads the fine print ---------- */
{const RUNGS=[
 {l:1,n:'Parking Lot',e:'🚗',pip:"Everyone starts somewhere! Your lot has a view of a lot!",pop:"Everyone starts somewhere. Some start with a lawyer and a trust fund. You start with a folding chair."},
 {l:3,n:'Side Hustle',e:'🧢',pip:"Three jobs means three chances!",pop:"Three jobs means zero sleep. We call this ‘grindset’ so it sounds optional."},
 {l:5,n:'Bootstrapper',e:'🥾',pip:"Pull yourself up by your bootstraps!",pop:"Fun fact: that phrase was invented as a joke about doing the impossible. Also, the boots are a subscription."},
 {l:8,n:'Small Business',e:'🏪',pip:"Be your own boss!",pop:"Your boss is now the landlord, the bank and the algorithm. Congratulations on the promotion."},
 {l:12,n:'Influencer',e:'📱',pip:"Followers are the new chips!",pop:"Followers can’t pay rent. Unless you sell them a course on getting followers."},
 {l:16,n:'Venture Darling',e:'🦄',pip:"Funded! A real unicorn!",pop:"It lost $40 on every sale. It’s ‘investing in growth’. The unicorn is a horse with a PR team."},
 {l:22,n:'Self-Made Mogul',e:'🏢',pip:"Entirely self-made!",pop:"Entirely self-made, apart from the inheritance, the roads, the public school, the bailout and the 4,000 employees."},
 {l:30,n:'Sovereign Penthouse',e:'👑',pip:"You made it to the top! Anyone can!",pop:"Anyone can. One at a time. The ladder has exactly one seat, and it just pulled the ladder up."}];
 const DAY=()=>new Date().toISOString().slice(0,10);
 const cur=()=>{let i=0;RUNGS.forEach((r,k)=>{if(lvl()>=r.l)i=k});return i};
 const st=document.createElement('style');st.textContent=
 '#climb{flex:0 0 auto;text-align:left;border-radius:20px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;background:linear-gradient(135deg,#1c3a5a,#14202e 70%);border:1px solid #6fb4ff99;box-shadow:0 12px 28px -10px #000c,inset 0 1px 0 #ffffff22;color:#fff;cursor:pointer}'+
 '#climb b{font-size:19px;color:#a9d4ff}#climb small{font-size:13px;line-height:1.4;opacity:.92}#climb .cb{height:8px;border-radius:99px;background:#ffffff22;overflow:hidden}#climb .cb i{display:block;height:100%;background:linear-gradient(90deg,#6fb4ff,#ffd25a)}'+
 '#climbov{position:fixed;inset:0;z-index:9000;background:#0b1420;display:none;overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(14px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom))}#climbov.on{display:block}'+
 '#climbov .w{max-width:520px;margin:0 auto;display:flex;flex-direction:column;gap:10px}#climbov h2{margin:0;font-size:22px;color:#a9d4ff}'+
 '#climbov .rg{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:#ffffff10;border:1px solid #ffffff22;opacity:.55}#climbov .rg.on{opacity:1;border-color:#ffd25a;background:#ffd25a1c}#climbov .rg.done{opacity:.9}#climbov .rg span{font-size:26px}#climbov .rg small{display:block;opacity:.8}'+
 '#climbov .tk{display:flex;gap:8px;align-items:flex-end}#climbov .tk svg{width:56px;height:64px;flex:0 0 auto}#climbov .tk div{flex:1;padding:10px 12px;border-radius:14px;background:#ffffff14;font-size:14px;line-height:1.4}#climbov .tk.pop{flex-direction:row-reverse}#climbov .tk.pop div{background:#3a1c1c;border:1px solid #ff8a6a55}'+
 '#climbov button{min-height:48px;border-radius:12px;font-weight:800;font-size:15px;border:0;background:linear-gradient(#ffd25a,#e0a21a);color:#2a1a00}#climbov button.x{background:#ffffff18;color:#fff;border:1px solid #ffffff33}';
 document.head.appendChild(st);
 const P=()=>{PROG.climb=Object.assign({day:'',days:0,r:0},PROG.climb||{});return PROG.climb};
 const talk=(cls,svg,t)=>'<div class="tk '+cls+'">'+svg+'<div>'+t+'</div></div>';
 const draw=()=>{const ov=$('climbov');if(!ov)return;const c=cur(),R=RUNGS[c],n=RUNGS[c+1],p=P(),can=p.day!==DAY();
  const pp=typeof pipSvg==='function'?pipSvg('pspk'):'🐥',po=typeof popSvg==='function'?popSvg('pspk'):'🦉';
  ov.innerHTML='<div class="w"><h2>📈 The Climb</h2><small>Rise from the Parking Lot to the Sovereign Penthouse. Rank comes from your XP, and XP comes from playing. No pay-to-win, no shortcuts, and a ladder with one seat at the top.</small>'+
   talk('pip',pp,R.pip)+talk('pop',po,R.pop)+
   RUNGS.map((r,i)=>'<div class="rg '+(i===c?'on':i<c?'done':'')+'"><span>'+r.e+'</span><div><b>'+r.n+'</b><small>Level '+r.l+(i<c?' · reached':i===c?' · you are here':'')+'</small></div></div>').join('')+
   '<button id="clg">'+(can?'🥾 Rise &amp; Grind: claim +'+(20+c*10)+' XP':'✔ Ground today. Come back tomorrow.')+'</button>'+
   '<small>'+(n?'Next rung: '+n.n+' at level '+n.l+'.':'You are at the top. Pop says: enjoy the view, it is very lonely and very expensive.')+' Days ground: '+p.days+'.</small><button class="x" id="clx">Close</button></div>';
  $('clx').onclick=()=>ov.classList.remove('on');
  $('clg').onclick=()=>{if(!can)return;p.day=DAY();p.days++;addXp(20+c*10);saveProg();toast('🥾 Rise & Grind +'+(20+c*10)+' XP. Pop: “Unpaid overtime builds character.”');draw()}};
 const mk=()=>{if($('climb'))return true;const a=$('tourhub')||$('hero');if(!a)return false;
  const ov=document.createElement('div');ov.id='climbov';document.body.append(ov);
  const h=document.createElement('div');h.id='climb';a.after(h);h.onclick=()=>{draw();ov.classList.add('on')};
  const paint=()=>{try{const c=cur(),R=RUNGS[c],n=RUNGS[c+1],lo=R.l,hi=n?n.l:R.l+1,f=n?Math.max(0,Math.min(1,(PROG.xp-lvlBase(lo))/(lvlBase(hi)-lvlBase(lo)))):1;
   h.innerHTML='<b>'+R.e+' The Climb: '+R.n+'</b><div class="cb"><i style="width:'+Math.round(f*100)+'%"></i></div><small>'+(n?'Next: '+n.e+' '+n.n+' (level '+n.l+')':'Top of the ladder')+' · Pip &amp; Pop have notes. Tap.</small>';
   const p=P();if(p.r<c){if(p.r||c)toast(R.e+' Promoted to '+R.n+'! Pip: “'+R.pip+'” Pop: “'+R.pop+'”');p.r=c;saveProg()}}catch(e){}};
  const push=()=>{try{const c=cur();if(typeof TW3!=='undefined'&&TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'rank',e:RUNGS[c].e,n:RUNGS[c].n,can:P().day!==DAY()},'*')}catch(e){}};setInterval(push,2000);addEventListener('message',ev=>{const d=ev.data;if(d&&d.pp3d&&d.t==='climb'){draw();ov.classList.add('on');push()}});
  paint();setInterval(paint,2500);return true};
 let n=0;const iv=setInterval(()=>{if(mk()||++n>40)clearInterval(iv)},400)}
