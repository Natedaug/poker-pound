import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':430,'height':764},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1&em=%F0%9F%98%8E');pg.wait_for_timeout(5500)
    ids=pg.evaluate("window.__T3.D.poi.filter(p=>window.__T3.IN.has(p)).map(p=>p.id)");print(ids)
    pg.screenshot(path='tr7/st/town.png')
    for pid in [i for i in ids if i in ('home','school','tourney','alley')]:
        pg.evaluate("""(id)=>{const T=window.__T3,p=T.D.poi.find(q=>q.id===id);T.P.x=p.dx!=null?p.dx:p.x+p.w/2;T.P.z=p.y+p.h+.3;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)}""",pid);pg.wait_for_timeout(1200)
        pg.screenshot(path=f'tr7/st/ext_{pid}.png')
        pg.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(2200)
        pg.screenshot(path=f'tr7/st/in_{pid}.png')
        pg.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(1200)
    print(errs[:3]);b.close()
