/* ===== v26: sound and haptics ===== */
let HAP=true;try{HAP=localStorage.getItem('pp_hap')!=='0'}catch(e){}
PREFK.push('pp_hap');
const _prefA=prefApply;prefApply=function(){_prefA.apply(this,arguments);try{HAP=localStorage.getItem('pp_hap')!=='0';hapDraw()}catch(e){}};
function buzz(p){if(!HAP)return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
Object.assign(SFX,{
 flip(){noise(.05,.12);tone(320,.05,'triangle',.05,.01)},
 raise(){SFX.chip();setTimeout(()=>{tone(2100,.05,'triangle',.06);tone(2700,.07,'triangle',.05,.05)},90);tone(520,.12,'sine',.04,0,780)},
 allin(){for(let i=0;i<6;i++)tone(1800+Math.random()*900,.05,'triangle',.06,i*.045);tone(95,.3,'sine',.2,0,48)},
 lose(){tone(240,.32,'sine',.07,0,150)},
 coin(){tone(1400,.06,'square',.035);tone(1900,.11,'square',.035,.06)},
 level(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.22,'triangle',.08,i*.09))},
 tick(){tone(950,.018,'sine',.025)},
 deal2(){noise(.05,.15);noise(.05,.15,.12)}});
{const _l={};Object.keys(SFX).forEach(k=>{const f=SFX[k];if(typeof f!=='function')return;SFX[k]=function(){const t=performance.now();if(_l[k]&&t-_l[k]<70)return;_l[k]=t;return f.apply(this,arguments)}})}
/* poker actions: chips, raises, folds, checks (bots and humans alike) */
{const _a=act;act=function(i,t,to,auto){const p=P[i],c0=p?p.chips:0,cb=curBet,f0=p&&p.fold;_a.apply(this,arguments);try{if(!p)return;const me=i===ME,paid=c0-p.chips;
  if(t==='fold'&&!f0){sfx('fold');if(me)buzz(12)}
  else if(p.all&&paid>0){sfx('allin');if(me)buzz([15,25,15])}
  else if(curBet>cb){sfx('raise');if(me)buzz(14)}
  else if(paid>0){sfx('chip');if(me)buzz(8)}
  else{sfx('check');if(me)buzz(6)}}catch(e){}}}
/* hands: dealing, board cards, results (works for host, local and online guests) */
{let lg=-1,lb=0,lo=true,lpot=0;const _r=render;render=function(){_r.apply(this,arguments);try{
  if(typeof P==='undefined'||!P||!P.length)return;
  if(G!==lg){const fresh=lg!==-1&&!over;lg=G;lb=board.length;lo=over;if(fresh&&!SPEC)sfx('deal2')}
  if(board.length>lb){lb=board.length;sfx('flip')}else if(board.length<lb)lb=board.length;
  if(over&&!lo){lo=true;const me=P[ME];if(me&&!SPEC&&me.hand&&me.hand.length&&WIN&&WIN.w){const w=WIN.w.some(x=>x.i===ME);if(w){sfx('win');buzz([20,30,50])}else if(!me.fold){sfx('lose');buzz(35)}}}
  else if(!over)lo=false}catch(e){}}}
/* money in your pocket */
{let lb=null;setInterval(()=>{try{if(!ACC){lb=null;return}const b=+ACC.bankroll||0;if(lb!=null&&b>lb+9){sfx('coin');buzz(8)}lb=b}catch(e){}},600)}
{const _x=addXp;addXp=function(n){const b=lvl();_x.apply(this,arguments);if(lvl()>b){sfx('level');buzz([20,30,20,30,60])}}}
/* mini-games */
{const _z=zResult;zResult=function(id,b,stake,mult,msg){_z.apply(this,arguments);try{if(mult>1){sfx('win');buzz([20,30,50])}else if(mult<1){sfx('lose');buzz(30)}}catch(e){}}}
/* every button gets a quiet tick */
document.addEventListener('pointerdown',e=>{try{const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled||b.closest('#sl')||b.classList.contains('seatbtn'))return;if(SND&&!/^(call|fold|raise)$/.test(b.id))sfx('tick');if(!/^(call|fold|raise)$/.test(b.id))buzz(5)}catch(x){}},true);
/* separate haptics switch in Settings */
function hapDraw(){const b=$('hap');if(!b)return;b.textContent=HAP?'On':'Off';b.classList.toggle('on',HAP)}
{const row=document.querySelector('#snd').closest('.srow');if(row){row.firstElementChild.textContent='Sound';const r2=row.cloneNode(true);r2.firstElementChild.textContent='Vibration (phones)';const b=r2.querySelector('button');b.id='hap';row.after(r2);
  b.onclick=()=>{HAP=!HAP;try{localStorage.setItem('pp_hap',HAP?'1':'0')}catch(e){}hapDraw();if(HAP)buzz(30)};hapDraw()}}
{const _d=drawSettings;drawSettings=function(){_d.apply(this,arguments);hapDraw()}}
