"""Startup harness: python3 t114_startup.py [base] [--throttle 4] [--runs 3]. Reports script-eval long tasks, time to menu-ready (#menu visible + PROG defined), idle-deferred work."""
import sys,time,statistics as S,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('base',nargs='?',default='http://localhost:8302');ap.add_argument('--throttle',type=float,default=4);ap.add_argument('--runs',type=int,default=3);ap.add_argument('--warm',type=int,default=0,help='extra same-context loads before measuring (HTTP/code cache)')
A=ap.parse_args()
INIT="""window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true})}catch(e){}"""
res=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for i in range(A.runs):
        c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
        c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort())
        pg=c.new_page();cdp=c.new_cdp_session(pg)
        if A.throttle>1:cdp.send('Emulation.setCPUThrottlingRate',{'rate':A.throttle})
        pg.add_init_script(INIT)
        for _ in range(A.warm):
            pg.goto(A.base+'/'+__import__('os').environ.get('PG','index.html'),wait_until='load');pg.wait_for_timeout(2500)
        t0=time.time();pg.goto(A.base+'/'+(__import__("os").environ.get("PG","index.html"))+'',wait_until='commit')
        pg.wait_for_function("document.readyState!='loading'&&typeof PROG!=='undefined'&&(()=>{const m=document.getElementById('menu');return m&&getComputedStyle(m).display!=='none'})()",timeout=120000,polling=50)
        tm=pg.evaluate("performance.now()")
        pg.wait_for_timeout(int(6000))
        lt=pg.evaluate("window.__lt");dcl=pg.evaluate("performance.timing.domContentLoadedEventEnd-performance.timing.navigationStart")
        fcp=pg.evaluate("(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0")
        errs=0
        r=dict(menu_ms=round(tm),dcl_ms=dcl,fcp=round(fcp),lt_n=len(lt),lt_total=round(sum(d for s,d in lt)),lt_max=round(max([d for s,d in lt] or [0])),first_lt=[(round(s),round(d)) for s,d in lt[:4]])
        res.append(r);print(r);c.close()
    b.close()
for k in ['menu_ms','dcl_ms','lt_total','lt_max']:print(k,'median',S.median(r[k] for r in res))
