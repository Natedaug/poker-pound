from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},device_scale_factor=2).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/supabase.min.js',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(3000)
    pg.evaluate("document.getElementById('welcome').style.display='none'");pg.evaluate("document.getElementById('disco').scrollIntoView({block:'center'})");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/d1.png')
    pg.evaluate("document.querySelector('#disco [data-k=golf]').click()");pg.wait_for_timeout(14000)
    print(pg.evaluate("[TW.open,TW3.ready]"),errs);pg.screenshot(path='/tmp/d2.png');b.close()
