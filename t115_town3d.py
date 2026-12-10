"""town3d (round 12): Pip's lesson board + Table Tells inside the 3D card room, through the real game page <-> lab postMessage bridge.
Usage: python3 t115_town3d.py [base_url]   Asserts: seats appear, tells fire, a read is judged by the game (PROG.story.tells ledger, XP only, bankroll untouched), lessons open from Pip's board, door button labels, no page errors."""
import sys,json,os
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8312'
SHOT=os.environ.get('SHOTS')
fails=[]
def chk(n,ok,x=''):
    print(('ok  ' if ok else 'FAIL'),n,x)
    if not ok:fails.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(4000)
    pg.evaluate("localStorage.clear();localStorage.setItem('pp3d_chipexp','1');localStorage.setItem('pp_guide','off')");pg.reload();pg.wait_for_timeout(4000)
    try:pg.get_by_text('Poker + Town and story').first.click(timeout=3000)
    except Exception as e:pass
    pg.wait_for_timeout(600)
    try:pg.get_by_text('Skip, I’ll figure it out').first.click(timeout=2500)
    except Exception as e:pass
    pg.evaluate("PROG.hands=40;saveProg&&saveProg(true)")
    pg.evaluate("window.PPL&&PPL.world()");pg.wait_for_function("!window.PPL||PPL.all",timeout=60000)
    pg.evaluate("TW.sc='town';openTown()")
    for i in range(60):
        if pg.evaluate("!!(TW3&&TW3.fr&&TW3.fr.contentWindow&&TW3.fr.contentWindow.__T3&&TW3.ready)"):break
        pg.wait_for_timeout(700)
    fr=pg.frame_locator('iframe').first
    fp=[f for f in pg.frames if 'town3.html' in f.url]
    chk('lab loaded in game page',len(fp)==1)
    F=fp[0]
    bank0=pg.evaluate("PROG.bank!=null?PROG.bank:(PROG.chips||0)")
    # walk to the casino door and go in
    F.evaluate("""()=>{const T=window.__T3,p=T.D.poi.find(q=>q.id==='casino');T.P.x=p.dx!=null?p.dx:p.x+p.w/2;T.P.z=p.y+p.h+.3;T.P.tx=null;T.rig.snap(T.P.x,T.P.z)}""");pg.wait_for_timeout(600)
    F.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(2500)
    try:pg.get_by_text('Skip, I’ll figure it out').first.click(timeout=800)
    except Exception as e:pass
    info=F.evaluate("(()=>{const T=window.__T3;return {in:!!T.IN.active,kind:T.IN.R&&T.IN.R.kind,seats:T.IN.R.cr?T.IN.R.cr.seats.map(s=>s.n):null,lesson:T.IN.R.cr&&T.IN.R.cr.lesson}})()")
    print(info)
    chk('inside casino-kind room',info['in'] and info['kind']=='casino')
    chk('4 seated regulars from the game',info['seats'] and len(info['seats'])==4,info['seats'])
    chk('lesson info arrived for the board',bool(info['lesson']))
    # a tell fires within ~8s
    pg.wait_for_timeout(7000)
    sh=F.evaluate("window.__T3.IN.R.cr.seats.map(s=>[s.n,s.shown,!!s.last,s.hid])");print(sh)
    chk('tells fire on seated players',any(s[1]>0 for s in sh))
    if SHOT:pg.screenshot(path=SHOT+'/cardroom.png')
    # stand by the first seat, door label offers a read
    # (round 21 lighter2) the read offer only shows while a tell is on screen and the player stands still next to the seat: re-place the player and poll, instead of one fixed 500 ms wait (that was the flake)
    lab=''
    for _try in range(30):
        F.evaluate("""()=>{const T=window.__T3,s=T.IN.R.cr.seats[0];T.P.x=s.x;T.P.z=s.z+1.3;T.P.tx=null}""");pg.wait_for_timeout(400)
        lab=F.evaluate("document.getElementById('eb').textContent")
        if lab.startswith('👀 Read'):break
    chk('door button offers a read',lab.startswith('👀 Read'),lab)
    F.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(400)
    chk('prompt opens',F.evaluate("document.getElementById('c3d').classList.contains('on')"))
    # tap targets 44px+
    sizes=F.evaluate("[...document.querySelectorAll('#c3d button')].map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})")
    chk('prompt buttons >=44px',all(w>=44 and h>=44 for w,h in sizes),sizes)
    if SHOT:pg.screenshot(path=SHOT+'/prompt.png')
    # pick the right answer from game-side truth to prove the ledger, then the wrong one on a second hand
    n0=pg.evaluate("TELLS.get().n");xp0=pg.evaluate("PROG.xp||0")
    name=lab.split('Read ')[1];hid=F.evaluate("(n=>window.__T3.IN.R.cr.seats.find(s=>s.n===n).hid)('%s')"%name)
    truth=pg.evaluate("(h=>C3D.hands.get(h).truth)(%d)"%hid)
    F.evaluate("(k=>document.querySelector('#c3g button[data-k=\"'+k+'\"]').click())('%s')"%truth);pg.wait_for_timeout(700)
    r=pg.evaluate("({n:TELLS.get().n,ok:TELLS.get().ok,xp:PROG.xp||0,streak:TELLS.get().streak})");print(r)
    chk('read judged on the shared ledger',r['n']==n0+1 and r['ok']>=1)
    chk('XP awarded (xp only)',r['xp']>xp0,(xp0,r['xp']))
    chk('bankroll untouched',pg.evaluate("PROG.bank!=null?PROG.bank:(PROG.chips||0)")==bank0)
    rt=F.evaluate("document.querySelector('#c3r .rs')?document.querySelector('#c3r .rs').textContent:''");chk('result shown in sheet',rt.startswith('🎯'),rt)
    if SHOT:pg.screenshot(path=SHOT+'/result.png')
    F.evaluate("document.querySelector('#c3r .dn').click()");pg.wait_for_timeout(200)
    chk('sheet closes',not F.evaluate("document.getElementById('c3d').classList.contains('on')"))
    # a wrong read costs nothing (xp unchanged)
    pg.wait_for_timeout(10500)
    F.evaluate("""()=>{const T=window.__T3,s=T.IN.R.cr.seats[1];T.P.x=s.x;T.P.z=s.z+1.3;T.P.tx=null}""");pg.wait_for_timeout(400)
    nm2=F.evaluate("document.getElementById('eb').textContent").split('Read ')[1]
    F.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(300)
    for i in range(14):
        if F.evaluate("(n=>window.__T3.IN.R.cr.seats.find(s=>s.n===n).last)('%s')"%nm2):break
        pg.wait_for_timeout(700)
    hid2=F.evaluate("(n=>window.__T3.IN.R.cr.seats.find(s=>s.n===n).hid)('%s')"%nm2);truth2=pg.evaluate("(h=>C3D.hands.get(h).truth)(%d)"%hid2)
    wrong=[k for k in('strong','weak','bluff') if k!=truth2][0]
    xpb=pg.evaluate("PROG.xp||0");nb=pg.evaluate("TELLS.get().n")
    F.evaluate("(k=>document.querySelector('#c3g button[data-k=\"'+k+'\"]').click())('%s')"%wrong);pg.wait_for_timeout(600)
    chk('wrong read: counted, no XP, streak reset',pg.evaluate("TELLS.get().n")==nb+1 and (pg.evaluate("PROG.xp||0"))==xpb and pg.evaluate("TELLS.get().streak")==0)
    F.evaluate("document.querySelector('#c3r .dn').click()")
    # Escape closes; Pip's board opens the real lessons sheet
    F.evaluate("""()=>{const T=window.__T3,c=T.IN.R.cr;T.P.x=c.spot[0];T.P.z=c.spot[1]+.2;T.P.tx=null}""");pg.wait_for_timeout(500)
    lab=F.evaluate("document.getElementById('eb').textContent");chk('Pip board door label',lab.startswith('🎓'),lab)
    F.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(500)
    chk('lessons sheet opens in the game page',pg.evaluate("getComputedStyle(document.getElementById('lsn')).display")=='flex')
    pg.evaluate("document.getElementById('lsn').querySelector('.ch button').click()")
    # solids: seated players block walking through
    bl=F.evaluate("(()=>{const T=window.__T3,s=T.IN.R.cr.seats[0];return T.blocked(s.x,s.z)})()");chk('seated player is solid',bl)
    # leave
    F.evaluate("(()=>{const T=window.__T3,R=T.IN.R;T.P.x=R.door[0];T.P.z=R.door[1]})()");pg.wait_for_timeout(400)
    F.evaluate("document.getElementById('eb').click()");pg.wait_for_timeout(1400)
    chk('left the room',not F.evaluate("!!window.__T3.IN.active"))
    chk('no page errors',not errs,errs[:3])
    b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
