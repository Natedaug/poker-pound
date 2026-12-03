/* ===== v34: "Play now" ramps returning players into the campaign, or a random game for XP ===== */
{const st=document.createElement('style');st.textContent=`#hero .hrow{display:flex;gap:8px}#hero .hrow button{flex:1}#hero button.ghost{background:#ffffff14!important;color:var(--cream)!important;box-shadow:none!important;border:1px solid #ffffff2a}`;document.head.append(st)}
const heroTable=async(game)=>{if(MP)return;await createTable(game,6,0);if(MP&&MP.isHost){for(let i=0;i<3;i++)MP.q.push({k:'bot'});setTimeout(()=>{try{if(MP&&MP.idle&&over)newHand()}catch(e){}},300)}};
const randGame=()=>{const k=Object.keys(GAMES).filter(g=>!GAMES[g].pl||(PROG.hands||0)>=30);return Math.random()<.4?'holdem':k[Math.random()*k.length|0]};
let heroSig='';
function drawHero(){const h=$('hero'),pb=$('heroplay');if(!h||!pb)return;
 const hands=PROG.hands||0,cp=PROG.camp||0,T=CAMP.length,ret=hands>=5||cp>0,sig=[ret,cp,T].join();if(sig===heroSig)return;heroSig=sig;
 const sm=h.querySelector('small');let row=h.querySelector('.hrow');if(row)row.remove();
 if(!ret){sm.textContent='Six seats with friendly bots. Friends can join any time.';pb.style.display='';pb.textContent='Play';pb.onclick=()=>heroTable('holdem');return}
 pb.style.display='none';row=document.createElement('div');row.className='hrow';
 const rnd=document.createElement('button');rnd.textContent='🎲 Random game';rnd.className=cp>=T?'':'ghost';rnd.onclick=()=>heroTable(randGame());
 if(cp<T){const c=CAMP[cp],g=GAMES[c.g]?GAMES[c.g].n:c.g;sm.textContent='Next: stage '+(cp+1)+' · '+c.n+(c.boss?' vs '+c.boss:'')+' ('+g+'). Or a random game to earn XP.';
  const go=document.createElement('button');go.textContent='▶ Continue campaign';go.onclick=()=>{if(!MP)startCamp(cp)};row.append(go,rnd)}
 else{sm.textContent='Campaign cleared. Jump into a random game and keep earning XP.';row.append(rnd)}
 h.append(row)}
setTimeout(()=>{try{drawHero()}catch(e){}},700);
setInterval(()=>{try{const m=$('menu');if(m&&getComputedStyle(m).display!=='none')drawHero()}catch(e){}},2500);
