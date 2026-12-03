import sys,json
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda x:errs.append(str(x)[:200]))
    pg.goto(B+'/index.html');pg.wait_for_timeout(5000)
    print('api',pg.evaluate("typeof POUNDDRAW"),pg.evaluate("!!document.getElementById('pddraw')"))
    print('can0',pg.evaluate("POUNDDRAW.can()"))
    # simulate hands: pound 30, 4 lost hands
    r=pg.evaluate("""()=>{ST.get().pound=30;PROG.xp=500;const x0=PROG.xp;ST.get().given=120;
      for(let i=0;i<4;i++){PROG.hands++;saveProg(false)} const c=POUNDDRAW.can();const ok=POUNDDRAW.draw();
      const d=PROG.story.draw;return {c,ok,pound:ST.get().pound,xp:PROG.xp-x0,own:PROG.shop&&PROG.shop.own,d}}""")
    print(json.dumps(r))
    r2=pg.evaluate("""()=>{const c=POUNDDRAW.can();PROG.wins++;PROG.hands++;saveProg(false);return [c,POUNDDRAW.state().cold]}""");print('after',r2)
    btn=pg.query_selector('#pdbtn');print('btn',btn.bounding_box() if btn else None,btn and btn.inner_text())
    # 3/day cap and pound floor
    r3=pg.evaluate("""()=>{const o=[];for(let k=0;k<5;k++){for(let i=0;i<4;i++){PROG.hands++;saveProg(false)}ST.get().pound=50;o.push(POUNDDRAW.draw())}return o}""");print('caps',r3)
    print('errs',errs)
    # finale flow per intensity
    for it in ['light','standard','deep']:
        pg.evaluate("(it)=>{ST.setIntensity(it);PROG.story.ending=null;}",it)
        pg.evaluate("ENDINGS.start({preview:true})");pg.wait_for_timeout(1500)
        steps=[]
        for _ in range(12):
            e=pg.query_selector('#endov')
            if not e: pg.wait_for_timeout(1500);e=pg.query_selector('#endov')
            if not e:break
            w=pg.inner_text('#endov .w');steps.append(w)
            bt=pg.query_selector_all('#endov button')
            if len(bt)==0:break
            # pick first non-skip choice
            bt[0].click();pg.wait_for_timeout(1600)
        print(it,steps)
        pg.evaluate("ENDINGS._state()&&0")
    if len(sys.argv)>2: pg.screenshot(path='/tmp/fin.png')
    print('errs',errs);b.close()
