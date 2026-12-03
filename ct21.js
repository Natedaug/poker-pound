/* ===== v21: comeback stake when broke + session recap ===== */
{const st=document.createElement('style');st.textContent=`
.cmcard{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(20px + env(safe-area-inset-bottom,0px));width:min(92vw,380px);z-index:40;background:#0b1a16;border:1.5px solid #e3b23c99;border-radius:18px;padding:16px;box-shadow:0 14px 40px #000b;display:none;flex-direction:column;gap:10px;text-align:left;color:var(--cream)}
.cmcard .t{font-size:17px;font-weight:800}.cmcard .m{font-size:14.5px;line-height:1.45;opacity:.92}.cmcard .r{display:flex;gap:8px}.cmcard .r button{flex:1;padding:11px 8px;font-size:14px}.cmcard .g{background:#ffffff1f;color:var(--cream)}
.cmcard .k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cmcard .k div{background:#0007;border-radius:10px;padding:8px 4px;text-align:center}.cmcard .k b{display:block;font-size:17px;color:var(--gold)}.cmcard .k span{font-size:10.5px;opacity:.7;letter-spacing:.06em;text-transform:uppercase}`;document.head.append(st)}
const cmCard=(()=>{const d=document.createElement('div');d.className='cmcard';d.id='cmcard';document.body.append(d);return d})();
let cmCardT=0;function cmShowCard(html,ms){cmCard.innerHTML=html;cmCard.style.display='flex';clearTimeout(cmCardT);if(ms)cmCardT=setTimeout(()=>{cmCard.style.display='none'},ms)}
const cmHide=()=>{cmCard.style.display='none'};
/* ---- broke? Gramps stakes you ---- */
let cmBrokeShown=0;
function cmBrokeCheck(){if(!ACC||MP||cmCard.style.display==='flex')return;
 const total=(+ACC.bankroll||0)+(+ACC.table_stack||0);if(total>=1000){cmBrokeShown=0;return}if(cmBrokeShown)return;
 if(document.querySelector('#twpanel')&&$('twpanel').style.display==='flex')return;
 cmBrokeShown=1;const ready=!ACC.last_topup||Date.now()-new Date(ACC.last_topup)>864e5,left=ready?0:Math.ceil((864e5-(Date.now()-new Date(ACC.last_topup)))/36e5);
 if(ready)cmShowCard('<div class="t">🧓 Gramps slides you a stake</div><div class="m">“Everybody goes broke once, kid. Here’s <b>$5,000</b>. Pay me back by winning.”</div><div class="r"><button class="g" id="cmno">Not now</button><button id="cmyes">Take the stake</button></div>');
 else cmShowCard('<div class="t">🧓 Gramps is tapped out today</div><div class="m">You’re low on chips. His next stake is in about <b>'+left+'h</b>. Meanwhile the <b>Daily Run</b>, the arcade and the bar tables can all build you back up.</div><div class="r"><button class="g" id="cmno">Got it</button></div>');
 $('cmno').onclick=cmHide;const y=$('cmyes');if(y)y.onclick=async()=>{y.disabled=true;try{ACC.bankroll=await rpc('claim_topup');ACC.last_topup=new Date().toISOString();drawAcct();cmShowCard('<div class="t">🤝 Deal</div><div class="m">$5,000 in your pocket. Take it slow, pick your spots.</div>',3500)}catch(e){cmShowCard('<div class="t">🧓 Not today</div><div class="m">Gramps has already helped you today. Try again tomorrow.</div><div class="r"><button class="g" id="cmno2">OK</button></div>');$('cmno2').onclick=cmHide}}}
setInterval(()=>{try{cmBrokeCheck()}catch(e){}},2500);
/* ---- session recap: leaving a table reloads the page, so stash it and show it on the other side ---- */
let cmBase=null;
const cmWorth=()=>{try{const me=P[ME];return ACC&&MP&&!MP.tour&&me&&!me.empty?(+ACC.bankroll||0)+(+me.chips||0):null}catch(e){return null}};
setInterval(()=>{try{if(MP&&!cmBase&&PROG)cmBase={h:PROG.hands||0,w:PROG.wins||0,xp:PROG.xp||0,b:cmWorth()};else if(MP&&cmBase&&cmBase.b==null)cmBase.b=cmWorth()}catch(e){}},1500);
{const _e=exitTable;exitTable=function(){try{if(cmBase&&!SPEC){const h=(PROG.hands||0)-cmBase.h;if(h>=3){const w=cmWorth();sessionStorage.setItem('pp_recap',JSON.stringify({h,w:(PROG.wins||0)-cmBase.w,xp:(PROG.xp||0)-cmBase.xp,net:(w!=null&&cmBase.b!=null)?w-cmBase.b:null}))}}}catch(e){}return _e.apply(this,arguments)}}
function cmRecap(){let r;try{r=JSON.parse(sessionStorage.getItem('pp_recap')||'null');sessionStorage.removeItem('pp_recap')}catch(e){}if(!r)return;
 const L=lvl(),nx=L*L*100-(PROG.xp||0),net=r.net==null?'':(r.net>=0?'+':'\u2212')+'$'+Math.abs(r.net).toLocaleString('en-US');
 const line=r.net==null?'Nice session.':r.net>0?'You walked away ahead. 👏':r.net<0?'Rough one. Shake it off, the next hand is fresh.':'Broke even. Clean.';
 cmShowCard('<div class="t">Session recap</div><div class="k"><div><b>'+r.h+'</b><span>Hands</span></div><div><b>'+r.w+'</b><span>Won</span></div><div><b>'+(net||'+'+r.xp+' XP')+'</b><span>'+(net?'Net':'Earned')+'</span></div></div><div class="m">'+line+' <span style="opacity:.75">'+nx+' XP to level '+(L+1)+'.</span></div><div class="r"><button class="g" id="cmrk">Close</button></div>',12000);$('cmrk').onclick=cmHide}
setTimeout(()=>{try{cmRecap()}catch(e){}},2500);
