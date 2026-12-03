/* ---------- v88: poker + menu UX pass. One coach at a time, calmer first run, a clear primary action on the menu, bigger tap targets, aria labels, focus rings, reduced motion. Additive only. ---------- */
(()=>{
 const st=document.createElement('style');st.id='pux75';st.textContent=`
/* focus: visible for keyboard and switch users, silent for touch */
button:focus-visible,summary:focus-visible,input:focus-visible,select:focus-visible,[role=button]:focus-visible,[role=slider]:focus-visible,a:focus-visible{outline:3px solid #ffd96b!important;outline-offset:2px!important}
button:focus:not(:focus-visible){outline:none}
/* one voice at a time: modal screens and panels silence the Pip and Pop chatter, the table tutorial silences the live tips */
body.pux-modal #duo,body.pux-modal #phxn{display:none!important}
body.pux-coach #pps,body.pux-coach #phxn{display:none!important}
/* the table tutorial card shrinks to one line after it has been read, tap it to read again */
#coach.pux-min{padding-top:6px!important;padding-bottom:6px!important;cursor:pointer}
#coach.pux-min #ctext{-webkit-line-clamp:1!important;min-height:0!important;font-size:12.5px!important}
#coach.pux-min .crow,#coach.pux-min .cbar,#coach.pux-min .popc{display:none!important}
#coach.pux-min .pipc{width:34px!important;top:-8px!important}
/* action bar: balanced widths, so a dimmed button never collapses to a sliver or wraps its label */
#ctl>#fold,#ctl>#call,#ctl>#raise{flex-basis:84px;min-width:0}
#ctl button.rec{flex-grow:2.4!important}#ctl button.dim{flex-grow:1!important;font-size:14px!important;opacity:.9}
/* quick bet buttons and the slider: 44px tap targets, thicker track and thumb for one-thumb use */
#ctl .q{min-height:44px!important;font-size:14px!important;padding:8px 2px!important}
#sl{height:46px!important}#sl .in::before,#sl .in::after{height:14px!important;margin-top:-7px!important;border-radius:7px!important}
#sl i{width:34px!important;height:34px!important;margin:-17px 0 0 -17px!important}
/* header, close and settings buttons: 44px minimum */
#mset,#tbtn,#ebtn,#hbtn,#chatb,#shopclose,#pgclose,#lbclose,#hdclose,#hclose,#rclose,#pclose,#tclose,#twpclose,#btro{min-width:44px;min-height:44px}
/* table text that was too small to read */
.bet{min-width:30px;height:30px;font-size:12px}.st{font-size:11px}
#pps .pq{align-self:flex-end;min-height:32px;min-width:56px;font-size:11px;padding:4px 12px;color:#fffc}
#pps.on.ready .pq{opacity:.9}
/* keep the player's name plate off the hole cards */
.seat.m .cards{margin-bottom:8px}
/* menu */
#hero.pux-new{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold),0 8px 24px -10px var(--gold)}
#tourhub .thb{background:#b3262e!important}
#progcard .pux-sub,#menu small{opacity:.8}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}#menu #heroplay::after{display:none!important}}`;
 document.head.append(st);

 const vis=id=>{const e=document.getElementById(id);return !!(e&&e.offsetParent!==null||e&&getComputedStyle(e).position==='fixed'&&getComputedStyle(e).display!=='none')};
 /* names for icon-only buttons */
 const NAMES={mset:'Settings',tbtn:'Table settings',ebtn:'Emotes',hbtn:'Hand history',chatb:'Chat',tclose:'Close',q0:'Bet one third of the pot',q1:'Bet half the pot',q4:'Bet three quarters of the pot',q2:'Bet the pot',q3:'Go all in',twmus:'Music',twgear:'Town settings',pphb:'Pip and Pop help',cok:'Close tip',shopclose:'Close collection',pgclose:'Close profile',lbclose:'Close leaderboard',hdclose:'Close',hclose:'Close',rclose:'Close',pclose:'Close',twpclose:'Close'};
 const EMO={'😂':'Laugh','👏':'Clap','😬':'Yikes','😎':'Cool','🔥':'Fire','😭':'Cry','🤔':'Thinking','👀':'Eyes'};
 function label(){try{
  document.querySelectorAll('button').forEach(b=>{if(b.getAttribute('aria-label'))return;const t=b.textContent.trim();
   if(NAMES[b.id]){b.setAttribute('aria-label',NAMES[b.id]);return}
   if(!t&&b.title){b.setAttribute('aria-label',b.title);return}
   if(EMO[t]){b.setAttribute('aria-label','Emote: '+EMO[t]);return}
   if(t&&!/[A-Za-z0-9]/.test(t)){b.setAttribute('aria-label',/^[✕✖×]$/.test(t)?'Close':b.title||'Button')}});
  const s=document.getElementById('sl');if(s&&!s.getAttribute('role')){s.setAttribute('role','slider');s.setAttribute('aria-label','Raise amount');s.tabIndex=0}
  const hb=document.getElementById('pphb');if(hb&&!hb.getAttribute('role')&&hb.tagName!=='BUTTON'){hb.setAttribute('role','button');hb.tabIndex=0}
  const r=document.getElementById('raise'),sl=document.getElementById('sl');if(sl&&r){const m=(r.textContent.match(/\d[\d,]*/)||[''])[0];if(m)sl.setAttribute('aria-valuetext','Raise to '+m)}
 }catch(e){}}
 /* the single primary action: Play now moves to the top of the menu, with a first-hand wording for new players */
 let coachT=0,coachTxt='';
 function tick(){try{
  const modal=vis('welcome')||vis('shopclose')||vis('pgclose')||vis('lbclose')||vis('hdclose');
  document.body.classList.toggle('pux-modal',modal);
  const c=document.getElementById('coach'),on=!!(c&&getComputedStyle(c).display!=='none'&&c.offsetHeight>0);
  document.body.classList.toggle('pux-coach',on);
  if(on){const t=(document.getElementById('ctext')||{}).textContent||'';if(t!==coachTxt){coachTxt=t;coachT=Date.now();c.classList.remove('pux-min')}else if(!c.classList.contains('pux-min')&&Date.now()-coachT>6500&&!c.matches(':active'))c.classList.add('pux-min')}
  else{coachTxt='';c&&c.classList.remove('pux-min')}
  const h=document.getElementById('hero'),pc=document.getElementById('progcard');
  if(h&&pc&&pc.nextElementSibling!==h&&pc.parentNode===h.parentNode)pc.after(h);
  if(h){const hands=(typeof PROG!=='undefined'&&PROG.hands)||0,cp=(typeof PROG!=='undefined'&&PROG.camp)||0,nw=!(hands>=5||cp>0);h.classList.toggle('pux-new',nw);
   const b=h.querySelector('b');if(b){const w=nw?'Play your first hand':'Play now';if(b.textContent!==w)b.textContent=w}
   const pb=document.getElementById('heroplay');if(pb&&nw&&pb.textContent==='Play')pb.textContent='▶ Deal me in'}
  label()}catch(e){}}
 document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#coach.pux-min');if(c&&!e.target.closest('button')){c.classList.remove('pux-min');coachT=Date.now()}},true);
 setInterval(tick,600);setTimeout(tick,200);
})();
