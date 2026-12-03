from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760},device_scale_factor=1,has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script("localStorage.setItem('pp3d_tix','150')")
    pg.goto('http://localhost:8123/lab3d/town3.html?s=fair&n=0&embed=1&wx=clear&ph=dusk');pg.wait_for_timeout(6500)
    pg.screenshot(path='/tmp/m_fair.jpg')
    for gid in ['skee','fortune','prizes']:
        pg.evaluate(f"window.__T3.carn.open('{gid}')");pg.wait_for_timeout(700)
        if gid!='prizes':
            for i in range(6): pg.mouse.click(190,500-i*20);pg.wait_for_timeout(400)
        pg.screenshot(path=f'/tmp/m_{gid}.jpg');pg.evaluate("document.getElementById('cvx').click()")
    print(errs[:4]);b.close()
