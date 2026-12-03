import sys,time,json
from playwright.sync_api import sync_playwright
BASE=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8222'); SC=sys.argv[2] if len(sys.argv)>2 else 'port'
SHOT='/tmp/claude-0/-home-claude/290dda20-3a46-51c2-a59a-1f949e4e4073/scratchpad/'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3500)
    pg.evaluate("localStorage.removeItem('pp3d_story_fr_v1')")
    pg.evaluate("(sc)=>{TW.sc=sc;openTown()}",SC)
    fr=None
    for i in range(60):
        pg.wait_for_timeout(1000)
        fr=next((f for f in pg.frames if 'town3.html' in f.url),None)
        if fr:
            try:
                if fr.evaluate("!!(window.__T3&&window.__T3.story)"):break
            except Exception: pass
    print('frame',bool(fr),fr.url if fr else '')
    pg.wait_for_timeout(2500)
    G=lambda:pg.evaluate("(()=>{const S=ST.get();return {xp:PROG.xp,f:S.frags,fr:S.friends,q:S.fr&&S.fr.q,own:PROG.shop.own.filter(x=>/newsboy|lucky|sailor|wool|mustard|check/.test(x)),sol:S.solidarity}})()")
    print('start',G(), 'lab synced',fr.evaluate("window.__T3.story.debug().S.synced"))
    def drive(maxs=60):
        t0=time.time();n=0
        while time.time()-t0<maxs:
            on=fr.evaluate("document.getElementById('sd').classList.contains('on')")
            if not on:
                pg.wait_for_timeout(350)
                if not fr.evaluate("document.getElementById('sd').classList.contains('on')"):return n
                continue
            fr.evaluate("(()=>{const b=document.querySelector('#sd .sd-ch button');if(b)b.click();else document.getElementById('sd').click()})()");n+=1;pg.wait_for_timeout(110)
        return -1
    def near():fr.evaluate("(()=>{const d=window.__T3.story.debug(),R=d.regs[0],T=window.__T3;T.P.x=R.x+1.2;T.P.z=R.z+1.0;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()");pg.wait_for_timeout(600)
    def talk():near();fr.evaluate("(()=>{const d=window.__T3.story.debug();d.talk(d.regs[0])})()")
    talk();print('greet',drive(),G())
    talk();print('ask',drive(),G())
    if fr.evaluate("!!window.__T3.story.debug().marker"):
        fr.evaluate("(()=>{const d=window.__T3.story.debug(),T=window.__T3;T.P.x=d.marker.x;T.P.z=d.marker.z;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()")
        pg.wait_for_timeout(1500);print('found',drive(),G())
    talk();print('done+tell',drive(),G())
    pg.wait_for_timeout(1000)
    talk();print('trust',drive(),G())
    pg.wait_for_timeout(800);print('lab sees',fr.evaluate("(()=>{const d=window.__T3.story.debug();return [d.S.frags,d.S.friends,d.S.synced]})()"))
    pg.screenshot(path=SHOT+'g_%s.png'%SC)
    print(errs)
    b.close()
