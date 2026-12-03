from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760},device_scale_factor=1,has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    for sc in ['town','port','fair','sov','bay','shack']:
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s={sc}&n=0&embed=1&wx=clear&ph=night');pg.wait_for_timeout(5500)
        st=pg.evaluate("(()=>{const T=window.__T3;const g=T.scene.children.find(c=>c.isGroup&&c.children.some(k=>k.isPointLight)&&c.children.length>=8&&c.children.length<40);return g?[g.position.x,g.position.z]:null})()")
        print(sc,st)
        if st:
            pg.evaluate("(a)=>{const T=window.__T3;T.P.x=a[0];T.P.z=a[1]+9;T.rig.snap(a[0],a[1]+9);T.rig.dist=22;T.rig.pitch=.5}",st);pg.wait_for_timeout(800);pg.screenshot(path=f'/tmp/sh_{sc}.jpg')
    pg.goto('http://localhost:8123/lab3d/town3.html?s=fair&n=0&embed=1&wx=clear&ph=night');pg.wait_for_timeout(5000)
    pg.evaluate("window.__T3.carn.open('prizes')");pg.wait_for_timeout(400);pg.screenshot(path='/tmp/sh_prize.jpg');pg.evaluate("document.getElementById('cvx').click()")
    pg.evaluate("window.__T3.startRide()");pg.wait_for_timeout(11000);pg.screenshot(path='/tmp/sh_ride.jpg')
    print(errs[:4]);b.close()
