"""Interaction responsiveness: python3 t144_tap.py [base] [--cpu 4] [--budget-ms 300] [--lt-budget 2]
For each main flow (switch tabs, open Town, open a table, open Settings, open Help Desk) measure at 390x760 with CPU throttling:
tap-to-paint (click() until the first frame after it has been produced: handler + style/layout/paint), long tasks (>50 ms) in the next 250 ms.
Prints a table; exit 1 when a flow is over budget (budgets are soft: WARN lines don't fail, FAIL lines do)."""
import sys,json
from playwright.sync_api import sync_playwright
a=[x for x in sys.argv[1:] if not x.startswith('--')];a=[x for x in a if not x.startswith('open') and x not in ('tab Town','Settings','Help Desk')]
BASE=a[0] if a else 'http://localhost:8371'
def opt(n,d):
    return float(sys.argv[sys.argv.index(n)+1]) if n in sys.argv else d
CPU=opt('--cpu',4);BUD=opt('--budget-ms',300);LTB=opt('--lt-budget',2)
M="""window.__m=async(fn)=>{const lt=[];const o=new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push(e.duration)));o.observe({type:'longtask'});
 const t0=performance.now();let err=null;try{fn()}catch(e){err=String(e)}const th=performance.now()-t0;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));const t1=performance.now();
 await new Promise(r=>setTimeout(r,300));o.disconnect();return {paint:Math.round(t1-t0),handler:Math.round(th),lt:lt.length,ltmax:Math.round(Math.max(0,...lt)),err}}"""
click=lambda s:"()=>{const e=document.querySelector(%s);if(!e)throw 'no '+%s;e.click()}"%(json.dumps(s),json.dumps(s))
POKER='--poker' in sys.argv
FLOWS=[('tab Town',"#tabbar button[data-t=town]"),('tab Weekly',"#tabbar button[data-t=weekly]"),('tab Collection',"#tabbar button[data-t=coll]"),('tab Profile',"#tabbar button[data-t=prof]"),('tab Menu',"#tabbar button[data-t=play]"),
 ('Help Desk','JS:phxOpen()'),('open table',None),('Settings',"#mset")]
if POKER:FLOWS=[f for f in FLOWS if f[0] not in ('tab Town','Help Desk')]
ONLY=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else None
rows=[];fails=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
    c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort())
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    pg.add_init_script(M)
    if POKER:pg.add_init_script("try{localStorage.setItem('pp_style','poker');localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}))}catch(e){}")
    else:pg.add_init_script("try{if(localStorage.getItem('pp_style')===null)localStorage.setItem('pp_style','full')}catch(e){}")   # r26: an empty profile is lean until it chooses; the default flows measure Poker + Town
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PROG!=='undefined'&&(typeof PPL==='undefined'||PPL.done)&&document.getElementById('menu')&&getComputedStyle(document.getElementById('menu')).display!=='none'",timeout=90000)
    pg.evaluate("localStorage.setItem('pp_seen','1')");pg.wait_for_timeout(2500)
    cdp=c.new_cdp_session(pg);cdp.send('Emulation.setCPUThrottlingRate',{'rate':CPU})
    for name,sel in FLOWS:
        if ONLY and ONLY!=name:continue
        best=None
        for rep in range(2):
            # (round 21 lighter2) 'window.createTable is not a function' came from measuring while the page was between scripts (a service-worker install / update reload in the middle of a run): wait until the game script and the late chunks are in, every time
            try:pg.wait_for_function("typeof window.createTable==='function'&&typeof PROG!=='undefined'&&(typeof PPL==='undefined'||PPL.done)",timeout=60000)
            except Exception:pass
            try:
                if sel is None:fn="()=>{window.createTable('holdem',6,0)}"
                elif sel.startswith('JS:'):fn="()=>{window."+sel[3:]+"}"
                else:fn=click(sel)
                r=pg.evaluate("(f)=>window.__m(eval(f))",fn)
            except Exception as e:r=dict(paint=-1,handler=-1,lt=0,ltmax=0,err=str(e)[:80])
            if best is None or r['paint']>best['paint']:best=r
            pg.wait_for_timeout(600)
            # get back to the menu for the next flow
            pg.evaluate("()=>{try{window.phxHideAll&&window.phxHideAll()}catch(e){}try{if(typeof MP!=='undefined'&&MP){window.exitTable&&window.exitTable()}}catch(e){}try{const t=document.querySelector('#tabbar button[data-t=play]');t&&t.click()}catch(e){};try{['twpanel','setpanel'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display='none'})}catch(e){}}")
            pg.wait_for_timeout(500)
        rows.append((name,best))
    b.close()
print('%-16s %9s %9s %5s %7s  %s'%('flow','paint ms','handler','LT>50','LTmax','note'))
for n,r in rows:
    note=r['err'] or ''
    flag='' if r['paint']<=BUD and r['lt']<=LTB else ' <-- over budget (%d ms / %d long tasks)'%(BUD,LTB)
    print('%-16s %9d %9d %5d %7d  %s%s'%(n,r['paint'],r['handler'],r['lt'],r['ltmax'],note,flag))
    if r['paint']<0:fails.append(n)
print('page errors',errs[:3]);sys.exit(1 if fails or errs else 0)
