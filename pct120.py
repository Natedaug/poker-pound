"""pct120 (round 25, pokerlean): the poker door. Runs after pct_lighter2 and before the late split (pct112).
1. Epic moments (poker set) wraps twScene (world): wait for the world set (PPL_R) instead of failing at load.
2. Play style: choosing Poker + Town (Settings, the Town tab, a cloud style) loads the world set on demand with a short loading state (PPL.world()).
3. The Town tab stays visible in Poker only: tapping it switches to Poker + Town and loads the world.
4. Flat table by default in Poker only for installs that never chose (pp_gl3 unset); the 3D table is an opt-in setting 'Use 3D table (heavier)'.
Script-relative paths only. Every anchor must occur exactly once."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:90])
    t=t.replace(a,b)
# 1. Epic arrival wrapper waits for the world set
sub("{const _t=twScene;twScene=function(n,f){let first=false;try{const e=E();first=","PPL_R(()=>{const _t=twScene;twScene=function(n,f){let first=false;try{const e=E();first=")
sub("sting('arrive');lab({k:'arrive',sc:n})}}saveProg()}catch(x){}},1500);return r}}\n","sting('arrive');lab({k:'arrive',sc:n})}}saveProg()}catch(x){}},1500);return r}});\n")
# 2. world on demand
sub("function apply(){const p=poker();document.body.classList.toggle('ps-poker',p);","function needWorld(){if(!window.PPL||PPL.all||PPL.wl)return;PPL.wl=1;const o=el('div');o.id='pplw';o.setAttribute('role','status');o.textContent='Loading Town\\u2026';document.body.appendChild(o);\n PPL.world().then(()=>{o.remove();PPL.wl=0;if(PPL.all){try{apply()}catch(e){}if(PPL.goTown){PPL.goTown=0;try{menuTab('town')}catch(e){}}}else{PPL.goTown=0;try{toast(\"Couldn't load Town. Check your connection and try again.\")}catch(e){}setMode('poker',1)}})}\n"
    "function apply(){const p=poker();document.body.classList.toggle('ps-poker',p);if(mode()==='full'&&window.PPL&&PPL.lean&&!PPL.all)needWorld();")
# style for the loading chip + Town tab visible in Poker only
sub("body.ps-poker #menu .townrow,body.ps-poker #tabbar button[data-t=town]{display:none!important}","body.ps-poker #menu .townrow{display:none!important}\n#pplw{position:fixed;left:50%;top:42%;transform:translateX(-50%);z-index:99996;background:#1c1230f2;color:#f6e6b8;border:1px solid #e3b23c;border-radius:16px;padding:14px 22px;font-weight:800;font-size:15px;box-shadow:0 10px 30px #000a}")
sub("window.PS=PS;\n","window.PS=PS;\n/* r25: the Town door. In Poker only (world set not loaded) this switches to Poker + Town and loads the world on demand with a short loading state, then opens the Town tab. */\nwindow.ppTownDoor=()=>{PPL.goTown=1;setMode('full',1);try{toast('Poker + Town and story is on. Switch back any time in Settings.')}catch(x){}if(PPL.all){PPL.goTown=0;try{menuTab('town')}catch(x){}}};\ndocument.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#tabbar button[data-t=town]');if(!b||!poker())return;e.stopImmediatePropagation();e.preventDefault();ppTownDoor()},true);\n")
sub("tl.onclick=()=>{try{menuTab('town')}catch(e){}};","tl.onclick=()=>{try{poker()?ppTownDoor():menuTab('town')}catch(e){}};")
# setMode: the table default follows the style until the player picks one
sub("function setMode(m,quiet){if(m!=='poker'&&m!=='full')return;W('pp_style',m);","function setMode(m,quiet){if(m!=='poker'&&m!=='full')return;W('pp_style',m);try{window.GL3&&GL3.dflt&&GL3.dflt(m==='poker')}catch(e){}")
# 4. flat table default in Poker only; opt-in 3D
sub("try{GL3.on=localStorage.getItem('pp_gl3')!=='0'}catch(e){}","try{const g=localStorage.getItem('pp_gl3');GL3.on=g===null?localStorage.getItem('pp_style')!=='poker':g!=='0'}catch(e){}")
sub("GL3.set=v=>{GL3.on=v;try{localStorage.setItem('pp_gl3',v?'1':'0')}catch(e){}Wt=0;apply()};","GL3.set=v=>{GL3.on=v;try{localStorage.setItem('pp_gl3',v?'1':'0')}catch(e){}Wt=0;apply()};\nGL3.dflt=p=>{try{if(localStorage.getItem('pp_gl3')===null){GL3.on=!p;Wt=0;apply();const b=document.getElementById('gl3b');if(b)b.textContent='🎲 Use 3D table (heavier): '+(GL3.on?'On':'Off')}}catch(e){}};   /* r25: until the player picks, Poker only = flat table, Poker + Town = 3D */")
sub("b.id='gl3b';const lab=()=>{b.textContent='🎲 3D table: '+(GL3.on?'On':'Off')};","b.id='gl3b';const lab=()=>{b.textContent='🎲 Use 3D table (heavier): '+(GL3.on?'On':'Off')};")

# lean shims: the poker door never loads the world set, so the few world names that core code touches get tiny stand-ins (window properties: a later const/function of the real block simply replaces them)
sub("const PPL_R=f=>window.PPL?PPL.ready(f):f();","""const PPL_R=f=>window.PPL?PPL.ready(f):f();
const PPLEAN=()=>!!(window.PPL&&PPL.lean&&!PPL.all);
if(PPLEAN()){/* r25 pokerlean: Poker only = poker set only. Stand-ins for the world names the poker code touches (replaced by the real ones if the world set is loaded later). */
 const door=()=>{try{window.ppTownDoor&&ppTownDoor()}catch(e){}},no=()=>{};
 Object.assign(window,{TW:{open:0,fromTown:0,cut:0,sc:'town',px:0,py:0,raf:0},TW3:{on:0,fr:null,ready:0,want:0,sc:null},CT:{},hideTown:no,twPanel:no,twNote:no,twFade:f=>{try{f&&f()}catch(e){}},openTown:door,twScene:door,twMap:door,isRd:()=>false,
  SHACK_ONLY:['Catfish Carl','Bayou Belle','Deacon Dupree','Old Man River'],TR_LN:['Not met','Just met','Acquaintance','Friend','Regular'],TR_AT:[1,5,25,80],trustLv:n=>n>=80?4:n>=25?3:n>=5?2:n>=1?1:0,
  botThink:function(p){const d=(STY[p.sk]||STY.bal).d,big=curBet>BB*4?1.25:1;return d*1.2*big*(.8+Math.random()*.55)*SPD+120},
  metBump:function(name,k){if(typeof PROG==='undefined'||!PROG.met)return;const o=PROG.met[name]||0,nn=o+(k||1);PROG.met[name]=nn;const a=trustLv(o),b=trustLv(nn);if(b>a&&b>=2)toast('\\u{1F91D} '+name+' now sees you as: '+TR_LN[b])}})}""")
# the profile hub in Poker only: poker rows only
sub("function ppNow(){const R=[],L=lvl(),S=PROG.story,M=PROG.met||{};\n if(S&&S.intro){","function ppNow(){const R=[],L=lvl(),S=PROG.story,M=PROG.met||{},LN=PPLEAN();\n if(LN);else if(S&&S.intro){")
sub(" if((PROG.camp||0)<CAMP.length){const i=PROG.camp||0,pg=PAGES.find("," if(!LN&&(PROG.camp||0)<CAMP.length){const i=PROG.camp||0,pg=PAGES.find(")
sub("(BAY_EVENTS.concat(SOV_EVENTS)).forEach(e=>{if(e.lvl>L)un.push([e.lvl,e.n])});if(L<6)un.push([6,'Neon Bay high rollers']);if(L<13)un.push([13,'Sovereign City circles']);","(LN?[]:BAY_EVENTS.concat(SOV_EVENTS)).forEach(e=>{if(e.lvl>L)un.push([e.lvl,e.n])});if(!LN&&L<6)un.push([6,'Neon Bay high rollers']);if(!LN&&L<13)un.push([13,'Sovereign City circles']);")
sub(" if(fr)R.push({t:'\U0001f465 '+fr.e"," if(fr&&!LN)R.push({t:'\U0001f465 '+fr.e")
sub(" const hk=(PROG.hike.found||[]).length;if(!(PROG.hike.done>=1)||hk<7)R.push("," const hk=(PROG.hike.found||[]).length;if(!LN&&(!(PROG.hike.done>=1)||hk<7))R.push(")
sub(" const hs=homeS(),nx=HOME_ST[hs+1];if(nx)R.push("," const hs=LN?0:homeS(),nx=LN?null:HOME_ST[hs+1];if(nx)R.push(")
sub("['\U0001f3d5\ufe0f','Campaign',Math.min(PROG.camp||0,CAMP.length)+'/'+CAMP.length],","...(PPLEAN()?[]:[['\U0001f3d5\ufe0f','Campaign',Math.min(PROG.camp||0,CAMP.length)+'/'+CAMP.length]]),")
sub(" let open=cp<T;try{if(open&&window.ST&&ST.campaignOpen)"," let open=!PPLEAN()&&cp<T;try{if(open&&window.ST&&ST.campaignOpen)")
# first run: choosing Poker only on a page that already carries the world set (a brand-new visit loads everything once) reloads into the lean page
sub("a.onclick=()=>{setMode('poker',1);try{SEEN.welcome=1;SEEN.tour=1;SEEN.tourPending=0;saveSeen();const w=$$('welcome');if(w)w.style.display='none'}catch(e){}","a.onclick=()=>{setMode('poker',1);try{SEEN.welcome=1;SEEN.tour=1;SEEN.tourPending=0;saveSeen();const w=$$('welcome');if(w)w.style.display='none'}catch(e){}if(window.PPL&&!PPL.lean)setTimeout(()=>{try{location.reload()}catch(e){}},80);")

# timers that belong to the world (ending watcher, 3D-town ducking and mirrors, arcade pill, hero card, campaign feed, invitations, the Climb) are created only once the world set is in (never in Poker only)
sub("const PPLEAN=()=>!!(window.PPL&&PPL.lean&&!PPL.all);","const PPLEAN=()=>!!(window.PPL&&PPL.lean&&!PPL.all);\nconst PPL_I=(f,ms)=>PPL_R(()=>setInterval(f,ms));")
for _a in ["setInterval(()=>{try{const E=window.ENDINGS;if(!E||cut)return;","setInterval(()=>{try{const on=!!(TW3&&TW3.on&&covered())","try{setInterval(()=>{try{const on=!!(TW&&TW.open&&TW3&&TW3.fr","setInterval(()=>{try{if(TW3&&TW3.on)gPush(false)}catch(e){}},900)}",
  "setInterval(()=>{try{zBk()}catch(e){}},900);","setInterval(()=>{try{const m=$('menu');if(m&&getComputedStyle(m).display!=='none')drawHero()}catch(e){}},2500);","let cmCamp=-1;setInterval(()=>{","{let lastDeals=-1,lastRv=-1;setInterval(()=>{",
  "setInterval(push,2000);addEventListener('message',ev=>{const d=ev.data;if(d&&d.pp3d&&d.t==='climb')","paint();setInterval(paint,2500);return true};"]:
    sub(_a,_a.replace("setInterval(","PPL_I(",1))
# the flat table does not run a render loop at all (it restarts when the 3D table is switched on)
sub("function render(now){requestAnimationFrame(render);if(!GL3.on||!GL3.ok||","function render(now){if(!GL3.on){GL3.raf=0;return}GL3.raf=requestAnimationFrame(render);if(!GL3.ok||")
sub("function apply(){document.body.classList.toggle('gl3',GL3.on&&GL3.ok)}","function apply(){document.body.classList.toggle('gl3',GL3.on&&GL3.ok);if(GL3.on&&GL3.ok&&!GL3.raf&&typeof render==='function')GL3.raf=requestAnimationFrame(render)}")
sub("apply();requestAnimationFrame(render);\nif(typeof ResizeObserver","apply();if(GL3.on&&!GL3.raf)GL3.raf=requestAnimationFrame(render);\nif(typeof ResizeObserver")

# smoothness: the menu repaints only what changed (no text node or card list rebuilt every 2.5 s under the player's finger)
sub("const RK={light:0,standard:1,deep:2};","const RK={light:0,standard:1,deep:2};\nconst sT=(e,x)=>{if(e&&e.textContent!==x)e.textContent=x};")
sub("return void(e.textContent='Session \u00b7 ready');\n e.textContent='Session \u00b7 '+s.h+","return void sT(e,'Session \u00b7 ready');\n sT(e,'Session \u00b7 '+s.h+")
sub("(lastLine?' \u00b7 Last: '+lastLine:'')}catch(x){}}","(lastLine?' \u00b7 Last: '+lastLine:''))}catch(x){}}")
sub("q5.disabled=!!(r&&r.disabled)||getComputedStyle($$('ctl')).display==='none'}","{const d=!!(r&&r.disabled)||getComputedStyle($$('ctl')).display==='none';if(q5.disabled!==d)q5.disabled=d}}")
sub("if(af){const v=AF();af.textContent=v?v+'s':'Off';af.classList.toggle('on',!!v)}if(am){am.textContent=AM()?'On':'Off';am.classList.toggle('on',AM())}if(st){st.textContent=poker()?'Poker only':'Poker + Town';","if(af){const v=AF();sT(af,v?v+'s':'Off');af.classList.toggle('on',!!v)}if(am){sT(am,AM()?'On':'Off');am.classList.toggle('on',AM())}if(st){sT(st,poker()?'Poker only':'Poker + Town');")
sub("if(b){b.textContent=p?'Poker only':'Poker + Town';b.classList.toggle('on',p)}","if(b){sT(b,p?'Poker only':'Poker + Town');b.classList.toggle('on',p)}")
sub("q2.textContent=(GAMES[g]?GAMES[g].n:\"Texas Hold'em\")+' \u00b7 6 seats \u00b7 bots \u00b7 one tap'}","sT(q2,(GAMES[g]?GAMES[g].n:\"Texas Hold'em\")+' \u00b7 6 seats \u00b7 bots \u00b7 one tap')}")
sub("ss.textContent='Today: '+t.h+' hands \u00b7 '+t.w+' won'+(t.bs>1?' \u00b7 best streak '+t.bs:'')+' \u00b7 \u2b50 '+stars()+'/'+MAXSTARS+' skills'}","sT(ss,'Today: '+t.h+' hands \u00b7 '+t.w+' won'+(t.bs>1?' \u00b7 best streak '+t.bs:'')+' \u00b7 \u2b50 '+stars()+'/'+MAXSTARS+' skills')}")
sub("if(n&&poker()){n.innerHTML='';const h=el('div','nh');","if(n&&poker()){const gl=goals().slice(0,3),sg=gl.map(g=>g.ic+'|'+g.t+'|'+g.s).join('~');if(n.__sg===sg&&n.firstChild)return void drawStoryCard();n.__sg=sg;n.innerHTML='';const h=el('div','nh');")
sub("n.appendChild(h);goals().slice(0,3).forEach(g=>n.appendChild(paintRow(g)))}","n.appendChild(h);gl.forEach(g=>n.appendChild(paintRow(g)))}")
# the old 2.5 s story-card repaint belongs to the world
sub("setInterval(()=>{try{if(typeof GT!=='undefined'&&GT.on)return;const m=$('menu');","setInterval(()=>{try{if(PPLEAN())return;if(typeof GT!=='undefined'&&GT.on)return;const m=$('menu');")
# lean menu: no Campaign tile, no empty story card
sub("body.ps-poker:not(.pf-camp) #campcard,","html.pp-lean #pfgrid .pft[data-k=Campaign],html.pp-lean #pfstory{display:none!important}\nbody.ps-poker:not(.pf-camp) #campcard,")
sub("b.innerHTML='<span>'+t[0]+'</span>'+t[1];b.onclick=t[2];gr.appendChild(b)","b.innerHTML='<span>'+t[0]+'</span>'+t[1];b.dataset.k=t[1];b.onclick=t[2];gr.appendChild(b)")
open(F,'w',encoding='utf-8').write(t);print('pct120: poker door patches applied')
