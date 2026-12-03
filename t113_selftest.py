"""Runs /selftest/ in Playwright and asserts every check is PASS. usage: python3 t113_selftest.py [base_url]  (default http://localhost:8301)
Visits the game first so the service worker registers and takes control, then opens /selftest/, taps Test sound, waits for the result."""
import sys,re,json
from playwright.sync_api import sync_playwright
BASE=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8301').rstrip('/')
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':390,'height':760},is_mobile=True,has_touch=True);pg=ctx.new_page()
    ctx.route(re.compile(r'^https?://(?!localhost|127\.0\.0\.1)'),lambda r:r.abort())  # CDNs are not reachable from CI; the game must start without them
    pg.goto(BASE+'/',wait_until='domcontentloaded');pg.wait_for_timeout(3000)
    pg.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),6000))])");pg.wait_for_timeout(1500)
    # Settings shows the version line and the self-test link
    ver=json.loads(pg.evaluate("fetch('version.json',{cache:'no-store'}).then(r=>r.text())"))
    pg.evaluate("document.getElementById('tbtn')&&document.getElementById('tbtn').click()");pg.wait_for_timeout(800)
    vl=pg.evaluate("(document.getElementById('verline')||{}).textContent||''");lk=pg.evaluate("(document.getElementById('selftestlink')||{}).getAttribute&&document.getElementById('selftestlink').getAttribute('href')")
    ok=ver['build'] in vl and ver['date'] in vl and lk=='selftest/'
    print(('PASS' if ok else 'FAIL'),'settings line:',vl,'| link',lk);bad+=0 if ok else 1
    sw=re.search(r"const\s+C\s*=\s*'([^']+)'",pg.evaluate("fetch('sw.js',{cache:'no-store'}).then(r=>r.text())")).group(1)
    ok=sw==ver['build'];print(('PASS' if ok else 'FAIL'),'version.json == sw.js cache:',ver['build'],sw);bad+=0 if ok else 1
    pg.goto(BASE+'/selftest/',wait_until='domcontentloaded')
    pg.click('#snd')
    pg.wait_for_function("document.body.getAttribute('data-finished')==='1'",timeout=90000)
    pg.wait_for_timeout(500)
    # the sound result is set by the tap; the run may have finished first, so re-read
    res=pg.evaluate("window.__selftest.results()")
    for r in res:
        o=r['st']=='PASS';bad+=0 if o else 1;print(r['st'].ljust(5),r['id'].ljust(8),r['msg'][:110])
    print('overall:',pg.evaluate("document.body.getAttribute('data-result')"))
    # layout: no horizontal scroll, buttons >= 44px
    ov=pg.evaluate("document.documentElement.scrollWidth-innerWidth");hs=pg.evaluate("Math.min(...[...document.querySelectorAll('button,a.btn')].map(e=>e.getBoundingClientRect().height))")
    ok=ov<=0 and hs>=44;print(('PASS' if ok else 'FAIL'),'mobile layout overflow',ov,'min tap height',hs);bad+=0 if ok else 1
    pg.screenshot(path='/tmp/claude-0/-home-claude/290dda20-3a46-51c2-a59a-1f949e4e4073/scratchpad/selftest.png') if False else None
    b.close()
print('RESULT','OK' if not bad else f'{bad} problem(s)');sys.exit(1 if bad else 0)
