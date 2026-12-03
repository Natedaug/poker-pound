"""pct123 (round 28, menudesk): returning player never sees the new-guest state; table paints complete on its first frame; fluid desktop menu.
Runs after pct122 and before the late split (pct112); every anchor must occur exactly once. Script-relative paths only.
 1. IDENTITY: `pp_snap` (last-known account card + progress) is written (debounced) while signed in and read synchronously at start when a Supabase session key exists (`pending`).
    While pending: loadProg() uses the snapshot, drawAcct() draws the same card markup from it (no Guest card, no 'Player Lv' row), saves are held, createTable waits for the account.
    No snapshot yet (first load after this update): a skeleton (same markup, shimmer) and masked cards instead of any wrong identity. The cloud answer updates in place (no innerHTML rewrite when unchanged).
 2. Hero label (Play now / Play your first hand / Quick Seat) is set synchronously by drawHero from the same PROG, no timer flips.
"""
import os,re
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
# ---------- 0. menu CSS (td/menu.css) is injected by the script itself, before the menu first paints (no late stylesheet, no shift)
def mini(c):
    c=re.sub(r'/\*.*?\*/','',c,flags=re.S);c=re.sub(r'\s+',' ',c);c=re.sub(r'\s*([{};,>])\s*',r'\1',c);return c.replace(';}','}')
MCSS=mini(open(os.path.join(R,'td','menu.css'),encoding='utf-8').read())
assert '`' not in MCSS and '\\' not in MCSS
# ---------- 1. identity
sub("function loadProg(){let p=null;\n if(ACC&&ACC.progress&&typeof ACC.progress==='object')p=ACC.progress;\n else if(!ACC){try{p=JSON.parse(localStorage.getItem('pp_prog')||'null')}catch(e){}}",
"""{const s=document.createElement('style');s.id='mdcss';s.textContent=`__MCSS__`;document.head.appendChild(s)}
/* last-known account (round 28): a signed-in player's card and progress paint from this on the very first frame; the cloud answer then updates in place */
let SNAP=null,PEND=0,PENDR=null;const PENDP=new Promise(r=>{PENDR=r});
try{if(Object.keys(localStorage).some(k=>/^sb-.+-auth-token$/.test(k))){PEND=1;const s=JSON.parse(localStorage.getItem('pp_snap')||'null');if(s&&s.v===1&&s.u&&s.p&&typeof s.p==='object')SNAP=s;if(!SNAP)document.documentElement.classList.add('pp-pend')}}catch(e){}
function pendEnd(){if(!PEND)return 0;PEND=0;SNAP=null;PENDR();document.documentElement.classList.remove('pp-pend');return 1}
let snapT=0;function snapNow(){snapT=0;try{if(ACC&&ACC.username&&!PEND)localStorage.setItem('pp_snap',JSON.stringify({v:1,u:ACC.username,av:ACC.avatar,col:ACC.color,b:ACC.bankroll,an:ACC.anon?1:0,p:PROG}))}catch(e){}}
function snapSave(){if(!snapT)snapT=setTimeout(snapNow,1200)}
addEventListener('pagehide',()=>{if(snapT){clearTimeout(snapT);snapNow()}});
function loadProg(){let p=null;
 if(ACC&&ACC.progress&&typeof ACC.progress==='object')p=ACC.progress;
 else if(!ACC&&PEND&&SNAP)p=SNAP.p;
 else if(!ACC){try{p=JSON.parse(localStorage.getItem('pp_prog')||'null')}catch(e){}}""")
# saves are held while the account is unknown (the snapshot is not the guest save)
sub("function saveProg(force){\n if(!ACC){try{localStorage.setItem('pp_prog',JSON.stringify(PROG))}catch(e){}return}",
    "function saveProg(force){\n if(!ACC){if(PEND)return;try{localStorage.setItem('pp_prog',JSON.stringify(PROG))}catch(e){}return}\n snapSave();")
# loadAcct: every exit ends the pending state
sub(" if(!u){ACC=null;drawAcct();return}"," if(!u){ACC=null;pendEnd()&&loadProg();drawAcct();return}")
sub(" if(r.error||!r.data){ACC=null;drawAcct();return}"," if(r.error||!r.data){ACC=null;pendEnd()&&loadProg();drawAcct();return}")
sub(" if(!ACC)loadProg();drawAcct();try{window.PPCS&&PPCS()}catch(e){}if(ACC&&!dailyTried)"," pendEnd();if(!ACC)loadProg();drawAcct();try{drawHero();window.ppTick&&ppTick()}catch(e){}try{window.PPCS&&PPCS()}catch(e){}if(PROF_Q&&ACC){PROF_Q=0;openProfile()}if(ACC&&!dailyTried)")
sub("let ACC=null,handStart=0,hsG=-1,recG=-1;","let ACC=null,handStart=0,hsG=-1,recG=-1,PROF_Q=0;")
# drawAcct: one card markup for snapshot / skeleton / account; rewritten only when it changes
i=t.index("function drawAcct(){");j=t.index("async function quickStart(){")
t=t[:i]+"""function drawAcct(){
 const a=$('acct');updName();if(!sb){a.style.display='none';return}
 a.style.display='flex';
 const A=ACC||(PEND&&(SNAP?{username:SNAP.u,avatar:SNAP.av,color:SNAP.col,bankroll:SNAP.b,anon:!!SNAP.an}:{sk:1}));
 if(A){const k=A.sk?'sk':[A.username,A.avatar,A.color,A.bankroll,A.anon,lvl(),!!ACC,shopEq().frame].join('|');
  if(a._k!==k){a._k=k;
   a.innerHTML=A.sk?'<div class="av pks"></div><div class="ai"><div class="nl"><b class="pks">Natedaug</b><span class="lvb pks">Lv 1</span></div><span class="bk pks"><small>CHIPS</small>33,185</span></div><button id="bprof" class="pks">Profile</button>'
    :'<div class="av" style="background:'+esc(A.color)+';'+frameCss(shopEq().frame)+'">'+esc(A.avatar)+'</div><div class="ai"><div class="nl"><b>'+esc(A.username)+'</b><span class="lvb">Lv '+lvl()+'</span></div><span class="bk"><small>CHIPS</small>'+chipN(A.bankroll)+(A.anon?'<small style="text-transform:none;letter-spacing:0">temporary account</small>':'')+'</span></div><button id="bprof">Profile</button>';
   $('bprof').onclick=()=>{if(ACC)openProfile();else{PROF_Q=1;toast('Loading your profile\\u2026')}}}
  if(ACC)snapSave();return}
 a._k='';try{localStorage.removeItem('pp_snap')}catch(e){}
 a.innerHTML='<div class="ai"><b>Guest</b><span>Save your stats and your progress</span></div><button id="bquick">Quick start</button><button id="bsign" class="alt">Sign in</button>';
 $('bquick').onclick=quickStart;$('bsign').onclick=()=>{$('aerr').textContent='';$('au').style.display='flex'}}
"""+t[j:]
sub("function updName(){drawClone();drawHotdCard();const r=$('namerow');if(!r)return;r.style.display=ACC?'none':'flex';$('nlv').textContent='Lv '+lvl();$('navatar').textContent='🙂';if(ACC&&sb)drawAcctLv()}",
    "function updName(){drawClone();drawHotdCard();const r=$('namerow');if(!r)return;r.style.display=(ACC||PEND)?'none':'flex';$('nlv').textContent='Lv '+lvl();$('navatar').textContent='🙂';if((ACC||PEND)&&sb)drawAcctLv()}")
sub("function ppName(){return(ACC&&ACC.username)||","function ppName(){return(ACC&&ACC.username)||(PEND&&SNAP&&SNAP.u)||")
# initMenu: no supabase library -> the old guest behaviour; a skeleton never outlives 10 s
sub(" $('jrow').style.display=sb?'flex':'none';loadProg();drawList();drawAcct();if(why)$('err').textContent=why;",
    " if(!sb)pendEnd();$('jrow').style.display=sb?'flex':'none';loadProg();drawList();drawAcct();try{drawHero();window.ppTick&&ppTick()}catch(e){}if(why)$('err').textContent=why;\n if(PEND&&!SNAP)setTimeout(()=>{if(pendEnd()){loadProg();drawAcct();try{drawHero();drawHomeProg()}catch(e){}}},10000);")
# the unlock flags / day-one menu pieces are built before the menu first paints (not after the first 300 ms or 1.5 s timer), and the hero text is final where it is drawn
sub("syncFlags();\nsetTimeout(tick,300);","syncFlags();window.ppTick=tick;\nsetTimeout(tick,300);")
sub("sm.textContent='Next: stage '+(cp+1)+' · '+c.n+(c.boss?' vs '+c.boss:'')+' ('+g+'). Or a random game to earn XP.';\n  const go=document.createElement('button');go.textContent='▶ Continue campaign';go.onclick=()=>{if(!MP)startCamp(cp)};row.append(go,rnd)}\n else{sm.textContent='Campaign cleared. Jump into a random game and keep earning XP.';row.append(rnd)}",
    "sm.textContent='Six seats with friendly bots. Pick a random game, or take your Next up.';\n  const go=document.createElement('button');go.textContent='▶ Continue campaign';go.style.display='none';go.onclick=()=>{if(!MP)startCamp(cp)};row.append(go,rnd)}\n else{sm.textContent='Campaign cleared. Jump into a random game and keep earning XP.';row.append(rnd)}")
# cards that the late chunks insert (Next up, Lilly, Mini Games ...) are tidied in the same task they are built (no 1.5 s wait with the long list on screen)
sub("h.after(n);n.after(p);draw();return true}","h.after(n);n.after(p);draw();try{window.ppTick&&ppTick()}catch(e){}return true}")
# the menu cards under the account/progress/hero block stay out of the paint (visibility:hidden cannot shift anything visible) until the late chunks have built and ordered their cards; 4.5 s cap
sub(" if(!sb)pendEnd();$('jrow')"," {const H=document.documentElement;if(window.PPL&&(!PPL.done||!PPL.lean&&!PPL.all)){H.classList.add('pp-hold');const t0=Date.now(),iv=setInterval(()=>{try{window.ppTick&&ppTick()}catch(e){}const h=$('hero'),d=$('d1town'),ready=(PPL.lean?PPL.done:PPL.all)&&(PPL.lean||$('nextup'))&&h&&d&&h.nextElementSibling===d;if(ready||Date.now()-t0>4500){clearInterval(iv);H.classList.remove('pp-hold')}},100)}}\n if(!sb)pendEnd();$('jrow')")
# the weekly row repaints itself every second and reset its class, un-hiding the collapsed 'Next up' row for a moment each time (a visible jump of 76 px): keep the class
sub("b.className=d>=t?'dn':'';b.innerHTML='';","b.className=(d>=t?'dn':'')+(b.classList.contains('nx2')?' nx2':'');b.innerHTML='';")
# zBk (chips pill in town) reads TW, which only exists once the town chunk is in: drawAcct runs before that now (snapshot paint) and used to throw 'TW is not defined' inside loadAcct, skipping the rest of the account setup
sub("function zBk(){let e=$('zbk');","function zBk(){if(typeof TW==='undefined')return;let e=$('zbk');")
# TABLE OPENS EMPTY (creator's recording): hideMenu() hid the menu and THEN read TW.open; before the world chunk is in, TW does not exist, the ReferenceError aborted start() before newHand() and left an empty felt. The menu now goes away last, after the table has been dealt and rendered underneath, and never on an error.
sub("const hideMenu=()=>{$('menu').style.display='none';if(TW.open)hideTown()};","const hideMenu=()=>{if(typeof TW!=='undefined'&&TW.open)hideTown();$('menu').style.display='none'};")
sub(" const start=()=>{MP.started=true;hideMenu();newHand()};"," const start=()=>{MP.started=true;try{newHand()}catch(e){MP.started=false;throw e}hideMenu()};")
# tap feedback while the table connects (the realtime channel can take a second): the tapped hero button shows its busy state at once
sub("const heroTable=async(game)=>{if(MP)return;await createTable(game,6,0);","const heroTable=async(game)=>{if(MP)return;const ab=document.activeElement,bz=ab&&ab.tagName==='BUTTON'&&ab.closest('#hero')?ab:null;try{bz&&window.PPF&&PPF.busy(bz,1);await createTable(game,6,0)}finally{bz&&window.PPF&&PPF.busy(bz,0)}")
# lighter: the 600 ms housekeeping tick (relabel every button, hero label) ran forever, also behind an open table; it now runs every 2.4 s while the menu is hidden and not at all in a background tab
sub(" setInterval(tick,600);setTimeout(tick,200);"," {let tk=0;setInterval(()=>{if(document.hidden)return;const m=document.getElementById('menu');if(m&&m.style.display==='none'&&++tk%4)return;tick()},600)}setTimeout(tick,200);")
# the 'CHIPS' layout of the account card is now written by drawAcct itself (same markup for snapshot, skeleton and account), so the old post-processor only acts on a card that lacks it
sub("drawAcct=function(){_d.apply(this,arguments);const s=document.querySelector('#acct .ai>span');if(s&&ACC){s.classList.add('bk');","drawAcct=function(){_d.apply(this,arguments);const s=document.querySelector('#acct .ai>span');if(s&&ACC&&!s.classList.contains('bk')){s.classList.add('bk');")
# a table cannot be opened as a guest while the account is still loading (max 6 s)
sub("async function createTable(game,size,stk){\n ","async function createTable(game,size,stk){\n if(PEND)await Promise.race([PENDP,new Promise(r=>setTimeout(r,6000))]);\n ")
# the empty table screen is not painted while the page boots (the menu is the first screen): class on <html>, dropped by initMenu as the menu goes up
sub('<html lang="en"><head>','<html lang="en" class="pp-boot"><head>')
sub('</style><link rel="preload" href="td.css','html.pp-boot #app{visibility:hidden}</style><link rel="preload" href="td.css')
sub("async function initMenu(){\n $('menu').style.display='flex';","async function initMenu(){\n $('menu').style.display='flex';document.documentElement.classList.remove('pp-boot');")
# ---------- 2. hero label set where the hero is drawn (no 600 ms timer flips)
sub("if(!ret){sm.textContent='Six seats with friendly bots. Friends can join any time.';pb.style.display='';pb.textContent='Play';pb.onclick=()=>heroTable('holdem');return}\n pb.style.display='none';",
    "{const hb=h.querySelector('b');if(hb)hb.textContent=ret?'Play now':'Play your first hand';h.classList.toggle('pux-new',!ret)}\n if(!ret){sm.textContent='Six seats with friendly bots. Friends can join any time.';pb.style.display='';pb.textContent='♠ Quick Seat';pb.onclick=()=>heroTable('holdem');return}\n pb.style.display='none';")
t=t.replace('__MCSS__',MCSS)
open(F,'w',encoding='utf-8').write(t)
print('pct123 ok')
