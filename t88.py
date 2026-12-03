from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760},device_scale_factor=1,has_touch=True,is_mobile=True,accept_downloads=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    for sea in ['winter','spring','summer','autumn']:
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1&wx=clear&season={sea}'+('&fw=1' if sea=='winter' else ''));pg.wait_for_timeout(6000)
        pg.evaluate("()=>{const T=window.__T3;const g=T.scene.children.find(c=>c.isGroup&&c.children.some(k=>k.isPointLight)&&c.children.length>=8&&c.children.length<40);const x=g.position.x,z=g.position.z;T.P.x=x;T.P.z=z+10;T.rig.snap(x,z+3);T.rig.dist=24;T.rig.pitch=.3;T.rig.yaw=0}");pg.wait_for_timeout(1500)
        pg.screenshot(path=f'/tmp/s_{sea}.jpg')
    pg.goto('http://localhost:8123/lab3d/town3.html?s=fair&n=0&embed=1&wx=clear');pg.wait_for_timeout(5000)
    pg.evaluate("window.__T3.carn.open()");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/s_menu.jpg');pg.evaluate("document.getElementById('cvx').click()")
    for gid in ['duck','darts']:
        pg.evaluate(f"window.__T3.carn.open('{gid}')");pg.wait_for_timeout(2500)
        for i in range(10):
            pg.mouse.click(60+i*30,260+(i%3)*90);pg.wait_for_timeout(250)
        pg.screenshot(path=f'/tmp/s_{gid}.jpg');pg.evaluate("document.getElementById('cvx').click()")
    pg.click('#shb');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/s_share.jpg')
    with pg.expect_download(timeout=8000) as d: pg.click('#shm button[data-k=p]')
    d.value.save_as('/tmp/s_photo.png');print('dl ok',d.value.suggested_filename)
    print(errs[:4]);b.close()
