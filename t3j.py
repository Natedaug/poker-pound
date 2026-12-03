from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]))
    pg.goto('http://localhost:8123/lab3d/town3.html?n=0&embed=1');pg.wait_for_timeout(5000)
    print(pg.evaluate("""async()=>{const T=window.__T3,sl=ms=>new Promise(r=>setTimeout(r,ms));const jb=document.getElementById('jb');const o={};o.locked=jb.textContent;jb.click();o.toast=document.getElementById('toast').textContent;
      localStorage.setItem('pp3d_laps','3');location.reload();return o}"""))
    pg.wait_for_timeout(5000)
    print(pg.evaluate("""async()=>{const T=window.__T3,sl=ms=>new Promise(r=>setTimeout(r,ms));const jb=document.getElementById('jb'),o={};o.ready=jb.textContent;jb.click();await sl(2500);o.alt=+T.P.alt.toFixed(2);o.fly=T.P.fly;
      T.tap(10,100);await sl(2500);o.x=+T.P.x.toFixed(1);o.z=+T.P.z.toFixed(1);o.btn=jb.textContent;return o}"""))
    pg.screenshot(path='/tmp/t3j.png');print(logs);b.close()
