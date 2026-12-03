from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]));msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.goto('http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1');pg.wait_for_timeout(5000)
    pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d));localStorage.removeItem('pp3d_disc_town')")
    print(pg.evaluate("""async()=>{const T=window.__T3,sl=ms=>new Promise(r=>setTimeout(r,ms));const e=document.getElementById('disc');const o={before:e.textContent};
      for(const s of T.disc.spots){T.P.x=s.x;T.P.z=s.z;await sl(400)}o.after=e.textContent;return o}"""))
    print(logs);print(msgs[-1:]);b.close()
