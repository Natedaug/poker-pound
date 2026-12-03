from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/supabase.min.js',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(3000)
    pg.evaluate("document.getElementById('welcome').style.display='none'");pg.evaluate("lillyVisit()");pg.wait_for_timeout(1600)
    pg.screenshot(path='/tmp/l1.png')
    pg.evaluate("document.getElementById('lilly').click()");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/l2.png')
    pg.wait_for_timeout(3000);print(pg.evaluate("[PROG.xp,PROG.lilly,document.getElementById('lilly').className]"),errs);b.close()
