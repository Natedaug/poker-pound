/* ---------- v102: Epic moments (game side). Cinematic beat on all-in and big-pot showdowns (vignette, slow zoom, slower card flips, rising-stakes sting),
   legendary-hand callouts (quads, straight flush), a big-pot coin celebration, a "rise" card on rank-ups and town unlocks, and set-pieces for
   arriving in a new town and finishing the Naite pilgrimage. Pure presentation: never touches poker rules, odds, payouts or timers, and never
   awards anything (XP and cosmetics already come from the existing systems).
   Setting "Epic moments": Full / Reduced (text only, no motion) / Off. Reduced is the default under prefers-reduced-motion. Table moments auto-off in
   Fast speed and in the tutorial. Every card is skippable with one tap. Lines are data (EPD below). State: PROG.epic = {arr:{town:1}, unl:{bay,sov}, pilg:1}.
   Lab hook: posts {pp3d:1,t:'epic',k:'arrive'|'pilgrim'|'rise'|'legend'|'beat',sc?} to the 3D town (ignored if unhandled). Test API: window.EPIC91. ---------- */
(()=>{
 const EPD={
  beat:['Everyone is in. Nobody breathes.','The chips go to the middle. So does the room.','Pop: Count your fingers.','Pip: Whatever happens, that was brave!'],
  legend:{7:{t:'Four of a Kind',me:['Pip: Quads! The deck is showing off.','Pop: Four of a kind. Do not get used to it, kid.'],ot:'shows Four of a Kind'},
          8:{t:'Straight Flush',me:['Pip: A straight flush! I need to sit down. I am sitting. I need to sit further down.','Pop: Forty years, and I have seen that twice. Both times I held the wrong cards.'],ot:'shows a Straight Flush'}},
  pot:['A pot that size has its own weather.','Pip: Look at that stack! Count it twice!','Pop: Big pots are loud. Win them quietly.'],
  rise:['Pip: Look how far you have come!','Pop: Higher stakes. Same cards. Same you.','Pip: The road gets wider from here.','Pop: Nice. Do not tell anyone I said that.'],
  unlock:{bay:['River Bay opens','Neon on the water as far as you can see.'],sov:['Sovereign City opens','Towers that make the sky look rented.']},
  arrive:{port:['Port Meridian','Cranes like sleeping giants over the water. Somebody built all this by hand.'],fair:['Carnival Row','A wheel the size of a small mountain, and every seat is yours.'],
          sov:['Sovereign City','Glass and light all the way up. Walk slowly. It is meant to be looked at.'],bay:['River Bay','Neon on the black water, and a long skyline to match.'],
          shack:['The Swamp','Lanterns in the dark and a lot of quiet. Listen.']},
  pilg:['The Pilgrimage','Six shrines, one long road. Naite is everywhere, and so are you now.']};
 const pick=a=>a[Math.floor(Math.random()*a.length)],NUM=n=>Math.round(n).toLocaleString('en-US');
 const RM=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
 let mode=(()=>{try{const v=localStorage.getItem('pp_epic');if(v==='full'||v==='reduced'||v==='off')return v}catch(e){}return RM()?'reduced':'full'})();
 const motion=()=>mode==='full'&&!RM();
 const tableOn=()=>mode!=='off'&&!document.hidden&&!(typeof SPDN!=='undefined'&&SPDN==='Fast')&&!(MP&&MP.tut);
 const E=()=>{const e=PROG.epic=PROG.epic||{};e.arr=e.arr||{};if(e.unl===undefined)e.unl=null;return e};
 const lab=m=>{try{TW3.fr.contentWindow.postMessage(Object.assign({pp3d:1,t:'epic'},m),'*')}catch(e){}};
 /* ---- styles ---- */
 const st=document.createElement('style');st.textContent=
  '#epw{position:fixed;z-index:99985;left:0;right:0;top:calc(58px + env(safe-area-inset-top));display:flex;justify-content:center;pointer-events:none}'+
  '#epb{pointer-events:auto;position:relative;width:min(92vw,380px);min-height:56px;box-sizing:border-box;border-radius:18px;border:1px solid #e8b53a99;background:linear-gradient(160deg,#2a1748f2,#120b22f2 78%);color:#f4ecd8;font:600 14px/1.35 system-ui,sans-serif;text-align:center;padding:10px 16px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 12px 34px #000c,inset 0 1px 0 #ffffff22;cursor:pointer;-webkit-tap-highlight-color:transparent;opacity:0;transform:translateY(-14px) scale(.94)}'+
  '#epb.in{opacity:1;transform:none;transition:opacity .3s ease,transform .5s cubic-bezier(.2,1.3,.3,1)}#epb.out{opacity:0;transform:translateY(-8px) scale(.97);transition:opacity .2s ease,transform .2s ease}'+
  '#epb:active{transform:scale(.98)}#epb .k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#e8b53a;font-weight:800}#epb b{font-size:22px;color:#f6e6b8;line-height:1.15}#epb small{font-size:13px;opacity:.9;font-weight:500}#epb em{font-size:13px;font-style:normal;color:#cfe9ff;font-weight:600}'+
  '#epb.beat{min-height:44px;flex-direction:row;gap:10px;justify-content:center;border-radius:22px;padding:6px 16px}#epb.beat b{font-size:17px}#epb.beat .k{font-size:12px}'+
  '#epb.lg{border-color:#ffe27a;box-shadow:0 0 0 1px #e8b53a55,0 16px 44px #000d,0 0 38px #e8b53a44}#epb.lg b{font-size:25px;color:#ffe27a}'+
  '#epw.rays::before{content:"";position:absolute;top:-70px;width:300px;height:300px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#e8b53a33 0 9deg,#e8b53a00 9deg 24deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);animation:epspin 9s linear infinite;pointer-events:none}'+
  '@keyframes epspin{to{transform:rotate(360deg)}}'+
  '#epv{position:fixed;inset:0;z-index:99984;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 46%,#0000 34%,#07030ecc 100%);transition:opacity .22s ease}#epv.on{opacity:1;transition:opacity .5s ease}'+
  'body.epz #table,body.epz #gl3d{scale:1.035;transition:scale 1.5s cubic-bezier(.2,.7,.2,1)}body.epzr #table,body.epzr #gl3d{transition:scale .3s ease}'+
  'body.epz .card.flip{animation-duration:.9s!important}'+
  '#epc{position:fixed;inset:0;z-index:99983;pointer-events:none;overflow:hidden}#epc i{position:absolute;left:50%;top:46%;width:14px;height:14px;margin:-7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#e8b53a 55%,#8a5d0c);box-shadow:0 0 0 1px #5a3c06;opacity:0;animation:epcoin 1.5s cubic-bezier(.2,.7,.3,1) forwards;animation-delay:var(--d,0s)}'+
  '@keyframes epcoin{0%{opacity:0;transform:translate(0,0) scale(.5)}12%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}}'+
  'body.epr #epb.in,body.epr #epb.out{transition:opacity .2s ease;transform:none}body.epr #epw::before{display:none}body.epr #epc{display:none}'+
  '@media (prefers-reduced-motion:reduce){#epb.in,#epb.out{transition:opacity .2s ease;transform:none}#epw::before,#epc{display:none}body.epz #table,body.epz #gl3d{scale:1;transition:none}body.epz .card.flip{animation-duration:inherit!important}}';
 document.head.appendChild(st);
 const sync=()=>document.body.classList.toggle('epr',!motion());sync();
 const mk=(t,id)=>{const e=document.createElement(t);if(id)e.id=id;document.body.appendChild(e);return e};
 let W=null,B=null,V=null;
 const els=()=>{if(!W){W=mk('div','epw');B=document.createElement('button');B.id='epb';B.type='button';B.setAttribute('role','status');B.setAttribute('aria-label','Dismiss');W.appendChild(B);V=mk('div','epv');B.onclick=()=>hide(true)}};
 /* ---- sounds (reuse the page's tone(); quiet, honours the Sound switch and autoplay rules) ---- */
 const audioOk=()=>{if(!SND||mode==='off')return null;if(!AC&&navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;const c=au();return c&&c.state==='running'?c:null};
 let lastS=0;
 function sting(k){try{if(!audioOk())return;const n=performance.now();if(n-lastS<500)return;lastS=n;const V0=motion()?1:.6,t=(f,d,ty,v,dl,sl)=>tone(f,d,ty,v*V0,dl,sl);
  if(k==='beat'){t(90,1.2,'triangle',.08,0,260);t(180,1.1,'sine',.05,.08,540);t(70,.14,'sine',.12,0,40);t(70,.14,'sine',.1,.42,40);t(70,.14,'sine',.12,.84,40);t(55,.6,'sine',.14,1.2,36);t(880,.5,'sine',.025,1.2)}
  else if(k==='legend'){[392,523,659,784,1047].forEach((f,i)=>{t(f,.5,'triangle',.07,i*.09);t(f*2,.4,'sine',.014,i*.09+.01)});t(65,.7,'sine',.14,.05,40);t(2093,.7,'sine',.02,.5)}
  else if(k==='rise'){[262,330,392,523,659,784,1047].forEach((f,i)=>{t(f,.45,'triangle',.06,i*.1);t(f/2,.5,'sine',.03,i*.1)});t(2093,.8,'sine',.02,.75)}
  else if(k==='arrive'){t(196,1.8,'sine',.05,0);t(294,1.6,'sine',.04,.12);t(392,1.5,'sine',.035,.24);t(1319,.9,'sine',.025,.4)}
  else if(k==='pot'){sfx('win')}}catch(e){}}
 const hap=p=>{if(motion()){try{buzz(p)}catch(e){}}};
 /* ---- banner presenter: one card at a time, higher priority preempts, low priority is dropped when busy ---- */
 let cur=null,q=[],tm=0,tm2=0;
 function show(o){if(mode==='off')return false;els();
  if(cur){if((o.pri||1)>cur.pri)hide(true,1);else{if(o.drop)return false;if(q.length<3)q.push(o);return true}}
  cur=o;B.className='';B.textContent='';
  const add=(t,c,x)=>{if(!x)return;const e=document.createElement(t);if(c)e.className=c;e.textContent=x;B.appendChild(e)};
  add('span','k',o.kick);add('b','',o.title);add('small','',o.sub);add('em','',o.line);
  void B.offsetWidth;B.classList.add('in');if(o.cls)o.cls.split(' ').forEach(c=>B.classList.add(c));
  W.classList.toggle('rays',!!o.rays&&motion());
  clearTimeout(tm);tm=setTimeout(()=>hide(false),o.ms||2600);return true}
 function hide(user,keep){if(!cur)return;clearTimeout(tm);clearTimeout(tm2);const o=cur;cur=null;if(B)B.classList.add('out');if(W)W.classList.remove('rays');
  tm2=setTimeout(()=>{if(cur)return;if(B){B.className='';B.textContent=''}const n=q.shift();if(n)show(n)},keep?0:230)}
 /* ---- cinematic beat ---- */
 let lastBeat=0,zt=0,zt2=0;
 function vignette(on){els();V.classList.toggle('on',!!on)}
 function beat(pot,allin){try{if(!tableOn())return false;const n=Date.now();if(n-lastBeat<12000)return false;lastBeat=n;
  const d=document.body.classList;sting('beat');hap([18,40,18]);lab({k:'beat'});
  if(motion()){vignette(1);clearTimeout(zt);clearTimeout(zt2);d.remove('epzr');d.add('epz');
   zt=setTimeout(()=>{vignette(0);d.remove('epz');d.add('epzr');zt2=setTimeout(()=>d.remove('epzr'),360)},1700)}
  show({k:'beat',pri:2,drop:1,ms:1900,cls:'beat',kick:allin?'All in':'Big pot',title:'Pot '+NUM(pot),line:null});return true}catch(e){return false}}
 function coins(){if(!motion())return;try{const c=document.getElementById('epc')||mk('div','epc');for(let i=0;i<14;i++){const e=document.createElement('i'),a=Math.random()*Math.PI*2,r=90+Math.random()*130;e.style.cssText='--x:'+Math.round(Math.cos(a)*r)+'px;--y:'+Math.round(Math.sin(a)*r*.7-60)+'px;--r:'+Math.round(Math.random()*540-270)+'deg;--d:'+(i*.03).toFixed(2)+'s';c.appendChild(e)}
  setTimeout(()=>{c.textContent=''},1900)}catch(e){}}
 /* ---- showdown + hand end ---- */
 {const _s=showdown;showdown=function(){let ok=false,pot=0,ai=false;try{const L=live2();pot=potOf();ai=L.length>=2&&L.some(p=>p.all);const mine=SPEC||(P[ME]&&!P[ME].fold&&!P[ME].empty);ok=mine&&L.length>=2&&(ai?pot>=6*BB:pot>=25*BB)}catch(e){}
   if(ok)beat(pot,ai);return _s.apply(this,arguments)}}
 const live2=()=>P.filter(p=>!p.fold&&!p.empty);
 {const _h=handDone;handDone=function(){const g0=doneG,h0=PROG.hands,r=_h.apply(this,arguments);try{
   if(doneG!==g0&&WIN&&tableOn()){const me=P[ME],w=WIN.w.find(x=>x.i===ME);
    const top=WIN.w.find(x=>x.r>=7&&x.s&&/Four|Straight Flush/.test(x.s));
    if(top){const mine=top.i===ME,k=top.r>=8?8:7,D=EPD.legend[k],nm=(P[top.i]||{}).n||'Someone';
     setTimeout(()=>{if(show({k:'legend',pri:4,ms:mine?3400:2400,cls:'lg',rays:mine,kick:mine?'Legendary hand':'Legendary',title:D.t,sub:mine?'':nm+' '+D.ot,line:mine?pick(D.me):null}))sting(mine?'legend':'beat');if(mine){hap([20,30,20,30,40]);lab({k:'legend'})}},Date.now()-lastBeat<3000?1900:700)}
    else if(w&&w.a>=25*BB&&w.s!=='Everyone else folded'){setTimeout(()=>{if(show({k:'pot',pri:2,ms:2400,kick:'Big pot',title:'+'+NUM(w.a),line:pick(EPD.pot)})){sting('pot');coins()}},Date.now()-lastBeat<3000?1900:600)}}}catch(e){}return r}}
 /* ---- rise: rank-ups and town unlocks ---- */
 const UN={bay:()=>JP.bay(),sov:()=>JP.sov()};
 const unl=()=>{const o={};for(const k in UN)try{o[k]=UN[k]()?1:0}catch(e){o[k]=0}return o};
 function rise(L){try{const e=E(),now=unl(),fresh=Object.keys(now).filter(k=>now[k]&&e.unl&&!e.unl[k]);e.unl=now;
  const sub=fresh.length?EPD.unlock[fresh[0]][0]+'. '+EPD.unlock[fresh[0]][1]:'',n=fresh.length?fresh[0]:null;
  if(show({k:'rise',pri:3,ms:3000,rays:1,cls:'lg',kick:fresh.length?'New town':'Rise',title:fresh.length?EPD.unlock[n][0]:'Level '+L,sub:fresh.length?EPD.unlock[n][1]:rankName(),line:pick(EPD.rise)})){sting('rise');hap([15,30,15]);lab({k:'rise',lv:L})}
  saveProg()}catch(x){}}
 {const _a=addXp;addXp=function(n){let b=0;try{b=lvl();if(E().unl===null)E().unl=unl()}catch(e){}const r=_a.apply(this,arguments);try{if(mode!=='off'&&!(MP&&MP.tut)&&lvl()>b)setTimeout(()=>rise(lvl()),350)}catch(e){}return r}}
 /* ---- town arrival ---- */
 {const _t=twScene;twScene=function(n,f){let first=false;try{const e=E();first=!!EPD.arrive[n]&&!e.arr[n]&&!(typeof ctSeen==='function'&&ctSeen(n));if(EPD.arrive[n]||n==='town')e.arr[n]=1}catch(x){}
   const r=_t.apply(this,arguments);if(first)setTimeout(()=>{try{if(TW.open&&TW.sc===n){const D=EPD.arrive[n];if(show({k:'arrive',pri:1,ms:3200,rays:0,cls:'lg',kick:'Arriving',title:D[0],sub:D[1]})){sting('arrive');lab({k:'arrive',sc:n})}}saveProg()}catch(x){}},1500);return r}}
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='pilgrim')return;setTimeout(()=>{try{const p=PROG.pilg||{},E0=E();if(mode==='off'||E0.pilg)return;if(['town','port','fair','sov','bay','shack'].every(k=>p[k])){E0.pilg=1;saveProg();show({k:'pilg',pri:4,ms:4200,rays:1,cls:'lg',kick:'Complete',title:EPD.pilg[0],sub:EPD.pilg[1]});sting('legend');hap([20,40,20]);lab({k:'pilgrim'})}}catch(x){}},1400)});
 /* ---- settings row ---- */
 const LBL={full:'Full',reduced:'Reduced',off:'Off'},NX={full:'reduced',reduced:'off',off:'full'};
 function btn(){return document.getElementById('epicb')}
 function draw(){const b=btn();if(!b)return;b.textContent=LBL[mode];b.classList.toggle('on',mode==='full');b.setAttribute('aria-label','Epic moments: '+LBL[mode])}
 function setMode(m){mode=m;try{localStorage.setItem('pp_epic',m)}catch(e){}sync();draw();if(m==='off'){hide(true);vignette(0);document.body.classList.remove('epz','epzr')}}
 function row(){if(btn())return true;const r=document.getElementById('spd')&&document.getElementById('spd').closest('.srow');if(!r)return false;
  const n=r.cloneNode(true);n.firstElementChild.textContent='Epic moments';const b=n.querySelector('button');b.id='epicb';b.className='tg';b.onclick=()=>setMode(NX[mode]);r.after(n);draw();return true}
 {let n=0;const iv=setInterval(()=>{if(row()||++n>40)clearInterval(iv)},450)}
 try{const _d=drawSettings;drawSettings=function(){const r=_d.apply(this,arguments);draw();return r}}catch(e){}
 window.EPIC91={show,hide,beat,rise,mode:()=>mode,setMode,sting,coins,data:EPD,cur:()=>cur,pending:()=>q.length};
})();
