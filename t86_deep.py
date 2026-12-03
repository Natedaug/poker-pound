"""Deep-mode content: letters, town fragments, banter, act progression untouched, light/standard see none of it."""
import sys
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8252'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(5000);pg.evaluate("localStorage.clear()")
    ev=pg.evaluate;fails=[]
    def step(n,js,exp):
        g=ev(js);ok=exp(g) if callable(exp) else g==exp
        print('ok  ' if ok else 'FAIL',n,g)
        if not ok:fails.append(n)
    step('overlay loaded',"ST.deep&&ST.deep.fragments",11)
    # standard: nothing deep
    ev("ST.setIntensity('standard');PROG.hands=200;PROG.wins=50;ST.add('f_plaque');['f_port','f_fair','f_shack','f_bay'].forEach(f=>ST.add(f));ST.check()")
    step('standard grants no deep fragment',"ST.get().frags.filter(i=>/f_deep_/.test(i)).length",0)
    ev("ST.setIntensity('deep');ST.check()")
    step('deep grants letters 1-4',"ST.get().frags.filter(i=>/^f_deep_letter/.test(i)).sort().join()","f_deep_letter1,f_deep_letter2,f_deep_letter3,f_deep_letter4")
    step('letters not counted for act beats',"ST.cond({frags:6})",False)
    ev("ST.add('f_sov');ST.check()");step('six real fragments counts',"ST.cond({frags:6})",True)
    # lab award path: only deep + friend 3
    ev("ST.get().friends={}")
    ev("window.postMessage({pp3d:1,t:'story',k:'fr_tell',id:'f_deep_nell'},'*')");pg.wait_for_timeout(300)
    step('no award without friendship',"ST.get().frags.indexOf('f_deep_nell')",-1)
    ev("ST.get().friends['Nick']=3;window.postMessage({pp3d:1,t:'story',k:'fr_tell',id:'f_deep_nell'},'*')");pg.wait_for_timeout(300)
    step('award at friendship 3 on deep',"ST.get().frags.indexOf('f_deep_nell')>=0",True)
    ev("ST.setIntensity('light');ST.get().friends['Trent']=3;window.postMessage({pp3d:1,t:'story',k:'fr_tell',id:'f_deep_teodor'},'*')");pg.wait_for_timeout(300)
    step('no award on light',"ST.get().frags.indexOf('f_deep_teodor')",-1)
    step('light: deep frags hidden from visible set',"ST.data().fragments.filter(f=>ST.visible(f)&&/f_deep_/.test(f.id)).length",0)
    # banter
    ev("ST.setIntensity('deep');const S=ST.get();S.dlast=0;S.dseen=[];PROG.hands=10;window.__t=[];const t=toast;toast=function(m){__t.push(m);return t.apply(this,arguments)};saveProg()");pg.wait_for_timeout(9500)
    step('banter toasts appear (Pip then Pop)',"__t.filter(m=>/^(Pip|Pop): /.test(m)).length",lambda n:n>=2)
    step('banter respects spacing',"(saveProg(),ST.get().dlast)",10)
    ev("ST.setIntensity('light');ST.get().dlast=0;window.__t=[];PROG.hands=40;saveProg()");pg.wait_for_timeout(4000)
    step('no banter on light',"__t.filter(m=>/^(Pip|Pop): /.test(m)).length",0)
    # ending letter
    ev("ST.setIntensity('deep');ST.ending('commons');ST.check()");step('ending letter',"ST.get().frags.indexOf('f_deep_letter5')>=0",True)
    # codex renders on deep
    ev("ST.openCodex()");pg.wait_for_timeout(400)
    step('codex shows letters',"document.getElementById('cxb').innerText.includes('Letter: To Whoever Sits Down')",True)
    ev("localStorage.clear()");print('errs',errs);print('FAILS',fails);b.close();sys.exit(1 if fails or errs else 0)
