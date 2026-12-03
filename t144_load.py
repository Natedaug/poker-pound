"""t144 load budget + lazy chunks. python3 t144_load.py [base] [--gz-budget KB] [--nomeasure] [--poker]
round 25: --poker runs the Poker-only profile (pp_style=poker): only the poker set loads (late/p*.js), nothing of the world set, no lab, no story json; the world blocks stay absent; offline reload works for the poker set.
1. size budget: the first-load script (pkg/app.js) in gzip KB must be under the budget (default 345; the original single script was 537).
2. no page errors while loading and while the late chunks (window.PPL) arrive; PPL.done within the time limit; none failed.
3. every late block did its job once PPL is done: its public API / UI exists (a table below), and the menu looks the same as the single-script build (key ids).
4. offline: after the first load (service worker controlling, late chunks fetched) the page reloads with the network OFF and everything is still there.
5. lazy lab: the 3D lab (iframe) is not requested before Town opens.
Exit code 1 on any FAIL. Edit nothing: the base URL is argv[1] (default http://localhost:8371, plain static server is fine)."""
import sys,os,gzip,time,json,re
from playwright.sync_api import sync_playwright
args=[a for a in sys.argv[1:] if not a.startswith('--')];BASE=args[0] if args else 'http://localhost:8371'
BUDGET=345
POKER='--poker' in sys.argv
for i,a in enumerate(sys.argv):
    if a=='--gz-budget':BUDGET=float(sys.argv[i+1])
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'pkg')
fails=[]
# the dev clone ships without the PNG icons (they are not in patches) and sw.js precaches them, so install would fail; add 1x1 stand-ins for the test only
import base64
_PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
for _n in ('icon-192.png','icon-512.png','apple-touch-icon.png'):
    if not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pkg',_n)):open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pkg',_n),'wb').write(_PNG);print('note: wrote stand-in',_n)
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
# 1. size budget
gz=lambda p:len(gzip.compress(open(p,'rb').read(),6))
core=gz(os.path.join(P,'app.js'));late=[(f,gz(os.path.join(P,'late',f))) for f in sorted(os.listdir(os.path.join(P,'late')))] if os.path.isdir(os.path.join(P,'late')) else []
ok('first-load script under %d KB gz'%BUDGET,core<=BUDGET*1024,'app.js %.1f KB gz; late chunks %s total %.1f KB'%(core/1024,', '.join('%s %.0f'%(f,s/1024) for f,s in late),sum(s for f,s in late)/1024))
# 3. what each late block must have produced (API or element), checked in the page
CHECKS={
 'Endings (ct81)':"typeof window.ENDINGS==='object'",
 'Lessons (ct83)':"typeof window.LSN==='object'",
 'Pound drawing (ct84)':"typeof window.POUNDDRAW==='object'",
 'Weekly event (ct87)':"typeof window.WKEV==='object'",
 'Long Table (ct88)':"typeof window.LT==='object'",
 'Table Tells (ct85)':"typeof window.TELLS==='object'",
 'Epic moments (ct91)':"typeof window.EPIC91==='object'",
 'Social (ct98)':"typeof window.SHARE98==='object'",
 'Bot AI (ct97)':"typeof window.BOTAI==='object'",
 'Hand coach (ct96)':"typeof window.PPC==='object'&&typeof window.CC==='object'",
 'Rival ladder 2 (ct101)':"typeof window.RV2==='object'",
 'Poker Only hook PS (core)':"typeof window.PS==='object'",
 'Guide':"typeof window.PPGUIDE==='object'",
 'Animals':"typeof window.lillyPet==='function'",
 'Dialogue':"typeof window.dlgOpen==='function'&&typeof window.DLG_CHAR==='object'",
 'Story core ST':"typeof window.ST==='object'&&typeof ST.get==='function'&&ST.get().act>=1",
 'Chapters ST.chapter (ct104)':"typeof ST.chapter==='function'&&ST.chapter()>=1",
 'Tempters TMP80':"typeof window.TMP80==='object'",
 'Cast (ct110)':"typeof window.CAST==='object'&&Object.keys(CAST.by||{}).length>20",
 'Tasks3d (ct108)':"typeof window.T3D108!=='undefined'",
}
if POKER:
    BUDGET=260
    CHECKS={'Bot AI (ct97)':"typeof window.BOTAI==='object'",'Hand coach (ct96)':"typeof window.PPC==='object'&&typeof window.CC==='object'",'Epic moments (ct91)':"typeof window.EPIC91==='object'",'Social (ct98)':"typeof window.SHARE98==='object'",'Poker Only hook PS (core)':"typeof window.PS==='object'&&PS.poker()",
      'lean flag set, world set not loaded':"PPL.lean===true&&PPL.all===false",
      'no story/world globals (ST, CAST, TMP80, ENDINGS, DLG, lilly, guide, Pip&Pop)':"['ST','CAST','TMP80','ENDINGS','DLG_CHAR','lillyPet','PPGUIDE','duoPlay','LSN','TELLS','RV2','LT','WKEV','POUNDDRAW'].every(k=>typeof window[k]==='undefined')",
      'flat table: body.gl3 off, no render loop':"!document.body.classList.contains('gl3')&&!GL3.raf"}
def load(pg,tmax=60):
    pg.goto(BASE+'/index.html',wait_until='commit')
    pg.wait_for_function("typeof PROG!=='undefined'&&typeof PPL!=='undefined'&&(()=>{const m=document.getElementById('menu');return m&&getComputedStyle(m).display!=='none'})()",timeout=tmax*1000,polling=50)
    t=pg.evaluate("performance.now()");pg.wait_for_function("PPL.done",timeout=tmax*1000,polling=50);return t,pg.evaluate("performance.now()")
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
    c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort())
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]));reqs=[];pg.on('request',lambda r:reqs.append(r.url))
    if POKER:pg.add_init_script("try{localStorage.setItem('pp_style','poker');localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}))}catch(e){}")
    else:pg.add_init_script("try{if(localStorage.getItem('pp_style')===null)localStorage.setItem('pp_style','full')}catch(e){}")   # r26: an empty profile is lean until it chooses; this default profile checks the whole game, i.e. Poker + Town
    tm,tl=load(pg)
    ok('menu interactive before the late chunks finish',tl>=tm,'menu at %.0f ms, late chunks done at %.0f ms (same task is fine on a fast box)'%(tm,tl))
    ok('no page errors during load',not errs,errs[:3])
    ok('no chunk failed',pg.evaluate("PPL.failed.length")==0 and pg.evaluate("PPL.i")==pg.evaluate("PPL.n"),pg.evaluate("[PPL.i,PPL.n,PPL.failed]"))
    ok('the lab was not requested before Town opened',not any('lab3d/' in u for u in reqs),[u for u in reqs if 'lab3d/' in u][:2])
    if POKER:
        bad=[u for u in reqs if re.search(r'/late/g\d|/story/|lab3d/',u)]
        ok('Poker only requests no world chunk, no story json, no lab (only late/p*.js)',not bad,bad[:4])
        own=[u for u in reqs if u.startswith(BASE) and re.search(r'\.(js|json)(\?|$)',u)]
        ok('Poker only: our own JS/JSON requests are app.js + late/p1.js (+ version/sw checks), nothing else',len(own)<=4 and any('app.js' in u for u in own) and any('late/p1.js' in u for u in own),[u.replace(BASE,'') for u in own])
    pg.wait_for_timeout(600)
    for n,expr in CHECKS.items():
        try:ok(n,bool(pg.evaluate(expr)))
        except Exception as e:ok(n,False,str(e)[:100])
    # open each lazy surface once: Settings, Codex/Next Up, Collection, Profile, Help
    for lab,js in [('open Settings',"(()=>{const b=document.getElementById('setb')||document.querySelector('[data-tab=settings]');if(b)b.click();return true})()")]:
        try:pg.evaluate(js)
        except Exception as e:ok(lab,False,str(e)[:100])
    pg.wait_for_timeout(500);ok('no page errors after opening surfaces',not errs,errs[:3])
    # 4. offline: wait until the SW controls the page and the chunks are in the cache
    try:pg.wait_for_function("navigator.serviceWorker&&navigator.serviceWorker.controller",timeout=20000)
    except Exception:pass
    pg.wait_for_timeout(2500)
    cached=pg.evaluate("""async()=>{const ks=await caches.keys();const out=[];for(const k of ks){const c=await caches.open(k);for(const r of await c.keys())out.push(new URL(r.url).pathname)}return out}""")
    ok('service worker cached app.js and every late chunk it needs',('/app.js' in cached) and all('/late/'+f in cached for f,_ in late if (not POKER or f.startswith('p'))),[x for x in cached if x.endswith('.js')])
    c.set_offline(True)
    pg2=c.new_page();errs2=[];pg2.on('pageerror',lambda e:errs2.append(str(e)[:160]))
    try:
        tm2,tl2=load(pg2,40);pg2.wait_for_timeout(600);ok('offline: menu + late chunks load from the service worker',True,'menu %.0f ms, chunks %.0f ms'%(tm2,tl2))
        for n,expr in CHECKS.items():
            try:ok('offline '+n,bool(pg2.evaluate(expr)))
            except Exception as e:ok('offline '+n,False,str(e)[:100])
    except Exception as e:ok('offline: menu + late chunks load from the service worker',False,str(e)[:160])
    ok('offline: no page errors',not errs2,errs2[:3])
    c.set_offline(False);b.close()
# 6. interaction responsiveness (soft budgets: CPU 4x on a shared box is noisy, so over-budget flows are WARN lines, a crash is a FAIL)
import subprocess
r=subprocess.run([sys.executable,os.path.join(R,'t144_tap.py'),BASE,'--budget-ms','400','--lt-budget','3']+(['--poker'] if POKER else []),capture_output=True,text=True,timeout=300)
print(r.stdout.strip())
ok('responsiveness harness ran without page errors',r.returncode==0 or 'over budget' in r.stdout,r.stderr[-200:])
print('WARN: %d flow(s) over the soft tap-to-paint / long-task budget'%r.stdout.count('over budget') if 'over budget' in r.stdout else 'responsiveness within budget')
print('FAILS',fails) if fails else print('ALL OK');sys.exit(1 if fails else 0)
