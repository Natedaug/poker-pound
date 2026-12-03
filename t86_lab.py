"""Lab side of Deep: a trusted regular offers 'Ask about the old days', plays the backstory and the town fragment; Standard does not offer it."""
import sys,time
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8252'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(f'{BASE}/lab3d/town3.html?s=town&n=0&embed=1');pg.wait_for_timeout(9000)
    fails=[]
    def chk(n,ok,x=''):
        print('ok  ' if ok else 'FAIL',n,x)
        if not ok:fails.append(n)
    def sync(it):pg.evaluate("(it)=>window.postMessage({pp3d:1,t:'story',k:'fr_sync',s:{frags:['f_plaque'],friends:{Roy:3},q:{},pound:0,intensity:it}},'*')",it);pg.wait_for_timeout(300)
    def near():pg.evaluate("(()=>{const d=window.__T3.story.debug(),R=d.regs[0],T=window.__T3;T.P.x=R.x+1.2;T.P.z=R.z+1.0;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()");pg.wait_for_timeout(600)
    def run(pick):
        near();pg.evaluate("(()=>{const d=window.__T3.story.debug();window.__tp=d.talk(d.regs[0])})()")
        seen=[];lines=0;t0=time.time();sawch=0
        while time.time()-t0<90:
            if not pg.evaluate("document.getElementById('sd').classList.contains('on')"):
                pg.wait_for_timeout(500)
                if not pg.evaluate("document.getElementById('sd').classList.contains('on')"):break
                continue
            n=pg.evaluate("document.querySelectorAll('#sd .sd-ch button').length")
            if n:
                first=not sawch
                if first:sawch=n;seen=pg.evaluate("[...document.querySelectorAll('#sd .sd-ch button')].map(b=>b.textContent)")
                pg.evaluate("(i)=>{const b=document.querySelectorAll('#sd .sd-ch button');(b[i]||b[0]).click()}",pick if first else 0);lines+=1
            else:
                lines+=1;pg.evaluate("document.getElementById('sd').click()")
            pg.wait_for_timeout(90)
        return seen,lines
    sync('standard');s,l=run(1);chk('standard: two choices only',len(s)==2,s)
    sync('deep');s,l=run(2);chk('deep: third choice offered',len(s)==3 and 'old days' in s[2],s)
    fr=pg.evaluate("window.__T3.story.debug().S.frags");chk('deep: town fragment awarded in lab',fr.count('f_deep_mags')==1,fr)
    chk('deep: backstory + fragment played (many lines)',l>=20,l)
    pg.evaluate("document.querySelector('#sp')&&0")
    pg.evaluate("window.__T3.story.debug().openCodex()");pg.wait_for_timeout(500)
    chk('codex lists deep fragment once found',pg.evaluate("document.querySelector('.sx-box').textContent.includes('The Longest Hand in the Back Room')"),pg.evaluate("document.querySelector('.sx-box').textContent.slice(0,300)"))
    sync('standard');pg.evaluate("window.__T3.story.debug().openCodex()");pg.wait_for_timeout(500)
    chk('standard codex still lists the fragment you own (no spoiler of others)',pg.evaluate("!document.querySelector('.sx-box').innerText.includes('Planks, No Speech')"))
    print('errs',errs,'FAILS',fails);b.close();sys.exit(1 if fails or errs else 0)
