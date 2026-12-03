import sys
from playwright.sync_api import sync_playwright
sc=sys.argv[1] if len(sys.argv)>1 else 'town'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append(m.text[:160]) if m.type=='error' else 0)
    pg.goto(f'http://localhost:8123/lab3d/town3.html?s={sc}&n=0&embed=1&em=%F0%9F%98%8E');pg.wait_for_timeout(5000)
    ids=pg.evaluate("window.__T3.D.poi.filter(p=>window.__T3.IN.has(p)).map(p=>p.id+':'+p.n)");print(ids)
    for i,pid in enumerate(sys.argv[2:]):
        pg.evaluate("""(id)=>{const T=window.__T3,p=T.D.poi.find(q=>q.id===id);T.P.x=p.dx!=null?p.dx:p.x+p.w/2;T.P.z=p.y+p.h+.3;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)}""",pid);pg.wait_for_timeout(700)
        pg.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(1600)
        pg.evaluate("()=>{const T=window.__T3;0}");pg.wait_for_timeout(800)
        pg.screenshot(path=f'/tmp/in_{pid}.png')
        r=pg.evaluate("(()=>{const T=window.__T3,R=T.IN.R;T.P.x=R.spot[0];T.P.z=R.spot[1];return document.getElementById('eb').textContent})()");pg.wait_for_timeout(600);print(pid,pg.evaluate("document.getElementById('eb').textContent"))
        pg.evaluate("(()=>{const T=window.__T3,R=T.IN.R;T.P.x=R.door[0];T.P.z=R.door[1]})()");pg.wait_for_timeout(500);print(pg.evaluate("document.getElementById('eb').textContent"))
        pg.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(1200);print('out',pg.evaluate("[window.__T3.P.x.toFixed(1),window.__T3.P.z.toFixed(1),!!window.__T3.IN.active]"))
    print(errs[:4]);b.close()
