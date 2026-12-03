from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':780},device_scale_factor=2).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/supabase.min.js',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'))
    pg.goto('http://localhost:8123/index.html');pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('welcome').style.display='none'");pg.evaluate("createTable('holdem',6)");pg.wait_for_timeout(5000)
    print(pg.evaluate("""(()=>{const me=P[ME];over=false;me.fold=false;me.empty=false;me.hand=[{r:14,s:0},{r:9,s:0}];board=[{r:5,s:0},{r:12,s:0},{r:3,s:2}];curBet=40;me.bet=0;return [calc?1:0]})()""") if False else pg.evaluate("""(()=>{const me=P[ME];over=false;me.fold=false;me.empty=false;me.hand=[{r:14,s:0},{r:9,s:0}];board=[{r:5,s:0},{r:12,s:0},{r:3,s:2}];curBet=40;me.bet=0;return 1})()"""))
    pg.wait_for_timeout(900);print(pg.evaluate("document.getElementById('drawodds')&&document.getElementById('drawodds').innerText"),errs);pg.screenshot(path='/tmp/do1.png')
    pg.evaluate("(()=>{const me=P[ME];me.hand=[{r:8,s:1},{r:9,s:0}];board=[{r:6,s:2},{r:7,s:3},{r:13,s:0},{r:2,s:1}];curBet=0})()");pg.wait_for_timeout(900)
    print(pg.evaluate("document.getElementById('drawodds').innerText"));b.close()
