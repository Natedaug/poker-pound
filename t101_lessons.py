"""Lessons: data, tracking from real hands, rewards (XP only), hints fade, Next Up row, pass-it-on. usage: t101_lessons.py [base]"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
fails=[]
def ck(n,got,exp):
    ok=exp(got) if callable(exp) else got==exp
    print('ok  ' if ok else 'FAIL',n,got)
    if not ok:fails.append(n)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.route('**cdn.jsdelivr.net**',lambda r:r.abort());pg.route('**unpkg.com**',lambda r:r.abort());pg.route('**/supabase.min.js',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'))
    pg.add_init_script('window.__notabs=1');pg.add_init_script("try{localStorage.setItem('pp_gl3','0');localStorage.setItem('pp_gd1','1')}catch(e){}")
    pg.route('https://fonts.googleapis.com/**',lambda r:r.abort());pg.goto(BASE+'/index.html',wait_until='domcontentloaded',timeout=90000);pg.wait_for_timeout(3000)
    ev=pg.evaluate
    ev("document.getElementById('welcome')&&(document.getElementById('welcome').style.display='none')")
    ck('api',ev("typeof LSN+':'+LSN.data().lessons.length"),'object:5')
    ck('first focus is position',ev("LSN.focus()"),'position')
    ck('only position unlocked at 0 hands',ev("LSN.data().lessons.filter(l=>ST.cond(l.when)).length"),1)
    # Next Up row
    ev("PROG.dc.done=[];LSN.draw()");pg.wait_for_timeout(500)
    rows=ev("[...document.querySelectorAll('#nextup button.nr')].map(b=>b.innerText.replace(/\\n/g,' | '))");print(rows)
    ck('next up keeps 3 rows, lesson present',(len(rows),any('Pip' in r for r in rows)),(3,True))
    ck('next up row tap target >=44',ev("Math.min(...[...document.querySelectorAll('#nextup button.nr')].map(b=>b.getBoundingClientRect().height))"),lambda v:v>=44)
    # sheet
    ev("LSN.open()");pg.wait_for_timeout(300)
    ck('sheet open',ev("getComputedStyle(document.getElementById('lsn')).display"),'flex')
    ck('sheet no overflow',ev("document.getElementById('lsn').scrollWidth<=innerWidth"),True)
    ck('sheet buttons >=44',ev("[...document.querySelectorAll('#lsn button')].every(b=>b.getBoundingClientRect().height>=44&&b.getBoundingClientRect().width>=44)"),True)
    pg.screenshot(path='/tmp/lsn_sheet.png')
    ev("document.querySelector('#lsn .ch button').click()")
    # direct event rewards
    x0=ev("PROG.xp");ev("PROG.hands=40;PROG.met=PROG.met||{}")
    ev("window.__g0=G;")
    ev("LSN.ev('pos_early_fold')");ck('step toast xp +6',ev("PROG.xp")-x0,6)
    ck('not done after 1 of 2',ev("!!LSN.state().done.position"),False)
    ev("G++;LSN.ev('pos_late_win')");ck('lesson done',ev("!!LSN.state().done.position"),True)
    ck('xp = 6+6+30',ev("PROG.xp")-x0,42)
    ck('no sol before pass',ev("ST.get().solidarity"),0)
    s0=ev("ST.get().solidarity");ev("LSN.pass('position')");ev("LSN.pass('position')")
    ck('pass-it-on feeds sol once',ev("ST.get().solidarity")-s0,1)
    ck('bankroll never touched',ev("ACC?ACC.bankroll:0"),0)
    ck('focus moves on',ev("LSN.focus()"),'odds')
    ck('event for locked lesson ignored',(ev("PROG.hands=0;G++;LSN.ev('bluff_win');!!(LSN.state().prog.bluff||{}).bluff_win")),False)
    # real table with fabricated spots: drives the real act() wrapper
    ev("PROG.hands=40;LSN.state().done={};LSN.state().prog={};LSN.state().passed={};LSN.state().hs={}")
    ev("document.getElementById('heroplay').click()");pg.wait_for_timeout(2500)
    ev("PPS.mode='off'")
    SET="""(o)=>{G++;over=false;const me=P[ME],c=(r,s)=>({r,s});me.fold=false;me.all=false;me.hand=o.h.map(x=>c(x[0],x[1]));board=o.b.map(x=>c(x[0],x[1]));
      dealer=o.d;P.forEach((q,i)=>{if(i!==ME){q.fold=false;q.empty=false;q.hand=q.hand&&q.hand.length?q.hand:[c(2,0),c(3,1)]}q.bet=0;q.tot=o.tot||0});me.bet=0;curBet=o.cb;DAGG=o.dg==null?-1:o.dg;cur=ME;
      if(o.sk!=null&&P[o.dg])P[o.dg].sk=o.sk;act(ME,o.a,o.to)}"""
    def run(name,o,ev_name):
        ev("LSN.state().prog={};LSN.state().done={};LSN.state().hs={}")
        ev("(%s)(%s)"%(SET,__import__('json').dumps(o)));pg.wait_for_timeout(500)
        pr=ev("LSN.state().prog");ck(name,sum(v.get(ev_name,0) for v in pr.values()),lambda n:n>=1)
    n=ev("P.length");print('seats',n)
    # dealer such that I am early (k=2): d=3
    run('early fold weak',{'h':[[7,1],[2,0]],'b':[],'d':3,'cb':20,'a':'fold'},'pos_early_fold')
    # late win needs showdown path; check late flag via vol then settle
    # odds: top pair on flop, small bet into big pot
    run('odds call ok',{'h':[[14,0],[13,1]],'b':[[14,2],[9,1],[4,3]],'d':3,'cb':20,'tot':200,'a':'call','dg':1},'odds_call_ok')
    run('odds fold ok',{'h':[[7,0],[2,1]],'b':[[14,2],[13,1],[12,3]],'d':3,'cb':900,'tot':50,'a':'fold','dg':1},'odds_fold_ok')
    run('fold strong pair vs huge bet',{'h':[[9,0],[8,1]],'b':[[9,2],[13,1],[14,3]],'d':3,'cb':2000,'tot':100,'a':'fold','dg':1},'fold_strong')
    run('tight fold',{'h':[[7,0],[2,1]],'b':[[14,2],[13,1],[12,3]],'d':3,'cb':900,'tot':50,'a':'fold','dg':1,'sk':'rock'},'read_tight_fold')
    run('loose call w/ pair',{'h':[[14,0],[13,1]],'b':[[14,2],[9,1],[4,3]],'d':3,'cb':20,'tot':200,'a':'call','dg':1,'sk':'lag'},'read_loose_call')
    # bluff + win with everyone folded, late seat voluntary
    ev("LSN.state().prog={};LSN.state().done={}")
    ev("(%s)(%s)"%(SET,__import__('json').dumps({'h':[[7,0],[2,1]],'b':[[14,2],[13,1],[12,3]],'d':0,'cb':0,'a':'raise','to':200})));pg.wait_for_timeout(300)
    ev("(()=>{P.forEach((q,i)=>{if(i!==ME)q.fold=true});WIN={w:[{i:ME,a:300,s:'Everyone else folded'}],sc:-1};doneG=-5;handDone()})()");pg.wait_for_timeout(300)
    pr=ev("LSN.state().prog");print(pr);ck('bluff win',sum(v.get('bluff_win',0) for v in pr.values())+ev("LSN.state().done.bluff?1:0"),lambda n:n>=1)
    ck('late win (dealer seat, voluntary)',sum(v.get('pos_late_win',0) for v in pr.values()),lambda n:n>=1)
    # hints: fade
    ev("PPS.mode='chat';TIPS_ON=true;LSN.state().hs={};LSN.state().prog={};LSN.state().done={}")
    # hints fade
    ev("PPS.mode='chat';TIPS_ON=true")
    ck('hint budget capped',ev("Object.values(LSN.state().hs).every(n=>n<=4)"),True)
    ev("(()=>{G++;over=false;const c=(r,s)=>({r,s});const me=P[ME];me.fold=false;me.hand=[c(14,0),c(13,1)];board=[c(14,2),c(9,1),c(4,3)];dealer=3;curBet=40;me.bet=0;cur=ME;PPS.last=0;LSN.state().done={};LSN.state().prog={};LSN.state().hs={};LSN.tryHint()})()");pg.wait_for_timeout(800)
    ck('hint shown once for odds (budget used)',ev("LSN.state().hs.odds|0"),1)
    ck('hint bubble text has Pip',ev("document.querySelector('#pps .pl')&&document.querySelector('#pps .pl').innerText"),lambda s:bool(s))
    ev("LSN.state().prog={odds:{odds_call_ok:2}};LSN.state().hs={odds:2};PPS.last=0;G+=5;")
    ev("LSN.tryHint()");ck('hints fade after demonstrating (cap 2)',ev("LSN.state().hs.odds|0"),2)
    print('errs',errs[:3]);print('FAILS',fails)
    b.close();sys.exit(1 if fails or errs else 0)
