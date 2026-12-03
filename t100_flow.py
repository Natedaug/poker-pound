"""Story flow (Story Structure v2): chapter 1 -> five decisions -> ending through the real APIs; fails on any dead end.
Chapters advance by the finale win (PROG.camp) plus the decision; tasks are optional; the Rival and tempters still work alongside."""
import sys
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(5000)
    pg.evaluate("localStorage.clear()")
    ev=lambda s:pg.evaluate(s)
    fails=[]
    def step(name,js,expect):
        got=ev(js); ok=(got==expect) if not callable(expect) else expect(got)
        print(('ok  ' if ok else 'FAIL'),name,got)
        if not ok: fails.append(name)
    FIN=[7,14,21,28,35]
    step('starts chapter 1 (act 1)',"[ST.chapter(),ST.get().act]",[1,1])
    step('decision refused before the finale is won',"ST.decide(1,'share')",False)
    for n in range(1,6):
        f=FIN[n-1]
        ev("((f)=>{for(let s=2;s<=f;s++)ST.invite(s);PROG.camp=f;ST.check()})(%d)"%f)
        if n==2:
            step('decision 2 refused until a side is picked',"ST.decide(2,'share')",False)
            ev("ST.side('wildman')")
            step('Wildman -> Iron Order',"ST.tempter()","iron")
        ch='share' if n%2 else 'short'
        step('decide %d (%s)'%(n,ch),"ST.decide(%d,'%s')"%(n,ch),True)
        step('decision %d cannot be made twice'%n,"ST.decide(%d,'share')"%n,False)
        if n<5:
            step('chapter %d -> %d, act follows'%(n,n+1),"[ST.chapter(),ST.get().act]",[n+1,n+1])
            step('next stage opened by the decision',"ST.campaignOpen(%d)"%(f+1),True)
    step('five decisions recorded',"Object.keys(ST.get().decisions).length",5)
    step('chapter fragments all found',"['f_plaque','f_bay','f_port','f_fair','f_sov'].every(x=>ST.get().frags.includes(x))",True)
    step('tally 3 shared, 2 shortcuts',"JSON.stringify(ST.tally())",lambda s:'"share":3' in s and '"short":2' in s)
    step('finale available',"typeof window.ENDINGS+':'+typeof ENDINGS.start","object:function")
    ev("ENDINGS.start({plain:true})");pg.wait_for_timeout(2500)
    step('ending stored (A or B)',"ST.get().ending",lambda e:e in('A','B'))
    step('last decision breaks a tie, not the tally: ending matches the sign',"ST.get().ending",lambda e:e=='A')
    step('pound topup never touches bankroll',"(()=>{const b=PROG.bank!=null?PROG.bank:PROG.chips;const x=ST.topUp(25);return (PROG.bank!=null?PROG.bank:PROG.chips)===b})()",True)
    ev("localStorage.clear()")
    print('errs',errs); print('FAILS',fails)
    b.close(); sys.exit(1 if fails or errs else 0)
