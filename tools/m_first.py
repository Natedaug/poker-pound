"""first-visit measurement: python3 m_first.py BASE [label]. Cold cache, fresh storage, 4x CPU, slow 4G. Reports bytes/requests to chooser visible, then taps Poker only and reports time to first hand (table + cards)."""
import sys,time,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1];LAB=sys.argv[2] if len(sys.argv)>2 else ''
cpu=4;net=not('--nonet' in sys.argv)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2)
    c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort())
    pg=c.new_page();errs=[];reqs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    sizes={}
    def onresp(r):
        try:
            sizes[r.url]=len(r.body())
        except Exception:pass
    pg.on('response',onresp);pg.on('request',lambda r:reqs.append((time.time(),r.url.replace(BASE,''))))
    cd=c.new_cdp_session(pg);cd.send('Emulation.setCPUThrottlingRate',{'rate':cpu})
    if net:cd.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':int(1.6*1024*1024/8),'uploadThroughput':int(750*1024/8)})
    t0=time.time();pg.goto(BASE+'/index.html',wait_until='commit')
    pg.wait_for_selector('#pfchoose.on',timeout=120000);tc=time.time()-t0
    snap=lambda:(len(reqs),sum(sizes.get(BASE+u,0) for _,u in reqs))
    nreq,nb=snap();reqs_at=[u for _,u in reqs]
    pg.wait_for_timeout(6000);n2,b2=snap()
    t1=time.time();pg.click('#pfopt-poker')
    pg.wait_for_function("typeof MP!=='undefined'||true");
    try:
        pg.wait_for_function("typeof PROG!=='undefined'&&typeof PPL!=='undefined'&&PPL.done&&document.getElementById('pfquick')&&getComputedStyle(document.getElementById('menu')).display!=='none'&&!document.getElementById('pfchoose')",timeout=120000)
    except Exception as e:print('menu wait',e)
    tm=time.time()-t1
    t2=time.time();pg.click('#pfquick')
    try:
        pg.wait_for_function("typeof MP!=='undefined'&&MP&&typeof P!=='undefined'&&P[ME]&&P[ME].hand&&P[ME].hand.length==2&&document.querySelectorAll('#you .card, #hole .card, .hole .card').length>=0",timeout=120000)
    except Exception as e:print('hand wait',e)
    th=time.time()-t2
    late=sorted(set(u.split('?')[0] for _,u in reqs if '/late/' in u or '/story/' in u or 'lab3d' in u))
    print(sorted([(u.split('?')[0],sizes.get(BASE+u,0)//1024) for _,u in reqs]))
    print(json.dumps({'label':LAB,'time_to_chooser_s':round(tc,2),'reqs_at_chooser':nreq,'bytes_at_chooser_KB':round(nb/1024),'reqs_6s_later':n2,'bytes_6s_later_KB':round(b2/1024),'after_choice_menu_s':round(tm,2),'quick_seat_to_hand_s':round(th,2),'total_reqs':len(reqs),'total_KB':round(sum(sizes.get(BASE+u,0) for _,u in reqs)/1024),'world_like_requests':late,'errs':errs[:3],'url':pg.url}))
    pg.screenshot(path='/tmp/rf/first_%s.png'%LAB)
