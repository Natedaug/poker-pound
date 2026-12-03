import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for sc in ['port','fair']:
        D=json.load(open(f'lab-src/data/{sc}.json'))
        pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
        msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s={sc}&n=0&embed=1');pg.wait_for_timeout(5000)
        pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
        for o in D['poi']:
            if o['id']!='exit_dn':continue
            x=o['x']+o.get('dx',0)+.5;y=o['y']+o.get('dy',0)+.5
            r=pg.evaluate("""async([x,z])=>{const T=window.__T3,sl=ms=>new Promise(r=>setTimeout(r,ms));T.P.x=x;T.P.z=z;await sl(400);const eb=document.getElementById('eb');return [eb.textContent,eb.classList.contains('on')]}""",[9,27.2])
            print(sc,o['id'],r)
        print([m for m in msgs if 'ready' in m][:1]);pg.close()
    b.close()
