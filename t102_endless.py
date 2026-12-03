"""The Long Table (ct88): chapter 2 starts, quests generate deterministically, Next Up is never empty, Dissolve fades back, both endings stay reachable."""
import sys,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
fails=[]
def chk(name,got,expect=True):
    ok=(got==expect) if not callable(expect) else expect(got)
    print(('ok  ' if ok else 'FAIL'),name,('' if ok else got)); 
    if not ok:fails.append(name)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(5000);pg.evaluate("localStorage.clear()")
    ev=pg.evaluate
    chk('LT api present',ev("typeof LT+':'+typeof LT.gen"),'object:function')
    # ---- deterministic, endless generation ----
    a=ev("JSON.stringify(LT.gen(4242,2,3,{}))");a2=ev("JSON.stringify(LT.gen(4242,2,3,{}))")
    chk('gen is deterministic',a==a2)
    chk('different season differs',a!=ev("JSON.stringify(LT.gen(4242,2,4,{}))"))
    chk('different seed differs',a!=ev("JSON.stringify(LT.gen(4243,2,3,{}))"))
    chk('swap changes only one goal',ev("(()=>{const x=LT.gen(7,1,1,{}),y=LT.gen(7,1,1,{1:1});return x.goals[0].id===y.goals[0].id&&JSON.stringify(x.goals[0])===JSON.stringify(y.goals[0])&&JSON.stringify(x.goals[2])===JSON.stringify(y.goals[2])})()"))
    chk('200 seasons x 5 chapters never run out',ev("(()=>{let bad=0;for(let c=1;c<=5;c++)for(let s=1;s<=200;s++){const g=LT.gen(99,c,s,{});if(g.goals.length!==3||g.goals.some(x=>!(x.need>0)||!x.t||!x.s||/\\{\\w+\\}/.test(x.t+x.s))||new Set(g.goals.map(x=>x.id)).size!==3)bad++}for(let k=0;k<300;k++){const r=LT.rung(2,k);if(!(r.H>0&&r.need>0&&r.need<=r.H&&r.name))bad++}return bad})()"),0)
    chk('variety: 60 seasons use 5+ distinct templates',ev("(()=>{const s=new Set();for(let i=1;i<=60;i++)LT.gen(5,1,i,{}).goals.forEach(g=>s.add(g.m));return s.size})()"),lambda v:v>=5)
    # ---- reload keeps the same pure output (no hidden state) ----
    pg.reload();pg.wait_for_timeout(5000);pg.evaluate("localStorage.clear()")
    chk('same output after reload',ev("JSON.stringify(LT.gen(4242,2,3,{}))")==a)
    # ---- pre-ending: card hidden until act 3, Next Up untouched ----
    chk('locked at act 1',ev("(ST.get().act=1,LT.tick(),!!document.getElementById('ltcard')&&getComputedStyle(document.getElementById('ltcard')).display!=='none')"),False)
    # ---- unlock via act 5, Next Up never empty, even with dailies done and every fragment found ----
    ev("ST.get().act=5;PROG.hands=60;PROG.wins=12;ST.draw()")
    pg.wait_for_timeout(600)
    chk('card shows at act 5',ev("getComputedStyle(document.getElementById('ltcard')).display"),'flex')
    ev("ST.get().ending='A';saveProg(true);ST.draw()");pg.wait_for_timeout(400)
    rows="[...document.querySelectorAll('#nextup .nr')].map(r=>r.innerText.trim())"
    r=ev(rows);print(r)
    chk('Next Up has 3 real rows after ending A',len(r),3)
    chk('Next Up rows non-empty',all(len(x)>8 for x in r),True)
    chk('Next Up offers Chapter 2',any('Chapter 2' in x for x in r),True)
    ev("dcList().forEach(c=>{if(PROG.dc.done.indexOf(c.id)<0)PROG.dc.done.push(c.id)});ST.draw()");pg.wait_for_timeout(300)
    r=ev(rows);chk('Next Up still 3 rows with dailies done',len(r),3);chk('no daily-done filler',not any('Daily challenges done' in x for x in r),True)
    chk('ending recorded in lt',ev("LT.state().end&&LT.state().end.e"),'A')
    # ---- play a season by hand ----
    ev("window.__b0=(ACC&&ACC.bankroll)||0;window.__xp0=PROG.xp")
    chk('Next Up goals exist',ev("LT.goals(3).length"),3)
    def season_done(extra=''):
        ev("""(()=>{const l=LT.state();l.rv.match=null;
          ST.get().given=(ST.get().given|0)+500;
          ['port','fair','bay','shack','sov','town'].forEach(s=>LT.town(s));
          for(let i=0;i<14;i++){LT.hand({r:'W',unc:i%3===0,pb:1,met:['Wildman','Sady','Dennis','Ronnie','Dan','Butch','Marty','Raymond']})}
          for(let i=0;i<3;i++)LT.hand({r:'F',unc:false,pb:2,met:[]});
          LT.bump('streak',0);
          })()""")
    sn0=ev("LT.state().sn");tot0=ev("LT.state().total")
    # goals complete, rival rung is the last to finish
    season_done()
    chk('goals done but season waits on the rival rung',ev("LT.state().sn"),sn0)
    chk('rival start',ev("LT.rvStart()"),True)
    ev("(()=>{const m=LT.state().rv.match;for(let i=0;i<m.H&&LT.state().rv.pend==null;i++)LT.hand({r:'W',unc:false,pb:1,met:[]})})()")
    chk('rival rung won -> choice pending',ev("LT.state().rv.pend!==null"),True)
    sol0=ev("ST.get().solidarity");
    chk('Next Up shows Ivey waiting',any('Ivey' in x for x in (ev("ST.draw(),"+rows))),True)
    chk('choose share',ev("LT.rvChoose('share')"),True)
    chk('share raised Solidarity',ev("ST.get().solidarity"),sol0+1+0 if False else (lambda v:v>=sol0+1))
    chk('season rolled over (endless)',ev("LT.state().sn"),sn0+1)
    chk('season counted',ev("LT.state().total"),tot0+1)
    chk('token + guest name added',ev("LT.state().tokens.length>=1&&LT.state().names.length>=1"),True)
    chk('title unlocked into wardrobe',ev("cxHas(cxGet('title','lt_guest'))"),True)
    chk('title rule text',ev("typeof cxRule(cxGet('title','lt_keeper')).txt"),'string')
    chk('note fragment minted',ev("ST.get().frags.some(f=>/^lt_note/.test(f))"),True)
    chk('new season goals differ',ev("LT.state().done&&Object.keys(LT.state().done).length"),0)
    chk('XP only: no bankroll change',ev("((ACC&&ACC.bankroll)||0)-window.__b0"),0)
    chk('XP rose',ev("PROG.xp-window.__xp0"),lambda v:v>100)
    # ---- chapter 2 ----
    ev("ST.get().solidarity=-8;ST.get().deals=['gh_x:take','io_y:no'];ST.get().ending='B';saveProg(true)")
    chk('ending B recorded',ev("LT.state().end.e"),'B')
    chk('Dissolve strong at low Solidarity',ev("LT.dis()"),lambda v:v>=.9)
    chk('pp_lt written for the lab',ev("JSON.parse(localStorage.getItem('pp_lt')).dis"),lambda v:v>=.9)
    ev("ST.sol(6)");ev("LT.world()")
    chk('Dissolve fades back as Solidarity recovers',ev("LT.dis()"),lambda v:0<v<.9)
    ev("ST.sol(6)");ev("LT.world()")
    chk('Dissolve gone when recovered',ev("LT.dis()"),0)
    chk('pp_lt dis follows',ev("JSON.parse(localStorage.getItem('pp_lt')).dis"),0)
    xp1=ev("PROG.xp");chk('begin chapter 2',ev("LT.begin()"),True)
    chk('chapter is 2',ev("LT.state().ch"),2)
    chk('season reset to 1',ev("LT.state().sn"),1)
    chk('ending cleared: both endings reachable again',ev("ST.get().ending"),None)
    chk('tempter deals reset',ev("ST.get().deals.length"),0)
    chk('rival ladder reset',ev("LT.state().rv.k"),0)
    chk('chapter history',ev("LT.state().chapters.length+':'+LT.state().chapters[0].e"),'1:B')
    chk('wardrobe + codex kept',ev("ST.get().frags.some(f=>/^lt_note/.test(f))&&cxHas(cxGet('title','lt_guest'))"),True)
    chk('chapter title earned',ev("cxHas(cxGet('title','lt_second'))"),True)
    chk('names accrue across chapters',ev("LT.state().names.length"),lambda v:v>=2)
    chk('chapter 2 XP only',ev("PROG.xp>"+str(xp1)),True)
    chk('finale API still there',ev("typeof ENDINGS.start+typeof ENDINGS.replay"),'functionfunction')
    ev("ST.draw()");pg.wait_for_timeout(300);r=ev(rows)
    chk('Next Up after begin: 3 rows',len(r),3);chk('Next Up skyline hint in ch2',any('Skyline' in x or 'Rival' in x or '/' in x for x in r),True)
    # ending A in chapter 2 -> Dissolve stays off; 'last' replaced
    ev("ST.get().solidarity=9;ST.get().ending='A';saveProg(true)")
    chk('chapter 2 can end A',ev("LT.state().end.e+':'+LT.dis()"),'A:0')
    chk('begin chapter 3',ev("LT.begin()&&LT.state().ch"),3)
    chk('stakes cycle',ev("LT.stake(3).n!==LT.stake(2).n"),True)
    # deterministic quests persist across a real reload
    seed=ev("LT.state().seed");ev("saveProg(true)")
    g1=ev("JSON.stringify(LT.season())")
    pg.reload();pg.wait_for_timeout(5000)
    chk('state survives reload',ev("LT.state().ch+':'+LT.state().seed"),'3:'+str(seed))
    chk('same quests after reload',ev("JSON.stringify(LT.season())"),g1)
    # ---- UI at 390 and 320 ----
    for w in (390,320):
        pg.set_viewport_size({'width':w,'height':760})
        ev("LT.open()");pg.wait_for_timeout(500)
        res=ev("""(()=>{const o=document.getElementById('ltov'),r=[],bad=[];
          o.querySelectorAll('button').forEach(x=>{const b=x.getBoundingClientRect();if(b.width>0&&(b.height<43.5||b.width<43.5))bad.push(x.textContent.slice(0,20)+' '+Math.round(b.width)+'x'+Math.round(b.height))});
          const sh=o.querySelector('.ltsh'),bd=o.querySelector('.ltb');
          return {bad,over:bd.scrollWidth>bd.clientWidth+1,wide:sh.getBoundingClientRect().width<=innerWidth+1,n:o.querySelectorAll('.ltc').length}})()""")
        print(w,res)
        chk('sheet tap targets >=44 @%d'%w,res['bad'],[]);chk('no h-overflow @%d'%w,res['over'],False);chk('sheet fits @%d'%w,res['wide'],True);chk('sheet has cards @%d'%w,res['n'],lambda v:v>=4)
        if w==390:pg.screenshot(path='/tmp/claude-0/lt_390.png')
        ev("LT.close()")
    pg.set_viewport_size({'width':390,'height':780});ev("ST.draw()");pg.wait_for_timeout(300)
    res=ev("""(()=>{const bad=[];document.querySelectorAll('#ltcard button,#nextup .nr').forEach(x=>{const b=x.getBoundingClientRect();if(b.width>0&&(b.height<43.5))bad.push(x.textContent.slice(0,20)+' '+Math.round(b.height))});return bad})()""")
    chk('card + Next Up targets >=44',res,[])
    print('errs',errs);print('FAILS',fails)
    ev("localStorage.clear()");b.close();sys.exit(1 if fails or errs else 0)
