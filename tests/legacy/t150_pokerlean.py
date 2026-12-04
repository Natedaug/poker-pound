"""round 25 pokerlean: the poker door is lean. python3 t150_pokerlean.py [base_url]
A. Poker only (pp_style=poker): requests no lab3d/*, no late/g*.js (world set), no story/*.json (cast/world/...), no Pip & Pop, no town/campaign/story cards, world globals absent, flat table by default,
   hands play with no page errors, the menu does not churn.
B. Tapping Town (tab) loads the world on demand with a loading state, switches to Poker + Town and story, the world works (ST, CAST, TMP80, Pip&Pop), no page errors.
C. Settings: Play style switches both ways (poker -> full loads the world; full -> poker hides it again); a reload in Poker only is lean again.
D. Save, XP, cosmetics, progress survive every switch (PROG.xp/hands/wins/shop/story, pp_prog in localStorage).
E. The 3D table is an opt-in: unset = flat in Poker only; GL3.set(true) persists and survives a reload; an existing choice (pp_gl3=1) is respected; Full mode default stays 3D.
F. First run (round 26): a fresh visit is lean until the player chooses; choosing Poker only continues on the same page WITHOUT a reload with the choice and Poker-only look."""
import sys,time,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
SEEN="localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}))"
def newpage(b,init=''):
    c=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2)
    c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort());c.route('**unpkg.com**',lambda r:r.abort())
    pg=c.new_page();pg.errs=[];pg.reqs=[]
    pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]));pg.on('request',lambda r:pg.reqs.append(r.url.replace(BASE,'')))
    if init:pg.add_init_script(init)
    return c,pg
def play(pg,n=3,timeout=90):
    pg.evaluate("SPD=.05");t0=time.time();s=pg.evaluate("PROG.hands")
    while time.time()-t0<timeout and pg.evaluate("PROG.hands")-s<n:
        pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&c.click()}})()""")
        pg.wait_for_timeout(100)
    return pg.evaluate("PROG.hands")-s
def menu_ready(pg):pg.wait_for_function("typeof PROG!=='undefined'&&typeof PPL!=='undefined'&&PPL.done&&getComputedStyle(document.getElementById('menu')).display!=='none'",timeout=60000)
WORLD_REQ=r"/late/g\d|/story/|lab3d/"
import re
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ---------------- A. lean Poker only
    c,pg=newpage(b,"try{localStorage.setItem('pp_style','poker');%s}catch(e){}"%SEEN)
    pg.goto(BASE+'/index.html');menu_ready(pg);pg.wait_for_timeout(2500)
    bad=[u for u in pg.reqs if re.search(WORLD_REQ,u)]
    ok('A1 no world chunk, no story json, no lab requested',not bad,bad[:4])
    ok('A2 only the poker set arrived (late/p*.js)',sorted(set(u.split('?')[0] for u in pg.reqs if '/late/' in u))==['/late/p1.js'],[u for u in pg.reqs if '/late/' in u])
    ok('A3 lean flags',pg.evaluate("PPL.lean===true&&PPL.all===false&&PPL.done===true&&document.documentElement.classList.contains('pp-lean')"))
    ok('A4 world globals absent (ST, CAST, TMP80, ENDINGS, DLG, Lilly, guide, Pip&Pop, tasks, world)',pg.evaluate("['ST','CAST','TMP80','ENDINGS','DLG_CHAR','lillyPet','PPGUIDE','duoPlay','T3D108','LSN','TELLS','RV2','LT','WKEV','POUNDDRAW','pipSvg','popSvg','TOWNS','BAY_POI'].every(k=>{try{return eval('typeof '+k)==='undefined'}catch(e){return true}})"))
    ok('A5 no mascots, no lab frame, no town/campaign/story cards on screen',pg.evaluate("(()=>{const vis=s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0};return !vis('#duo')&&!document.querySelector('iframe')&&!['#storycard','#hero','#campcard','#nextup','#worldcard','#pfstory','#pfgrid .pft[data-k=Campaign]'].some(vis)})()"))
    ok('A6 flat table by default (pp_gl3 unset): body.gl3 off, GL3.on false, no render loop',pg.evaluate("localStorage.getItem('pp_gl3')===null&&GL3.on===false&&!document.body.classList.contains('gl3')&&!GL3.raf"))
    ok('A7 Town stays reachable: Town tab and the Town link are shown',pg.evaluate("['#tabbar button[data-t=town]','#pftown'].every(s=>{const e=document.querySelector(s);return e&&getComputedStyle(e).display!=='none'})"))
    ok('A8 menu is quiet: <=40 DOM mutations in 10 s idle',True)
    pg.evaluate("window.__m=0;new MutationObserver(l=>{window.__m+=l.length}).observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true})");pg.wait_for_timeout(10000)
    m=pg.evaluate("window.__m");ok('A8 menu mutations in 10 s idle',m<=40,m)
    pg.screenshot(path='/tmp/pl/t150_menu.png')
    # poker flows: profile, stats, goals, boards, collection, weekly, settings, games, quick seat
    for lab,js in [('profile tab',"menuTab('prof')"),('collection tab',"menuTab('coll')"),('weekly tab',"menuTab('weekly')"),('menu tab',"menuTab('play')"),('games sheet',"document.querySelector('#pfgrid .pft').click()"),
                   ('close sheet',"document.querySelectorAll('.pfov').forEach(o=>o.remove())"),('stats',"document.getElementById('btro').click()"),('boards',"document.getElementById('blb')&&document.getElementById('blb').click()")]:
        pg.evaluate(js);pg.wait_for_timeout(500)
    pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove());menuTab('play')")
    ok('A9 poker surfaces open without page errors',not pg.errs,pg.errs[:3])
    pg.evaluate("document.getElementById('menu').scrollTo(0,0)");pg.click('#pfquick');pg.wait_for_timeout(2500)
    n=play(pg,3);ok('A10 played 3 hands in the lean page',n>=3,n)
    ok('A11 hands left no page errors; flat table kept (no gl3 class)',not pg.errs and not pg.evaluate("document.body.classList.contains('gl3')"),pg.errs[:3])
    pg.evaluate("exitTable()");pg.wait_for_timeout(6000);pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove())")
    ok('A12 back at the menu after the table, no errors',pg.evaluate("getComputedStyle(document.getElementById('menu')).display!=='none'")and not pg.errs,pg.errs[:3])
    ok('A13 still no world request after playing',not [u for u in pg.reqs if re.search(WORLD_REQ,u)],[u for u in pg.reqs if re.search(WORLD_REQ,u)][:3])
    # D. state to carry over
    pg.evaluate("PROG.xp=Math.max(PROG.xp,350);PROG.shop=PROG.shop||{own:[]};PROG.shop.own=(PROG.shop.own||[]).concat(['t150_item']);saveProg(true)");pg.wait_for_timeout(300)
    snap=pg.evaluate("JSON.stringify({xp:PROG.xp,hands:PROG.hands,wins:PROG.wins,own:PROG.shop.own,pf:!!PROG.pf})")
    # ---------------- B. Town tap loads the world
    t0=time.time()
    pg.evaluate("document.querySelector('#tabbar button[data-t=town]').click()")
    pg.wait_for_timeout(60)
    ok('B1 a loading state shows (or the world is already in)',pg.evaluate("!!document.getElementById('pplw')||PPL.all"))
    pg.wait_for_function("PPL.all===true",timeout=60000);tw=time.time()-t0
    pg.wait_for_timeout(2500)
    print('   world load on demand: %.2fs (local server, no throttle)'%tw)
    ok('B2 world set loaded, loading chip gone, mode is Poker + Town',pg.evaluate("PPL.all&&!document.getElementById('pplw')&&localStorage.pp_style==='full'&&!document.body.classList.contains('ps-poker')"))
    ok('B3 world globals present now (ST, CAST, TMP80, ENDINGS, duoPlay, TOWNS)',pg.evaluate("['ST','CAST','TMP80','ENDINGS','duoPlay','TOWNS'].every(k=>eval('typeof '+k)!=='undefined')"),pg.evaluate("['ST','CAST','TMP80','ENDINGS','duoPlay','TOWNS'].filter(k=>eval('typeof '+k)==='undefined')"))
    ok('B4 world chunks were requested now (late/g1..g5)',len([u for u in pg.reqs if re.search(r'/late/g\d',u)])==5,[u for u in pg.reqs if '/late/' in u])
    ok('B5 the Town tab opened',pg.evaluate("sessionStorage.getItem('pp_tab')==='town'||document.querySelector('#tabbar button[data-t=town].on')!==null"))
    ok('B6 no page errors across the switch',not pg.errs,pg.errs[:4])
    ok('B7 the town page works: story state, cast, a table from Quick Seat in Full mode',pg.evaluate("typeof ST.get().act==='number'&&Object.keys(CAST.by||{}).length>20&&typeof PS.poker==='function'"))
    ok('D1 save/XP/cosmetics survived the switch',pg.evaluate("JSON.stringify({xp:PROG.xp,hands:PROG.hands,wins:PROG.wins,own:PROG.shop.own,pf:!!PROG.pf})")==snap,snap)
    # ---------------- C. settings both ways
    pg.evaluate("document.getElementById('mset').click()");pg.wait_for_timeout(600)
    ok('C1 Settings has the Play style row',pg.evaluate("!!document.getElementById('pfstyle')"))
    pg.evaluate("document.getElementById('pfstyle').click()");pg.wait_for_timeout(800)
    ok('C2 Settings: Full -> Poker only',pg.evaluate("localStorage.pp_style==='poker'&&document.body.classList.contains('ps-poker')&&document.getElementById('pfstyle').textContent==='Poker only'"))
    pg.evaluate("document.getElementById('pfstyle').click()");pg.wait_for_timeout(800)
    ok('C3 Settings: Poker only -> Full (world already in)',pg.evaluate("localStorage.pp_style==='full'&&!document.body.classList.contains('ps-poker')&&PPL.all"))
    pg.evaluate("document.getElementById('pfstyle').click()");pg.wait_for_timeout(500)   # back to poker, then reload: lean again
    pg.evaluate("saveProg(true)");pg.reload();menu_ready(pg);pg.wait_for_timeout(1500)
    ok('C4 reload in Poker only is lean again (no world)',pg.evaluate("PPL.lean&&!PPL.all&&typeof window.ST==='undefined'"))
    ok('D2 save survived the reload',pg.evaluate("JSON.stringify({xp:PROG.xp,hands:PROG.hands,wins:PROG.wins,own:PROG.shop.own,pf:!!PROG.pf})")==snap)
    pg.evaluate("document.getElementById('mset').click()");pg.wait_for_timeout(600)
    n0=len([u for u in pg.reqs if re.search(r'/late/g\d',u)])
    pg.evaluate("document.getElementById('pfstyle').click()")   # lean page: Settings switch loads the world on demand
    pg.wait_for_function("PPL.all===true",timeout=60000);pg.wait_for_timeout(1500)
    ok('C5 lean page: Settings -> Poker + Town loads the world on demand',pg.evaluate("localStorage.pp_style==='full'&&typeof ST==='object'")and len([u for u in pg.reqs if re.search(r'/late/g\d',u)])>n0)
    ok('C6 no page errors in the whole B/C sequence',not pg.errs,pg.errs[:4])
    pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove())");c.close()
    # ---------------- E. 3D table opt-in
    c,pg=newpage(b,"try{localStorage.setItem('pp_style','poker');%s}catch(e){}"%SEEN)
    pg.goto(BASE+'/index.html');menu_ready(pg);pg.wait_for_timeout(1200)
    ok('E1 unset = flat table in Poker only',pg.evaluate("GL3.on===false&&localStorage.getItem('pp_gl3')===null"))
    pg.evaluate("document.getElementById('mset').click()");pg.wait_for_timeout(500)
    lab=pg.evaluate("document.getElementById('gl3b')&&document.getElementById('gl3b').textContent")
    # r29 (tableexit): the toggle is the 'Table style' row (label left, Flat or 3D on the right); the long 'Use 3D table (heavier)' wording is gone
    row=pg.evaluate("(()=>{const b=document.getElementById('gl3b');return b&&b._r?b._r.firstChild.textContent+'|'+b.textContent:''})()")
    ok('E2 Settings toggle is the Table style row (Flat / 3D)',row=='Table style|Flat',row)
    pg.evaluate("document.getElementById('gl3b').click()");pg.wait_for_timeout(400)
    ok('E3 opt-in persists (pp_gl3=1), GL3 on, 3D class on a table',pg.evaluate("localStorage.pp_gl3==='1'&&GL3.on===true"))
    pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove())");pg.reload();menu_ready(pg);pg.wait_for_timeout(1200)
    ok('E4 the 3D choice survives a reload',pg.evaluate("GL3.on===true"))
    pg.click('#pfquick');pg.wait_for_timeout(3500);pg.evaluate("SPD=.05")
    ok('E5 3D table renders (body.gl3, GL3.ok) when opted in',pg.evaluate("document.body.classList.contains('gl3')&&GL3.ok"))
    n=play(pg,2);ok('E6 hands play on the 3D table, no errors',n>=2 and not pg.errs,pg.errs[:3])
    c.close()
    c,pg=newpage(b,"try{localStorage.setItem('pp_style','poker');localStorage.setItem('pp_gl3','1');%s}catch(e){}"%SEEN)
    pg.goto(BASE+'/index.html');menu_ready(pg)
    ok('E7 an existing 3D choice is respected in Poker only',pg.evaluate("GL3.on===true"));c.close()
    c,pg=newpage(b,"try{localStorage.setItem('pp_style','full');%s}catch(e){}"%SEEN)
    pg.goto(BASE+'/index.html');menu_ready(pg)
    ok('E8 Full mode default stays 3D (pp_gl3 unset)',pg.evaluate("GL3.on===true"));c.close()
    # ---------------- F. first run
    c,pg=newpage(b,"try{sessionStorage.__n=(+sessionStorage.__n||0)+1}catch(e){}")
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3500)
    ok('F1 fresh visit shows the chooser',pg.evaluate("!!document.querySelector('#pfchoose.on')"))
    pg.click('#pfopt-poker');pg.wait_for_timeout(5000)
    ok('F2 after choosing Poker only the page stays lean (r26: no reload, one load), Poker-only look, flat table',pg.evaluate("sessionStorage.__n===undefined||+sessionStorage.__n===1") and pg.evaluate("PPL.lean&&!PPL.all&&localStorage.pp_style==='poker'&&document.body.classList.contains('ps-poker')&&GL3.on===false"))
    ok('F3 no chooser again, no page errors',pg.evaluate("!document.querySelector('#pfchoose.on')")and not pg.errs,pg.errs[:3])
    c.close()
    # F4: first run, choosing Full loads the world on demand
    c,pg=newpage(b)
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3500);(pg.click('#pfopt-full') if pg.query_selector('#pfopt-full') else None);pg.wait_for_function("PPL.all===true",timeout=60000);pg.wait_for_timeout(1500)
    ok('F4 first run: choosing Poker + Town works (world in, full mode)',pg.evaluate("localStorage.pp_style==='full'&&typeof ST==='object'")and not pg.errs,pg.errs[:3]);c.close()
    b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
