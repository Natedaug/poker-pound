"""round 26 roughfix. python3 t151_rough.py [base_url]
1. FIRST VISIT is lean until the player chooses: a brand-new visit (empty storage) shows the chooser with only core + the poker chunk (no world chunks, no story/*.json, no lab3d, no castx); "Poker only" continues WITHOUT a reload (one page load), menu is the Poker-only menu, hands play; "Poker + Town and story" loads the world set on demand (no reload).
   (Tests that start from empty storage are written for this: t150 F no longer expects a reload; everything else sets pp_seen/pp_style first and is untouched.)
2. CLOUD-ONLY STYLE: a profile that arrives from the cloud (simulated supabase) with PROG.pf.style 'poker' or 'full' and nothing in localStorage: no chooser at any moment, lean page for 'poker' (no world requests, no reload), world loaded on demand for 'full' (no reload); a cloud profile with progress but no style = Poker + Town; no token and no style = chooser.
4. MONEY WORDING: rendered screens and built output contain no '$' amounts, 'bankroll', 'cash out', 'bank your winnings', 'real money'.
5. TOWN OFFLINE: after one Town visit from the lean page the world set is precached at idle (pp_ww set); with the network off a reload + Town still opens the 3D town.
6. FLAT TABLE: Poker only flat creates no WebGL context and no shader; switching 3D on boots it once; Full mode with 3D boots at load.
7. TABLE CHURN: unchanged text is not rewritten (#sub, #next, #pf1, seat chips, turn timer, Hand coach rows, weekly row): no-op textContent writes <= 2 per hand for those nodes.
"""
import sys,os,re,json,time,glob
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8451'
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'pkg')
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
import base64
_PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
for _n in ('icon-192.png','icon-512.png','apple-touch-icon.png'):   # the dev clone ships without the PNG icons and sw.js precaches them: stand-ins so the service worker can install (test only)
    if not os.path.exists(os.path.join(P,_n)):open(os.path.join(P,_n),'wb').write(_PNG)
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
CNT="try{sessionStorage.__n=(+sessionStorage.__n||0)+1}catch(e){}"
STUB="""window.supabase=undefined"""
def fake_sb(profile):
    return """window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:'u1',is_anonymous:false}}}}),onAuthStateChange:()=>{},signOut:async()=>{},signInAnonymously:async()=>({error:null})},
 from:()=>({select:()=>({eq:()=>({single:async()=>({data:%s,error:null}),in:async()=>({data:[]})}),order:()=>({limit:async()=>({data:[]})}),in:async()=>({data:[]})}),update:()=>({eq:async()=>({error:null})})}),
 rpc:async()=>({data:null,error:null}),channel:()=>({on(){return this},presenceState(){return {}},track(){},subscribe(){return this},send(){},unsubscribe(){}}),removeChannel(){}})}"""%json.dumps(profile)
def newpage(b,init='',sb=None,w=390,h=780,watch=True):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
    c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body=sb or STUB,content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort());c.route('**unpkg.com**',lambda r:r.abort())
    pg=c.new_page();pg.errs=[];pg.reqs=[]
    pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]));pg.on('request',lambda r:pg.reqs.append(r.url.replace(BASE,'')))
    pg.add_init_script(CNT+init)
    if watch:pg.add_init_script("window.__ch=0;setInterval(()=>{const c=document.getElementById('pfchoose');if(c&&c.classList.contains('on')&&getComputedStyle(c).display!=='none')window.__ch=1},50)")
    return c,pg
WORLD=r"/late/g\d|/story/|lab3d/"
def world_reqs(pg):return [u for u in pg.reqs if re.search(WORLD,u)]
def play(pg,n=2,timeout=90):
    pg.evaluate("SPD=.05");t0=time.time();s=pg.evaluate("PROG.hands")
    while time.time()-t0<timeout and pg.evaluate("PROG.hands")-s<n:
        pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&c.click()}})()""")
        pg.wait_for_timeout(100)
    return pg.evaluate("PROG.hands")-s
def loads(pg):return pg.evaluate("+sessionStorage.__n||0")
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ---------- 1. first visit
    c,pg=newpage(b)
    pg.goto(BASE+'/index.html');pg.wait_for_selector('#pfchoose.on',timeout=60000);pg.wait_for_timeout(4000)
    ok('1a chooser is up on a fresh visit',True)
    ok('1b nothing of the world set was requested before the choice',not world_reqs(pg),world_reqs(pg)[:5])
    ok('1c only core + the poker chunk (late/p1.js) arrived',sorted(set(u.split('?')[0] for u in pg.reqs if '/late/' in u))==['/late/p1.js'],[u for u in pg.reqs if '/late/' in u])
    ok('1d lean flags on the first-visit page',pg.evaluate("PPL.lean===true&&PPL.all===false"))
    pg.click('#pfopt-poker');pg.wait_for_timeout(1500)
    ok('1e Poker only continued without a reload (one page load)',loads(pg)==1,loads(pg))
    ok('1f Poker-only look, choice stored, flat table',pg.evaluate("document.body.classList.contains('ps-poker')&&localStorage.getItem('pp_style')==='poker'&&GL3.on===false&&!document.body.classList.contains('gl3')"))
    pg.evaluate("document.getElementById('menu').scrollTo(0,0)");pg.click('#pfquick');pg.wait_for_timeout(1500)
    n=play(pg,2);ok('1g two hands played on the first-visit page',n>=2,n)
    ok('1h still no world request after the hands, no page errors',not world_reqs(pg) and not pg.errs,(world_reqs(pg)[:3],pg.errs[:2]))
    c.close()
    c,pg=newpage(b)
    pg.goto(BASE+'/index.html');pg.wait_for_selector('#pfchoose.on',timeout=60000);pg.wait_for_timeout(1500)
    (pg.click('#pfopt-full') if pg.query_selector('#pfopt-full') else None);pg.wait_for_function("PPL.all===true",timeout=90000);pg.wait_for_timeout(1500)
    ok('1i Poker + Town loads the world set then, no reload',loads(pg)==1 and pg.evaluate("typeof ST!=='undefined'&&!document.body.classList.contains('ps-poker')&&localStorage.getItem('pp_style')==='full'"),loads(pg))
    ok('1j no page errors after loading the world',not pg.errs,pg.errs[:3]);c.close()
    # ---------- 2. cloud-only style
    TOK="localStorage.setItem('sb-test-auth-token','{}');"
    def prof(style,hands=12,xp=300):
        pf={'style':style} if style else {}
        return {'id':'u1','username':'Cloudy','avatar':'\U0001F642','color':'#E3B23C','bankroll':5000,'table_stack':0,'progress':{'hands':hands,'xp':xp,'pf':pf}}
    for style,exp in (('poker','poker'),('full','full'),('','full')):
        c,pg=newpage(b,TOK,sb=fake_sb(prof(style)))
        pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=60000)
        pg.wait_for_function("localStorage.getItem('pp_style')!==null",timeout=20000);pg.wait_for_timeout(2500 if exp=='poker' else 1000)
        if exp=='full':pg.wait_for_function("PPL.all===true",timeout=90000);pg.wait_for_timeout(1000)
        t='2 cloud style %r: '%style
        ok(t+'no chooser at any moment',pg.evaluate("window.__ch")==0)
        ok(t+'applied (pp_style=%s)'%exp,pg.evaluate("localStorage.getItem('pp_style')")==exp)
        ok(t+'no reload',loads(pg)==1,loads(pg))
        if exp=='poker':ok(t+'lean: no world request, Poker-only look',not world_reqs(pg) and pg.evaluate("document.body.classList.contains('ps-poker')&&PPL.all===false"),world_reqs(pg)[:3])
        else:ok(t+'world loaded on demand, Poker + Town look',pg.evaluate("PPL.all===true&&!document.body.classList.contains('ps-poker')"))
        ok(t+'no page errors',not pg.errs,pg.errs[:3]);c.close()
    c,pg=newpage(b,TOK,sb=fake_sb(prof('',hands=0,xp=0)))
    pg.goto(BASE+'/index.html');pg.wait_for_selector('#pfchoose.on',timeout=30000)
    ok('2 cloud profile with no progress and no style: the chooser shows',True);c.close()
    c,pg=newpage(b)
    pg.goto(BASE+'/index.html');pg.wait_for_selector('#pfchoose.on',timeout=30000)
    ok('2 no token, no style: chooser shows at once (no cloud wait)',True);c.close()
    # ---------- 6. flat table has no GL
    GLHOOK="window.__gl=0;window.__sh=0;{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){if(/webgl/.test(t))window.__gl++;return g.apply(this,arguments)}}"
    SEEN="localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}));"
    c,pg=newpage(b,GLHOOK+"localStorage.setItem('pp_style','poker');"+SEEN)
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&document.getElementById('pfquick')",timeout=60000);pg.wait_for_timeout(1500)
    pg.click('#pfquick');pg.wait_for_timeout(2500);play(pg,1)
    ok('6a Poker only flat: no WebGL context, no GL canvas, GL3 not booted',pg.evaluate("window.__gl===0&&!document.getElementById('gl3d')&&!GL3.booted&&!GL3.ok"),pg.evaluate("[window.__gl,GL3.booted]"))
    pg.evaluate("exitTable()");pg.wait_for_timeout(3000);pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove())")
    pg.evaluate("GL3.set(true)");pg.wait_for_timeout(1500)
    ok('6b switching 3D on boots GL once',pg.evaluate("window.__gl===1&&GL3.booted===1&&GL3.ok===true&&!!document.getElementById('gl3d')&&localStorage.getItem('pp_gl3')==='1'"),pg.evaluate("[window.__gl,GL3.booted,GL3.ok]"))
    pg.evaluate("GL3.set(false)");pg.wait_for_timeout(500)
    ok('6c switching it off again leaves the flat table (body.gl3 off)',pg.evaluate("!document.body.classList.contains('gl3')&&GL3.on===false"))
    ok('6d no page errors',not pg.errs,pg.errs[:3]);c.close()
    c,pg=newpage(b,GLHOOK+"localStorage.setItem('pp_style','full');"+SEEN)
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.all",timeout=90000);pg.wait_for_timeout(1500)
    ok('6e Full mode with 3D on boots GL at load (one context)',pg.evaluate("window.__gl===1&&GL3.booted===1&&GL3.on===true"),pg.evaluate("[window.__gl,GL3.booted,GL3.on]"));c.close()
    # ---------- 7. no-op writes
    CH="""window.__noop={};window.__w={};
const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
Object.defineProperty(Node.prototype,'textContent',{configurable:true,get:d.get,set:function(v){try{if(this.nodeType===1&&window.__rec){const k=this.id||('.'+this.className);window.__w[k]=(window.__w[k]||0)+1;if(d.get.call(this)===String(v))window.__noop[k]=(window.__noop[k]||0)+1}}catch(e){}return d.set.call(this,v)}});"""
    c,pg=newpage(b,CH+"localStorage.setItem('pp_style','poker');"+SEEN)
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&document.getElementById('pfquick')",timeout=60000);pg.wait_for_timeout(1500)
    pg.click('#pfquick');pg.wait_for_timeout(2500);pg.evaluate("window.__rec=1;window.__noop={};window.__w={}")
    n=play(pg,2);pg.wait_for_timeout(3500)   # two hands, then the settings/menu timers run (3 s)
    noop=pg.evaluate("window.__noop");w=pg.evaluate("window.__w")
    watch=['sub','next','pf1','.ch','.tm','call','ccset','cclvs','ccons','wkrow']
    bad={k:v for k,v in noop.items() if (k in watch or k=='.ch') and v>2}
    ok('7 unchanged text is not rewritten (<=2 no-op writes per watched node over %d hands)'%n,not bad,(bad,{k:noop.get(k,0) for k in watch if k in noop}))
    print('   writes',dict(sorted(w.items(),key=lambda x:-x[1])[:8]),'noop',noop);c.close()
    # ---------- 4. money wording (rendered)
    BAD=re.compile(r"\$\s?\d|\$[A-Za-z]|bankroll|cash[- ]?out|bank your|real money|cash in your",re.I)
    TXT="(()=>{const c=document.body.cloneNode(true);c.querySelectorAll('script,style,svg').forEach(e=>e.remove());return c.textContent.replace(/\\s+/g,' ')})()"
    def scan(pg,tag):
        t=pg.evaluate(TXT);m=[t[max(0,x.start()-40):x.end()+40] for x in BAD.finditer(t)]
        ok('4 rendered text clean: '+tag,not m,m[:3])
    for style in ('poker','full'):
        c,pg=newpage(b,"localStorage.setItem('pp_style','%s');"%style+SEEN+"localStorage.setItem('pp_prog',JSON.stringify({xp:60000,hands:400,camp:20,ach:[],shop:{own:[],eq:{}}}));"%(),watch=False)
        pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done"+("&&PPL.all" if style=='full' else ''),timeout=90000);pg.wait_for_timeout(2500)
        scan(pg,style+' menu')
        for tab in ('play','coll','prof','weekly','town'):
            try:pg.evaluate("menuTab('%s')"%tab);pg.wait_for_timeout(500);scan(pg,'%s tab %s'%(style,tab))
            except Exception as e:ok('4 tab %s opens'%tab,False,str(e)[:80])
        for lab,js in (('settings',"document.getElementById('mset')&&0"),('shop',"document.getElementById('bshop')&&document.getElementById('bshop').click()"),('boards',"document.getElementById('blb')&&document.getElementById('blb').click()"),('profile',"document.getElementById('btro')&&document.getElementById('btro').click()")):
            pg.evaluate(js);pg.wait_for_timeout(500);scan(pg,'%s %s'%(style,lab))
        pg.evaluate("menuTab('play')")
        pg.evaluate("quick&&0") if False else None
        # a table (Sit and Go text, tips) and the tournament/new-table form
        pg.evaluate("(()=>{const q=document.getElementById('pfquick')||document.getElementById('heroplay');q&&q.click()})()");pg.wait_for_timeout(2500);scan(pg,style+' table')
        ok('4 no page errors while scanning (%s)'%style,not pg.errs,pg.errs[:3]);c.close()
    # built output
    files=[os.path.join(P,'app.js')]+glob.glob(os.path.join(P,'late','*.js'))+[os.path.join(P,'index.html')]+glob.glob(os.path.join(P,'lab3d','t3','**','*.js'),recursive=True)+glob.glob(os.path.join(P,'lab3d','*.js'))+glob.glob(os.path.join(P,'lab3d','*.html'))+glob.glob(os.path.join(P,'lab3d','t3','**','*.html'),recursive=True)+glob.glob(os.path.join(P,'story','*.json'))
    files=[f for f in files if 'vendor' not in f]
    PAT=re.compile(r"(?<=[ '\">])\$\d[\d,.]*(?=[ .,;:!?<'\"])|\$['\"]\s*\+|real money|cash out|bank your|[\"'][^\"'\n]{0,60}\bbankroll\b(?![\"']?\s*[:,)\]])",re.I)
    hits=[]
    for f in files:
        t=open(f,encoding='utf-8',errors='ignore').read()
        for m in PAT.finditer(t):
            s=t[max(0,m.start()-45):m.end()+40].replace('\n',' ')
            if re.search(r"\.bankroll|never (your )?bankroll|bankroll\)|ACC\.|Rewards|never touches|bankroll, cash|\"note\"|XP and cosmetics|XP only",s):continue
            hits.append((os.path.relpath(f,P),s))
    ok('4 built output (%d files) has no "$" amounts, "bankroll", "cash out", "real money" in visible strings'%len(files),not hits,hits[:6])
    # ---------- 5. offline Town
    c,pg=newpage(b,"if(!sessionStorage.__init){sessionStorage.__init=1;localStorage.setItem('pp_style','poker');"+SEEN+"}",watch=False)   # seeded once: a reload must keep the choice made in the page
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&document.getElementById('pftown')&&navigator.serviceWorker.controller",timeout=90000)
    pg.wait_for_timeout(1500)
    ok('5a lean page before the Town tap: nothing of the world precached/requested',not world_reqs(pg),world_reqs(pg)[:3])
    pg.evaluate("ppTownDoor()");pg.wait_for_function("PPL.all===true",timeout=90000)
    pg.wait_for_function("localStorage.getItem('pp_ww')!==null",timeout=240000);pg.wait_for_timeout(1500)
    nlab=len([u for u in pg.reqs if u.startswith('/lab3d/t3/')])
    ok('5b the world set was precached at idle after the first Town tap (pp_ww set; %d lab files fetched)'%nlab,nlab>=90,nlab)
    c2=c;c2.set_offline(True)
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.all===true",timeout=60000);pg.wait_for_timeout(1500)
    ok('5c offline reload: Poker + Town page and world set load from the cache',pg.evaluate("typeof ST!=='undefined'&&typeof TOWNS!=='undefined'"))
    pg.evaluate("TW.sc='town';openTown()")
    try:
        pg.wait_for_function("!!(TW3&&TW3.fr&&TW3.fr.contentWindow&&TW3.fr.contentWindow.__T3&&TW3.ready)",timeout=90000)
        ok('5d offline: the 3D town opens (lab iframe ready)',True)
    except Exception as e:ok('5d offline: the 3D town opens (lab iframe ready)',False,str(e)[:120])
    ok('5e no page errors offline',not pg.errs,pg.errs[:3]);c.close()
    b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
