from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780}).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/supabase.min.js',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(3000)
    pg.evaluate("document.getElementById('welcome').style.display='none';Object.keys(localStorage).filter(k=>k.startsWith('pp_gs_')).forEach(k=>localStorage.removeItem(k))")
    print(pg.evaluate("typeof ppsGuide"))
    pg.evaluate("openTown()");pg.wait_for_timeout(11000);pg.screenshot(path='/tmp/g1.png')
    f=pg.frames[-1];f.evaluate("document.getElementById('mm').click()");pg.wait_for_timeout(1500)
    print(pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('pp_gs_'))"),errs);pg.screenshot(path='/tmp/g2.png');b.close()
