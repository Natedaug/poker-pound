/* ===== v14: calmer guidance, visible economy ===== */
{const st=document.createElement('style');st.textContent=`
#coach{top:calc(72px + env(safe-area-inset-top,0px));background:#0b1a16f2;border:1px solid #e3b23c99;border-radius:16px;padding:12px 16px;font-size:15.5px;line-height:1.5;box-shadow:0 10px 30px #000a;max-width:440px}
.big #coach{font-size:17.5px}
#coach .crow{margin-top:6px}#coach button{padding:6px 12px;font-size:12px;background:#ffffff1f;color:var(--cream);opacity:.85}#cok{background:#ffffff1f!important;color:var(--cream)!important}
#coach .cbar{height:2px;margin:8px -4px -4px;background:#ffffff18;border-radius:2px;overflow:hidden}#coach .cbar i{display:block;height:100%;background:var(--gold);width:100%;transform-origin:left;animation:cbar var(--cd,6s) linear forwards}
@keyframes cbar{to{transform:scaleX(0)}}
.ht .hb{display:inline-flex;align-items:center;gap:8px;background:#000a;border:1px solid #e3b23c66;border-radius:14px;padding:5px 13px;font-size:16px;font-weight:800;color:var(--gold);line-height:1;letter-spacing:0;cursor:pointer}
.ht .hb small{font-size:8px;letter-spacing:.14em;color:var(--cream);opacity:.7;display:block;line-height:1}
#twgo{background:#0a1f1ad9;color:var(--cream);border:1.5px solid var(--gold);padding:9px 18px;font-size:14px;border-radius:999px;box-shadow:0 4px 14px #0008;bottom:calc(22px + env(safe-area-inset-bottom,0px));backdrop-filter:none;transition:opacity .2s}
#twgo.mv{opacity:0;pointer-events:none}
#twchip{font-size:13.5px!important;padding:6px 12px!important;background:#0a1f1aee!important}
#twhint{font-size:13px!important}
#twpanel .ph .zbkp{margin-left:auto;margin-right:8px;font-size:13px;font-weight:800;color:var(--gold);background:#000a;border:1px solid #e3b23c66;border-radius:12px;padding:5px 10px;line-height:1}
#ctl button{padding:10px 6px}.q{padding:5px 4px!important;font-size:12px}
`;document.head.append(st)}
/* tips fade on their own after a readable time, with a thin timer bar, so nothing blocks play */
{const _n=nextTip;nextTip=function(){const was=tipShowing;_n.apply(this,arguments);if(tipShowing&&tipShowing!==was){const tp=tipShowing,ms=Math.min(12000,3200+tp.text.length*52);
  const c=$('coach');let b=c.querySelector('.cbar');if(!b){b=document.createElement('div');b.className='cbar';b.innerHTML='<i></i>';c.append(b)}b.style.setProperty('--cd',ms+'ms');const i=b.firstChild;i.style.animation='none';void i.offsetWidth;i.style.animation='';
  setTimeout(()=>{if(tipShowing===tp&&!(MP&&MP.tut))$('cok').click()},ms)}}}
$('coach').addEventListener('click',e=>{if(e.target.id!=='cskip'&&tipShowing)$('cok').click()});
$('cok').textContent='✕';
/* the interact button hides while you walk, so it never sits over the view */
{const g=$('twgo');let mvT=0;const _tf=twFrame;twFrame=function(ts){_tf(ts);const m=TW.moving||TW.tx!=null;if(m){mvT=ts;g.classList.add('mv')}else if(ts-mvT>350)g.classList.remove('mv')}}
/* bankroll visible at the table (header), in panels, and for guests */
function zHeadBk(){const ht=document.querySelector('.ht');if(!ht)return;const at=!!MP&&!TW.open;const want=at?(ACC?'b'+Math.round(ACC.bankroll||0):'g'):'t';if(ht.dataset.s===want)return;ht.dataset.s=want;
 if(!at){ht.textContent='♠ POKER POUND ♠';return}
 ht.innerHTML=ACC?'<span class="hb"><small>BANKROLL</small>'+money(ACC.bankroll)+'</span>':'<span class="hb"><small>GUEST</small>Sign in</span>';const b=ht.querySelector('.hb');if(b)b.onclick=()=>{if(!ACC){$('aerr').textContent='';$('au').style.display='flex'}}}
{const _d=drawAcct;drawAcct=function(){_d.apply(this,arguments);try{zHeadBk()}catch(e){}}}
setInterval(()=>{try{zHeadBk()}catch(e){}},700);
{const _tp=twPanel;twPanel=function(title,fill){_tp(title,fill);const ph=document.querySelector('#twpanel .ph');if(!ph)return;let z=ph.querySelector('.zbkp');if(!z){z=document.createElement('span');z.className='zbkp';ph.insertBefore(z,$('twpclose'))}z.textContent=ACC?money(ACC.bankroll):'Guest'}}
/* guests get a visible pill too */
{const _z=zBk;zBk=function(){_z();const e=$('zbk');if(!e)return;if(!ACC){const show=TW.open&&!MP&&$('twpanel').style.display!=='flex'&&!(document.getElementById('zgov')&&$('zgov').style.display==='flex');e.style.display=show?'flex':'none';e.style.pointerEvents='auto';e.innerHTML='<span class="tx"><small>GUEST</small>Sign in to bank your winnings</span>';e.onclick=()=>{$('aerr').textContent='';$('au').style.display='flex'}}else e.style.pointerEvents='none'}}
