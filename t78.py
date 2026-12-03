import sys
from playwright.sync_api import sync_playwright
sc=sys.argv[1] if len(sys.argv)>1 else 'town'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(f'http://localhost:8123/lab3d/town3.html?s={sc}&n=0&ph='+(sys.argv[2] if len(sys.argv)>2 else '')+'&embed=1&em=%F0%9F%98%8E');pg.wait_for_timeout(5000)
    pg.evaluate("()=>{const T=window.__T3;T.P.x=9;T.P.z=17;T.rig.snap&&T.rig.snap(9,17);T.rig.dist=30;T.rig.pitch=.7}");pg.wait_for_timeout(1500)
    pg.screenshot(path=f'/tmp/ar_{sc}.png');print(errs[:3]);b.close()
