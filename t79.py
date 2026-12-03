from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for sc in ['town','bay','port','fair','sov','shack']:
        pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]));pg.goto(f'http://localhost:8123/lab3d/town3.html?s={sc}&n=1&embed=1');pg.wait_for_timeout(4500)
        fps=pg.evaluate("document.getElementById('fps')?document.getElementById('fps').textContent:''")
        print(sc,errs[:2],pg.evaluate("window.__T3?'ok':'no T3'"));pg.close()
    b.close()
