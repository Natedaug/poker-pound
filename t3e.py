import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},device_scale_factor=1,has_touch=True,is_mobile=True).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]))
    pg.goto('http://localhost:8123/index.html?e=3');pg.wait_for_timeout(2500)
    pg.evaluate("localStorage.setItem('pp_phx','{\"table_n\":1,\"play_n\":1}');document.getElementById('welcome')&&(document.getElementById('welcome').style.display='none')")
    pg.evaluate("openTown()");pg.wait_for_timeout(12000)
    print(pg.evaluate("[document.querySelector('#tw3 iframe, iframe')&&document.querySelector('iframe').getAttribute('src'),typeof TW3!=='undefined'&&TW3.ready]"))
    f=pg.frames[-1];print(f.url[:80], f.evaluate("!!window.__T3"))
    # tap-walk test and a chip collection simulation
    f.evaluate("(()=>{const T=window.__T3;T.P.x=7;T.P.z=21;})()")
    pg.evaluate("window.postMessage({pp3d:1,t:'chips',xp:150,ms:90000},'*')");pg.wait_for_timeout(500)
    print(pg.evaluate("[PROG.hunt, document.getElementById('toast')&&document.getElementById('toast').textContent]"))
    pg.screenshot(path='/tmp/t3e.png');print(logs)
    b.close()
