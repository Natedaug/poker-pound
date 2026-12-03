from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.goto('http://localhost:8123/lab3d/town3.html?n=0&embed=1');pg.wait_for_timeout(6000)
    pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
    print(pg.evaluate("""async()=>{const T=window.__T3,sl=ms=>new Promise(r=>setTimeout(r,ms));T.P.x=3.5;T.P.z=5.3;await sl(500);const eb=document.getElementById('eb');const o={label:eb.textContent,on:eb.classList.contains('on')};eb.click();await sl(900);return o}"""))
    print([m for m in msgs if 'act' in m or 'ready' in m]);b.close()
