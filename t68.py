import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(**p.devices['iPhone 13']);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8123/lab3d/town.html?embed=1&season=auto&wx=auto&n=auto');pg.wait_for_timeout(7000)
    print('quality',pg.evaluate("quality"),'start',pg.evaluate("[+P.x.toFixed(2),+P.z.toFixed(2)]"))
    pg.screenshot(path='/tmp/s3_ph0.png')
    pg.touchscreen.tap(195,640);pg.wait_for_timeout(6000)
    print('after tap',pg.evaluate("[+P.x.toFixed(2),+P.z.toFixed(2),P.tx,(P.wp||[]).length]"))
    pg.screenshot(path='/tmp/s3_ph1.png');print(errs[:3]);b.close()
