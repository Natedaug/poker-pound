import sys
"""pct122 (round 27, tabledesign): design system + overlap-free table screen + calm table.
Runs after pct120 and before the late split (pct112); every anchor must occur exactly once. Script-relative paths only.
 1. CSS: td/table.css (tokens, page grid, seats, pot/board/bet rows, banner) appended last in <head>.
 2. JS: td/engine.js (TDL layout engine) placed before the table helpers; render/updSeat/updBets/updBanner/fly/say use it; fitSeats and the --ss zoom hack go.
 3. Friction: no all-in / big-call confirm, no review-this-hand prompt (flag REVIEW_PROMPT=false, no timer), no say() labels over cards, activity = 2 fixed lines.
 4. Calm table: Table helpers (Settings, default OFF): hand strength label, draw odds badge, reads/tells, table talk, Pip & Pop, tips, hand helper.
    Toasts never show over a table: they wait for the menu (sessionStorage pp_holdq, one at a time).
"""
import os,re
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
css=open(os.path.join(R,'td','ui.css'),encoding='utf-8').read()+'\n'+open(os.path.join(R,'td','table.css'),encoding='utf-8').read()
eng=open(os.path.join(R,'td','engine.js'),encoding='utf-8').read()
# ---- 1. CSS last in head
import hashlib
def mini(c):
    c=re.sub(r'/\*.*?\*/','',c,flags=re.S);c=re.sub(r'\s+',' ',c);c=re.sub(r'\s*([{};,>])\s*',r'\1',c);return c.replace(';}','}')
sys.path.insert(0,os.path.join(R,'tools'));import snap;css,_n=snap.snap_text(css);mc=mini(css);hv=hashlib.sha256(mc.encode()).hexdigest()[:8]
open(os.path.join(R,'pkg','td.css'),'w',encoding='utf-8').write(mc)
# loaded without blocking the first paint (the table screen is not on screen until a table opens); cached by the service worker at runtime
sub('</style></head>','</style><link rel="preload" href="td.css?v='+hv+'" as="style" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link rel="stylesheet" href="td.css?v='+hv+'"></noscript></head>')
# ---- 2. engine before the table helpers
sub("function say(pos,t){sfx(t==='Fold'?'fold':t==='Check'?'check':'chip');const sp=SP[pos];if(!sp)return;const e=document.createElement('div');e.className='act';e.textContent=t;e.style.left=sp[0]+'%';e.style.top=(sp[1]-(pos===0?11:8))+'%';$('bets').append(e);setTimeout(()=>e.remove(),950)}",
    eng+"\n/* the action cue lives in the seat's own status row (never floats over cards) */\nfunction say(pos,t){sfx(t==='Fold'?'fold':t==='Check'?'check':'chip');const s=$('s'+pos);if(!s||!s._st)return;s._st.dataset.a=t;clearTimeout(s._at);s._at=setTimeout(()=>{delete s._st.dataset.a},1100)}")
# ---- 3. render: positions from the engine
sub("P.forEach((p,i)=>{const pos=(i-ME+N)%N,a=Math.PI/2+pos*2*Math.PI/N;let x=50+39*Math.cos(a),y=50+36*Math.sin(a);if(pos!==0){if(y>64)y=64;if(y>54&&Math.abs(x-50)<30)x=50+(x<50?-1:1)*30}if(N>=7&&pos!==0){const q=rtPos(pos-1,N-1);x=q[0];y=q[1]}SP[pos]=[x,y]});",
    "TDL.run(N,g);{const tb=document.body.classList.contains('tdt');document.body.classList.toggle('tdt',!!MP);if(MP&&!tb){const te=document.getElementById('toast');te&&te.classList.remove('show')}}P.forEach((p,i)=>{const pos=(i-ME+N)%N,a=Math.PI/2+pos*2*Math.PI/N;let x=50+39*Math.cos(a),y=50+36*Math.sin(a);if(pos!==0){if(y>64)y=64;if(y>54&&Math.abs(x-50)<30)x=50+(x<50?-1:1)*30}if(N>=7&&pos!==0){const q=rtPos(pos-1,N-1);x=q[0];y=q[1]}SP[pos]=TDL.sp(pos,N)||[x,y]});")
sub("const s=$('s'+pos),sp=SP[pos];s.style.left=sp[0]+'%';s.style.top=sp[1]+'%';","const s=$('s'+pos),sp=SP[pos];if(!TDL.place(s,pos)){s.style.left=sp[0]+'%';s.style.top=sp[1]+'%'}")
# the render-time size zoom hack goes (sizes come from the engine)
sub("{const th=$('table').clientHeight,ss=N>=7&&th?Math.max(.7,Math.min(1,th/440)).toFixed(2):'1';if($('table')._ss!==ss){$('table')._ss=ss;$('table').style.setProperty('--ss',ss)}}","")
# fitSeats: margin nudging replaced by construction
i=t.index("function fitSeats(){if(fitQ)return;");j=t.index("window.addEventListener('resize',fitSeats);",i)
t=t[:i]+"function fitSeats(){}\nwindow.addEventListener('resize',()=>{if(fitQ)return;fitQ=1;requestAnimationFrame(()=>{fitQ=0;try{TDL.S.k='';if(typeof MP!=='undefined'&&MP&&typeof render==='function')render()}catch(e){}})});"+t[j+len("window.addEventListener('resize',fitSeats);"):]
# ---- bets
i=t.index("function updBets(N){");j=t.index("function updBoard(){",i)
t=t[:i]+"""function updBets(N){
 const L=$('bets'),pc=TDL.S.core||[50,44],pcx=pc[0]+'px',pcy=pc[1]+'px';
 P.forEach((p,i)=>{const pos=(i-ME+N)%N,sp=SP[pos],b=TDL.bet(pos);let e=BE[pos];
  if(p.bet>0&&!p.empty&&b){
   if(!e){e=BE[pos]=document.createElement('div');e.className='bt';e.style.left=(sp[0]/100*TDL.S.W)+'px';e.style.top=(sp[1]/100*TDL.S.H)+'px';e.style.opacity=0;L.append(e);void e.offsetWidth}
   if(e._a!==p.bet){e._a=p.bet;e.innerHTML='<span class="pp">'+TDL.chip(p.bet)+'<b>'+p.bet+'</b></span>'}
   const bl=b[0]+'px',bt=b[1]+'px';if(e._l!==bl){e._l=bl;e.style.left=bl}if(e._t!==bt){e._t=bt;e.style.top=bt}e.style.opacity=1}
  else if(e){delete BE[pos];e.style.left=pcx;e.style.top=pcy;e.style.opacity=0;setTimeout(()=>e.remove(),520)}})}
"""+t[j:]
# fly: chips flying to the winner
sub("function fly(x0,y0,x1,y1,amt){const e=document.createElement('div');e.className='bt';e.innerHTML=stack(amt,6);e.style.left=x0+'%';e.style.top=y0+'%';$('bets').append(e);void e.offsetWidth;\n e.style.left=x1+'%';e.style.top=y1+'%';",
    "function fly(x0,y0,x1,y1,amt){const e=document.createElement('div');e.className='bt fly';e.innerHTML='<span class=\"pp\">'+TDL.chip(amt)+'</span>';const pc=TDL.S.core;if(pc){e.style.left=pc[0]+'px';e.style.top=pc[1]+'px'}else{e.style.left=x0+'%';e.style.top=y0+'%'}$('bets').append(e);void e.offsetWidth;\n e.style.left=x1+'%';e.style.top=y1+'%';")
# banner: one winner line in the pot row
sub("b._k=k;b.innerHTML=WIN.w.slice(0,3).map(x=>(WIN.sc===x.i?'<div class=\"sc\">SCOOP!</div>':'')+'<div class=\"w\">🏆 '+(x.i===ME?'You win ':esc((P[x.i]||{n:'?'}).n)+' wins ')+x.a+'</div>'+(x.s?'<div class=\"s\">'+esc(x.s)+'</div>':'')).join('');",
    "b._k=k;b.innerHTML=WIN.w.slice(0,1).map(x=>(WIN.sc===x.i?'<div class=\"sc\">SCOOP!</div>':'')+'<div class=\"w\">🏆 '+(x.i===ME?'You win ':esc((P[x.i]||{n:'?'}).n)+' wins ')+x.a+(WIN.w.length>1?' +'+(WIN.w.length-1):'')+'</div>'+(x.s?'<div class=\"s\">'+esc(x.s)+'</div>':'')).join('');")
# pot pill + activity lines
sub("$('pot').innerHTML=stack(Math.max(0,potOf()-sw),6)+'<span>Pot '+potOf()+'</span>'}","$('pot').innerHTML='<span class=\"pp\">'+(potOf()-sw>0?TDL.chip(potOf()-sw):'')+'<b>Pot '+potOf()+'</b></span>'}")
sub("const mh=msgs.slice(-(innerHeight<=720?2:4)).map(esc).join('<br>');","const mh=msgs.slice(-2).map(x=>'<div>'+esc(x)+'</div>').join('');")
# hero hand-strength label: only with the Hand strength helper
sub("if(i===ME&&!SPEC&&!p.fold&&(board.length>=3||G_().dr)&&p.hand.length){const hk=","if(TDL.opt('str')&&i===ME&&!SPEC&&!p.fold&&(board.length>=3||G_().dr)&&p.hand.length){const hk=")
sub("if(stud&&i===ME&&!SPEC&&!p.fold&&p.hand.length>=5){const sk=key;","if(TDL.opt('str')&&stud&&i===ME&&!SPEC&&!p.fold&&p.hand.length>=5){const sk=key;")
# ---- friction: confirmations
sub("\n if(need>BB*2&&need>=me.chips*.5&&armBtn!=='call'){armBtn='call';$('call').textContent='Tap again: call '+need;clearTimeout(armTimer);armTimer=setTimeout(()=>{armBtn=null;render()},3000);return}","")
sub("\n if((v>=me.bet+me.chips||put>=me.chips*.5)&&armBtn!=='raise'){armBtn='raise';$('raise').textContent='Tap again to confirm';clearTimeout(armTimer);armTimer=setTimeout(()=>{armBtn=null;upd()},3000);return}","")
sub("try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}toast('All-in set. Tap Raise to confirm.')},600)","try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}},600)")
# review prompt: flag off, no timer, no settings row
sub("function chipEl(){","const REVIEW_PROMPT=false;\nfunction chipEl(){")
sub("function chipPaint(){const c=chipEl();","function chipPaint(){if(!REVIEW_PROMPT)return;const c=chipEl();")
sub("setInterval(()=>{try{chipPaint()}catch(e){}},500);","REVIEW_PROMPT&&setInterval(()=>{try{chipPaint()}catch(e){}},500);")
sub("r0.after(h);h.after(a1);a1.after(a2);a2.after(a3);setPaint();return true}","r0.after(h);h.after(a1);a1.after(a2);setPaint();return true}")
# ---- calm table: gates
sub("const on=()=>{try{return S().on!==0&&!!MP&&MP.isHost","const on=()=>{try{return TDL.opt('reads')&&S().on!==0&&!!MP&&MP.isHost")
sub("const calc=()=>{try{\n  const me=P[ME],g=G_();if(MP==null||over","const calc=()=>{try{\n  if(!TDL.opt('odds'))return null;const me=P[ME],g=G_();if(MP==null||over")
sub("function talkBubble(i,text){","function talkBubble(i,text){if(!TDL.opt('talk'))return;")
sub("function ppsOk(){try{return PPS.mode!=='off'","function ppsOk(){try{return TDL.opt('pips')&&PPS.mode!=='off'")
sub("function duoPlay(ctx,force){try{if(","function duoPlay(ctx,force){try{if(typeof MP!=='undefined'&&MP&&!TDL.opt('pips'))return;if(")
sub("const tableOn=()=>mode!=='off'","const tableOn=()=>TDL.opt('epic')&&mode!=='off'")
sub("function offer(m){try{if(!m||!m.k||!m.t)return;record(m);if(S().off||inTut())return;","function offer(m){try{if(!m||!m.k||!m.t)return;record(m);if(S().off||inTut()||TDL.live())return;")
sub("function showEmote(i,e){","function showEmote(i,e){if(i!==ME&&!TDL.opt('talk'))return;")
# tips: off by default (Table helpers)
sub("TIPS_ON=localStorage.getItem('pp_tips')!=='0'}catch(e){}","TIPS_ON=localStorage.getItem('pp_tips')==='1'}catch(e){}")
sub("TIPS_ON=g('pp_tips')!=='0';","TIPS_ON=g('pp_tips')==='1';")
# ---- toasts wait for the menu while a table is open
sub("function toast(t){toastQ.push(t);if(!toasting)nextToast()}",
    "function toast(t){if(TDL.live()&&!TDL.keep(t)){try{const q=JSON.parse(sessionStorage.getItem('pp_holdq')||'[]');if(q.indexOf(t)<0){q.push(t);sessionStorage.setItem('pp_holdq',JSON.stringify(q.slice(-6)))}}catch(e){}return}toastQ.push(t);if(!toasting)nextToast()}")
# ---- settings rows
rows=("<div class=\"srow\"><span>Hand helper</span><button id=\"hlp\" class=\"tg\">Off</button></div>\n"
      "<div class=\"srow\"><span>Card colors</span><div id=\"suits\"></div></div>")
sub("<div class=\"srow\"><span>Tips &amp; hints</span><button id=\"tipt\" class=\"tg\">On</button></div>\n<div class=\"srow\"><span>Hand helper</span><button id=\"hlp\" class=\"tg\">Off</button></div>\n<div class=\"srow\"><span>Card colors</span><div id=\"suits\"></div></div>",
    "<div class=\"srow\"><span>Card colors</span><div id=\"suits\"></div></div>\n<div class=\"sh\" id=\"thhead\">TABLE HELPERS (all off by default)</div>\n"
    "<div class=\"srow\"><span>Hand strength under my cards</span><button id=\"thstr\" class=\"tg\">Off</button></div>\n"
    "<div class=\"srow\"><span>Draw odds badge</span><button id=\"thodds\" class=\"tg\">Off</button></div>\n"
    "<div class=\"srow\"><span>Read the table (tells)</span><button id=\"thread\" class=\"tg\">Off</button></div>\n"
    "<div class=\"srow\"><span>Table talk and emotes</span><button id=\"thtalk\" class=\"tg\">Off</button></div>\n"
    "<div class=\"srow\"><span>Big-moment banners and effects</span><button id=\"thepic\" class=\"tg\">Off</button></div>\n"
    "<div class=\"srow\" id=\"thpipsrow\"><span>Pip &amp; Pop at the table</span><button id=\"thpips\" class=\"tg\">Off</button></div>\n"
    "<div class=\"srow\"><span>Hand helper</span><button id=\"hlp\" class=\"tg\">Off</button></div>\n"
    "<div class=\"srow\"><span>Tips &amp; hints</span><button id=\"tipt\" class=\"tg\">Off</button></div>")
# wire + restore classes + flush held toasts once the menu is up
sub("/* ---------- first-time tips, tutorial and welcome ---------- */","try{TDL.sync();TDL.wire()}catch(e){}\n{const _ds=drawSettings;drawSettings=function(){const r=_ds.apply(this,arguments);try{TDL.draw()}catch(e){}return r}}\nsetTimeout(()=>{try{if(!MP)TDL.flush()}catch(e){}},2600);\n/* ---------- first-time tips, tutorial and welcome ---------- */")
open(F,'w',encoding='utf-8').write(t)
print('pct122 ok: css %d b, engine %d b'%(len(css),len(eng)))
