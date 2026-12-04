"""pct125 (round 30, menuorg). Runs after pct124, before the late split (pct112). Every anchor must occur exactly once.
 1. LEAVE asks first (Stay is the default; Esc / Back / tap outside = Stay); gear moves to the right-hand header group.
 2. Lilly leaves the menu (cameo, card, discovery tile, unlock toast); Settings row is 'Town animals'. Town keeps her.
 3. ONE Arcade card in the menu (Mini Games + Arcade merged; the separate Arcade row is hidden by CSS).
 4. Campaign sync: the menu Campaign card shows chapter, next goal, town chips and Skeet's Run and can Continue in Town; the Town tab lists the campaign and links back.
 5. Tap your own seat -> your profile (flat table).
Layout of the menu itself (order, joined Play card) is CSS in td/menu.css; table spacing and the Leave dialog CSS in td/table.css."""
import os,re
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
# 1. leave
sub("$('tbback').onclick=()=>exitTable();","$('tbback').onclick=()=>askLeave();")
sub("$('leave').onclick=()=>exitTable();","$('leave').onclick=()=>askLeave();")
sub("()=>{try{exitTable()}catch(x){}}],\n  ['au'","()=>{try{askLeave()}catch(x){}}],\n  ['au'")
sub("  ['phx','#phx',","  ['lvq','#lvq',e=>e.classList.contains('on'),()=>{const b=Q('#lvstay');b&&b.click()}],\n  ['phx','#phx',")
sub("setTimeout(()=>{if(isOpen(id)){const e=Q(r[1]);","setTimeout(()=>{if(isOpen(id)&&id!=='tbl'){const e=Q(r[1]);")
sub("popClosing.add(top);closeTop();setTimeout(()=>{popClosing.delete(top)","if(top==='tbl'){try{history.pushState({ux:'tbl'},'');depth++}catch(e){}closeTop();return}popClosing.add(top);closeTop();setTimeout(()=>{popClosing.delete(top)")
sub("/* ---------- XP, achievements, campaign, bot table talk, daily bonus ---------- */","""/* r30: Leave asks first. Stay is the default (focus, Esc, Back, tap outside). */
function askLeave(){
 if(window.__lv)return;
 let o=document.getElementById('lvq');
 if(!o){o=document.createElement('div');o.id='lvq';o.setAttribute('role','alertdialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','lvt');
  o.innerHTML='<div class="lvb"><b id="lvt">Leave table?</b><p id="lvp"></p><div class="lvr"><button id="lvstay" type="button">Stay</button><button id="lvgo" type="button">Leave</button></div></div>';
  document.body.appendChild(o);
  o.onclick=e=>{if(e.target===o)$('lvstay').click()};
  $('lvstay').onclick=()=>o.classList.remove('on');
  $('lvgo').onclick=()=>{o.classList.remove('on');exitTable()}}
 let live=false,tour=false;
 try{const me=P[ME];live=!over&&!SPEC&&!!me&&!me.empty&&!me.fold&&!me.out&&!!me.hand&&me.hand.length>0;tour=!!(MP&&MP.tour&&MP.tour.go&&!MP.tour.done)}catch(e){}
 $('lvp').textContent=tour?'You will leave the tournament.':live?'You will fold this hand.':'Your chips stay with you.';
 o.classList.add('on');setTimeout(()=>{try{$('lvstay').focus()}catch(e){}},0)}
/* r30: tap your own seat -> your profile */
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('#seats .seat.m');if(!s||s.classList.contains('empty'))return;if(typeof MP==='undefined'||!MP||SPEC)return;const b=$('btro');if(b)b.click()});

/* ---------- XP, achievements, campaign, bot table talk, daily bonus ---------- */""")
sub("e.target.closest('#tbtn,#mset,#tbback'))return;e.preventDefault()","e.target.closest('#tbtn,#mset,#tbback,#lvq'))return;e.preventDefault()")
# gear to the right-hand group
sub('<button id="tbtn">⚙</button><button id="tbtown"','<button id="tbtown"')
sub('<button id="chatb">💬</button></div></header>','<button id="chatb">💬</button><button id="tbtn">⚙</button></div></header>')
# 2. Lilly out of the menu
sub("const menuOn=()=>{try{const m=document.getElementById('menu');return !!m&&getComputedStyle(m).display!=='none'&&!(typeof TW3","const menuOn=()=>{return false;try{const m=document.getElementById('menu');return !!m&&getComputedStyle(m).display!=='none'&&!(typeof TW3")
sub("const mk=()=>{if(document.getElementById('lillycard'))return true;","const mk=()=>{return true;if(document.getElementById('lillycard'))return true;")
t,n=re.subn(r",\n  \['lilly','🐶','Lilly & friends'.*?\]\];","];",t,count=1,flags=re.S);assert n==1,'disco lilly tile'
sub(",lilly:'Lilly',games:'Mini Games'}",",games:'Arcade'}")
sub("'🐶 Lilly & town animals: '","'🐶 Town animals: '")
# 3. one Arcade card
sub('<b class="h">🎮 Mini Games</b><small class="s">Quick games, no walking needed. Wins earn XP only.</small>','<b class="h">🎮 Arcade</b><small class="s">Quick games, no walking needed. Wins earn XP, wagers are chips.</small>')
sub('<div><b>Arcade</b><small>Darts, shell game, high striker and more. Wager or practice free.</small></div>','<div><b>More arcade games</b><small>Darts, shell game, high striker and more. Wager or practice free.</small></div>')
# 4. campaign sync
sub("function drawCamp(){const lb=$('learnb')","""/* r30: Campaign <-> Town sync. One state (PROG.camp, PROG.story.world, PROG.story.skeet); the menu Campaign card and the Town tab both read it. */
let ccsB=0;
function ccSync(){const c=$('campcard');if(!c)return;let d=$('ccsync');
 if(document.body.classList.contains('ps-poker')){if(d)d.remove();return}
 const S=(PROG&&PROG.story)||{},W=S.world||{},K=S.skeet||{},TN=[['town','Poker Town'],['bay','Neon Bay'],['port','Port Meridian'],['fair','Carnival Row'],['sov','Sovereign City']];
 if(!d){d=document.createElement('div');d.id='ccsync';const b=c.querySelector('.cc-b');b?b.before(d):c.append(d)}
 let g='';try{g=(window.ppGoal&&ppGoal().label)||''}catch(e){}
 const ch=S.chapter||(window.ST&&ST.get&&(ST.get().chapter))||1;
 const h='<div class="cs-l">Story chapter '+ch+(g?' · Next: '+esc(g):'')+'</div><div class="cs-c">'+TN.map(x=>'<i class="'+(W[x[0]]==='rot'?'r':'a')+'">'+x[1]+' '+(W[x[0]]==='rot'?'rotting':'alive')+'</i>').join('')+((K.n|0)>0?'<i>Skeet’s Run '+(K.n|0)+'/4</i>':'')+'</div><button id="ccgo" type="button">🏘 Continue in Town</button>';
 if(d._h!==h){d._h=h;d.innerHTML=h;$('ccgo').onclick=()=>{try{if(MP)return;openTown();const q=gdGoal();if(q&&q.sc&&q.sc!=='town')twScene(q.sc)}catch(e){}}}
 if(!ccsB&&window.PPL){ccsB=1;PPL.ready(()=>{try{ST.sub(()=>ccSync())}catch(e){}ccSync()})}}
{const _d=drawCampHero;drawCampHero=function(){const r=_d.apply(this,arguments);try{ccSync()}catch(e){}return r}}
function drawCamp(){const lb=$('learnb')""")
sub("tl.innerHTML='';const h=document.createElement('div');h.className='sec';h.textContent='TOWNS';tl.append(h);","""tl.innerHTML='';{const T=CAMP.length,n=Math.min(PROG.camp|0,T),r=document.createElement('div');r.className='twl-r';r.innerHTML='<span class="e">🏕️</span><div><b>Campaign · stage '+Math.min(n+1,T)+' of '+T+'</b><small>'+(n>=T?'All stages cleared':'Next: '+esc(CAMP[n].n))+'</small></div>';const b=document.createElement('button');b.textContent='Open';b.onclick=()=>{menuTab('play');setTimeout(()=>{const c=$('campcard');c&&c.scrollIntoView&&c.scrollIntoView({block:'start'})},60)};r.append(b);tl.append(r)}
 const h=document.createElement('div');h.className='sec';h.textContent='TOWNS';tl.append(h);""")
sub("function showWelcome(){if(SEEN.welcome||MP)return;$('welcome').style.display='flex'}","function showWelcome(){return;if(SEEN.welcome||MP)return;$('welcome').style.display='flex'}")  # one mode: no first-run sheet in front of the menu (the menu has Quick Seat and a 'New to poker?' row)
sub(" row('Quick table',\"Texas Hold'em · 6 seats · empty\",'Start',()=>createTable('holdem',6,0),'dflt');\n","")   # Quick Seat on the Play card is the one quick button; the Friends list only lists other people's tables
sub("""{const b=document.createElement('button');b.id='d1frb';b.type='button';
  const paint=()=>{b.textContent=(document.body.classList.contains('d1fr-open')?'▾ ':'▸ ')+'Friends and private tables'};paint();
  b.onclick=()=>{document.body.classList.toggle('d1fr-open');paint()};live.before(b);
  for(let e=live;e;e=e.nextElementSibling){e.classList.add('d1fr');if(e===err)break}}""","""{const card=document.createElement('section');card.id='frcard';const b=document.createElement('div');b.id='d1frb';b.textContent='👥 Friends and private tables';
  live.before(card);card.append(b);
  for(let e=live,n;e;e=n){n=e.nextElementSibling;card.append(e);if(e===err)break}}""")   # one open card, not a drop-down
sub("function fmt(e){try{return String(e&&(e.stack||e.message||e.reason||e)).slice(0,500)}catch(x){return '?'}}","function fmt(e){try{return String(e&&((e.name&&e.message?e.name+': '+e.message+'\\n':'')+(e.stack||e.message||e.reason||e))).slice(0,600)}catch(x){return '?'}}")   # Safari stacks carry no message: put it in the report
# 6. ONE mode. 'Poker only' and 'Poker + Town' are gone: the menu you play from is the one menu; Town is a place you can visit.
sub("const mode=()=>{const l=J('pp_style','');if(l==='poker'||l==='full')return l;try{const s=PF().style;if(s==='poker'||s==='full')return s}catch(e){}return ''};","const mode=()=>'full';")
t,n=re.subn(r"g===null\?localStorage\.getItem\('pp_style'\)!=='poker':g!=='0'","g===null?false:g!=='0'",t);assert n>=1,('gl3 default',n)
open(F,'w',encoding='utf-8').write(t);print('pct125 ok')
