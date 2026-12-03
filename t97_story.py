from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(5000)
    print(pg.evaluate("""(()=>{const s=window.ST;if(!s)return 'no ST';const g=s.get();return JSON.stringify({keys:Object.keys(g).slice(0,14),act:g.act,hasTempt:typeof window.TEMPT,hasEnd:typeof window.ENDINGS,hasFrag:typeof window.FRAG})})()"""))
    print(pg.evaluate("document.body.innerText.includes('Next Up')||document.body.innerText.includes('NEXT UP')"))
    print(pg.evaluate("[...document.querySelectorAll('*')].filter(e=>/Pound/i.test(e.textContent)&&e.children.length==0).length"))
    print('errs',errs);b.close()
