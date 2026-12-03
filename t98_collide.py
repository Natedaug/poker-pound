from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for sc in ['town','bay','port','fair','sov','shack']:
        pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        pg.goto(f'http://localhost:8123/lab3d/town3.html?s={sc}&n=0&embed=1');pg.wait_for_timeout(9000)
        r=pg.evaluate("""(()=>{const T=window.__T3,D=T.D;const bl=T.blocked;
          const pois=D.poi.filter(q=>!q.sp&&!q.local&&q.w>1);
          const solid=pois.filter(q=>bl(q.x+q.w/2,q.y+q.h/2)).length;
          const spawnBlocked=bl(T.P.x,T.P.z);
          const chips=(T.quest.chips||[]);const cb=chips.filter(c=>c.x!=null&&bl(c.x,c.z)).length;
          const doorBlocked=pois.filter(q=>bl(q.x+q.w/2,q.y+q.h+.3)).length;
          return {pois:pois.length,solid,spawnBlocked,chips:chips.length,chipsBlocked:cb,doorsBlocked:doorBlocked}})()""")
        print(sc,r,errs);pg.close()
    b.close()
