import sys
sys.path.insert(0,'/home/claude/work/tr7')
import drone2 as d
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':540,'height':960},device_scale_factor=1,has_touch=True,is_mobile=True).new_page()
    for sea in ['winter','spring','summer','autumn']:
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1&wx=clear&season={sea}');pg.wait_for_timeout(5500)
        pg.add_style_tag(content='*{visibility:hidden!important}canvas{visibility:visible!important}')
        pg.evaluate("document.querySelectorAll('canvas').forEach(c=>{if(c.clientWidth<300)c.style.display='none'})")
        W,H=pg.evaluate("[window.__T3.D.w,window.__T3.D.h]")
        st=pg.evaluate("(()=>{const T=window.__T3;const g=T.scene.children.find(c=>c.isGroup&&c.children.some(k=>k.isPointLight)&&c.children.length>=8&&c.children.length<40);return g?[g.position.x,g.position.z]:null})()")
        pg.evaluate("window.__T3.FC.off=1")
        pg.evaluate(d.JS,list(d.path("townsnow",.5,W,H,st)));pg.screenshot(path=f'/tmp/q_{sea}.jpg')
    b.close()
