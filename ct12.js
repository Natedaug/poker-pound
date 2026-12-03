/* ===== v12: bankroll front and centre ===== */
{const st=document.createElement('style');st.textContent=`
#acct .ai>span.bk{font-size:26px;opacity:1;color:var(--gold);font-weight:800;line-height:1.05;letter-spacing:.01em;margin-top:2px}
#acct .ai>span.bk small{display:block;font-size:10px;letter-spacing:.14em;opacity:.7;color:var(--cream);font-weight:700}
#acct{border:1px solid #e3b23c44;background:linear-gradient(90deg,#0008,#1b3b2f66)}
#zbk{position:fixed;top:calc(64px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:6;display:none;align-items:center;justify-content:center;gap:8px;line-height:1;background:#000c;border:1.5px solid var(--gold);border-radius:18px;padding:7px 18px;min-height:36px;color:var(--gold);font-weight:800;font-size:19px;box-shadow:0 4px 14px #0008;pointer-events:none;white-space:nowrap}
#zbk .tx{display:flex;align-items:center;gap:8px;line-height:1}#zbk small{font-size:9px;letter-spacing:.14em;color:var(--cream);opacity:.7;line-height:1;display:block}
#zbk .dl{position:absolute;left:50%;top:100%;transform:translateX(-50%);font-size:15px;animation:zdl 1.6s ease-out forwards}
@keyframes zdl{0%{opacity:0;margin-top:0}15%{opacity:1}100%{opacity:0;margin-top:26px}}
.big #zbk{font-size:23px}
#twhint{top:calc(110px + env(safe-area-inset-top,0px))!important}
#twchip,#twban{top:calc(134px + env(safe-area-inset-top,0px))!important}
#rkchip{top:calc(134px + env(safe-area-inset-top,0px))!important}
#zchips{top:calc(134px + env(safe-area-inset-top,0px))!important;right:12px!important}
#twchip{left:12px!important}
#acct{margin-bottom:6px}`;document.head.append(st)}
{const _d=drawAcct;drawAcct=function(){_d.apply(this,arguments);const s=document.querySelector('#acct .ai>span');if(s&&ACC){s.classList.add('bk');s.innerHTML='<small>BANKROLL</small>'+money(ACC.bankroll)+(ACC.anon?'<small style="text-transform:none;letter-spacing:0">temporary account</small>':'')}zBk()}}
let zbkLast=null;
function zBk(){let e=$('zbk');if(!e){e=document.createElement('div');e.id='zbk';document.body.append(e)}
 const show=!!ACC&&TW.open&&!MP&&$('twpanel').style.display!=='flex'&&!(document.getElementById('zgov')&&$('zgov').style.display==='flex');e.style.display=show?'flex':'none';if(!ACC)return;
 const v=(+ACC.bankroll||0),pend=(typeof Z==='function'&&ctQ().z&&ctQ().z.pend)||0,tot=v+pend;
 if(zbkLast!==null&&tot!==zbkLast){const d=tot-zbkLast,s=document.createElement('span');s.className='dl';s.style.color=d>0?'#7be39a':'#ff8a92';s.textContent=(d>0?'+':'−')+money(Math.abs(d));e.append(s);setTimeout(()=>s.remove(),1700)}
 zbkLast=tot;const t='<small>BANKROLL</small>'+money(tot);const n=e.querySelector('.tx');if(!n){e.insertAdjacentHTML('afterbegin','<span class="tx"></span>')}e.querySelector('.tx').innerHTML=t}
setInterval(()=>{try{zBk()}catch(e){}},900);
