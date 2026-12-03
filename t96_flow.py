import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
def wait(pg,fn,n=150):
    for i in range(n):
        try:
            if fn():return True
        except Exception:pass
        pg.wait_for_timeout(1000)
    return False
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda x:errs.append(str(x)[:200]))
    pg.goto(B+'/index.html?ending=B');pg.wait_for_timeout(3000);pg.evaluate("document.querySelectorAll('#welcome').forEach(e=>e.remove())")
    fr=lambda:next((f for f in pg.frames if 'town' in f.url and f!=pg.main_frame),None)
    def skip():
        bt=pg.query_selector('#endskip');bb=bt.bounding_box();print('skip btn',int(bb['width']),int(bb['height']));bt.click()
    print('cine',wait(pg,lambda:pg.query_selector('#endskip')))
    skip()
    print('endcard preview',wait(pg,lambda:pg.query_selector('#endov h3')),pg.evaluate("document.querySelector('#endov').innerText.slice(0,80)"))
    pg.click('#endov button.g');pg.wait_for_timeout(800);print('closed',pg.query_selector('#endov') is None)
    print('preview saved?',pg.evaluate("[PROG.story.ending,localStorage.getItem('pp_ending')]"))
    pg.evaluate("ENDINGS.start()");wait(pg,lambda:pg.query_selector('#endov button'),10)
    def click(t):
        for bt in pg.query_selector_all('#endov button'):
            if t in bt.inner_text():bt.click();return True
    click('Continue')
    for t in ['Take the key','Take the gate key','Take the whole pot','Leave it blank']:
        pg.wait_for_timeout(1800);print(t,click(t))
    print('cine2',wait(pg,lambda:pg.query_selector('#endskip')));skip()
    print('endcard',wait(pg,lambda:pg.query_selector('#endov h3')),pg.evaluate("document.querySelector('#endov').innerText.slice(0,120)"))
    print('saved',pg.evaluate("[PROG.story.ending,localStorage.getItem('pp_ending'),JSON.stringify(PROG.story.finale)]"))
    pg.screenshot(path='/tmp/flow_B.png')
    # replay the final choice, choose names -> A
    click('Try the last choice again');pg.wait_for_timeout(1500);print('replay beat',pg.evaluate("document.querySelector('#endov').innerText.slice(0,60)"))
    click('Write every name');print('cine3',wait(pg,lambda:pg.query_selector('#endskip')));skip()
    wait(pg,lambda:pg.query_selector('#endov h3'))
    print('after replay',pg.evaluate("[PROG.story.ending,localStorage.getItem('pp_ending'),document.querySelector('#endov h3').innerText]"))
    print('errs',errs[:4]);b.close()
