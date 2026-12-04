"""Poker Only proof: first-run choice, quick seat, hands, session recap, next goal, story reachable from poker side
(Act 1 -> finale -> an ending) with no Town and no mid-hand interruptions, then switch back and forth with progress intact.
Shortcuts (documented): PROG.xp/wins/hands are bumped between menu steps to skip grinding; every story step itself goes through the real UI.
ROUND 25 (pokerlean) updated expectations, deliberately: Poker only is now a LEAN page (no world set: no ST/CAST/story/Pip&Pop/lab). So (1) choosing Poker only on a fresh visit reloads into the lean page (wait longer),
(2) the Town tab stays visible (it is the door that loads the world on demand), #pfstory is empty/hidden while the world is not loaded, (3) the story is NOT reachable from the lean poker page any more:
the test asserts that, then loads the world on demand (Town door) and goes back to Poker only (world stays in the session), and the story-from-the-poker-side flow below runs exactly as before on that page."""
import sys,os,time
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
W=int(sys.argv[2]) if len(sys.argv)>2 else 390
import json as _j,os as _o
_REG=[r['id'] for r in _j.load(open(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'story','regulars.json'),encoding='utf-8'))['regulars']]   # r17: story regulars come from story/cast.json via regulars.json: [mags, teodor, pepper, lou, nell, okafor] slots
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
WATCH="""(()=>{window.__bad=[];setInterval(()=>{try{if(typeof over!=='undefined'&&!over&&MP){const v=s=>[...document.querySelectorAll(s)].some(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed'&&getComputedStyle(e).display!=='none');
 ['.pfov','#tmpov','#endov','#codex','#pfend','#welcome','#gt'].forEach(s=>{const e=document.querySelector(s);if(e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0)window.__bad.push(s)})}}catch(e){}},150)})()"""
def hands(pg,n,timeout=150,fold=.3):
    t0=time.time();s=pg.evaluate("PROG.hands")
    while time.time()-t0<timeout:
        if pg.evaluate("PROG.hands")-s>=n:return n
        pg.evaluate("""((fp)=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}
          else if(cur===ME){const c=document.getElementById('call'),f=document.getElementById('fold');(Math.random()<fp?f:c).click()}})(%f)"""%fold)
        pg.wait_for_timeout(120)
    return pg.evaluate("PROG.hands")-s
def clickthru(pg,rounds=60):
    """advance whichever dialogue/sheet is open: Continue / Done / first choice"""
    for _ in range(rounds):
        r=pg.evaluate("""(()=>{const q=s=>document.querySelector(s);
          let b=q('.pfov .bt button.g')||q('#pfend .bt button.g');if(b&&b.offsetParent!==null){const t=b.textContent;b.click();return t}
          b=q('#endov button.g')||q('#endov .c button:not(.s)');if(b){const t=b.textContent;b.click();return t}
          return null})()""")
        if r is None:break
        pg.wait_for_timeout(250)
def chov(pg,start):
    """tap a button of the chapter/decision overlay (#chov) whose text starts with `start`"""
    return pg.evaluate("""(p)=>{const b=[...document.querySelectorAll('#chov .ft button')].find(x=>x.textContent.trim().startsWith(p));if(b&&!b.disabled){b.click();return true}return false}""",start)
def decide(pg,n,share=True):
    """a chapter's finale is 'won' (documented shortcut), then the real decision scene is driven"""
    fin=[7,14,21,28,35][n-1]
    pg.evaluate("((f)=>{for(let s=2;s<=f;s++)ST.invite(s);PROG.camp=f})(%d)"%fin)
    pg.evaluate("ST.openDecision(%d)"%n);pg.wait_for_timeout(300)
    if n==2 and not pg.evaluate("ST.side()"):chov(pg,'👴 Back Wildman');pg.wait_for_timeout(300);pg.evaluate("ST.openDecision(2)");pg.wait_for_timeout(300)
    chov(pg,'Skip');pg.wait_for_timeout(250);chov(pg,'🤝' if share else '🗝️');pg.wait_for_timeout(700)
    ok('decision %d made'%n,pg.evaluate("ST.decided(%d)"%n)==('share' if share else 'short'))
    if n<5:chov(pg,'Continue')
    pg.wait_for_timeout(300)
def sheet_open(pg):return pg.evaluate("!!document.querySelector('.pfov')")
def row_click(pg,name,label=None):
    return pg.evaluate("""([n,l])=>{const rs=[...document.querySelectorAll('.pfov .row')].filter(r=>r.querySelector('b')&&r.querySelector('b').textContent.trim().startsWith(n));
      for(const r of rs){const b=r.querySelector('button');if(b&&!b.disabled&&(!l||b.textContent===l)){b.click();return b.textContent}}return null}""",[name,label])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':W,'height':760},has_touch=True,is_mobile=True);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));reqs=[];pg.on('request',lambda r:reqs.append(r.url))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(4000)
    ok('first-run chooser shows',pg.evaluate("!!document.querySelector('#pfchoose.on')"))
    pg.click('#pfopt-poker');pg.wait_for_timeout(4500)
    ok('poker style set',pg.evaluate("PS.poker()&&localStorage.pp_style==='poker'&&document.body.classList.contains('ps-poker')"))
    reqs.clear()   # r25: the fresh visit (before the choice) loads everything once; from here on the page is lean
    ok('welcome/tour skipped',pg.evaluate("getComputedStyle(document.getElementById('welcome')).display==='none'"))
    ok('Town tab is the door (shown); story cards hidden',pg.evaluate("(()=>{const t=document.querySelector('#tabbar button[data-t=town]');return t&&getComputedStyle(t).display!=='none'})()&&['#storycard','#hero','#bitcard','#nextup'].every(s=>{const e=document.querySelector(s);return !e||getComputedStyle(e).display==='none'})"))
    ok('Quick Seat + goals shown (no story card in the lean page)',pg.evaluate("['#pfquick','#pfnext'].every(s=>getComputedStyle(document.querySelector(s)).display!=='none')"))
    ok('no horizontal overflow',pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
    ok('tiles >=44px (visible ones; the Campaign tile is hidden in the lean page)',pg.evaluate("[...document.querySelectorAll('#pfgrid .pft,#pfquick,#pftown')].filter(e=>e.offsetParent!==null).every(e=>e.getBoundingClientRect().height>=44)"))
    pg.screenshot(path='/tmp/claude-0/sp/t104_menu_%d.png'%W)
    pg.evaluate(WATCH)
    pg.click('#pfquick');pg.wait_for_timeout(2500);pg.evaluate("SPD=.03")
    ok('seated',pg.evaluate("!!MP"))
    n=hands(pg,6);ok('played 6 hands',n>=6,n)
    ok('Min bet button + session strip',pg.evaluate("!!document.getElementById('q5')&&/Session/.test(document.getElementById('pfst').textContent)"))
    ok('regulars at the table (met)',pg.evaluate("['Wildman','Sady','Dennis','Ronnie'].filter(n=>PROG.met[n]>0).length>=3"))
    ok('no overlay mid-hand',pg.evaluate("window.__bad.length===0"),pg.evaluate("window.__bad"))
    pg.evaluate("exitTable()");pg.wait_for_timeout(12000)
    ok('session recap with next goal + another session (no STORY section in the lean page)',pg.evaluate("!!document.getElementById('pfagain')&&/NEXT GOAL/.test(document.querySelector('.pfsh').innerText)&&(PPL.all?/STORY/.test(document.querySelector('.pfsh').innerText):!/STORY/.test(document.querySelector('.pfsh').innerText))"))
    pg.screenshot(path='/tmp/claude-0/sp/t104_recap_%d.png'%W)
    pg.evaluate("PROG.hands=Math.max(PROG.hands,12);PROG.wins=Math.max(PROG.wins,2)")
    pg.click('#pfagain');pg.wait_for_timeout(2500);pg.evaluate("SPD=.03;window.__bad=[]")
    pg.evaluate(WATCH)
    ok('another session seats in one tap',pg.evaluate("!!MP"))
    hands(pg,2);pg.evaluate("exitTable()");pg.wait_for_timeout(12000)
    pg.evaluate("document.querySelector('.pfov')&&document.querySelector('.pfov').remove()")
    ok('lean page: no story engine, no world set, no lab request (story lives in the world)',pg.evaluate("PPL.lean&&!PPL.all&&typeof window.ST==='undefined'")and not [u for u in reqs if 'lab3d/' in u or '/late/g' in u or '/story/' in u],[u for u in reqs if 'lab3d/' in u or '/late/g' in u or '/story/' in u][:3])
    pg.evaluate("PS.set('full',1)");pg.wait_for_function("PPL.all===true",timeout=60000);pg.wait_for_timeout(1500)   # the Town door: world loads on demand
    pg.evaluate("PS.set('poker',1)");pg.wait_for_timeout(1500)
    ok('world loaded on demand, Poker only again (same page)',pg.evaluate("PPL.all&&PS.poker()&&typeof ST==='object'"))
    ok('chapter 1: the next beat is the finale (town tasks are skipped in Poker Only)',pg.evaluate("ST.nextBeat()&&ST.nextBeat().id==='c1_finale'"),pg.evaluate("ST.nextBeat()&&ST.nextBeat().id"))
    pg.evaluate("PS.openStory()");pg.wait_for_timeout(500)
    ok('story sheet',sheet_open(pg))
    pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove())")
    # ---- chapter 1 -> 2: the real decision scene after the finale
    decide(pg,1,True)
    ok('decision 1 -> chapter 2, plaque piece found',pg.evaluate("ST.chapter()===2&&ST.get().frags.includes('f_plaque')&&ST.get().act===2"),pg.evaluate("[ST.get().act,ST.get().frags]"))
    # ---- shortcut: levels so the rooms open
    pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove());PROG.xp=lvlBase(14)+5;updName&&updName()");pg.wait_for_timeout(3500)
    ok('poker rooms open by level',pg.evaluate("['bay','port','fair','shack'].every(k=>PS.avail(k))"))
    def friend(name):
        for step in ['Say hello','Ask','Report back','Listen','Talk']:
            for _ in range(3):
                pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove());PS.openStory()");pg.wait_for_timeout(350)
                r=row_click(pg,name,step)
                if r:
                    pg.wait_for_timeout(300);clickthru(pg);pg.wait_for_timeout(500)
                    if step=='Ask':pg.evaluate("PROG.wins+=2;PROG.hands+=3")
                    break
                if step=='Report back':pg.evaluate("PROG.wins+=2;PROG.hands+=3")
    for nme in _REG:
        friend(nme);print('  friend',nme,pg.evaluate("ST.get().friends[%r]"%nme))
    ok('regulars trusted via 2D dialogue',pg.evaluate("%s.every(n=>ST.get().friends[n]===3)"%_j.dumps(_REG[1:5])+""),pg.evaluate("JSON.stringify(ST.get().friends)"))
    ok('regulars: fragments gathered',pg.evaluate("ST.get().frags.length>=4"),pg.evaluate("[ST.get().act,ST.get().frags.length]"))
    # ---- Act 3: Ivey x3 + one tempter between sessions
    for i in range(3):
        pg.evaluate("PROG.hands+=16;document.querySelectorAll('.pfov').forEach(o=>o.remove())");pg.wait_for_timeout(300)
        pg.evaluate("PS.invites().find(i=>i.kind==='rival').fn()");pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('#tmpov .tprv').click()");pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#tmpov .tpbt button').click()");pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('tmpov').style.display='none'")
        pg.wait_for_timeout(1200)
    ok('Ivey met 3 times',pg.evaluate("ST.get().rival.n>=3"),pg.evaluate("[ST.get().rival.n,ST.get().act]"))
    pg.evaluate("PROG.hands+=25");pg.wait_for_timeout(1200)
    e=pg.evaluate("PS.invites().find(i=>i.kind==='enc')")
    ok('tempter invitation offered',e is not None)
    if e:
        pg.evaluate("PS.invites().find(i=>i.kind==='enc').fn()");pg.wait_for_timeout(400)
        ok('Take / Walk away / Not now',pg.evaluate("[...document.querySelectorAll('#tmpov .tpbt button')].map(b=>b.textContent).join('|')").count('|')==2)
        pg.evaluate("document.querySelector('#tmpov .tpwk').click()");pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#tmpov .tpbt button').click()");pg.wait_for_timeout(500)
        pg.evaluate("document.getElementById('tmpov').style.display='none'")
        ok('deal recorded as walked away',pg.evaluate("ST.get().deals.length>=1"))
    for n in (2,3,4):decide(pg,n,True)   # Sovereign City opens once chapter 4 is decided (chapter 5)
    pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove())")
    # ---- Act 4: Sovereign statue gives the last fragment
    pg.evaluate("PS.openStory()");pg.wait_for_timeout(400)
    for sc in ['Sovereign City statue','Port Meridian statue','Carnival Row statue','The Swamp statue','Neon Bay statue']:
        row_click(pg,sc,'Visit');pg.wait_for_timeout(500)
        pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove());PS.openStory()");pg.wait_for_timeout(300)
    pg.wait_for_timeout(1500)
    ok('statues give their pieces (6 fragments)',pg.evaluate("ST.get().frags.length>=6"),pg.evaluate("[ST.get().act,ST.get().frags.length,JSON.stringify(PROG.pilg)]"))
    pg.evaluate("document.querySelectorAll('.pfov').forEach(o=>o.remove())")
    decide(pg,5,True)
    ok('chapter 5 reached, the last decision made',pg.evaluate("ST.chapter()===5&&ST.decided(5)==='share'"))
    chov(pg,'See how it ends');pg.wait_for_timeout(2500)
    ok('the ending card shows in 2D (no town)',pg.evaluate("!!document.getElementById('endov')&&/Commons|Dissolve/.test(document.getElementById('endov').innerText)"))
    pg.evaluate("document.querySelectorAll('#endov,#pfend,.pfov').forEach(o=>o.remove())")
    # ---- finale from the menu
    ok('finale button on the Story card',pg.evaluate("[...document.querySelectorAll('#pfstory button')].some(b=>/top table|final choice/.test(b.textContent))"))
    pg.evaluate("[...document.querySelectorAll('#pfstory button')].find(b=>/top table|final choice/.test(b.textContent)).click()");pg.wait_for_timeout(1500)
    for _ in range(40):
        done=pg.evaluate("!!ST.get().ending")
        pg.evaluate("""(()=>{const e=document.getElementById('endov');if(e){const bs=[...e.querySelectorAll('button')].filter(b=>b.className!=='s');const g=e.querySelector('button.g');(g||bs[0]).click()}
          const f=document.querySelector('#pfend .bt button.g');if(f)f.click()})()""")
        pg.wait_for_timeout(1400)
        if done and not pg.evaluate("!!document.getElementById('endov')||!!document.getElementById('pfend')"):break
    ok('an ending reached (2D)',pg.evaluate("['A','B'].includes(ST.get().ending)"),pg.evaluate("ST.get().ending"))
    pg.evaluate("document.querySelectorAll('#endov,#pfend,.pfov').forEach(o=>o.remove())")
    # ---- story never forced: play on at a table after the ending
    pg.evaluate("window.__bad=[]");pg.click('#pfquick');pg.wait_for_timeout(2500);pg.evaluate("SPD=.03");hands(pg,3)
    ok('no story popups mid-hand after the ending',pg.evaluate("window.__bad.length===0"),pg.evaluate("window.__bad"))
    pg.evaluate("exitTable()");pg.wait_for_timeout(12000)
    # ---- switch back and forth, same save
    if not pg.evaluate("typeof window.ST==='object'"):   # r25: the service-worker take-over reload at a quiet menu lands on the lean page again (pp_style=poker): load the world on demand like a player would (Town door)
        print('  note: page reloaded into the lean page; loading the world on demand again');pg.evaluate("PS.set('full',1)");pg.wait_for_function("PPL.all===true",timeout=60000);pg.wait_for_timeout(1500);pg.evaluate("PS.set('poker',1)");pg.wait_for_timeout(800)
    snap=pg.evaluate("JSON.stringify([ST.get().act,ST.get().ending,ST.get().frags.length,ST.get().friends,ST.get().deals.length,PROG.xp>0])")
    pg.evaluate("PS.set('full',1)");pg.wait_for_timeout(800)
    ok('full mode restores the Town menu (Next up, Quick Seat, Town)',pg.evaluate("['#nextup','#hero','#d1town'].every(s=>{const e=document.querySelector(s);return e&&getComputedStyle(e).display!=='none'})&&getComputedStyle(document.getElementById('pfmenu')).display==='none'"))
    ok('progress intact after switch',pg.evaluate("JSON.stringify([ST.get().act,ST.get().ending,ST.get().frags.length,ST.get().friends,ST.get().deals.length,PROG.xp>0])")==snap)
    pg.evaluate("PS.set('poker',1)");pg.wait_for_timeout(500)
    ok('and back to Poker Only',pg.evaluate("document.body.classList.contains('ps-poker')"))
    ok('no page errors',not errs,errs[:3])
    b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
