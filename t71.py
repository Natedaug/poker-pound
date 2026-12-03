from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n in (0,1):
        pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s=bay&n={n}&embed=1');pg.wait_for_timeout(5000)
        pg.evaluate("()=>{const T=window.__T3;T.P.x=13;T.P.z=9.6}");pg.wait_for_timeout(1800)
        pg.screenshot(path=f'/tmp/rb{n}.png');print(n,errs[:3]);pg.close()
    b.close()
