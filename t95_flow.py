import sys,json,time
from playwright.sync_api import sync_playwright
BASE=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8222'); SC=sys.argv[2] if len(sys.argv)>2 else 'port'
SHOT='/tmp/claude-0/-home-claude/290dda20-3a46-51c2-a59a-1f949e4e4073/scratchpad/'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def drive(pg,maxs=90,shot=None):
    t0=time.time();n=0
    while time.time()-t0<maxs:
        on=pg.evaluate("document.getElementById('sd').classList.contains('on')")
        if not on:
            pg.wait_for_timeout(300)
            if not pg.evaluate("document.getElementById('sd').classList.contains('on')"):return n
            continue
        if shot and n==shot[0]:pg.wait_for_timeout(900);pg.screenshot(path=SHOT+shot[1])
        if pg.evaluate("document.querySelectorAll('#sd .sd-ch button').length")>0:pg.click('#sd .sd-ch button >> nth=0')
        else:pg.mouse.click(195,300)
        n+=1;pg.wait_for_timeout(120)
    return -1
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.add_init_script("localStorage.setItem('pp3d_chipexp','1');localStorage.setItem('pp3d_lilly_intro','1')")
    pg.goto(f'{BASE}/lab3d/town3.html?s={SC}&n=0&embed=1');pg.wait_for_timeout(9000)
    pg.evaluate("localStorage.removeItem('pp3d_story_fr_v1')")
    st=lambda:pg.evaluate("(()=>{const d=window.__T3.story.debug();return {f:d.S.frags,fr:d.S.friends,q:d.S.q,m:!!d.marker}})()")
    def near():pg.evaluate("(()=>{const d=window.__T3.story.debug(),R=d.regs[0],T=window.__T3;T.P.x=R.x+1.2;T.P.z=R.z+1.0;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()");pg.wait_for_timeout(700)
    def talk():
        near();pg.evaluate("(()=>{const d=window.__T3.story.debug();d.talk(d.regs[0])})()")
    near();pg.wait_for_timeout(600);pg.screenshot(path=SHOT+'f_prompt_%s.png'%SC)
    talk();print('greet',drive(pg,shot=(2,'f_dlg_%s.png'%SC)),st())
    talk();print('ask',drive(pg,shot=(3,'f_choice_%s.png'%SC)),st())
    s=st()
    if s['m']:
        pg.evaluate("(()=>{const d=window.__T3.story.debug(),T=window.__T3;T.P.x=d.marker.x;T.P.z=d.marker.z;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)})()")
        pg.wait_for_timeout(1500);print('found',drive(pg),st())
    talk();print('done+tell',drive(pg,shot=(1,'f_dlg2_%s.png'%SC)),st())
    pg.wait_for_timeout(500)
    talk();print('trust',drive(pg),st())
    print(pg.evaluate("(()=>{const d=window.__T3.story.debug();return d.plaque.paint(()=>true)})()"))
    pg.evaluate("(()=>{window.__T3.story.debug().openCodex()})()");pg.wait_for_timeout(800);pg.screenshot(path=SHOT+'f_codex_%s.png'%SC)
    print(errs)
    b.close()
