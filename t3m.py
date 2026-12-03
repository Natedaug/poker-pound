from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]));msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.goto('http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1');pg.wait_for_timeout(5000)
    pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
    pg.screenshot(path='/tmp/mm1.png')
    pg.evaluate("document.getElementById('mm').click()");pg.wait_for_timeout(700);pg.screenshot(path='/tmp/mm2.png')
    print(pg.evaluate("""async()=>{const T=window.__T3,sl=ms=>new Promise(r=>setTimeout(r,ms));const bx=document.getElementById('mmbig').getBoundingClientRect();
      return [Math.round(bx.width),Math.round(bx.height)]}"""))
    pg.evaluate("document.getElementById('mmw').click()");pg.wait_for_timeout(300)
    print(msgs[-1:],logs);b.close()
