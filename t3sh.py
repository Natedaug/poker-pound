from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]));msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.goto('http://localhost:8123/lab3d/town3.html?s=port&n=0&embed=1');pg.wait_for_timeout(5500)
    pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
    # door reachable?
    print(pg.evaluate("""async()=>{const T=window.__T3,sl=ms=>new Promise(r=>setTimeout(r,ms));const p=T.scene?null:null;T.P.x=14.6;T.P.z=15.9;await sl(500);const eb=document.getElementById('eb');return [eb.textContent,eb.classList.contains('on'),T.blocked(14.6,15.9)]}"""))
    pg.screenshot(path='/tmp/sh0.png')
    pg.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(1500)
    pg.evaluate("document.getElementById('stee').click()");pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/sh1.png')
    for k in range(8):
        pg.wait_for_timeout(300)
        ph=pg.evaluate("document.getElementById('shud').textContent")
        pg.mouse.move(195,520);pg.mouse.down();pg.mouse.move(195+(k%3-1)*10,520+40,steps=6);pg.wait_for_timeout(250)
        if k==0:pg.screenshot(path='/tmp/sh2.png')
        pg.mouse.up();pg.wait_for_timeout(5500)
    pg.screenshot(path='/tmp/sh3.png')
    print(pg.evaluate("document.getElementById('shud').textContent"),[m for m in msgs if 'shuf' in m][-3:],logs);b.close()
