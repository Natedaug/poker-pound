import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]));msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.goto('http://localhost:8123/lab3d/town3.html?s=port&n=0&embed=1');pg.wait_for_timeout(5500)
    pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
    pg.evaluate("(()=>{const T=window.__T3;T.P.x=14.6;T.P.z=15.9})()");pg.wait_for_timeout(600)
    pg.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(1200);pg.screenshot(path='/tmp/s0.png')
    pg.evaluate("document.getElementById('stee').click()");pg.wait_for_timeout(2500)
    done=False
    for k in range(10):
        if pg.evaluate("document.getElementById('sres').classList.contains('on')"):break
        ph=pg.evaluate("document.getElementById('shud').textContent")
        pg.mouse.move(195+(k%3-1)*14,540);pg.mouse.down();pg.mouse.move(195+(k%3-1)*14,540+28+(k%4)*4,steps=5);pg.wait_for_timeout(200)
        if k==1:pg.screenshot(path='/tmp/s1.png')
        pg.mouse.up();pg.wait_for_timeout(5000)
        if k==3:pg.screenshot(path='/tmp/s2.png')
    pg.wait_for_timeout(2000);pg.screenshot(path='/tmp/s3.png')
    print(pg.evaluate("document.getElementById('shud').textContent"),logs,[m for m in msgs if 'shuf' in m][-2:]);b.close()
