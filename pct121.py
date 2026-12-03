"""pct121 (round 26, roughfix). Runs after pct120 and before the late split (pct112). Script-relative paths; every anchor must occur exactly once.
1/2. First visit and cloud style: a brand-new visit is lean until the player chooses (pct112 decides lean); the chooser is shown first; "Poker only" continues without a reload;
     "Poker + Town and story" loads the world set then. A style that exists only in the cloud save is applied the moment the cloud profile arrives (PPCS)."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:90])
    t=t.replace(a,b)
# --- 1. Poker only on the lean first-visit page: no reload (the page is already the lean page). Poker + Town: the world set loads now (apply -> needWorld shows the loading chip)
sub("if(window.PPL&&!PPL.lean)setTimeout(()=>{try{location.reload()}catch(e){}},80);","if(window.PPL&&!PPL.lean)setTimeout(()=>{try{location.reload()}catch(e){}},80);try{GL3.dflt&&GL3.dflt(true)}catch(e){}")
# --- 2. cloud style
sub("setTimeout(firstRun,1500);setTimeout(firstRun,4200);",
"""/* r26: the chooser waits (up to 7 s) for the cloud profile when this browser holds a sign-in, so a player whose style lives only in the cloud never sees it; the cloud style is applied the moment the profile arrives (no reload: the first-visit page is already lean, and Poker + Town loads the world set on demand) */
const T0=Date.now(),accWait=()=>{try{if(window.__accDone||typeof sb==='undefined'||!sb)return false;return Object.keys(localStorage).some(k=>/^sb-.*-auth-token/.test(k))&&Date.now()-T0<7000}catch(e){return false}};
window.PPCS=()=>{try{window.__accDone=1;if(J('pp_style','')!=='')return;const s=PF().style;
  if(s==='poker'||s==='full'){W('pp_style',s);try{SEEN.welcome=1;SEEN.tour=1;SEEN.tourPending=0;saveSeen()}catch(e){}const c=$$('pfchoose');if(c)c.remove();const w=$$('welcome');if(w)w.style.display='none';try{window.GL3&&GL3.dflt&&GL3.dflt(s==='poker')}catch(e){}apply()}
  else if((PROG.hands|0)>0||(PROG.xp|0)>0){const c=$$('pfchoose');if(c)c.remove();setMode('full',1)}
  else firstRun()}catch(e){}};
{const fr=firstRun;firstRun=function(){if(accWait())return;return fr.apply(this,arguments)}}
setTimeout(firstRun,1500);setTimeout(firstRun,4200);setTimeout(firstRun,7500);""")
sub("if(!ACC)loadProg();drawAcct();if(ACC&&!dailyTried){dailyTried=1;daily()}}","if(!ACC)loadProg();drawAcct();try{window.PPCS&&PPCS()}catch(e){}if(ACC&&!dailyTried){dailyTried=1;daily()}}")

# --- 4. money wording leftovers: visible "$" amounts become chips; a few "real money" / "Cash out" lines. Pattern: a string literal that ends in "$" followed by +EXPR (prefix amounts), and static "$100"-style numbers in quiz text.
def _expr_end(s,i):
    """end index of the JS expression that starts at s[i]: stops at a top-level + , ; ) ] } : ?"""
    d=0;j=i;q=None
    while j<len(s):
        c=s[j]
        if q:
            if c=='\\':j+=2;continue
            if c==q:q=None
        elif c in '\'"':q=c
        elif c in '([{':d+=1
        elif c in ')]}':
            if d==0:return j
            d-=1
        elif d==0 and c in '+,;:?':return j
        elif d==0 and c in '<>=!&|' :return j
        j+=1
    return j
import re
_n=0;_log=[]
while True:
    m=re.search(r"""\$(['"])\s*\+(?!\+)""",t)
    # skip regexp/replace templates like '$'+... that are not money: require the literal to be a visible string (previous char is not a backslash)
    if not m:break
    a=m.start();q=m.group(1);e0=m.end();e=_expr_end(t,e0)
    # a literal that is just '$' (e.g. '$'+x): becomes '' ; otherwise the $ is dropped from the end of the literal
    expr=t[e0:e].strip()
    if not expr:raise SystemExit('pct121: empty money expr at '+t[a-40:a+60])
    # the expression may continue with .toLocaleString(...) chained calls that were consumed by the bracket tracking (dots are not stops)
    _log.append(t[max(0,a-30):e+10].replace('\n',' '))
    t=t[:a]+q+'+'+expr+"+' chips'"+t[e:]
    _n+=1
    if _n>200:raise SystemExit('pct121: runaway')
print('pct121: %d "$"-prefixed amounts -> chips'%_n)
open(os.path.join(R,'pct121_money.log'),'w').write('\n'.join(_log))
# static dollar numbers in quiz text
_pat=re.compile(r"(?<=[ (])\$(\d{1,3}(?:,\d{3})*(?:\.\d+)?)(?=[ .,;:)'\"<?])")
sub('A wallet with $0.40 and','A wallet with 40 chips and')
_st=_pat.findall(t);t=_pat.sub(lambda m:m.group(1)+' chips',t)
print('pct121: %d static $ amounts -> chips: %s'%(len(_st),_st))
# real-money / cash-out wording
sub("intro:'Stud for real money. Mind your face-up cards, darling.'","intro:'Stud for play chips. Mind your face-up cards, darling.'")
sub("Cash out any time, but one miss loses it all.","Take your chips any time, but one miss loses the stack.")
sub("zB('Cash out',","zB('Take chips',")

# --- 6. flat table weight: the GL context, shaders and meshes are created only when the 3D table is on (Settings toggle, Full mode with 3D, or an explicit choice). The body of the old IIFE becomes GL3.boot().
sub("const GL3={on:true,ok:false};const GPl=()=>P,GME=()=>ME;\n(function(){\nconst T=document.getElementById('table');if(!T)return;\ntry{const g=localStorage.getItem('pp_gl3');GL3.on=g===null?localStorage.getItem('pp_style')!=='poker':g!=='0'}catch(e){}\n",
"""const GL3={on:true,ok:false};const GPl=()=>P,GME=()=>ME;
window.GL3=GL3;
try{const g=localStorage.getItem('pp_gl3');GL3.on=g===null?localStorage.getItem('pp_style')!=='poker':g!=='0';GL3.hold=g===null&&localStorage.getItem('pp_style')===null&&!!(window.PPL&&PPL.lean)}catch(e){}
/* r26: pre-boot stand-ins (replaced by the real ones when GL3.boot() runs). Flat table = no WebGL context, no shaders, no render loop. */
GL3.set=v=>{GL3.on=v;GL3.hold=false;try{localStorage.setItem('pp_gl3',v?'1':'0')}catch(e){}if(v)GL3.boot()};
GL3.dflt=p=>{try{if(localStorage.getItem('pp_gl3')===null){GL3.on=!p;GL3.hold=false;if(GL3.on)GL3.boot()}}catch(e){}};
{const b=document.createElement('button');b.id='gl3b';const lab=()=>{b.textContent='\\u{1F3B2} Use 3D table (heavier): '+(GL3.on?'On':'Off')};lab();((document.getElementById('fxb')||document.getElementById('tutb'))).before(b);b.onclick=()=>{GL3.set(!GL3.on);lab()}}
GL3.boot=function(){if(GL3.booted)return;GL3.booted=1;
const T=document.getElementById('table');if(!T)return;
""")
sub("{const b=document.createElement('button');b.id='gl3b';const lab=()=>{b.textContent='🎲 Use 3D table (heavier): '+(GL3.on?'On':'Off')};lab();((document.getElementById('fxb')||document.getElementById('tutb'))).before(b);b.onclick=()=>{GL3.set(!GL3.on);lab()}}\nwindow.GL3=GL3;\n})();","};\nif(GL3.on&&!GL3.hold)GL3.boot();")

# --- 7. table churn: skip no-op text writes in the render path (same markup, class names and ids). sTx(el,text) writes only when the text changed.
sub("const PPL_R=f=>window.PPL?PPL.ready(f):f();","const sTx=(e,x)=>{if(e&&e.textContent!==x)e.textContent=x};\nconst PPL_R=f=>window.PPL?PPL.ready(f):f();")
sub("if(f===to){el.textContent=to;return}const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/500);el.textContent=Math.round(f+(to-f)*k);","if(f===to){sTx(el,String(to));return}const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/500);sTx(el,String(Math.round(f+(to-f)*k)));")
sub("s._k='';s._c.innerHTML='';return}","s._k='';if(s._c.firstChild)s._c.innerHTML='';return}")
sub("$('sub').textContent=(MP&&MP.dealers","sTx($('sub'),(MP&&MP.dealers")
sub("(g.lim?' · LIMIT '+BB+'/'+BB*2:'');","(g.lim?' · LIMIT '+BB+'/'+BB*2:''));")
sub("$('pf1').textContent=curBet>me.bet?'Fold':'Check / Fold';","sTx($('pf1'),curBet>me.bet?'Fold':'Check / Fold');")
sub("$('next').textContent=MP&&MP.idle?(MP.tour&&!MP.tour.go?'Start tournament':'Add a bot'):'Next hand';","sTx($('next'),MP&&MP.idle?(MP.tour&&!MP.tour.go?'Start tournament':'Add a bot'):'Next hand');")
sub("if(e)e.textContent=multi()&&!over?Math.max(0,TURN-Math.round((Date.now()-t0)/1000))+'s':''},500);","if(e)sTx(e,multi()&&!over?Math.max(0,TURN-Math.round((Date.now()-t0)/1000))+'s':'')},500);")
sub("$('call').textContent=need>0?'Call '+Math.min(need,me.chips):'Check';","sTx($('call'),need>0?'Call '+Math.min(need,me.chips):'Check');")
sub("function setPaint(){const a=$$('ccset');if(a){a.textContent='Open';a.classList.remove('on')}const b=$$('cclvs');if(b){b.textContent=liveOn()?'On':'Off';b.classList.toggle('on',liveOn())}const c=$$('ccons');if(c){c.textContent=coachOn()?'On':'Off';c.classList.toggle('on',coachOn())}}",
"function setPaint(){const a=$$('ccset');if(a&&a.offsetParent===null)return;/* r26: hidden settings rows are not repainted every 3 s; they repaint when Settings opens */if(a){sTx(a,'Open');a.classList.remove('on')}const b=$$('cclvs');if(b){sTx(b,liveOn()?'On':'Off');b.classList.toggle('on',liveOn())}const c=$$('ccons');if(c){sTx(c,coachOn()?'On':'Off');c.classList.toggle('on',coachOn())}}\ndocument.addEventListener('click',e=>{try{if(e.target.closest&&e.target.closest('#mset,#tbtn'))setTimeout(setPaint,80)}catch(x){}},true);")

sub("function wkRow(){let r=$('wkrow');const hd=$('hotdcard');if(!hd)return;","function wkRow(){let r=$('wkrow');const hd=$('hotdcard');if(!hd)return;if(r&&window.PPMENU&&!PPMENU.up()){PPMENU.later(wkRow);return}")
sub("const L=wkLine();r.querySelector('small').textContent=L[0];const b=r.querySelector('button');b.textContent=L[1];","const L=wkLine();sTx(r.querySelector('small'),L[0]);const b=r.querySelector('button');sTx(b,L[1]);")

open(F,'w',encoding='utf-8').write(t);print('pct121 ok')
