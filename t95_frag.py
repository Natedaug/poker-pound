import sys,json
from playwright.sync_api import sync_playwright
BASE=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8222')
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for sc in (sys.argv[2].split(',') if len(sys.argv)>2 else ['town']):
        pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append(m.text[:160]) if m.type=='error' else None)
        pg.goto(f'{BASE}/lab3d/town3.html?s={sc}&n=0&embed=1');pg.wait_for_timeout(9000)
        r=pg.evaluate("""()=>{const d=window.__T3&&window.__T3.story&&window.__T3.story.debug();if(!d)return 'nostory';return {regs:d.regs.map(r=>[r.r.id,Math.round(r.x*10)/10,Math.round(r.z*10)/10]),frag:!!d.FD,plaque:!!d.plaque,P:[window.__T3.P.x,window.__T3.P.z]}}""")
        print(sc,r,errs[:4])
        pg.close()
    b.close()
