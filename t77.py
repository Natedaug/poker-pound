from playwright.sync_api import sync_playwright
L=[('plain','none','none'),('dustbowl','floppy','ragscarf'),('highroller','tophat','bow')]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for i,(f,h,n) in enumerate(L):
        pg=b.new_context(viewport={'width':390,'height':520},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1&em=%F0%9F%98%8E&fit={f}&head={h}&neck={n}');pg.wait_for_timeout(5000)
        pg.evaluate("()=>{const T=window.__T3;T.rig.dist=7;T.rig.pitch=.45;T.P.tx=T.P.x+3;T.P.tz=T.P.z}")
        pg.wait_for_timeout(1200);pg.screenshot(path=f'/tmp/rg{i}.png');print(i,errs[:3]);pg.close()
    b.close()
