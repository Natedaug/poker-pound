from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760},device_scale_factor=1,has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append(m.text[:160]) if m.type=='error' else None)
    pg.goto('http://localhost:8123/lab3d/town3.html?s=fair&n=0&embed=1&wx=clear');pg.wait_for_timeout(6000)
    pg.screenshot(path='/tmp/f_view.jpg')
    for gid in ['ring','whack','cans','striker']:
        pg.evaluate(f"window.__T3.carn.open('{gid}')");pg.wait_for_timeout(500)
        for i in range(8):
            pg.mouse.click(200,300+i*20);pg.wait_for_timeout(350)
        pg.screenshot(path=f'/tmp/f_{gid}.jpg')
        pg.evaluate("document.getElementById('cvx').click()")
    pg.evaluate("window.__T3.startRide()");pg.wait_for_timeout(9000);pg.screenshot(path='/tmp/f_ride.jpg')
    print(pg.evaluate("[window.__T3.ride()&&window.__T3.ride().t, window.__T3.P.alt]"))
    pg.evaluate("window.__T3.endRide()");pg.wait_for_timeout(500)
    print(pg.evaluate("[window.__T3.P.x,window.__T3.P.alt]"),errs[:5]);b.close()
