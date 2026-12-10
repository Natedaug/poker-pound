"""Round 20 (townfix): the 3D town HUD diet. Usage: python3 t145_townhud.py [port]   (SHOTS=/some/dir saves phone-size frames; default port 8391)
Real game page + lab iframe, fresh profile, "Poker + Town and story", Poker Town, at 390x780 and 360x640:
  1. FOUR things on screen: the in-town Menu button, the minimap, ONE goal chip (+ its book button) and the bike button. The old pills (Chip Hunt, Secrets, Parking Lot, stamps, compass, Pound, quiz chip,
     camera, vista, the game page's regulars/story/map/music/3D-2D/settings buttons, the sign-in bar, daily chips, the Pip help dot and the tab bar) are NOT on screen.
  2. Every visible HUD piece is >= 44 px, inside the screen, and none overlap each other.
  3. Arrival is ONE short card: the chapter sheet has two lines and a single "Let's go" button, no Next/Skip chain, and no second guide card follows (lab welcome, scene cameo, Lilly).
  4. The Town Journal is lazy (its file is not fetched until the book is tapped), lists the collections, tools and tasks, rows >= 44 px, pauses the town, closes with Esc, and its actions reach the game page (Settings, Regulars).
  5. The goal chip: shows a chapter task with "Match n of 7" under it, switches to an invitation when one is pending, to the match once the tasks are done, and tapping it points the camera at the place.
  6. A stranger's first chat is one line, one context button and Bye; the full menu (and no locked rows) comes on the second chat.
  No page errors anywhere."""
import sys,os,json
from playwright.sync_api import sync_playwright
BASE=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8391')
SHOT=os.environ.get('SHOTS')
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def chk(n,ok,x=''):
    print(('ok  ' if ok else 'FAIL'),n,x if (not ok or x) else '')
    if not ok:fails.append(n)
VIS="""(ids)=>{const o={};for(const id of ids){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)continue;o[id]=[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]}return o}"""
OLD_LAB=['qc-wrap','disc','rk','tour','cmp','pd','wkchip','shb','vb','tk','tkp']
OLD_PAGE=['twreg','twstory','twmap','twmus','tw3b','twgear','zbk','zchips','pphb','tabbar']
KEEP_PAGE=['twmenu']
KEEP_LAB=['mm','gcg','gcj','rb']
def ov(a,b):return a[0]<b[2]-1 and b[0]<a[2]-1 and a[1]<b[3]-1 and b[1]<a[3]-1
def lab(pg):return [f for f in pg.frames if 'town3.html' in f.url][0]
def until(fn,ms=20000):
    import time;t=time.time()
    while time.time()-t<ms/1000:
        try:
            v=fn()
            if v:return v
        except Exception as e:pass
        time.sleep(.3)
    return None
def chipwait(F,pred,ms=8000):
    return until(lambda:pred(F.evaluate("""(()=>{const g=document.getElementById('gcg');return {hidden:g.hidden,b:g.querySelector('b').textContent,s:g.querySelector('small').textContent}})()""")),ms)
def post(F,d):F.evaluate("d=>window.dispatchEvent(new MessageEvent('message',{data:Object.assign({pp3d:1},d)}))",d)
def enter_town(b,W,H):
    ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);pg=ctx.new_page()
    pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]));pg.reqs=[];pg.on('request',lambda r:pg.reqs.append(r.url) if r.frame!=pg.main_frame else None)   # r26: only the lab frame's own requests count; the game page's idle precache of the world set (for Town offline) also fetches journal.js
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3000)
    pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(3500)
    try:pg.get_by_text('Poker + Town and story').first.click(timeout=3000)
    except Exception as e:pass
    pg.wait_for_timeout(700)
    try:pg.get_by_text('Skip, I’ll figure it out').first.click(timeout=2000)
    except Exception as e:pass
    pg.evaluate("PROG.hands=12;PROG.camp=0;saveProg&&saveProg(true)")
    pg.evaluate("window.PPL&&PPL.world()");pg.wait_for_function("!window.PPL||PPL.all",timeout=60000)
    pg.evaluate("TW.sc='town';openTown()")
    ok=until(lambda:pg.evaluate("!!(TW3&&TW3.fr&&TW3.fr.contentWindow&&TW3.fr.contentWindow.__T3&&TW3.ready)"),90000)
    return pg,ok
SIZES=((390,780),)if os.environ.get('ONE') else((390,780),(360,640))
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for (W,H) in SIZES:
        tag=f'[{W}x{H}] '
        pg,ok=enter_town(b,W,H);chk(tag+'town loaded',ok)
        if not ok:continue
        F=lab(pg)
        # ---- 3. one short arrival card, nothing after it ----
        F.evaluate("window.__SAY=[];const g=window.__T3.G,o=g.say;g.say=function(x){window.__SAY.push(String(x&&(x.id||x.text||(x.steps&&x.steps[0]&&x.steps[0].text))||'?').slice(0,60));return o.apply(this,arguments)}")
        until(lambda:pg.evaluate("!!document.getElementById('chov')"),20000)
        sheet=pg.evaluate("(()=>{const o=document.getElementById('chov');if(!o)return null;return {lines:o.querySelectorAll('.lg .ln').length,btns:[...o.querySelectorAll('.ft button')].map(b=>b.textContent.trim())}})()")
        chk(tag+'arrival is one card with two lines',bool(sheet) and sheet['lines']==2,sheet)
        chk(tag+'arrival has a single "Let’s go" button (no Next/Skip chain)',bool(sheet) and len(sheet['btns'])==1 and 'go' in sheet['btns'][0],sheet)
        if SHOT:pg.screenshot(path=f'{SHOT}/townhud_{W}_arrival.png')
        pg.evaluate("document.querySelector('#chov .ft button').click()");pg.wait_for_timeout(800)
        # no second card in the next ~14 s (lab welcome is at +5 s, the scene cameo at +2 s)
        opened=False
        for i in range(28):
            if F.evaluate("window.__T3.G.open||window.__T3.G.pending>0")or pg.evaluate("!!document.getElementById('chov')||document.getElementById('duo')&&document.getElementById('duo').classList.contains('on')"):opened=True;break
            pg.wait_for_timeout(500)
        chk(tag+'no second guide card follows the arrival card',not opened,F.evaluate('window.__SAY'))
        # ---- 1+2. four things on screen ----
        pg.wait_for_timeout(1200)
        pv=pg.evaluate(VIS,OLD_PAGE+KEEP_PAGE);lv=F.evaluate(VIS,OLD_LAB+KEEP_LAB+['jb','hb','rc','pm','eb'])
        chk(tag+'old game-page buttons are gone from the 3D town',not [k for k in OLD_PAGE if k in pv],pv)
        chk(tag+'old lab pills are gone from the 3D town',not [k for k in OLD_LAB if k in lv],lv)
        chk(tag+'Menu, minimap, goal chip(book) and bike button are on screen',all(k in pv for k in KEEP_PAGE) and all(k in lv for k in ['mm','gcj','rb']),{**pv,**lv})
        al={**{k:v for k,v in pv.items()},**lv};names=list(al)
        small=[k for k in names if k in('twmenu','gcg','gcj','rb','jb','hb','rc') and (al[k][2]-al[k][0]<44 or al[k][3]-al[k][1]<44)]
        chk(tag+'HUD targets are >= 44 px',not small,small)
        off=[k for k in names if al[k][0]<0 or al[k][2]>W or al[k][3]>H]
        chk(tag+'HUD pieces are inside the screen',not off,off)
        clash=[(a,c) for i,a in enumerate(names) for c in names[i+1:] if ov(al[a],al[c]) and {a,c}!={'pm','eb'}]   # pm is the prompt box that CONTAINS eb: not an overlap
        chk(tag+'no HUD pieces overlap',not clash,clash)
        if SHOT:pg.screenshot(path=f'{SHOT}/townhud_{W}_hud.png')
        # ---- 5. goal chip ----
        post(F,{'t':'campaign','open':[1,2],'won':[1],'chapter':1,'pending':None,'decisions':{}})
        post(F,{'t':'tasks','on':True,'chapter':1,'scene':'town','title':'The Blank Plaque','list':[{'id':'c1_meet','t':'Say hello to the four regulars','hint':'Roy, Sady, Ronnie, Wildman','done':False,'go':None}],'finale':{'stage':7,'name':'Raymond','open':False},'side':None})
        chipwait(F,lambda g:'Match 2 of 7' in g['s'] and 'hello' in g['b'])
        gt=F.evaluate("(()=>{const g=document.getElementById('gcg');return {hidden:g.hidden,b:g.querySelector('b').textContent,s:g.querySelector('small').textContent}})()")
        chk(tag+'goal chip shows the task and "Match 2 of 7"',(not gt['hidden']) and 'hello' in gt['b'] and 'Match 2 of 7' in gt['s'],gt)
        post(F,{'t':'campaign','open':[1,2,3],'won':[1,2],'chapter':1,'pending':{'t':'invite','stage':3},'decisions':{}});until(lambda:F.evaluate("document.getElementById('gcg').querySelector('b').textContent")=='Open your invitation',8000)
        gt=F.evaluate("document.getElementById('gcg').querySelector('b').textContent");chk(tag+'a waiting invitation outranks the task',gt=='Open your invitation',gt)
        F.evaluate("window.__REC=[];if(!window.__PM0){window.__PM0=window.parent.postMessage.bind(window.parent);window.parent.postMessage=(m,t)=>{window.__REC.push(m);return window.__PM0(m,t)}}");F.evaluate("document.getElementById('gcg').click()")
        chk(tag+'tapping the invitation asks the game to open it',F.evaluate("window.__REC.some(m=>m&&m.t==='venue')"))
        post(F,{'t':'campaign','open':[1,2,3],'won':[1,2],'chapter':1,'pending':None,'decisions':{}})
        post(F,{'t':'tasks','on':True,'chapter':1,'scene':'town','title':'The Blank Plaque','list':[{'id':'c1_meet','t':'Say hello to the four regulars','hint':'','done':True,'go':None}],'finale':{'stage':7,'name':'Raymond','open':False},'side':None});chipwait(F,lambda g:g['b'].startswith('Play'))
        gt=F.evaluate("(()=>{const g=document.getElementById('gcg');return {hidden:g.hidden,b:g.querySelector('b').textContent,s:g.querySelector('small').textContent}})()")
        chk(tag+'with the tasks done the chip points at the next match',(not gt['hidden']) and gt['b'].startswith('Play') and 'Match 3 of 7' in gt['s'],gt)
        F.evaluate("window.__T3.rig.panX=window.__T3.rig.panZ=0");F.evaluate("document.getElementById('gcg').click()");until(lambda:F.evaluate("Math.hypot(window.__T3.rig.panX,window.__T3.rig.panZ)>.5||window.__T3.G.state().poi"),10000)
        chk(tag+'tapping the goal peeks the camera at it',F.evaluate("Math.hypot(window.__T3.rig.panX,window.__T3.rig.panZ)>.5||window.__T3.G.state().poi"),F.evaluate("[window.__T3.rig.panX,window.__T3.rig.panZ]"))
        F.evaluate("window.__T3.G.cancelPeek();window.__T3.rig.panX=window.__T3.rig.panZ=0")
        # ---- 4. the Journal ----
        jreq0=[u for u in pg.reqs if 'ui/journal' in u]
        chk(tag+'the Journal file is not fetched before it is opened',not jreq0 and F.evaluate("!document.getElementById('jr')"),jreq0)
        F.evaluate("document.getElementById('gcj').click()");ok=until(lambda:F.evaluate("!!document.getElementById('jr')&&document.getElementById('jr').classList.contains('on')"),8000)
        chk(tag+'the book opens the Journal (and only then fetches it)',bool(ok) and any('ui/journal' in u for u in pg.reqs))
        txt=F.evaluate("document.getElementById('jrb').textContent");need=['Chip Hunt','Secrets','Ribbon Run','The Regulars','Take a photo','Settings','Chapter briefing']
        chk(tag+'the Journal lists collections, people and tools',all(n in txt for n in need),[n for n in need if n not in txt])
        rows=F.evaluate("[...document.querySelectorAll('#jrb .jr')].map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})")
        chk(tag+'Journal rows are >= 44 px',rows and all(h>=44 for w,h in rows),[r for r in rows if r[1]<44][:3])
        pg.wait_for_timeout(1800)   # the drawer slides in (0.22 s); measure it at rest
        xr=F.evaluate("(()=>{const r=document.getElementById('jrx').getBoundingClientRect();return [r.width,r.height]})()");chk(tag+'close button >= 44 px',xr[0]>=44 and xr[1]>=44,xr)
        F.evaluate("document.getElementById('jrp').style.animation='none'");pg.wait_for_timeout(200)
        pr=F.evaluate("(()=>{const r=document.getElementById('jrp').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()");chk(tag+'the drawer fits on screen',pr[0]>=0 and pr[2]<=W+1 and pr[1]>=0 and pr[3]<=H+1,pr)
        chk(tag+'the town is paused while the Journal is open',F.evaluate("window.__T3.state.paused===true"))
        if SHOT:pg.screenshot(path=f'{SHOT}/townhud_{W}_journal.png')
        # an action that lives on the game page: Regulars
        F.evaluate("[...document.querySelectorAll('#jrb .jr')].find(b=>b.textContent.includes('The Regulars')).click()");pg.wait_for_timeout(900)
        chk(tag+'a Journal action reaches the game page (Regulars opens)',pg.evaluate("(()=>{const e=document.getElementById('twpanel');return !!e&&getComputedStyle(e).display!=='none'})()"))
        chk(tag+'the Journal closed itself',F.evaluate("!document.getElementById('jr').classList.contains('on')") and F.evaluate("window.__T3.state.paused===false"))
        pg.evaluate("document.getElementById('twpclose')&&document.getElementById('twpclose').click()");pg.wait_for_timeout(500)
        F=lab(pg)
        # the posted 'tasks done' messages above make Pip say a (locked) task/chapter line; Esc then skips THAT card first, by design. Clear any guide card before testing the Journal's own Esc.
        for _ in range(8):
            if not F.evaluate("window.__T3.G.open||window.__T3.G.pending>0"):break
            F.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))");pg.wait_for_timeout(500)
        F.evaluate("document.getElementById('gcj').click()");until(lambda:F.evaluate("document.getElementById('jr').classList.contains('on')"),5000)
        pg.wait_for_timeout(1200)
        print('   before Escape: journal on =',F.evaluate("document.getElementById('jr').classList.contains('on')"),'paused =',F.evaluate("window.__T3.state.paused"),'guide open/pending =',F.evaluate("[window.__T3.G.open,window.__T3.G.pending]"),'said',F.evaluate('window.__SAY'))
        F.evaluate("window.__k=0;window.addEventListener('keydown',e=>{window.__k++},true)")
        F.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))");pg.wait_for_timeout(500)
        print('   #jr count',F.evaluate("document.querySelectorAll('#jr').length"),F.evaluate("[...document.querySelectorAll('#jr')].map(e=>e.className)"))
        print('   keydown seen',F.evaluate('window.__k'),'on',F.evaluate("document.getElementById('jr').className"),F.evaluate('location.href'))
        chk(tag+'Escape closes the Journal',F.evaluate("!document.getElementById('jr').classList.contains('on')"))
        chk(tag+'no page errors',not pg.errs,pg.errs)
        # ---- 6. a stranger's first chat ----
        if W==390:
            pg.evaluate("document.getElementById('twmenu')&&0")
            r=pg.evaluate("""(()=>{const n=['Ronnie','Sady'][0];PROG.dlg=null;try{if(PROG.met)delete PROG.met[n]}catch(e){}
              dlgOpen({n:n,e:'🙂'});document.getElementById('dlgq').click();const b1=[...document.querySelectorAll('#dlgc button')].map(b=>b.textContent.trim());document.getElementById('dlgx').click();
              dlgOpen({n:n,e:'🙂'});document.getElementById('dlgq').click();const b2=[...document.querySelectorAll('#dlgc button')].map(b=>b.textContent.trim());document.getElementById('dlgx').click();
              return {b1,b2}})()""")
            chk(tag+'first chat: one context button and Bye',len(r['b1'])==2 and 'Bye' in r['b1'][1],r['b1'])
            chk(tag+'second chat: the full menu, with no locked rows',len(r['b2'])>=5 and not any('\U0001f512' in x for x in r['b2']),r['b2'])
        pg.context.close()
    b.close()
print('\nFAILED:',fails) if fails else print('\nALL PASS')
sys.exit(1 if fails else 0)
