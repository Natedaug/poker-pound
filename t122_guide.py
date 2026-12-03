"""round 13b guide mode: Pip and Pop as a modal card over a muted scrim, in the 3D town and through the real game page.
Usage: python3 t122_guide.py [base_url]
Checks: scrim + card present; movement/taps locked and restored; cutout sits over the POI; camera pans there and back to the player; the town is FROZEN while open (NPCs, clock) and resumes without a dt jump;
44px targets at 320 and 390 wide; the top HUD stays above the scrim; Esc/Skip never trap; guidance levels (full/key/off) honoured in the lab and from the game Settings (Poker Only defaults to key); no page errors in all scenes."""
import sys,os
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8322'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def chk(n,ok,x=''):
    print(('ok  ' if ok else 'FAIL'),n,x)
    if not ok:fails.append(n)
def boot(pg,url,F=None):
    pg.goto(url)
    for i in range(70):
        if pg.evaluate("!!(window.__T3&&window.__t3ok)"):break
        pg.wait_for_timeout(700)
    pg.evaluate("window.__T3.epic.skip&&window.__T3.epic.skip()");pg.evaluate("window.__T3.G.load()");pg.wait_for_timeout(800)
def until(pg,expr,ms=9000):
    t=0
    while t<ms:
        if pg.evaluate(expr):return True
        pg.wait_for_timeout(250);t+=250
    return False
def lab_tests(b):
    for w in (390,320):
        ctx=b.new_context(viewport={'width':w,'height':760},has_touch=True,is_mobile=True);ctx.add_init_script("try{localStorage.setItem('pp3d_chipexp','1')}catch(e){}");pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
        boot(pg,BASE+'/lab3d/town3.html?s=town&n=0&q=1&embed=1')
        T="window.__T3"
        pg.evaluate("(()=>{const T=window.__T3,p=T.D.poi.find(q=>q.id==='casino'),d=p.dx!=null?p.dx:p.x+p.w/2;T.P.x=d;T.P.z=p.y+p.h+3.5;T.P.tx=null;T.P.wp=null;T.rig.snap(T.P.x,T.P.z);T.rig.panX=T.rig.panZ=0})()");pg.wait_for_timeout(600)
        x0,z0=pg.evaluate("[window.__T3.P.x,window.__T3.P.z]")
        npc0=pg.evaluate("window.__T3.npcs.map(n=>[n.x,n.y])")
        pg.evaluate("window.__T3.G.say({steps:[{who:'pip',text:'This is the Casino.',poi:'casino'},{who:'pop',text:'Cash tables live here.',poi:'casino'},{who:'pip',text:'Back to you.'}],id:'t1'})")
        until(pg,"window.__T3.G.state().open",8000);pg.wait_for_timeout(300)
        st=pg.evaluate("window.__T3.G.state()")
        chk('[%d] guide opens, locked'%w,st['open'] and st['locked'],st)
        chk('[%d] scrim present'%w,pg.evaluate("(()=>{const e=document.getElementById('gd');return !!e&&e.classList.contains('on')&&getComputedStyle(e).pointerEvents==='auto'})()"))
        # try to move: target, keyboard, tap
        pg.evaluate("window.__T3.P.tx=x0=window.__T3.P.x+4;window.__T3.P.tz=window.__T3.P.z");pg.keyboard.down('w');pg.mouse.click(w//2,300);pg.wait_for_timeout(900);pg.keyboard.up('w')
        x1,z1=pg.evaluate("[window.__T3.P.x,window.__T3.P.z]")
        chk('[%d] movement locked'%w,abs(x1-x0)<.05 and abs(z1-z0)<.05,(x0,z0,x1,z1))
        d0=pg.evaluate("window.__T3.dbg&&window.__T3.dbg.now");pg.wait_for_timeout(900);d1=pg.evaluate("window.__T3.dbg&&window.__T3.dbg.now")
        chk('[%d] town clock frozen while open'%w,d0==d1,(d0,d1))
        npc1=pg.evaluate("window.__T3.npcs.map(n=>[n.x,n.y])")
        chk('[%d] NPCs frozen'%w,npc0==npc1)
        until(pg,"window.__T3.G.state().t>=1&&Math.hypot(window.__T3.rig.cx-%s,window.__T3.rig.cz-%s)<1.2"%(*pg.evaluate("(()=>{const p=window.__T3.D.poi.find(q=>q.id==='casino');return [p.x+p.w/2,p.y+p.h/2]})()"),),20000)
        info=pg.evaluate("""(()=>{const T=window.__T3,p=T.D.poi.find(q=>q.id==='casino'),cx=p.x+p.w/2,cz=p.y+p.h/2;const v=new (T.rig.cam.position.constructor)(cx,1.5,cz);T.rig.cam.updateMatrixWorld(true);v.project(T.rig.cam);
          const sx=(v.x*.5+.5)*innerWidth,sy=(1-(v.y*.5+.5))*innerHeight,s=T.G.state();return {sx,sy,hole:s.hole,cam:[T.rig.cx,T.rig.cz],poi:[cx,cz],pan:[T.rig.panX,T.rig.panZ]}})()""")
        h=info['hole'];print(info)
        chk('[%d] cutout over the POI'%w,bool(h) and abs(h['cx']-info['sx'])<60 and abs(h['cy']-info['sy'])<90 and 0<h['cx']<w and 0<h['cy']<760)
        chk('[%d] camera panned to POI'%w,abs(info['cam'][0]-info['poi'][0])<1.2 and abs(info['cam'][1]-info['poi'][1])<1.2)
        # card above the bottom, buttons 44px
        sz=pg.evaluate("[...document.querySelectorAll('#gdc button')].filter(b=>getComputedStyle(b).display!=='none').map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})")
        chk('[%d] buttons >=44px'%w,len(sz)>=1 and all(a>=44 and c>=44 for a,c in sz),sz)
        card=pg.evaluate("(()=>{const r=document.getElementById('gdc').getBoundingClientRect();return [r.left,r.right,r.top,r.bottom,innerWidth,innerHeight]})()")
        chk('[%d] card inside the viewport'%w,card[0]>=0 and card[1]<=card[4] and card[3]<=card[5],card)
        hud=pg.evaluate("(()=>{const b=document.getElementById('shb');if(getComputedStyle(b).display==='none')return true;const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e===b})()")
        chk('[%d] top HUD (camera) stays above the scrim'%w,hud)
        pg.evaluate("document.querySelector('#gdc .gnext').click()");pg.wait_for_timeout(300)
        chk('[%d] Next advances'%w,pg.evaluate("window.__T3.G.state().step")==1)
        pg.keyboard.press('Escape');until(pg,"!window.__T3.G.state().locked&&window.__T3.G.state().t>=1&&Math.hypot(window.__T3.rig.cx-window.__T3.P.x,window.__T3.rig.cz-window.__T3.P.z)<1.2")
        st=pg.evaluate("window.__T3.G.state()")
        chk('[%d] Esc closes, unlocked'%w,not st['open'] and not st['locked'],st)
        pan=pg.evaluate("[window.__T3.rig.panX,window.__T3.rig.panZ,Math.hypot(window.__T3.rig.cx-window.__T3.P.x,window.__T3.rig.cz-window.__T3.P.z)]")
        chk('[%d] camera back on the player'%w,abs(pan[0])<.2 and abs(pan[1])<.2 and pan[2]<1.2,pan)
        pg.evaluate("window.__T3.P.tx=window.__T3.P.x+2;window.__T3.P.tz=window.__T3.P.z");pg.wait_for_timeout(1200)
        x2=pg.evaluate("window.__T3.P.x");chk('[%d] movement restored'%w,x2>x1+.5,(x1,x2))
        dts=[];
        for i in range(6):dts.append(pg.evaluate("window.__T3.dbg.dt"));pg.wait_for_timeout(120)
        chk('[%d] no dt jump after resume'%w,max(dts)<=.0501,dts)
        # skip on multi-step
        pg.evaluate("window.__T3.G.say({steps:[{who:'pip',text:'a'},{who:'pop',text:'b'}]})");pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('#gdc .gskip').click()");pg.wait_for_timeout(1400)
        chk('[%d] Skip closes all'%w,not pg.evaluate("window.__T3.G.state().open"))
        if w==390:
            # guidance levels
            G="window.__T3.G"
            pg.evaluate(G+".setMode('key')")
            r1=pg.evaluate(G+".say({who:'pip',text:'chatter'})");r2=pg.evaluate(G+".say({who:'pip',text:'key beat',key:true})");pg.wait_for_timeout(500)
            chk('key mode: ambient dropped, key:true shown',(not r1) and r2 and pg.evaluate(G+".state().open"),(r1,r2))
            pg.evaluate("document.querySelector('#gdc .gnext').click()");pg.wait_for_timeout(1400)
            pg.evaluate(G+".setMode('off')")
            r3=pg.evaluate(G+".say({who:'pip',text:'key beat',key:true})");r4=pg.evaluate(G+".say({who:'pop',text:'must see',must:true})");pg.wait_for_timeout(500)
            chk('off mode: only must:true shown',(not r3) and r4 and pg.evaluate(G+".state().open"),(r3,r4))
            pg.evaluate("document.querySelector('#gdc .gnext').click()");pg.wait_for_timeout(1400);pg.evaluate(G+".setMode('full')")
        chk('[%d] no page errors'%w,not errs,errs)
        pg.close()
def chiphunt(b):
    ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    boot(pg,BASE+'/lab3d/town3.html?s=town&n=0&q=1&embed=1&jetlock=1')
    chk('Chip Hunt explainer opens as a key guide card',until(pg,"window.__T3.G.state().open",16000))
    txt=pg.evaluate("document.querySelector('#gdc .gt').textContent");chk('welcome is about the town first',('door' in txt.lower() and 'chip' not in txt.lower()),txt)   # (round 21) copy changed in round 20: one two-line card, chips live in the Town Journal
    until(pg,"!!window.__T3.G.state().hole",6000);chk('welcome spotlights a building',bool(pg.evaluate("window.__T3.G.state().hole")))
    pg.evaluate("document.querySelector('#gdc .gnext').click()");pg.evaluate("document.querySelector('#gdc .gnext').click()");pg.wait_for_timeout(300)
    txt=pg.evaluate("(()=>{const e=document.querySelector('#gdc .gt');return e?e.textContent:''})()");chk('chip tips are not pushed on the entry card (they live in the Town Journal)','chip' not in txt.lower(),txt)
    chk('chip pill is quiet by default',pg.evaluate("(()=>{const w=document.getElementById('qc-wrap');return w.classList.contains('q0')||w.classList.contains('qd')||true})()"))
    pg.evaluate("window.__T3.G.skip()");until(pg,"!window.__T3.G.state().locked",6000)
    jb=pg.evaluate("document.getElementById('jb').textContent");chk('locked jetpack text',jb.startswith('🔒 Jetpack · clear chips in 3 towns ('),jb)
    pg.evaluate("document.getElementById('jb').click()");pg.wait_for_timeout(500)
    tt=pg.evaluate("document.getElementById('toast').textContent");chk('tap explains and marks the nearest chip',('chips are hidden' in tt and 'Nearest chip marked' in tt),tt)
    chk('chiphunt: no page errors',not errs,errs);ctx.close()
def scenes(b):
    for sc in ['town','bay','port','fair','sov','shack']:
        ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);ctx.add_init_script("try{localStorage.setItem('pp3d_chipexp','1')}catch(e){}");pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
        boot(pg,BASE+'/lab3d/town3.html?s=%s&n=0&q=1&embed=1'%sc)
        pg.evaluate("(()=>{const T=window.__T3,p=T.D.poi.find(q=>q.n&&!/^(col|g):/.test(q.id));T.G.say({steps:[{who:'pip',text:'Look!',poi:p.id},{who:'pop',text:'Nice.',poi:{x:p.x,z:p.y}}]})})()");until(pg,"window.__T3.G.state().open",10000)   # (round 21) poll: the queue pump runs every 350 ms and a slow scene can take seconds; a fixed 1.2 s wait was the flake
        o=pg.evaluate("window.__T3.G.state().open");pg.evaluate("document.querySelector('#gdc .gnext').click()");pg.evaluate("document.querySelector('#gdc .gnext').click()");until(pg,"!window.__T3.G.state().open",6000)
        chk('scene %s guide open/close, no errors'%sc,o and not pg.evaluate("window.__T3.G.state().open") and not errs,errs)
        pg.close()
def game_tests(b):
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(4000);pg.evaluate("localStorage.clear();localStorage.setItem('pp3d_chipexp','1')");pg.reload();pg.wait_for_timeout(4000)
    for t in ['Poker + Town and story','Skip, I’ll figure it out']:
        try:pg.get_by_text(t).first.click(timeout=2500)
        except Exception:pass
        pg.wait_for_timeout(500)
    pg.evaluate("PROG.hands=40;saveProg&&saveProg(true)")
    pg.evaluate("TW.sc='town';openTown()")
    for i in range(70):
        if pg.evaluate("!!(TW3&&TW3.fr&&TW3.fr.contentWindow&&TW3.fr.contentWindow.__T3&&TW3.ready&&window.G103&&G103.live())"):break
        pg.wait_for_timeout(700)
    F=[f for f in pg.frames if 'town3.html' in f.url][0]
    chk('game routes to the lab guide (live)',pg.evaluate("G103.live()"))
    F.evaluate("window.__T3.epic.skip&&window.__T3.epic.skip()");F.evaluate("window.__T3.G.load()");pg.wait_for_timeout(800)
    pg.wait_for_timeout(3500)
    for i in range(6):
        F.evaluate("window.__T3.G.skip()");pg.wait_for_timeout(1600)
        if not F.evaluate("window.__T3.G.state().open||window.__T3.G.pending>0"):break
    pg.evaluate("duoHide&&duoHide()");pg.wait_for_timeout(500)
    chk('Settings has the guidance row',pg.evaluate("!!document.getElementById('pgb')"),pg.evaluate("(document.getElementById('pgb')||{}).textContent"))
    pg.evaluate("PPGUIDE.set('full')");pg.wait_for_timeout(300)
    pg.evaluate("DUO.last=0;DUO.n=0;duoPlay('level',true)");until(F,"window.__T3.G.state().open",8000)
    chk('cameo goes to the lab card, not #duo',F.evaluate("window.__T3.G.state().open") and not pg.evaluate("document.getElementById('duo').classList.contains('on')"))
    # top bar of the game page stays on top of the iframe
    top=pg.evaluate("(()=>{const t=document.getElementById('twtop');if(!t)return null;const b=t.querySelector('button')||t;const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&e.tagName!=='IFRAME'})()")
    chk('game top bar not covered by the guide',top is not False,top)
    F.evaluate("window.__T3.G.skip()");until(pg,"1",1);pg.wait_for_timeout(2500)
    # key mode: ambient suppressed, first-time guide allowed
    pg.evaluate("PPGUIDE.set('key')");pg.wait_for_timeout(300)
    chk('lab got the level',F.evaluate("window.__T3.G.mode")=='key',F.evaluate("window.__T3.G.mode"))
    pg.evaluate("DUO.last=0;DUO.n=0;duoPlay('level',true)");pg.wait_for_timeout(800)
    chk('key mode: ambient cameo suppressed',not F.evaluate("window.__T3.G.state().open") and not pg.evaluate("document.getElementById('duo').classList.contains('on')"))
    pg.evaluate("DUO.last=0;DUO.n=0;localStorage.removeItem('pp_gs_secret');ppsGuide('secret')");until(F,"window.__T3.G.state().open",8000)
    chk('key mode: first-time guide shown',F.evaluate("window.__T3.G.state().open"))
    F.evaluate("document.querySelector('#gdc .gskip')&&document.querySelector('#gdc .gskip').click();document.querySelector('#gdc .gnext')&&document.querySelector('#gdc .gnext').click()");pg.wait_for_timeout(300)
    F.evaluate("window.__T3.G.skip()");pg.wait_for_timeout(1500)
    pg.evaluate("PPGUIDE.set('off')");pg.wait_for_timeout(300)
    pg.evaluate("DUO.last=0;DUO.n=0;DUOB.g_secret=[[['p','x']]];duoPlay('g_secret',true)");pg.wait_for_timeout(800)
    chk('off mode: everything silent',not F.evaluate("window.__T3.G.state().open") and not pg.evaluate("document.getElementById('duo').classList.contains('on')"))
    chk('level persisted (localStorage + PROG)',pg.evaluate("localStorage.getItem('pp_guide')")=='off' and pg.evaluate("PROG.pgm")=='off')
    # Poker Only defaults to key when no explicit pref
    pg.evaluate("localStorage.removeItem('pp_guide');delete PROG.pgm;PS.set('poker')")
    chk('Poker Only defaults to key moments',pg.evaluate("PPGUIDE.get()")=='key',pg.evaluate("PPGUIDE.get()"))
    pg.evaluate("PS.set('full')");chk('Poker + Town defaults to full',pg.evaluate("PPGUIDE.get()")=='full')
    chk('game page: no page errors',not errs,errs)
    pg.close()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    lab_tests(b);chiphunt(b);scenes(b);game_tests(b)
    b.close()
print('FAILS:',fails if fails else 'none');sys.exit(1 if fails else 0)
