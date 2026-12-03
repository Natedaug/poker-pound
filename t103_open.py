from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(5000)
    r=pg.evaluate("""(()=>{const n=CX.length,open=CX.filter(cxHas).length,earned=CX.filter(cxEarned).length;
      const lg=CX.filter(it=>it.r==='legendary'&&it.how[0]==='p')[0]||CX.filter(it=>it.r==='legendary')[0];
      cxEquip(lg);return {n,open,earned,eq:JSON.stringify(PROG.shop.eq),item:lg.k+':'+lg.id}})()""")
    print(r)
    pg.evaluate("drawShop()");print('shop draws', pg.evaluate("document.querySelectorAll('#shoplist .cxi.lk').length"),'locked tiles')
    print(errs);b.close()
