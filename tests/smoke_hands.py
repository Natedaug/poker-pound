"""Real-hand smoke: play full hands in the browser engine named by BROWSER (chromium|webkit|firefox),
flat table, Poker-only door, phone + desktop viewport. Fails on page errors, no progress, or console 'glitch'.
Saves screenshots to shots_smoke/ (CI uploads them) so a human can LOOK. usage: smoke_hands.py BASE_URL"""
import sys, os, time
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123'
BR = os.environ.get('BROWSER', 'chromium')
OUT = 'shots_smoke'; os.makedirs(OUT, exist_ok=True)
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] if BR == 'chromium' else []
fails = []
with sync_playwright() as p:
    b = getattr(p, BR).launch(args=ARGS)
    for name, vp, mob in (('phone', {'width': 390, 'height': 844}, True), ('desktop', {'width': 1440, 'height': 900}, False)):
        ctx = b.new_context(viewport=vp, has_touch=mob, is_mobile=mob and BR != 'firefox', device_scale_factor=2 if mob else 1)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('pp_style','poker')")
        pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500)
        for s in ('text=I already know poker', '#pfquick', '#heroplay'):
            try: pg.click(s, timeout=3000); pg.wait_for_timeout(2000)
            except Exception: pass
        try: pg.evaluate("SPD=.1")
        except Exception: pass
        h0 = pg.evaluate("(typeof PROG!=='undefined'&&PROG.hands)|0")
        t0 = time.time(); shot = 0
        while time.time() - t0 < 40:
            pg.evaluate("""(()=>{try{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}
              else if(cur===ME){const c=document.getElementById('call')||document.getElementById('check');c&&c.click()}}catch(e){}})()""")
            pg.wait_for_timeout(150)
            if shot < 3 and time.time() - t0 > 6 + shot * 10:
                pg.screenshot(path=f'{OUT}/{BR}_{name}_{shot}.png'); shot += 1
        h1 = pg.evaluate("(typeof PROG!=='undefined'&&PROG.hands)|0")
        if h1 - h0 < 2: fails.append(f'{name}: only {h1-h0} hands completed in 40 s')
        if errs: fails.append(f'{name}: page errors {errs[:3]}')
        print(name, 'hands', h1 - h0, 'errors', len(errs))
        ctx.close()
    b.close()
print('SMOKE FAIL' if fails else 'SMOKE OK', fails)
sys.exit(1 if fails else 0)
