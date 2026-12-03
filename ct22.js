/* ===== v22: guided onboarding — visual intro, stacked lessons, proper send-off ===== */
{const st=document.createElement('style');st.textContent=`
#welcome .abox{gap:14px}#welcome .wsl{display:none;flex-direction:column;align-items:center;gap:12px}#welcome .wsl.on{display:flex}
.wcs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.wc{width:46px;height:64px;border-radius:7px;background:#fff;color:#111;font-weight:800;font-size:19px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:0 3px 8px #0008}.wc.r{color:#d33}.wc small{font-size:17px}.wc.b{background:#1d3b78;color:#fff0}.wc.s{width:40px;height:56px;font-size:17px}
.wh{font-size:21px;font-weight:800}.wp{font-size:15.5px;line-height:1.5;opacity:.92;max-width:320px}.wdots{display:flex;gap:7px;justify-content:center}.wdots i{width:8px;height:8px;border-radius:50%;background:#ffffff33}.wdots i.on{background:var(--gold)}
.wlad{display:flex;flex-direction:column;gap:5px;width:100%;max-width:280px}.wlad div{background:#0006;border-radius:8px;padding:7px 10px;font-size:14px;display:flex;justify-content:space-between;font-weight:600}.wlad div:nth-child(1){border:1px solid var(--gold)}.wlad span{opacity:.65;font-weight:500}
body.tutmode #cbar,body.tutmode .cbar{display:none!important}`;document.head.append(st)}
{const w=$('welcome'),box=w.querySelector('.abox');
 const card=(r,s,x)=>'<div class="wc'+(s==='♥'||s==='♦'?' r':'')+(x||'')+'">'+r+'<small>'+s+'</small></div>';
 box.innerHTML='<div class="logo">♠ POKER POUND ♠</div>'
 +'<div class="wsl on" data-i="0"><div class="wh">Welcome! 👋</div><div class="wcs">'+card('A','♠')+card('A','♥')+'</div><div class="wp">Everyone gets <b>2 private cards</b>. Only you can see yours.</div></div>'
 +'<div class="wsl" data-i="1"><div class="wh">Five shared cards</div><div class="wcs">'+card('A','♦','')+card('7','♣')+card('2','♠')+card('9','♥')+card('4','♣')+'</div><div class="wp">The table deals <b>5 cards in the middle</b> that everybody can use. Bet as they appear.</div></div>'
 +'<div class="wsl" data-i="2"><div class="wh">Best 5 cards wins</div><div class="wlad"><div>Full house <span>beats</span></div><div>Flush <span>beats</span></div><div>Straight <span>beats</span></div><div>Three of a kind <span>beats</span></div><div>Pair <span>beats high card</span></div></div><div class="wp">Use any mix of your 2 cards and the 5 shared ones.</div></div>'
 +'<div class="wsl" data-i="3"><div class="wh">Ready for a practice hand?</div><div class="wp">Three quick hands against a friendly coach. Practice chips only, <b>nothing to lose</b>. About 2 minutes.</div></div>'
 +'<div class="wdots"><i class="on"></i><i></i><i></i><i></i></div><button id="wnext">Next</button><button id="wnew" style="display:none">Teach me, let’s play</button><button id="wpro" class="alt" style="background:none;color:var(--cream);opacity:.8;font-size:14px;padding:6px">I already know poker</button>';
 let k=0;const show=n=>{k=n;box.querySelectorAll('.wsl').forEach(e=>e.classList.toggle('on',+e.dataset.i===n));box.querySelectorAll('.wdots i').forEach((e,i)=>e.classList.toggle('on',i===n));$('wnext').style.display=n<3?'block':'none';$('wnew').style.display=n===3?'block':'none'};
 $('wnext').onclick=()=>show(k+1);
 $('wnew').onclick=()=>{SEEN.welcome=1;saveSeen();HELP=true;try{localStorage.setItem('pp_help','1')}catch(e){}startTutorial()};
 $('wpro').onclick=()=>{SEEN.welcome=1;saveSeen();w.style.display='none'}}
/* stacked lessons so the first hands teach what the tips say */
{const _nd=newDeck;newDeck=function(){const d=_nd.apply(this,arguments);if(!(MP&&MP.tut))return d;const h=MP.tut.h; /* h is 0,1,2 for hands 1,2,3 */
  const S={0:[[14,0],[14,1],[13,2],[12,2],[14,2],[7,3],[2,0],[9,1],[4,3]],
           1:[[12,1],[12,0],[9,3],[8,3],[2,2],[5,0],[11,1],[3,3],[13,2]],
           2:[[7,3],[2,2],[14,1],[13,1],[13,3],[9,0],[4,2],[10,3],[3,1]]}[h];if(!S)return d;
  const want=S.map(a=>({r:a[0],s:a[1]})),key=c=>c.r+'-'+c.s,ws=new Set(want.map(key));
  return d.filter(c=>!ws.has(key(c))).concat(want.slice().reverse())}}
/* tutorial tips wait for a tap */
{const _n=nextTip;nextTip=function(){_n.apply(this,arguments);document.body.classList.toggle('tutmode',!!(MP&&MP.tut));if(MP&&MP.tut&&tipShowing)$('cok').textContent='Got it ▸'}}
/* proper send-off */
{const _t=tutEnd;tutEnd=function(){const first=MP&&MP.tut&&!MP.tut.done&&MP.tut.h>=3,r=_t.apply(this,arguments);
  if(first)setTimeout(()=>{try{$('crt').textContent='🎓 You’re ready!';
   $('crm').innerHTML='You played three hands: won with Aces, raised with Queens, and folded the worst hand. That’s poker.<br><br><b>+100 XP</b> and your first badge.<br><br>'+(ACC?'Next: sit at a Quick table against bots, or try the Campaign.':'Tip: create a free account from the main menu to save your bankroll and join the leaderboards.');
   $('clobby').textContent='Let’s play'}catch(e){}},3300);return r}}
