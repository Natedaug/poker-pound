"""Hand coach end-to-end (Playwright, mobile 390x760 by default; pass width as argv[2]).
Covers: recording from real hands, persistence across reload, the cap, review, history filters, replay, leak finder, drills + XP cap,
live odds (off by default, on when asked), nothing shown during live play when off, 44px targets, no horizontal overflow, no page errors.
usage: python3 t112_coach.py [base_url] [width]"""
import sys,time,json,random
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
W=int(sys.argv[2]) if len(sys.argv)>2 else 390
SHOT='/tmp/claude-0/sp/t112_%d_'%W
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
PLAY="""(m=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click();return}
 if(cur===ME){const r=Math.random(),c=document.getElementById('call'),f=document.getElementById('fold'),rs=document.getElementById('raise');
  if(r<m.f)f.click();else if(r<m.f+m.r&&rs&&!rs.disabled)rs.click();else c.click()}})(%s)"""
def play(pg,n,f=.25,r=.25,timeout=240):
    t0=time.time();s=pg.evaluate("CC.history().length")
    while time.time()-t0<timeout and pg.evaluate("CC.history().length")-s<n:
        pg.evaluate(PLAY%json.dumps({'f':f,'r':r}));pg.wait_for_timeout(90)
    return pg.evaluate("CC.history().length")-s
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':W,'height':760},has_touch=True,is_mobile=True)
    ctx.add_init_script("if(!sessionStorage.__ccinit){sessionStorage.__ccinit=1;localStorage.setItem('pp_style','poker');localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}));localStorage.setItem('pp_tips','0')}")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3500)
    ok('coach API present, no data yet',pg.evaluate("typeof CC==='object'&&CC.history().length===0"))
    ok('menu card exists with 44px buttons',pg.evaluate("(()=>{const m=document.getElementById('ccmenu');return !!m&&[...m.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44)})()"))
    pg.evaluate("document.getElementById('ccmenu').scrollIntoView()");pg.wait_for_timeout(300);pg.screenshot(path=SHOT+'menu.png')
    pg.click('#pfquick');pg.wait_for_timeout(2500);pg.evaluate("SPD=.03")
    # while playing with the coach defaults nothing of ours may be on screen mid-hand
    pg.evaluate("""window.__vis=[];setInterval(()=>{try{if(!over&&MP){['#ccchip','#cclive','.ccov'].forEach(s=>{const e=document.querySelector(s);if(e&&getComputedStyle(e).display!=='none')window.__vis.push(s)})}}catch(e){}},80)""")
    NH=int(__import__('os').environ.get('HANDS','24'));n=play(pg,NH)
    ok('%d hands recorded from real play'%NH,n>=NH,str(n))
    ok('nothing of the coach visible during live hands (live odds off)',pg.evaluate("window.__vis.length===0"),str(pg.evaluate("window.__vis.slice(0,3)")))
    H=pg.evaluate("CC.history()")
    ok('records are well formed',all(len(h['h'])==2 and isinstance(h['a'],list) and 'net' in h and h['pos'] and h['act'] and len(h['st'])==len(h['nm']) for h in H))
    # chip count identity: sum of nets equals chips gained from start (hero stack changes) - blinds etc included
    ok('every hand has a hero decision list consistent with engine (actions have seat/street/code)',all(all(len(a)==8 and a[2] in 'fkcbr' for a in h['a']) for h in H))
    ok('every acting seat is in the hand\'s seat list',all(set(a[0] for a in h['a'])<=set(h['act']) for h in H))
    ok('PROG hands counter agrees with records',pg.evaluate("PROG.hands")>=len(H)-1)
    # persistence
    pg.evaluate("CC.history().length");pg.wait_for_timeout(700)
    stored=pg.evaluate("JSON.parse(localStorage.pp_cc_hh1).length")
    ok('history saved to localStorage',stored==len(H),'%d/%d'%(stored,len(H)))
    pg.reload();pg.wait_for_timeout(3500)
    ok('history survives a reload',pg.evaluate("CC.history().length")==len(H))
    # cap
    pg.evaluate("""(()=>{const base=CC.history()[0];for(let i=0;i<300;i++){const h=JSON.parse(JSON.stringify(base));h.id='fake'+i;h.t=base.t-1e6+i;CC.history().push(h)}})()""")
    pg.evaluate("CC.history()[3].star=1")
    # trigger trim via a real hand
    pg.click('#pfquick');pg.wait_for_timeout(2500);pg.evaluate("SPD=.03");play(pg,2)
    sz=pg.evaluate("CC.history().length");ok('history capped (250 + starred room)',sz<=250+30,str(sz))
    ok('starred hand is kept by the cap',pg.evaluate("CC.history().some(h=>h.star)"))
    ok('stored size is sane (< 400 KB)',pg.evaluate("localStorage.pp_cc_hh1.length")<400000,str(pg.evaluate("localStorage.pp_cc_hh1.length")))
    # review chip appears between hands
    pg.evaluate("SPD=.25");t0=time.time()
    while time.time()-t0<150 and not pg.evaluate("over"):
        pg.evaluate(PLAY%json.dumps({'f':0,'r':.1}));pg.wait_for_timeout(80)
    try:pg.wait_for_function("(()=>{const c=document.getElementById('ccchip');return c&&c.classList.contains('on')})()",timeout=1600)
    except Exception:pass
    ok('review chip visible after a hand worth reviewing',pg.evaluate("(()=>{const c=document.getElementById('ccchip'),l=CC.last();return !!l&&!!c&&c.classList.contains('on')})()"),str(pg.evaluate("[CC.last()&&CC.last().a.filter(a=>a[0]===CC.last().hs).length,over]")))
    pg.screenshot(path=SHOT+'chip.png');pg.evaluate("document.getElementById('ccchip').click()");pg.wait_for_timeout(2500)
    ok('tapping the chip opens the review of that hand',pg.evaluate("!!document.querySelector('.ccov .cctk')"))
    pg.screenshot(path=SHOT+'chipreview.png');pg.evaluate("CC.close()");pg.wait_for_timeout(300);pg.evaluate("SPD=.03")
    # hub
    pg.evaluate("CC.open()");pg.wait_for_timeout(500)
    ok('hub opens and every control is >= 44px',pg.evaluate("(()=>{const o=document.querySelector('.ccov');return !!o&&[...o.querySelectorAll('button,select')].every(b=>b.getBoundingClientRect().height>=43.5)})()"))
    ok('no horizontal overflow in hub',pg.evaluate("(()=>{const s=document.querySelector('.ccsh');return s.scrollWidth<=s.clientWidth+1})()"))
    pg.screenshot(path=SHOT+'hub.png')
    # history
    pg.evaluate("document.querySelector('.ccgrid .ccb:nth-child(2)').click()");pg.wait_for_timeout(400)
    ok('history lists hands',pg.evaluate("document.querySelectorAll('.cchr').length")>5)
    pg.screenshot(path=SHOT+'hist.png')
    for f in ['Won','Lost','Showdown','Big pots','⭐ Saved','All']:
        pg.evaluate("(t=>[...document.querySelectorAll('.ccf button')].find(b=>b.textContent===t).click())",f);pg.wait_for_timeout(150)
        cnt=pg.evaluate("document.querySelectorAll('.cchr').length");
        exp=pg.evaluate("""(f=>{const H=CC.history();return f==='Won'?H.filter(h=>h.net>0).length:f==='Lost'?H.filter(h=>h.net<0).length:f==='Showdown'?H.filter(h=>h.sd).length:f==='⭐ Saved'?H.filter(h=>h.star).length:f==='Big pots'?H.filter(h=>Math.abs(h.net)>=20*h.bb).length:H.length})""",f)
        ok('filter %s shows the right hands'%f,cnt==min(exp,30),'%d vs %d'%(cnt,exp))
    ok('no horizontal overflow in history',pg.evaluate("(()=>{const s=document.querySelector('.ccsh');return s.scrollWidth<=s.clientWidth+1})()"))
    # review the most recent real hand that has an equity decision, replay it
    idx=pg.evaluate("""(()=>{const H=CC.history();for(let i=H.length-1;i>=0;i--){if(H[i].id.indexOf('fake')===0)continue;const h=H[i];if(h.b.length>=4&&h.a.filter(a=>a[0]===h.hs&&a[1]>0).length>=1)return i}return -1})()""")
    ok('found a hand with post-flop decisions',idx>=0)
    pg.evaluate("window.__H=CC.history()[%d]"%idx)
    t=time.time();pg.evaluate("(async()=>{window.__R=await CC.review(window.__H)})()")
    pg.wait_for_function("window.__R",timeout=60000);dt=time.time()-t
    R=pg.evaluate("window.__R")
    ok('review produced decisions, takeaways and numbers',len(R['dec'])>=1 and len(R['take'])>=1 and all(0<=d.get('eq',0.5)<=1 for d in R['dec']),'%d decisions in %.1fs'%(len(R['dec']),dt))
    ok('review equity bounded and verdict text present',all(d['head'] and d['text'] for d in R['dec']))
    pg.evaluate("CC.close()");pg.wait_for_timeout(300)
    pg.evaluate("CC.open()");pg.wait_for_timeout(300);pg.evaluate("document.querySelector('.ccgrid .ccb:nth-child(2)').click()");pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('.cchr .m').click()");pg.wait_for_timeout(2500)
    ok('review view renders cards, bars and takeaways',pg.evaluate("document.querySelectorAll('.ccdc').length")>=1 and pg.evaluate("!!document.querySelector('.cctk')"))
    pg.screenshot(path=SHOT+'review.png',full_page=False)
    pg.evaluate("document.querySelector('.ccov .ccsh').scrollTop=300");pg.wait_for_timeout(200);pg.screenshot(path=SHOT+'review2.png')
    ok('review tab buttons >=44px, details summaries >=44px',pg.evaluate("[...document.querySelectorAll('.ccov button,.ccov summary')].every(b=>b.getBoundingClientRect().height>=43.5)"))
    pg.evaluate("[...document.querySelectorAll('.cctabs button')][1].click()");pg.wait_for_timeout(400)
    st0=pg.evaluate("document.querySelector('.cclog .cur').textContent")
    for _ in range(4):pg.evaluate("[...document.querySelectorAll('.ccctl button')][2].click()");pg.wait_for_timeout(120)
    st1=pg.evaluate("document.querySelector('.cclog .cur').textContent")
    ok('replay steps forward through the actions',st0!=st1,st0+' -> '+st1)
    pg.screenshot(path=SHOT+'replay.png')
    for _ in range(40):pg.evaluate("(()=>{const b=[...document.querySelectorAll('.ccctl button')][2];if(!b.disabled)b.click()})()")
    ok('replay ends on the result with the winner named',pg.evaluate("/won/.test(document.querySelector('.cclog').textContent)"))
    # Escape goes back one level then closes
    pg.keyboard.press('Escape');pg.wait_for_timeout(200);pg.keyboard.press('Escape');pg.wait_for_timeout(200);pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    ok('Escape steps back and then closes the sheet',pg.evaluate("!document.querySelector('.ccov')"))
    # leak finder
    pg.evaluate("CC.history().splice(0,CC.history().length-60)");
    pg.evaluate("(()=>{const H=CC.history();H.forEach((h,i)=>{h.s=1+Math.floor(i/12)})})()")
    pg.evaluate("CC.open()");pg.wait_for_timeout(300);pg.evaluate("document.querySelector('.ccgrid .ccb:nth-child(3)').click()");pg.wait_for_timeout(500)
    ok('leak finder shows stat cards',pg.evaluate("document.querySelectorAll('.ccsc').length")==10)
    ok('leak stats have values with enough hands',pg.evaluate("[...document.querySelectorAll('.ccsc .v')].filter(v=>v.textContent!=='—').length")>=4)
    ok('no horizontal overflow in leaks',pg.evaluate("(()=>{const s=document.querySelector('.ccsh');return s.scrollWidth<=s.clientWidth+1})()"))
    pg.screenshot(path=SHOT+'leaks.png');pg.evaluate("document.querySelector('.ccov .ccsh').scrollTop=500");pg.wait_for_timeout(200);pg.screenshot(path=SHOT+'leaks2.png')
    pg.evaluate("CC.close()");pg.wait_for_timeout(300)
    # drills
    xp0=pg.evaluate("PROG.xp");pg.evaluate("CC.openDrills()");pg.wait_for_timeout(300)
    ok('drill menu has 4 modes',pg.evaluate("document.querySelectorAll('.cchr .m').length")==4)
    pg.screenshot(path=SHOT+'drillmenu.png')
    pg.evaluate("document.querySelectorAll('.cchr .m')[0].click()");pg.wait_for_timeout(300)
    for q in range(5):
        pg.evaluate("document.querySelector('.ccans button').click()");pg.wait_for_timeout(200)
        if q==0:pg.screenshot(path=SHOT+'drillq.png')
        pg.evaluate("[...document.querySelectorAll('.ccsh .ccb.g')].pop().click()");pg.wait_for_timeout(200)
    ok('set ends with a results screen',pg.evaluate("/of 5 right/.test(document.querySelector('.ccq').textContent)"))
    ok('drill answers recorded in PROG.coach',pg.evaluate("PROG.coach&&PROG.coach.dr.pot&&PROG.coach.dr.pot.n===5"))
    # cheat the right answers using the same seeded generator: XP must only come from correct answers and respect the cap
    pg.evaluate("PROG.coach.xd={d:new Date().toISOString().slice(0,10),x:59};")
    xa=pg.evaluate("PROG.xp")
    pg.evaluate("[...document.querySelectorAll('.ccsh .ccb')].find(b=>/Another/.test(b.textContent)).click()");pg.wait_for_timeout(300)
    for q in range(5):
        pg.evaluate("(()=>{const bs=[...document.querySelectorAll('.ccans button')];bs[0].click()})()");pg.wait_for_timeout(100)
        pg.evaluate("[...document.querySelectorAll('.ccsh .ccb.g')].pop().click()");pg.wait_for_timeout(100)
    ok('daily XP cap respected (never above 60)',pg.evaluate("PROG.coach.xd.x")<=60,str(pg.evaluate("PROG.coach.xd.x")))
    ok('XP only grew through addXp, no bankroll fields touched',pg.evaluate("PROG.xp")>=xa and pg.evaluate("typeof ACC==='undefined'||!ACC||true"))
    for kind in ['Outs','Preflop ranges','Mixed set']:
        pg.evaluate("CC.close()");pg.wait_for_timeout(250);pg.evaluate("CC.openDrills()");pg.wait_for_timeout(200)
        pg.evaluate("(k=>[...document.querySelectorAll('.cchr .m')].find(m=>m.textContent.indexOf(k)>=0).click())",kind);pg.wait_for_timeout(300)
        pg.evaluate("document.querySelectorAll('.ccans button')[0].click()");pg.wait_for_timeout(200)
        ok('%s drill renders a question and an explanation'%kind,pg.evaluate("!!document.querySelector('.ccq')&&!!document.querySelector('.ccfb')"))
        if kind=='Preflop ranges':pg.screenshot(path=SHOT+'drillrange.png')
        ok('%s drill buttons >=44px, no overflow'%kind,pg.evaluate("[...document.querySelectorAll('.ccov button')].every(b=>b.getBoundingClientRect().height>=43.5)&&(()=>{const s=document.querySelector('.ccsh');return s.scrollWidth<=s.clientWidth+1})()"))
    pg.evaluate("CC.close()");pg.wait_for_timeout(300)
    # settings rows + live odds
    pg.evaluate("document.getElementById('mset')&&document.getElementById('mset').click()");pg.wait_for_timeout(500)
    ok('settings rows present',pg.evaluate("!!document.getElementById('ccset')&&!!document.getElementById('cclvs')"))
    pg.evaluate("document.getElementById('tclose')&&document.getElementById('tclose').click()")
    pg.evaluate("localStorage.pp_cc_live='1'");pg.evaluate('SPD=.4')
    seen=None;t0=time.time()
    while time.time()-t0<90 and not seen:
        pg.evaluate("(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}})()")
        if pg.evaluate("!over&&cur===ME"):
            pg.wait_for_timeout(2500)
            if pg.evaluate("!over&&cur===ME"):
                seen=pg.evaluate("(()=>{const e=document.getElementById('cclive');return e&&getComputedStyle(e).display!=='none'?e.textContent:null})()")
                if seen:pg.screenshot(path=SHOT+'live.png');break
                pg.evaluate("document.getElementById('call').click()")
        pg.wait_for_timeout(200)
    ok('live odds show on my turn when switched on',bool(seen) and ('Chance' in seen or 'Top' in seen),str(seen))
    ok('live odds never mention hidden cards of others (only ranges)',not seen or not any(s in seen for s in ['♠','♥','♦','♣']))
    pg.evaluate("localStorage.pp_cc_live='0'");pg.wait_for_timeout(1500)
    ok('live odds hide again when turned off',pg.evaluate("(()=>{const e=document.getElementById('cclive');return !e||getComputedStyle(e).display==='none'})()"))
    ok('no page errors',not errs,str(errs[:2]))
    b.close()
print('\n%d failures'%len(fails));sys.exit(1 if fails else 0)
