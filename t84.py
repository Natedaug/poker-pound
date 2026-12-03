from playwright.sync_api import sync_playwright
from PIL import Image
ids=['tee_bang','tee_lucky','tee_pelicans','cd_argyle','cd_prep','tee_picnic']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':430,'height':764},has_touch=True,is_mobile=True,device_scale_factor=2).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8123/lab3d/town3.html?s=town&n=0&embed=1&em=%F0%9F%98%8E');pg.wait_for_timeout(5000)
    pg.evaluate("(()=>{const T=window.__T3;T.rig.dist=9;T.rig.pitch=1.0})()");pg.wait_for_timeout(600)
    ims=[]
    for i in ids:
        pg.evaluate("(i)=>window.postMessage({pp3d:1,t:'fit',fit:i,head:'none',neck:'none'},'*')",i)
        pg.evaluate("(i)=>{const T=window.__T3;}",i)
        pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/c.png');im=Image.open('/tmp/c.png');w,h=im.size;ims.append(im.crop((w//2-170,h//2-230,w//2+170,h//2+140)))
    W=Image.new('RGB',(340*6,370));[W.paste(m,(340*k,0)) for k,m in enumerate(ims)];W.save('/tmp/lab_fits.png');print(errs[:3])
