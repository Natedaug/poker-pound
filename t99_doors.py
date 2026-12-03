from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for sc in ['town','bay','port','fair','sov','shack']:
        pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s={sc}&n=0&embed=1');pg.wait_for_timeout(9000)
        r=pg.evaluate("""(()=>{const T=window.__T3,bl=T.blocked,out=[];
          for(const q of T.D.poi.filter(q=>!q.sp&&!q.local&&q.w>1)){const x=q.x+q.w/2,z=q.y+q.h+.3;if(!bl(x,z))continue;
            let best=null;for(let r=.2;r<3&&!best;r+=.2)for(let k=0;k<16;k++){const a=k*Math.PI/8,nx=x+Math.cos(a)*r,nz=z+Math.sin(a)*r;if(!bl(nx,nz)){best=[+r.toFixed(1)];break}}
            out.push(q.id+':'+(best?best[0]:'NONE'))}
          return out})()""")
        print(sc,r);pg.close()
    b.close()
