/* ---------- v107 (round 15): town animals. Lilly Fluff the terrier (every town), Simone the Neon Bay stray cat, the Port Meridian gulls and the Sovereign City pigeons.
   The 3D lab (actors/dog.js) draws and animates them and sends {t:'pet', id, peek?}; this block owns the state, PROG.pets[id] = {lvl, pets, tot, day, n}, and answers {t:'petstate', id, lvl, pets, n, cap, xp, up, capped, mood}.
   Friendship counts only the first `cap` pets each day (so it is earned by coming back, not by tapping); extra pets are just happy. Rewards are XP and cosmetics only, never bankroll:
   a few XP per capped pet, level ups give Lilly/Simone a collar, bandana or tag (worn in the lab) and a small wardrobe item or XP. Also: Settings "Lilly & town animals" (Roam/Off, flag pp_lilly), and the menu card (works in Poker Only: no town needed). ---------- */
{const PET={lilly:{n:'Lilly',xp:5,cap:3,steps:[3,9,18],ic:'🐶'},simone:{n:'Simone',xp:4,cap:2,steps:[4,12,26],ic:'🐱'},gulls:{n:'the Port gulls',xp:3,cap:2,steps:[3,8,16],ic:'🕊️'},pigeons:{n:'the Sovereign pigeons',xp:3,cap:2,steps:[3,8,16],ic:'🕊️'}},
 LV=['New friend','Good friend','Best buddy','Lifelong pal'],REW={lilly:{3:'neck:kerchief',4:'head:newsboy'},simone:{3:'neck:wool',4:'head:beanie'}},
 day=()=>new Date().toISOString().slice(0,10),
 st=id=>{const P=PROG.pets=PROG.pets||{};const s=P[id]=Object.assign({lvl:1,pets:0,tot:0,day:'',n:0},P[id]||{});if(s.day!==day()){s.day=day();s.n=0}return s},
 lvlFor=(id,p)=>1+PET[id].steps.filter(x=>p>=x).length,
 mood=()=>{try{const S=PROG.story||{};return S.ending==='A'?'warm':S.ending==='B'?'quiet':(S.deals&&S.deals.length)?'tense':'calm'}catch(e){return 'calm'}},
 view=(id,o)=>{const s=st(id),P=PET[id];return Object.assign({t:'petstate',id,lvl:s.lvl,pets:s.pets,n:s.n,cap:P.cap,mood:mood()},o||{})},
 give=key=>{try{const k=key.split(':');PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];if(typeof cxGet==='function'&&!cxGet(k[0],k[1]))return 0;if(PROG.shop.own.indexOf(key)>=0)return 0;PROG.shop.own.push(key);return typeof cxGet==='function'?cxGet(k[0],k[1]).n:key}catch(e){return 0}},
 core=id=>{ /* one counted pet; returns the petstate payload */
  const P=PET[id],s=st(id);s.tot++;if(s.n>=P.cap){saveProg();return view(id,{capped:1})}
  s.n++;s.pets++;addXp(P.xp);const old=s.lvl;s.lvl=lvlFor(id,s.pets);let up=0,msg='';
  if(s.lvl>old){up=1;addXp(10);const r=REW[id]&&REW[id][s.lvl],nm=r&&give(r);setTimeout(()=>{try{toast(nm?'🎁 '+P.n+' gave you '+nm+'. Find it in your Wardrobe':'🐾 Friendship '+s.lvl+' with '+P.n+' · +10 XP')}catch(e){}},2600)}
  saveProg();return view(id,{xp:P.xp,up:up})},
 toLab=m=>{try{if(TW3&&TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage(m,'*')}catch(e){}};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='pet'||!PET[d.id])return;
  try{const r=d.peek?view(d.id):core(d.id);if(e.source)e.source.postMessage(r,'*')}catch(x){}});
 window.lillyPet=id=>{id=PET[id]?id:'lilly';let r;try{r=core(id)}catch(e){return null}toLab(r);try{paint()}catch(e){}
  if(r.xp)toast(PET[id].ic+' '+PET[id].n+' loves you. +'+r.xp+' XP');else if(r.capped)toast(PET[id].ic+' '+PET[id].n+' is happy. More pets tomorrow.');return r};
 window.lillyState=id=>view(id||'lilly');window.PETS=PET;
 /* Settings toggle (flag pp_lilly: 0 = off) */
 const on=()=>{try{return localStorage.getItem('pp_lilly')!=='0'}catch(e){return true}};
 {const b=document.createElement('button');b.id='lfb';const lab=()=>{b.textContent='🐶 Lilly & town animals: '+(on()?'Roam':'Off')};lab();
  const a=document.getElementById('pgb')||document.getElementById('ppsb')||document.getElementById('duob')||document.getElementById('tutb');if(a)a.before(b);else{try{document.body.appendChild(b);b.style.display='none'}catch(e){}}
  b.onclick=()=>{try{localStorage.setItem('pp_lilly',on()?'0':'1')}catch(e){}lab();toLab({t:'lillyset',on:on()?1:0});try{paint()}catch(e){}toast(on()?'🐶 Lilly and the town animals will roam':'🐶 Animals off in town and menu')}}
 /* menu card: Lilly's friendship and a Pet button, no town needed (shown in Poker Only too) */
 let card=null;
 const st0=document.createElement('style');st0.textContent='#lillycard{flex:0 0 auto;text-align:left;border-radius:18px;padding:12px 14px;display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#3b2a14,#1c1230 75%);border:1px solid #e3b23c66;color:#fff}#lillycard .li{font-size:34px}#lillycard .lt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#lillycard b{font-size:15px}#lillycard small{font-size:12px;opacity:.85;line-height:1.3}#lillycard .bar{height:6px;border-radius:3px;background:#ffffff22;overflow:hidden;margin-top:3px}#lillycard .bar i{display:block;height:100%;background:#e3b23c}#lillycard button{min-width:92px;min-height:48px;border-radius:14px;border:0;background:#ffd25a;color:#2a1a00;font-weight:800;font-size:15px;cursor:pointer}';document.head.appendChild(st0);
 const paint=()=>{if(!card)return;const s=st('lilly'),P=PET.lilly,nx=P.steps.find(x=>x>s.pets),pr=nx?s.pets/nx:1,others=['simone','gulls','pigeons'].filter(i=>(PROG.pets[i]||{}).pets>0).map(i=>PET[i].n.replace('the ','')+' L'+st(i).lvl);
  card.style.display=on()?'':'none';
  card.innerHTML='<span class="li">🐶</span><div class="lt"><b>Lilly Fluff · '+LV[s.lvl-1]+' (level '+s.lvl+')</b><small>'+(s.n>=P.cap?'Happy for today. Come back tomorrow.':'Pet her up to '+P.cap+' times a day for XP.')+(others.length?' Friends: '+others.join(', ')+'.':'')+'</small><div class="bar"><i style="width:'+Math.round(pr*100)+'%"></i></div></div><button type="button" id="lcpet">🐾 Pet</button>';
  card.querySelector('#lcpet').onclick=()=>{window.lillyPet('lilly')}};
 const mk=()=>{if(document.getElementById('lillycard'))return true;const a=document.getElementById('climb')||document.getElementById('tourhub');if(!a)return false;card=document.createElement('div');card.id='lillycard';a.after(card);paint();return true};
 let n=0;const iv=setInterval(()=>{if(mk()||++n>40)clearInterval(iv)},450);
 setInterval(()=>{try{if(card&&!document.hidden)paint()}catch(e){}},4000);
}
