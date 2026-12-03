import sys,time
from playwright.sync_api import sync_playwright
BASE=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8222')
SHOT='/tmp/claude-0/-home-claude/290dda20-3a46-51c2-a59a-1f949e4e4073/scratchpad/'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    pg=b.new_context(viewport={'width':320,'height':640},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(f'{BASE}/lab3d/town3.html?s=town&n=0&embed=1');pg.wait_for_timeout(9000)
    pg.evaluate("localStorage.removeItem('pp3d_story_fr_v1')")
    def drive(maxs=60):
        t0=time.time();n=0
        while time.time()-t0<maxs:
            on=pg.evaluate("document.getElementById('sd').classList.contains('on')")
            if not on:
                pg.wait_for_timeout(350)
                if not pg.evaluate("document.getElementById('sd').classList.contains('on')"):return n
                continue
            if n==3:pg.wait_for_timeout(800);pg.screenshot(path=SHOT+'t_dlg320.png')
            pg.evaluate("(()=>{const b=document.querySelector('#sd .sd-ch button');if(b)b.click();else document.getElementById('sd').click()})()");n+=1;pg.wait_for_timeout(110)
        return -1
    # walk to the plaque stone and tap it
    pg.evaluate("(()=>{const d=window.__T3.story.debug(),a=d.anchor,T=window.__T3;T.P.x=a.stand[0];T.P.z=a.stand[1]+3;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()");pg.wait_for_timeout(1500)
    print('nudged/prompt',pg.evaluate("[document.getElementById('eb').className,document.getElementById('eb').textContent]"))
    pg.evaluate("(()=>{const d=window.__T3.story.debug(),a=d.anchor,T=window.__T3;T.P.x=a.stand[0];T.P.z=a.stand[1];T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()");pg.wait_for_timeout(1200)
    print('prompt',pg.evaluate("[document.getElementById('eb').className,document.getElementById('eb').textContent]"))
    pg.screenshot(path=SHOT+'t_stone320.png')
    pg.click('#eb');print('hook',drive(),pg.evaluate("window.__T3.story.debug().S.frags"))
    print('plaque words',pg.evaluate("window.__T3.story.debug().plaque.paint(b=>window.__T3.story.debug().S.frags.indexOf(String(b).split(':')[1])>=0)"))
    pg.evaluate("(()=>{const d=window.__T3.story.debug();d.openCodex()})()");pg.wait_for_timeout(600);pg.screenshot(path=SHOT+'t_codex320.png')
    pg.evaluate("document.querySelector('#sx .sx-h button').click()")
    # Mags: greet, ask, find, done, trust
    def near():pg.evaluate("(()=>{const d=window.__T3.story.debug(),R=d.regs[0],T=window.__T3;T.P.x=R.x+1.2;T.P.z=R.z+1.0;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()");pg.wait_for_timeout(600)
    def talk():near();pg.evaluate("(()=>{const d=window.__T3.story.debug();d.talk(d.regs[0])})()")
    st=lambda:pg.evaluate("(()=>{const d=window.__T3.story.debug();return [d.S.frags,d.S.friends,d.S.q]})()")
    talk();print('greet',drive(),st());talk();print('ask',drive(),st())
    pg.evaluate("(()=>{const d=window.__T3.story.debug(),T=window.__T3;T.P.x=d.marker.x;T.P.z=d.marker.z;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()");pg.wait_for_timeout(1500);print('found',drive(),st())
    talk();print('done',drive(),st());talk();print('trust',drive(),st())
    print(errs);b.close()
