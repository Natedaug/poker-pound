"""Startup measurement: python3 t144_measure.py [base] [--cpu 4] [--net slow4g|none] [--runs 2].
Fresh context (cold cache, no SW yet). Prints time to a visible+interactive menu, bytes (gz as served) before the menu and in total after 8 s, JS bytes by file."""
import sys,time,json,argparse,statistics as S
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('base',nargs='?',default='http://localhost:8379');ap.add_argument('--cpu',type=float,default=4);ap.add_argument('--net',default='slow4g');ap.add_argument('--runs',type=int,default=2);ap.add_argument('--settle',type=int,default=8000)
A=ap.parse_args()
NET={'slow4g':dict(offline=False,latency=150,downloadThroughput=1.6*1024*1024/8,uploadThroughput=750*1024/8),'fast3g':dict(offline=False,latency=562,downloadThroughput=1.4*1024*1024/8,uploadThroughput=0.7*1024*1024/8)}
rows=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for i in range(A.runs):
        c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
        c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort())
        pg=c.new_page();cdp=c.new_cdp_session(pg);errs=[]
        pg.add_init_script("window.__cls=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__cls.push([Math.round(e.startTime),+e.value.toFixed(4)])})).observe({type:'layout-shift',buffered:true})}catch(e){}");pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        cdp.send('Network.enable')
        if A.net in NET:cdp.send('Network.emulateNetworkConditions',NET[A.net])
        if A.cpu>1:cdp.send('Emulation.setCPUThrottlingRate',{'rate':A.cpu})
        reqs={};fin={}
        cdp.on('Network.requestWillBeSent',lambda e:reqs.__setitem__(e['requestId'],dict(url=e['request']['url'],t=time.time())))
        cdp.on('Network.loadingFinished',lambda e:fin.__setitem__(e['requestId'],(time.time(),e['encodedDataLength'])))
        t0=time.time();pg.goto(A.base+'/index.html',wait_until='commit')
        pg.wait_for_function("typeof PROG!=='undefined'&&(()=>{const m=document.getElementById('menu');return m&&getComputedStyle(m).display!=='none'&&!!document.getElementById('create')})()",timeout=240000,polling=50)
        tm=time.time()-t0;nb=sum(v[1] for k,v in fin.items() if v[0]<=time.time());jsb=sum(v[1] for k,v in fin.items() if k in reqs and reqs[k]['url'].split('?')[0].endswith('.js'))
        n_before=len(fin)
        mt=pg.evaluate('performance.now()')
        try:pg.wait_for_function('typeof PPL==="undefined"||PPL.done',timeout=120000,polling=50);pl=pg.evaluate('typeof PPL==="undefined"?0:performance.now()')
        except Exception:pl=-1
        pg.wait_for_timeout(A.settle)
        tot=sum(v[1] for v in fin.values())
        by={}
        for k,v in fin.items():
            u=reqs.get(k,{}).get('url','?').split('?')[0].replace(A.base,'');by[u]=by.get(u,0)+v[1]
        top=sorted(by.items(),key=lambda x:-x[1])[:8]
        cls=pg.evaluate('window.__cls');r=dict(menu_s=round(tm,2),menu_ms=round(mt),late_done_ms=round(pl),cls_total=round(sum(v for s,v in cls),4),cls_after_menu=round(sum(v for s,v in cls if s>mt),4),bytes_before_menu=nb,js_before_menu=jsb,total_after_settle=tot,errs=errs[:3],top=top);rows.append(r);print(json.dumps(r));c.close()
    b.close()
print('median menu_s',S.median(r['menu_s'] for r in rows),'| bytes before menu',S.median(r['bytes_before_menu'] for r in rows))
