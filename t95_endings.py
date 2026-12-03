import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8224'
shots=len(sys.argv)>2
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for e in ['A','B']:
        pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
        errs=[];pg.on('pageerror',lambda x:errs.append(str(x)[:160]));pg.on('console',lambda m:errs.append(m.text[:160]) if m.type=='error' else 0)
        msgs=[];pg.evaluate("1")
        pg.add_init_script("window.__m=[];addEventListener('message',e=>{if(e.data&&e.data.t==='story')__m.push(e.data)})") if False else None
        pg.goto(f'{B}/lab3d/town3.html?s=sov&n=1&embed=1&ending={e}&nick=Tester')
        pg.wait_for_timeout(9000)
        st=pg.evaluate("window.__T3.endings.state()");print(e,'t~9s',st)
        if shots: pg.screenshot(path=f'/tmp/end_{e}_1.png')
        pg.wait_for_timeout(9000)
        st=pg.evaluate("window.__T3.endings.state()");print(e,'t~18s',st)
        if shots: pg.screenshot(path=f'/tmp/end_{e}_2.png')
        btn=pg.query_selector('#endcine button');print('skip btn',bool(btn), btn and btn.bounding_box())
        if btn: btn.click(); pg.wait_for_timeout(2500)
        st=pg.evaluate("window.__T3.endings.state()");print(e,'after skip',st,'cine gone',pg.query_selector('#endcine') is None)
        if shots: pg.screenshot(path=f'/tmp/end_{e}_3.png')
        print('errs',errs[:4]);pg.close()
    b.close()
