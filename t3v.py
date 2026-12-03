from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},device_scale_factor=1,has_touch=True,is_mobile=True).new_page()
    pg.goto('http://localhost:8123/lab3d/town3.html?s=sov&n=1&embed=1');pg.wait_for_timeout(6000)
    pg.evaluate("(()=>{const T=window.__T3;T.rig.dist=34;T.rig.pitch=.55;T.P.x=9;T.P.z=24;})()");pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/far.png');b.close()
