"""Frame-cost proxy for epic.js (swiftshader, so only relative numbers matter): python3 t105_epicperf.py [base_url] [scene]
Loads the lab with ?ep=0 (off), 1 (phone tier), 2 (full) twice, interleaved, and prints median frame ms, draw calls, triangles, and CPU ms per epic.update."""
import sys,statistics as S
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8261'
sc=sys.argv[2] if len(sys.argv)>2 else 'town'
JS="""async()=>{const T=window.__T3,r=T.gfx.renderer;const ft=[];let last=performance.now();
 await new Promise(res=>{let n=0;const f=(now)=>{ft.push(now-last);last=now;if(++n<70)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
 ft.splice(0,10);ft.sort((a,b)=>a-b);
 let cpu=0;if(T.epic.update){const t0=performance.now();for(let i=0;i<400;i++)T.epic.update(i*.016,.016);cpu=(performance.now()-t0)/400;}
 return {med:ft[ft.length>>1],calls:r.info.render.calls,tris:r.info.render.triangles,cpu}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    res={0:[],1:[],2:[]}
    for rnd in range(2):
        for ep in [0,1,2]:
            pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
            pg.goto(f'{B}/lab3d/town3.html?s={sc}&embed=1&rv=0&n=0&ep={ep}&q=1');pg.wait_for_function("window.__T3",timeout=90000);pg.wait_for_timeout(5000)
            r=pg.evaluate(JS);res[ep].append(r);print(ep,rnd,{k:round(v,2) for k,v in r.items()},flush=True);pg.close()
    for ep in res: print('ep',ep,'median frame ms',round(S.median([r['med'] for r in res[ep]]),1),'calls',res[ep][0]['calls'],'tris',res[ep][0]['tris'],'epic.update cpu ms',round(res[ep][0]['cpu'],4))
    b.close()
