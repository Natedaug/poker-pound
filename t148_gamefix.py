"""round 22 gamefix: day-one menu, Compete tab, one next-step label, no second onboarding sheet, no mascot bubble over a table, chips-only copy.
Usage: python3 t148_gamefix.py [base_url] ; checks at 390x780 and 360x640, screenshots to /tmp/claude-0/sp/."""
import sys,re
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8412'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
VIS="e=>{const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.height>0}"
def shown(pg,sel):return pg.evaluate("s=>{const e=document.querySelector(s);return !!e&&(%s)(e)}"%VIS,sel)
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for W,H in((390,780),(360,640)):
        ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        pg.goto(BASE+'/index.html');pg.wait_for_function("window.PPL&&PPL.done",timeout=60000);pg.evaluate('PPL.world()');pg.wait_for_function('PPL.all',timeout=60000);pg.wait_for_timeout(4000)
        (pg.click('#pfopt-full') if pg.query_selector('#pfopt-full') else None);pg.wait_for_timeout(3500)
        t='[%d] '%W
        ok(t+'no second onboarding sheet after the chooser',pg.evaluate("getComputedStyle(document.getElementById('welcome')).display==='none'&&!document.querySelector('#welcome.on')&&!document.querySelector('.pfov')"))
        ok(t+'day one shows Profile, Quick Seat, Town, one Next up row',all(shown(pg,s) for s in['#progcard','#hero','#heroplay','#townlist','#nextup']))
        ok(t+'one primary Next up row (rest hidden)',pg.evaluate("document.querySelectorAll('#nextup .nr:not(.nx2)').length===1"))
        ok(t+'day one hides Hand Coach, Pound, Lilly (never in the menu), Arcade, Tournaments, story card, Discover (r30: the Campaign card is on day one)',all(not shown(pg,s) for s in['#ccmenu','#poundcard','#lillycard','#mgames','#tourhub','#storycard','#disco','#arcrow','#hotdcard'])and shown(pg,'#campcard'))
        ok(t+'Quick Seat wording',pg.evaluate("document.getElementById('heroplay').textContent.indexOf('Quick Seat')>=0"))
        ok(t+'next-step label stable and names the match',pg.evaluate("/Match 1 of 7/.test(document.getElementById('pcdc').textContent)&&/Match 1 of 7/.test(document.querySelector('#nxp').textContent)"),pg.evaluate("document.getElementById('pcdc').textContent"))
        ok(t+'tab is called Compete',pg.evaluate("document.querySelector('#tabbar [data-t=weekly]').textContent.indexOf('Compete')>=0"))
        txt=pg.evaluate("document.body.innerText")
        ok(t+'menu copy: no bankroll / bank your winnings / $50,000',not re.search(r'bankroll|bank your winnings|\$50,000',txt,re.I))
        ok(t+'no horizontal overflow',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        ok(t+'tap targets >=44px',pg.evaluate("[...document.querySelectorAll('#heroplay,#townlist .twl-r button,#nxp,#d1frb,#tabbar button')].every(e=>e.getBoundingClientRect().height>=44)"))
        pg.evaluate("document.getElementById('duo').classList.remove('on')");pg.screenshot(path='/tmp/claude-0/sp/t148_day1_%d.png'%W)
        pg.click('#tabbar [data-t=weekly]');pg.wait_for_timeout(600)
        ok(t+'Compete tab holds Tournaments + Weekly Showdown, Menu tab does not',shown(pg,'#tourhub')and shown(pg,'#wkrow'))
        pg.screenshot(path='/tmp/claude-0/sp/t148_compete_%d.png'%W)
        pg.click('#tabbar [data-t=play]');pg.wait_for_timeout(600)
        ok(t+'back on Menu: Tournaments card gone',not shown(pg,'#tourhub'))
        # progress unlocks
        pg.evaluate("PROG.hands=12;PROG.camp=1;PROG.xp=lvlBase(3)+5;saveProg(false)");pg.wait_for_timeout(2500)
        ok(t+'unlocks by progress: Hand Coach, Arcade card, campaign card; Lilly never (r30)',all(shown(pg,s) for s in['#ccmenu','#mgames','#campcard'])and not shown(pg,'#lillycard'))
        ok(t+'Pound still hidden before the Chapter 1 decision',not shown(pg,'#poundcard'))
        pg.evaluate("ST.invite&&0");
        # table: no mascot cameo
        pg.evaluate("document.getElementById('duo').classList.remove('on')")
        pg.click('#heroplay') if shown(pg,'#heroplay') else pg.evaluate("heroTable('holdem')")
        for _i in range(30):
            if pg.evaluate('!!MP'):break
            pg.wait_for_timeout(500)
        pg.wait_for_timeout(1500)
        pg.evaluate("window.__d=0;duoPlay('idle',true);duoPlay('win',true);duoPlay('g_menu',true)");pg.wait_for_timeout(800)
        ok(t+'seated; mascot cameo never shows over a table',pg.evaluate("!!MP&&!document.getElementById('duo').classList.contains('on')"))
        pg.screenshot(path='/tmp/claude-0/sp/t148_table_%d.png'%W)
        ok(t+'no page errors',not errs,errs)
        ctx.close()
    b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
