from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780}).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/supabase.min.js',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(3000)
    print(pg.evaluate("[tw3Url('port'),tw3Url('fair'),tw3Url('town')]"),errs);b.close()
