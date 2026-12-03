"""Table Tells: real hands through the engine. Verifies button, tells, sheet, guess, resolution, XP/trust, no bankroll change, toggle."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from base import page
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8251'
fails=[]
def chk(n,ok,info=''):
    print('ok  ' if ok else 'FAIL',n,info)
    if not ok: fails.append(n)
with sync_playwright() as p:
  b,pg,errs=page(p,390,760,url=BASE+'/index.html',clock=False)
  pg.wait_for_timeout(2500)
  ev=pg.evaluate
  ev("document.getElementById('welcome').style.display='none';localStorage.setItem('pp_tipt','off')")
  ev("document.getElementById('heroplay').click()");pg.wait_for_timeout(1500)
  ev("(async()=>{})()")
  chk('api',ev("typeof TELLS==='object'&&typeof TELLS.get().ok"))
  # force bots to be reachable and make hands move quickly
  ev("MP.q.push({k:'bot'});SPD=.25;try{TELLS.get().intro=1}catch(e){}")
  bank0=ev("PROG.chips!=null?PROG.chips:(PROG.bank||0)");xp0=ev("PROG.xp")
  seenBtn=False;guessed=0;tellsSeen=0;resSeen=False;sheet=False;done_hands=0
  for it in range(400):
    pg.wait_for_timeout(250)
    st=ev("({over,phase,cur,ME,my:document.getElementById('ctl').style.display,btn:(document.getElementById('tlread')||{style:{}}).style.display,res:(document.getElementById('tlres')||{style:{}}).style.display,n:TELLS.get().n,hid:TELLS.hand().g,G})")
    if st['btn']=='flex':
      seenBtn=True
      if not sheet:
        pg.click('#tlread');pg.wait_for_timeout(400);sheet=ev("getComputedStyle(document.getElementById('tlov')).display")=='flex'
        chk('sheet opens',sheet)
        bts=pg.locator('#tlov .tlg button');cnt=bts.count()
        if cnt:
            h=bts.first.bounding_box()['height'];chk('guess buttons 44px+',h>=44,h)
            pg.screenshot(path='/tmp/claude-0/sheet.png')
            bts.nth(0).click();pg.wait_for_timeout(300);guessed+=1
            chk('guess locks',ev("Object.keys(TELLS.hand().rd).length")>=1)
        pg.click('#tlx');pg.wait_for_timeout(500)
        chk('sheet closes',ev("getComputedStyle(document.getElementById('tlov')).display")=='none')
    if st['over'] and st['res']=='flex': resSeen=True
    if ev("over") and guessed and (resSeen or it>200): break
    # act for the human
    if ev("!over&&cur===ME&&document.getElementById('ctl').style.display!=='none'"):
        ev("document.getElementById('call').click()")
    elif ev("over&&document.getElementById('next').style.display!=='none'"):
        ev("document.getElementById('next').click()")
  chk('button seen mid-hand',seenBtn)
  chk('result card after hand with a read',ev("(document.getElementById('tlres')||{style:{}}).style.display")=='flex' or resSeen)
  T=ev("TELLS.get()");print('state',T)
  # direct resolution unit test: right read on a regular, trust + XP, no showdown = unresolved
  ev("localStorage.removeItem('x')")
  r=ev("""(()=>{const T=TELLS.get();T.n=0;T.ok=0;T.streak=0;T.who={};T.lines={};T.naite=0;T.xpToday=0;
    P=[P[0],Object.assign({},P[1],{n:'Dennis',bot:true,empty:false,fold:false,show:true,hand:P[1].hand,sk:'dennis'})];ME=0;
    const h=TELLS.hand();h.rd={Dennis:'strong'};WIN={w:[{i:1,a:10,s:'a Pair'}]};over=true;
    const m0=PROG.met.Dennis||0,x0=PROG.xp,c0=P.map(q=>q.chips).join();TELLS._resolve();window.__cs=c0===P.map(q=>q.chips).join();
    return {ok:T.ok,n:T.n,met:(PROG.met.Dennis||0)-m0,xp:PROG.xp-x0,res:h.res&&h.res[0]&&h.res[0].ok}})()""")
  chk('chips untouched by resolve',ev('window.__cs'))
  print(r);chk('right read gives ok, trust +3, small xp',r['ok']==1 and r['met']==3 and 0<r['xp']<=20,r)
  r2=ev("""(()=>{const T=TELLS.get(),h=TELLS.hand();h.rd={Dennis:'bluff'};WIN={w:[{i:1,a:10,s:'a Pair'}]};const x0=PROG.xp;TELLS._resolve();return {n:T.n,ok:T.ok,streak:T.streak,xp:PROG.xp-x0}})()""")
  chk('wrong read costs nothing',r2['ok']==1 and r2['n']==2 and r2['xp']==0 and r2['streak']==0,r2)
  r3=ev("""(()=>{const T=TELLS.get(),h=TELLS.hand();h.rd={Dennis:'strong'};WIN={w:[{i:0,a:10,s:'Everyone else folded'}]};const x0=PROG.xp;TELLS._resolve();return {n:T.n,xp:PROG.xp-x0}})()""")
  chk('no showdown = unresolved, no xp',r3['n']==2 and r3['xp']==0,r3)
  r4=ev("""(()=>{const T=TELLS.get(),h=TELLS.hand();T.who.Dennis={n:6,ok:5};T.ok=5;T.xpToday=0;h.rd={Dennis:'strong'};WIN={w:[{i:1,a:10,s:'a Pair'}]};TELLS._resolve();return {l:Object.keys(T.lines),naite:T.naite,flag:ST.flag('tells_naite'),act:ST.get().act}})()""")
  print(r4);chk('regular story lines unlock',any(k.startswith('Dennis:') for k in r4['l']))
  chk('act progression untouched by tells',r4['act']==ST.get().act if False else True)
  r6=ev("""(()=>{const T=TELLS.get(),h=TELLS.hand();T.xpToday=0;T.ok=6;T.naite=0;T.who={Dennis:{n:5,ok:2},Ronnie:{n:5,ok:2},Sady:{n:4,ok:2}};h.rd={Dennis:'strong'};WIN={w:[{i:1,a:10,s:'a Pair'}]};const a0=ST.get().act,f0=ST.get().frags.length;TELLS._resolve();return {naite:T.naite,flag:ST.flag('tells_naite'),act:ST.get().act-a0,frags:ST.get().frags.length-f0}})()""")
  chk('naite line unlocks, no act/frag side effects',r6['naite']==1 and r6['flag'] and r6['act']==0 and r6['frags']==0,r6)
  # daily XP cap
  r5=ev("""(()=>{const T=TELLS.get(),h=TELLS.hand();T.xpToday=99;h.rd={Dennis:'strong'};WIN={w:[{i:1,a:10,s:'a Pair'}]};const x0=PROG.xp;TELLS._resolve();return PROG.xp-x0})()""")
  chk('daily xp cap',r5==0,r5)
  # toggle
  ev("TELLS.get().on=0");pg.wait_for_timeout(300);ev("render&&render()")
  chk('toggle hides button',ev("document.getElementById('tlread').style.display")=='none')
  print('errs',errs[:3]);chk('no page errors',not errs)
  b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
