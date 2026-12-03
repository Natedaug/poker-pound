from playwright.sync_api import sync_playwright
L=[('dustbowl','floppy','ragscarf'),('rolled','newsboy','varsity'),('highroller','tophat','bow'),('count','crown','silk')]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for i,(f,h,n) in enumerate(L):
        pg=b.new_context(viewport={'width':390,'height':500},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1&em=%F0%9F%98%8E&fit={f}&head={h}&neck={n}');pg.wait_for_timeout(5000)
        pg.evaluate("()=>{const T=window.__T3;if(T.zoom)T.zoom(.4)}")
        pg.wait_for_timeout(800);pg.screenshot(path=f'/tmp/fit{i}.png',clip={'x':95,'y':150,'width':200,'height':200});print(i,errs[:2]);pg.close()
    b.close()
