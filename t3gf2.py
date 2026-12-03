from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]));msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.goto('http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1');pg.wait_for_timeout(5000)
    pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
    pg.evaluate("(()=>{const T=window.__T3;T.P.x=21.8;T.P.z=13.6;T.rig.snap(21.8,12);T.rig.pitch=1.1})()");pg.wait_for_timeout(1200)
    pg.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(1500)
    pg.evaluate("document.getElementById('gtee').click()");pg.wait_for_timeout(2200)
    pg.screenshot(path='/tmp/gp0.png')
    pg.mouse.move(195,560);pg.mouse.down();pg.mouse.move(195,610,steps=6);pg.wait_for_timeout(400);pg.screenshot(path='/tmp/gp1.png');pg.mouse.up();pg.wait_for_timeout(6000)
    pg.evaluate("document.getElementById('gretry').click()");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/gp2.png')
    print(logs,[m for m in msgs if 'golf' in m],pg.evaluate("document.getElementById('ghud').textContent"));b.close()
