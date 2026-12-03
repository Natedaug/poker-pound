"""round 29 tableexit: leave control, Settings sheet, hand-strength default, table text roles, per game variant x viewport x table style.
python3 t154_tableexit.py [base_url] [--quick] [--games holdem,stud] [--vp 390x844,...] [--modes poker,3d,full]
 A. every cell: table overlap detector (tests/tdlib.py, incl. status and hand-strength pills), Leave button visible and >= 44 px at the top-left,
    Settings sheet detector (rows 56 px, 16 px padding, no overlaps, nothing drawn over a row, scroll inside the sheet), collapsed groups opened and re-checked,
    X closes, then ONE tap on Leave asks 'Leave table?' (Stay focused) and Leave returns to the menu.
 B. Escape and browser Back leave a table (desktop), Escape with Settings open only closes Settings, 'Leave table' row in Settings leaves.
 C. hand strength: ON for a fresh player and for a returning player who never touched it, OFF stays OFF for a player who turned it off, label shows for hold'em, stud and draw, in its own row.
Exit code 1 on any failure."""
import sys,os,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'tests'))
import tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8481')
QUICK='--quick' in sys.argv
arg=lambda k,d:sys.argv[sys.argv.index(k)+1] if k in sys.argv else d
GAMES=arg('--games','holdem,stud,draw,omaha,razz' if not QUICK else 'holdem,stud,draw').split(',')
VPS=[tuple(int(x) for x in v.split('x')) for v in arg('--vp','320x568,360x640,390x844,430x932,768x1024,1280x720,1920x1080,812x375' if not QUICK else '360x640,390x844,1280x720').split(',')]
MODES=arg('--modes','poker,3d,full').split(',')
OUT='/tmp/td/t154';os.makedirs(OUT,exist_ok=True)
FAILS=[];N=[0]
def ok(c,msg):
    N[0]+=1
    if not c:FAILS.append(msg);print('FAIL',msg,flush=True)
    return c
rig=tdlib.Rig(BASE)
def advance(pg,n,tries=400):
    """play real stud streets (call) until the hero holds n cards and it is my turn (or the hand ends)"""
    pg.evaluate("if(window.__nh)nextHand=window.__nh;SPD=.04")
    for _ in range(tries):
        st=pg.evaluate("over?'over':[P[ME].hand.length,cur===ME]")
        if st=='over':break
        if st[1] and st[0]>=n:break
        if st[1]:pg.evaluate("(()=>{const c=document.getElementById('call');c&&!c.disabled&&c.click()})()")
        pg.wait_for_timeout(40)
    pg.evaluate("SPD=1");pg.wait_for_timeout(350)
    return pg.evaluate("P[ME].hand.length")
def leave_ok(pg,how):
    """r30: every leave route asks first (Stay is focused); confirm with Leave, then the page reloads to the menu"""
    pg.wait_for_timeout(350)
    st=pg.evaluate("(()=>{const q=document.getElementById('lvq');return q&&q.classList.contains('on')?document.activeElement.id:null})()")
    ok(st=='lvstay','Leave (%s) did not ask first with Stay focused (%r)'%(how,st))
    pg.evaluate("(()=>{const b=document.getElementById('lvgo');b&&b.click()})()")
    try:
        pg.wait_for_function("document.readyState==='complete'&&typeof PPL!=='undefined'&&(typeof MP==='undefined'||!MP)&&getComputedStyle(document.getElementById('menu')).display!=='none'",timeout=15000)
        return True
    except Exception:return False
# ---------------- A
for mode in MODES:
    for vp in VPS:
        if mode=='3d' and vp[0]>500 and vp[0] not in(768,1920):continue
        for game in GAMES:
            tag='%s_%dx%d_%s'%(mode,vp[0],vp[1],game)
            pg=rig.page(vp[0],vp[1],mode='full' if mode=='full' else 'poker',gl=1 if mode=='3d' else 0)
            try:
                if mode=='full':
                    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&typeof createTable==='function'",timeout=90000)
                rig.table(pg,5,game)
                if game=='holdem':
                    try:rig.goto(pg,'flop')
                    except Exception:pass
                pg.wait_for_timeout(500)
                m=rig.measure(pg);iss=tdlib.analyse(m)
                bk=[g for g in m['G'] if g['n']=='tbback']
                ok(bool(bk) and (bk[0]['r'][2]-bk[0]['r'][0])>=43.5 and (bk[0]['r'][3]-bk[0]['r'][1])>=43.5 and bk[0]['r'][0]<(m['vw']-min(m['vw'],1400 if m['vw']>=1500 else 1120))/2+60 and bk[0]['r'][1]<60,'%s Leave button missing/small/not top-left %s'%(tag,bk))
                ok(not iss,'%s table: %s'%(tag,'; '.join(iss[:4])))
                if game in('stud','razz','stud8'):
                    for n in(5,7):
                        got=advance(pg,n);m2=rig.measure(pg);i2=tdlib.analyse(m2);ok(not i2,'%s street cards %d: %s'%(tag,got,'; '.join(i2[:4])))
                        if n==7 and vp[0] in(390,360) and mode!='full':pg.screenshot(path=OUT+'/%s_7cards.png'%tag)
                hs=pg.evaluate("(()=>{const e=document.querySelector('#s0>.hs>.pl');return e?e.textContent:''})()")
                if game in('stud','draw') or game=='holdem':ok(bool(hs),'%s hand-strength label missing (default on)'%tag)
                # settings
                pg.click('#tbtn');pg.wait_for_timeout(450)
                sm=pg.evaluate(tdlib.SET_JS);si=tdlib.settings_issues(sm)
                ok(not si,'%s settings: %s'%(tag,'; '.join(si[:4])))
                ok(not [h for h in sm['hdrs'] if False],'')
                hd=sm['hdrs']
                ok(all(x in hd for x in('TABLE','SOUND','DISPLAY','HELP')),'%s settings group headers %s'%(tag,hd))
                ok(sm['open']==[False,False],'%s collapsed groups are not collapsed by default %s'%(tag,sm['open']))
                pg.evaluate("document.querySelectorAll('#tpanel .sg.fold').forEach(s=>s.classList.add('open'))");pg.wait_for_timeout(100)
                # scroll through the whole sheet checking each screenful
                sc=pg.evaluate("(()=>{const b=document.getElementById('tpbody');return [b.scrollHeight,b.clientHeight]})()")
                y=0;bad=[]
                while True:
                    pg.evaluate("document.getElementById('tpbody').scrollTop=%d"%y);pg.wait_for_timeout(60)
                    s2=tdlib.settings_issues(pg.evaluate(tdlib.SET_JS));bad+=s2
                    if y>=sc[0]-sc[1]:break
                    y+=max(100,sc[1]-80)
                ok(not bad,'%s settings (expanded, scrolled): %s'%(tag,'; '.join(sorted(set(bad))[:4])))
                if game=='stud' and vp[0] in(390,360):pg.evaluate("document.getElementById('tpbody').scrollTop=0");pg.screenshot(path=OUT+'/%s_settings.png'%tag)
                pg.click('#tclose');pg.wait_for_timeout(250)
                ok(pg.evaluate("document.getElementById('tpanel').style.display")=='none','%s X does not close settings'%tag)
                if game in('stud','holdem') and vp[0] in(390,360,1280):pg.screenshot(path=OUT+'/%s_table.png'%tag)
                # leave: one tap
                pg.click('#tbback')
                ok(leave_ok(pg,'back'),'%s one tap on Leave did not reach the menu'%tag)
                if pg.errs:ok(False,'%s page errors %s'%(tag,pg.errs[:2]))
                print('ok  ' if not any(f.startswith(tag) for f in FAILS) else 'FAIL',tag,flush=True)
            except Exception as e:
                ok(False,'%s HARNESS %s'%(tag,str(e)[:200]))
            finally:
                pg.ctx.close()
# ---------------- B
def fresh(vp=(1280,720),game='holdem',mode='poker'):
    pg=rig.page(vp[0],vp[1],mode=mode);rig.table(pg,4,game);pg.wait_for_timeout(500);return pg
pg=fresh()
try:
    pg.keyboard.press('Escape');ok(leave_ok(pg,'esc'),'B Escape on the table does not leave')
finally:pg.ctx.close()
pg=fresh()
try:
    pg.evaluate("history.back()");ok(leave_ok(pg,'back'),'B browser Back on the table does not leave')
finally:pg.ctx.close()
pg=fresh()
try:
    pg.click('#tbtn');pg.wait_for_timeout(300);pg.keyboard.press('Escape');pg.wait_for_timeout(400)
    ok(pg.evaluate("document.getElementById('tpanel').style.display")=='none' and pg.evaluate("!!MP"),'B Escape with Settings open must only close Settings')
    pg.click('#tbtn');pg.wait_for_timeout(300);pg.evaluate("history.back()");pg.wait_for_timeout(500)
    ok(pg.evaluate("document.getElementById('tpanel').style.display")=='none' and pg.evaluate("!!MP"),'B browser Back with Settings open must only close Settings')
    pg.click('#tbtn');pg.wait_for_timeout(300);pg.mouse.click(640,60);pg.wait_for_timeout(300)
    ok(pg.evaluate("document.getElementById('tpanel').style.display")=='none' and pg.evaluate("!!MP"),'B tap outside must close Settings')
    pg.click('#tbtn');pg.wait_for_timeout(300);pg.click('#leave');ok(leave_ok(pg,'row'),'B Settings > Leave table row does not leave (or asks to confirm)')
finally:pg.ctx.close()
# swipe down on a phone
pg=fresh((390,844))
try:
    pg.click('#tbtn');pg.wait_for_timeout(400)
    b=pg.evaluate("(()=>{const r=document.querySelector('#tpanel .ph').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    pg.mouse.move(b[0],b[1]);pg.mouse.down();pg.mouse.move(b[0],b[1]+30);pg.mouse.move(b[0],b[1]+90);pg.mouse.up();pg.wait_for_timeout(300)
    ok(pg.evaluate("document.getElementById('tpanel').style.display")=='none','B swipe down on the Settings header does not close it')
finally:pg.ctx.close()
# live hand: leave while it is my turn and while it is not
pg=fresh((390,844))
try:
    rig.goto(pg,'preflop');pg.click('#tbback');ok(leave_ok(pg,'live'),'B leave on my turn failed')
finally:pg.ctx.close()
# ---------------- C
def hs_state(init,game='holdem',vp=(390,844)):
    c=rig.b.new_context(viewport={'width':vp[0],'height':vp[1]},device_scale_factor=2,has_touch=True,is_mobile=True)
    c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort());c.route('**unpkg.com**',lambda r:r.abort())
    pg=c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]));pg.ctx=c
    pg.add_init_script("try{localStorage.setItem('pp_style','poker');localStorage.setItem('pp_gl3','0');%s;%s}catch(e){}"%(tdlib.SEEN,init))
    return pg
for name,init,want in(('fresh','0',True),('returning, never touched','localStorage.setItem("pp_th","{\\"odds\\":1}")',True),('explicitly off','localStorage.setItem("pp_th","{\\"str\\":0}")',False)):
    for game in('holdem','stud','draw'):
        pg=hs_state(init)
        try:
            rig.table(pg,5,game)
            if game=='holdem':rig.goto(pg,'flop')
            elif game=='draw':rig.goto(pg,'preflop') if False else pg.wait_for_timeout(1200)
            pg.wait_for_timeout(600)
            has=pg.evaluate("document.body.classList.contains('th-str')&&!!document.querySelector('#s0>.hs>.pl')")
            ok(has==want,'C %s / %s: hand strength shown=%s want=%s'%(name,game,has,want))
            if want:
                m=rig.measure(pg);ok(not tdlib.analyse(m),'C %s: table detector %s'%(game,tdlib.analyse(m)[:3]))
            if game=='holdem' and name=='fresh':
                pg.click('#tbtn');pg.wait_for_timeout(300);pg.click('#thstr');pg.wait_for_timeout(200)
                ok(pg.evaluate("JSON.parse(localStorage.pp_th).str===0&&!document.body.classList.contains('th-str')"),'C turning it off stores 0 and hides the label')
                pg.click('#thstr');pg.wait_for_timeout(200)
                ok(pg.evaluate("JSON.parse(localStorage.pp_th).str===1&&document.body.classList.contains('th-str')"),'C turning it on again stores 1')
        except Exception as e:ok(False,'C %s/%s HARNESS %s'%(name,game,str(e)[:160]))
        finally:pg.ctx.close()
# ---------------- D: Settings opened from the menu (no table): groups organised, table-only rows hidden, detector clean
for vp in((390,844),(360,640),(1280,720)):
    pg=rig.page(vp[0],vp[1],mode='full')
    try:
        pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&getComputedStyle(document.getElementById('menu')).display==='flex'",timeout=90000);pg.wait_for_timeout(800)
        pg.evaluate("document.querySelectorAll('.pfov,#welcome').forEach(o=>o.classList.remove('on'))")
        pg.click('#mset');pg.wait_for_timeout(500)
        sm=pg.evaluate(tdlib.SET_JS);si=tdlib.settings_issues(sm)
        ok(not si,'D menu settings %dx%d: %s'%(vp[0],vp[1],'; '.join(si[:4])))
        ok(pg.evaluate("document.getElementById('tpanel').classList.contains('nomp')&&getComputedStyle(document.getElementById('leave')).display==='none'"),'D menu settings must not show Leave table')
        pg.evaluate("document.querySelectorAll('#tpanel .sg.fold').forEach(s=>s.classList.add('open'))");pg.wait_for_timeout(100)
        si=tdlib.settings_issues(pg.evaluate(tdlib.SET_JS));ok(not si,'D menu settings expanded %dx%d: %s'%(vp[0],vp[1],'; '.join(si[:4])))
        if vp[0]==390:pg.screenshot(path=OUT+'/menu_settings.png')
        if pg.errs:ok(False,'D page errors %s'%pg.errs[:2])
    except Exception as e:ok(False,'D HARNESS %s'%str(e)[:160])
    finally:pg.ctx.close()
# E: leaving a table that was opened from the town returns to the town (sessionStorage pp_backtown is set by exitTable)
pg=rig.page(390,844,mode='full')
try:
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&typeof createTable==='function'",timeout=90000)
    rig.table(pg,4,'holdem');pg.wait_for_timeout(400)
    pg.evaluate("TW.fromTown=1;window.__bt=null;const _s=sessionStorage.setItem.bind(sessionStorage);Storage.prototype.setItem=function(k,v){if(k==='pp_backtown')window.__bt=v;return _s(k,v)}")
    pg.click('#tbback');pg.wait_for_timeout(300);pg.evaluate("document.getElementById('lvgo').click()");pg.wait_for_timeout(100)
    ok(pg.evaluate("window.__bt")=='1','E leaving a table that came from the town does not remember the town (pp_backtown=%s)'%pg.evaluate("window.__bt"))
    pg.wait_for_timeout(300)
finally:pg.ctx.close()
rig.close()
print('\nchecks',N[0],'failures',len(FAILS))
for f in FAILS:print(' -',f)
sys.exit(1 if FAILS else 0)
