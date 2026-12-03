"""UX pass checks: Back/Escape close sheets, toast merge/queue, offline banner, friendly errors, before/after shots. usage: t111_ux.py [base_url] [shot_prefix]"""
import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123';PRE=sys.argv[2] if len(sys.argv)>2 else '/tmp/claude-0/ux/after'
ok=True
def chk(n,c):
    global ok;print(('PASS ' if c else 'FAIL ')+n);ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':375,'height':760},is_mobile=True,has_touch=True);pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:100]))
    pg.add_init_script("try{localStorage.setItem('pp_pps','off')}catch(e){}")
    pg.goto(B+'/index.html');pg.wait_for_timeout(2500)
    pg.evaluate("(()=>{const w=document.getElementById('welcome');if(w)w.style.display='none'})()")
    vis=lambda i:pg.evaluate("i=>{const e=document.getElementById(i);return !!e&&getComputedStyle(e).display!=='none'}",i)
    # back button closes a sheet
    pg.evaluate("drawLb();$('lbpanel').style.display='flex'");pg.wait_for_timeout(400)
    chk('lb opened',vis('lbpanel'));d0=pg.evaluate("history.length")
    pg.go_back();pg.wait_for_timeout(500);chk('back closes leaderboard',not vis('lbpanel'))
    # escape closes sheet, history is cleaned
    pg.evaluate("openProfile()");pg.wait_for_timeout(400);chk('profile opened',vis('pf'))
    pg.keyboard.press('Escape');pg.wait_for_timeout(500);chk('escape closes profile',not vis('pf'))
    chk('history depth back to 0',pg.evaluate("PPUX.depth()")==0 and pg.evaluate("PPUX.stack().length")==0)
    # X button close keeps history in sync
    pg.evaluate('toggleSettings()');pg.wait_for_timeout(300);pg.evaluate("$('tclose').click()");pg.wait_for_timeout(500)
    chk('X close keeps depth 0',pg.evaluate("PPUX.depth()")==0)
    # stacked: settings then profile, back closes top only
    pg.evaluate('toggleSettings()');pg.wait_for_timeout(200);pg.evaluate("openProfile()");pg.wait_for_timeout(300)
    pg.go_back();pg.wait_for_timeout(500);chk('back closes only the top sheet',not vis('pf') and vis('tpanel'))
    pg.go_back();pg.wait_for_timeout(500);chk('second back closes settings',not vis('tpanel'))
    # toast merge
    pg.evaluate("for(let i=0;i<5;i++)toast('Saved!')");pg.wait_for_timeout(300)
    t=pg.evaluate("document.getElementById('toast').textContent");chk('duplicate toasts merge (%s)'%t,'×5' in t or '×4' in t)
    pg.evaluate("for(let i=0;i<12;i++)toast('Message '+i)");chk('queue bounded',pg.evaluate("toastQ.length")<=4)
    # offline
    ctx.set_offline(True);pg.wait_for_timeout(400);chk('offline banner',pg.evaluate("document.getElementById('uxoff').classList.contains('on')"))
    pg.screenshot(path=PRE+'_offline_375.png')
    ctx.set_offline(False);pg.wait_for_timeout(400);chk('banner clears online',not pg.evaluate("document.getElementById('uxoff').classList.contains('on')"))
    # friendly error + retry
    pg.evaluate("$('lberr').textContent='Failed to fetch'");pg.wait_for_timeout(300)
    chk('error rewritten',"reach the server" in pg.evaluate("$('lberr').textContent"));chk('retry button',pg.evaluate("!!document.querySelector('.ux-retry[data-for=lberr]')"))
    chk('no page errors',not errs)
    for w in (320,375,430):
        pg.set_viewport_size({'width':w,'height':760});pg.reload();pg.wait_for_timeout(2000)
        pg.evaluate("(()=>{const w=document.getElementById('welcome');if(w)w.style.display='none'})()")
        pg.screenshot(path=f'{PRE}_menu_{w}.png');pg.evaluate("$('tpanel').style.display='block'");pg.wait_for_timeout(400);pg.screenshot(path=f'{PRE}_settings_{w}.png')
    b.close()
print('ALL PASS' if ok else 'SOME FAIL');sys.exit(0 if ok else 1)
