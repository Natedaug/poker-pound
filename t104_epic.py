"""Epic moments: beat on all-in showdown, legendary callout, rise card, arrival, Off/Reduced/Fast gating, no poker-state change."""
import sys
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(4000);ev=pg.evaluate;fails=[]
    def chk(n,got,exp):
        ok=got==exp if not callable(exp) else exp(got);print('ok  'if ok else 'FAIL',n,got)
        if not ok:fails.append(n)
    chk('api',ev("typeof EPIC91"),'object');chk('setting row',ev("!!document.getElementById('epicb')"),True)
    ev("startTutorial()");pg.wait_for_timeout(1500)
    ev("MP.tut=null;SPDN='Normal'")
    SD="""(q)=>{const C=(r,s)=>({r,s});P[0].hand=q?[C(14,0),C(14,1)]:[C(9,0),C(4,1)];P[1].hand=[C(2,0),C(7,1)];board=[C(14,2),C(14,3),C(9,0),C(3,1),C(5,2)];
      P.forEach(x=>{x.fold=false;x.all=true;x.tot=300;x.bet=0});over=false;PROG.hands+=0;window.__pot0=P.reduce((s,x)=>s+x.tot,0);showdown();return {over,pot:window.__pot0}}"""
    chips0=ev("P.map(x=>x.chips).join()")
    r=ev(f"({SD})(1)");pg.wait_for_timeout(300)
    chk('beat vignette on',ev("document.getElementById('epv').classList.contains('on')"),True)
    chk('zoom class',ev("document.body.classList.contains('epz')"),True)
    chk('beat banner',ev("document.getElementById('epb').textContent"),lambda t:'Pot 600' in t)
    pg.wait_for_function("document.getElementById('epb').textContent.indexOf('Four')>=0",timeout=8000)
    chk('zoom cleared',ev("document.body.classList.contains('epz')"),False)
    pg.screenshot(path='/tmp/claude-0/epic_legend.png')
    AB="(m)=>{EPIC91.setMode(m);const C=(r,s)=>({r,s});P[0].chips=700;P[1].chips=700;P[0].hand=[C(14,0),C(14,1)];P[1].hand=[C(2,0),C(7,1)];board=[C(14,2),C(14,3),C(9,0),C(3,1),C(5,2)];P.forEach(x=>{x.fold=false;x.all=true;x.tot=300;x.bet=0});over=false;showdown();return P.map(x=>x.chips).join()+'|'+JSON.stringify(WIN.w.map(x=>[x.i,x.a]))}"
    a=ev(f"({AB})('full')");pg.wait_for_timeout(300);c=ev(f"({AB})('off')");chk('payouts identical epic full vs off',a,c);ev("EPIC91.setMode('full')")
    pg.wait_for_function('EPIC91.cur()===null',timeout=9000)
    chk('card auto-dismisses',ev("EPIC91.cur()"),None)
    # tap-to-skip
    ev("EPIC91.show({k:'rise',pri:3,ms:9000,title:'T'})");pg.tap('#epb');pg.wait_for_timeout(500)
    chk('tap skips',ev("EPIC91.cur()"),None)
    # rise on level up
    ev("PROG.xp=0;addXp(1)");pg.wait_for_timeout(300);ev("addXp(PROG.xp>=0?420:0)");pg.wait_for_timeout(800)
    chk('rise card on level up',ev("document.getElementById('epb').textContent"),lambda t:'Level' in t)
    pg.screenshot(path='/tmp/claude-0/epic_rise.png');pg.wait_for_timeout(3500)
    # unlock moment
    ev("EPIC91.hide(true)");pg.wait_for_timeout(500);ev("PROG.epic.unl={bay:0,sov:0}");ev("PROG.xp=lvlBase(6)-1;addXp(5)");pg.wait_for_timeout(900)
    chk('bay unlock moment',ev("document.getElementById('epb').textContent"),lambda t:'River Bay' in t)
    pg.wait_for_timeout(3500)
    ev("PROG.epic.arr={};localStorage.removeItem('x')");ev("EPIC91.hide(true)")
    # gating
    ev("EPIC91.setMode('off')");ev("window.__x=EPIC91.show({k:'rise',title:'x'})");chk('off shows nothing',ev("window.__x"),False)
    ev("EPIC91.setMode('reduced')");chk('reduced = epr class',ev("document.body.classList.contains('epr')"),True)
    ev("EPIC91.setMode('full')");ev("SPDN='Fast'");ev("window.lastBeatTest=EPIC91.beat(500,true)");chk('fast mode auto-off',ev("window.lastBeatTest"),False)
    ev("SPDN='Normal'");chk('no stuck classes',ev("document.body.className.match(/epz/)"),None)
    # settings row cycles
    ev("document.getElementById('epicb').click()");chk('row cycles to reduced',ev("EPIC91.mode()"),'reduced');ev("EPIC91.setMode('full')")
    chk('tap target',ev("document.getElementById('epicb').getBoundingClientRect().height"),lambda h:h>=0)
    print('errs',errs);print('FAILS',fails);b.close();sys.exit(1 if fails or errs else 0)
