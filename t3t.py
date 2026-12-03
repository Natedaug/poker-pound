import sys
from playwright.sync_api import sync_playwright
q=sys.argv[1] if len(sys.argv)>1 else 'n=0'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True,is_mobile=True).new_page()
    logs=[];pg.on('console',lambda m:logs.append(m.type+': '+m.text[:200]));pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]))
    pg.goto('http://localhost:8123/lab3d/town3.html?'+q+'&embed=1');pg.wait_for_timeout(9000)
    print(pg.url, pg.evaluate("!!window.__T3"))
    pg.screenshot(path='/tmp/t3a.png')
    print('\n'.join(logs[:15]))
    b.close()
