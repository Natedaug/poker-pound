/* ---------- v101: Pound drawing. In a lean spell (4 hands in a row without a win) you may draw from the Pound: +30 XP now and +25% XP for 8 minutes, once per spell, 3 a day.
   XP and one cosmetic only, never bankroll. Drawing never costs Solidarity. The first draw after you have put in 100+ XP gives a Wool Scarf (you passed the hat first).
   State: PROG.story.draw = {sh,sw,cold,n,total,day,today,scarf}. UI: Pound card (menu) and the town Pound pill panel. Observes saveProg (called at the end of every hand). ---------- */
(()=>{
 const boot=()=>{
 const LEAN=4,TAKE=10,GIVE=30,MUL=1.25,MIN=8,MAXD=3,SCARF=100;
 const day=()=>new Date().toISOString().slice(0,10);
 const D=()=>{const S=ST.get();let d=S.draw;if(!d||typeof d!=='object')d=S.draw={};
  const z={sh:null,sw:0,cold:0,n:0,total:0,day:'',today:0,scarf:0};for(const k in z)if(d[k]===undefined||(typeof z[k]==='number'&&typeof d[k]!=='number'))d[k]=z[k];
  if(d.day!==day()){d.day=day();d.today=0}return d};
 const lean=()=>D().cold>=LEAN;
 /* why not / ok */
 function can(){const d=D(),S=ST.get();
  if(S.pound<TAKE)return{ok:false,why:S.pound<=0?'The pound is empty. Nothing to draw yet.':'The pound needs at least '+TAKE+' points to draw from.'};
  if(d.today>=MAXD)return{ok:false,why:'You have drawn '+MAXD+' times today. The pound needs a rest.'};
  if(!lean())return{ok:false,why:'Opens after '+LEAN+' hands without a win ('+Math.min(LEAN,d.cold)+'/'+LEAN+'). Keep playing.'};
  return{ok:true,why:'Lean spell. The pound is there for exactly this.'}}
 function track(){try{const d=D(),h=PROG.hands|0,w=PROG.wins|0;
  if(d.sh===null){d.sh=h;d.sw=w;return}
  const dh=h-d.sh,dw=w-d.sw;if(dh>0){if(dw>0)d.cold=0;else d.cold+=dh}else if(dw>0)d.cold=0;d.sh=h;d.sw=w;
  mirrorLean();paint()}catch(e){}}
 function draw(){const c=can();if(!c.ok){try{toast(c.why)}catch(e){}return false}
  const d=D(),S=ST.get(),put=S.given|0;
  S.pound=Math.max(0,S.pound-TAKE);d.cold=0;d.n++;d.today++;d.total+=GIVE;
  try{addXp(GIVE)}catch(e){}
  let extra='';const p=(typeof BAR!=='undefined')?BAR:null;
  if(p&&(!p.perk||Date.now()>=p.perk.until||p.perk.mul<MUL)){p.perk={n:'Pound boost',e:'🪙',mul:MUL,until:Date.now()+8*60000};extra=' · +25% XP for 8 minutes'}
  let scarf=false;if(!d.scarf&&put>=SCARF){d.scarf=1;scarf=true;try{PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];if((typeof cxGet!=='function'||cxGet('neck','wool'))&&PROG.shop.own.indexOf('neck:wool')<0)PROG.shop.own.push('neck:wool')}catch(e){}}
  try{saveProg(true)}catch(e){}
  try{ST.mirror()}catch(e){}try{ST.draw()}catch(e){}mirrorLean();paint();
  try{toast('🪙 You drew '+TAKE+' from the Pound: +'+GIVE+' XP'+extra+(scarf?' · a Wool Scarf for the cold, added to your Wardrobe':''))}catch(e){}
  return true}
 /* ---- lab pill + panel ---- */
 function mirrorLean(){try{const f=TW3&&TW3.fr;if(f&&f.contentWindow)f.contentWindow.postMessage({pp3d:1,t:'story',k:'draw',s:{lean:can().ok}},'*')}catch(e){}}
 const rules='How it works: after '+LEAN+' hands without a win you can draw '+TAKE+' points for +'+GIVE+' XP and a short XP boost. Once per lean spell, '+MAXD+' a day. XP only, never bankroll, and drawing never costs you anything with the town.';
 const ledger=()=>{const d=D(),S=ST.get();return'You have put in '+(S.given|0)+' XP and drawn '+d.total+' XP.'+(!d.scarf&&(S.given|0)<SCARF?' Put in '+SCARF+' XP and your first draw comes with a Wool Scarf.':'')};
 /* ---- menu card ---- */
 const st=document.createElement('style');st.textContent=
  '#pddraw{display:flex;flex-direction:column;gap:6px;margin-top:2px;padding-top:10px;border-top:1px dashed #e3b23c44}#pddraw b{font-size:13px;color:#ffe28a}'+
  '#pddraw button{min-height:48px;border-radius:12px;font-weight:700;font-size:14px;padding:8px 10px;border:1px solid #e3b23c;background:transparent;color:#ffe28a;transition:transform .12s,background .2s}#pddraw button:not(:disabled):active{transform:scale(.97)}'+
  '#pddraw button.rdy{background:linear-gradient(160deg,#ffe28a,#e3b23c);color:#241a05}#pddraw button:disabled{opacity:.5}#pddraw small{font-size:11.5px;opacity:.78;line-height:1.35}'+
  '@media (prefers-reduced-motion:reduce){#pddraw button{transition:none}}';
 document.head.appendChild(st);
 function mk(){const p=document.getElementById('poundcard');if(!p)return false;if(document.getElementById('pddraw'))return true;
  const w=document.createElement('div');w.id='pddraw';const h=document.createElement('b');h.textContent='Lean spell? Draw from the Pound';
  const b=document.createElement('button');b.id='pdbtn';b.type='button';b.onclick=()=>draw();
  const s=document.createElement('small');s.id='pdwhy';const r=document.createElement('small');r.textContent=rules;const l=document.createElement('small');l.id='pdled';
  w.append(h,b,s,r,l);p.append(w);paint();return true}
 function paint(){const b=document.getElementById('pdbtn');if(!b)return;const c=can();b.disabled=!c.ok;b.classList.toggle('rdy',c.ok);b.textContent=c.ok?'Draw '+TAKE+' · +'+GIVE+' XP':'Draw '+TAKE+' · not yet';
  document.getElementById('pdwhy').textContent=c.why;document.getElementById('pdled').textContent=ledger()}
 /* ---- hooks ---- */
 {const s=saveProg;saveProg=function(){const r=s.apply(this,arguments);track();return r}}
 ST.sub(()=>{try{mk();paint()}catch(e){}});
 let n=0;const iv=setInterval(()=>{if(mk()||++n>60)clearInterval(iv)},500);setInterval(()=>{try{mk();paint()}catch(e){}},4000);
 try{track()}catch(e){}
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='ready'){setTimeout(mirrorLean,300)}
  else if(d.t==='story'&&d.k==='pound'){setTimeout(()=>{try{const b=document.getElementById('twpbody');if(!b||document.getElementById('twpanel').style.display==='none')return;const c=can();
    twNote(b,'🪙 Lean spell draw',c.why+' '+rules+' '+ledger(),c.ok?'Draw '+TAKE+' · +'+GIVE+' XP':null,()=>{draw();document.getElementById('twpanel').style.display='none'})}catch(x){}},0)}});
 window.POUNDDRAW={can,draw,state:()=>Object.assign({},D()),rules:{LEAN,TAKE,GIVE,MUL,MAXD,SCARF}};
 };
 if(typeof ST!=='undefined'&&ST&&ST.sub)boot();else{let n=0;const w=setInterval(()=>{if(typeof ST!=='undefined'&&ST&&ST.sub){clearInterval(w);boot()}else if(++n>100)clearInterval(w)},100)}
})();
