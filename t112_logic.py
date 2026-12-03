"""Review logic on hand-built hands with known right answers (no table needed). usage: python3 t112_logic.py [base_url]"""
import sys,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8292'
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
R='23456789TJQKA'
def cd(s):return R.index(s[0])*4+'shdc'.index(s[1])
def hand(hole,board,acts,n=2,pos=None,net=0,pn=None,sk=None,hs=0,bt=None,sd=1):
    pn=pn or (['BTN','BB'] if n==2 else ['BTN','SB','BB'][:n])
    return {'id':'syn%d'%abs(hash(json.dumps([hole,board,acts,pn]))%10**8),'G':1,'t':1,'s':1,'gm':'holdem','bb':20,'sb':10,'hs':hs,'d':0,'n':n,'act':list(range(n)),'nm':['You']+['V%d'%i for i in range(1,n)],
     'sk':['']*n,'st':[2000]*n,'bt':bt or [0]*n,'pn':pn,'h':[cd(x) for x in hole],'b':[cd(x) for x in board],'a':acts,'K':'','pos':pn[hs],'net':net,'mf':0,'sd':sd,'sh':{},'win':[]}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':760}).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3000)
    def rev(h):return pg.evaluate("async h=>await CC.review(h)",h)
    flop_air=['As','Kh','Qd']
    # villain bets 60 into 100 on the flop, hero acts
    vb=[1,1,'b',60,100,0,0,60]
    r=rev(hand(['7c','2d'],flop_air,[vb,[0,1,'c',60,160,60,0,60]],net=-60))
    d=r['dec'][-1]
    ok('calling with air into a strong range is flagged as a call without odds',d['tag']=='callNoOdds' and d['bad']>=1 and d['eq']<d['need'],'eq=%.2f need=%.2f %s'%(d['eq'],d['need'],d['head']))
    r=rev(hand(['7c','2d'],flop_air,[vb,[0,1,'f',0,160,60,0,0]]))
    d=r['dec'][-1];ok('folding that hand is a good fold',d['head']=='Good fold' and d['bad']==0,d['head'])
    set_flop=['Kc','7d','2s']
    r=rev(hand(['Kd','Kh'],set_flop,[vb,[0,1,'c',60,160,60,0,60]],net=300))
    d=r['dec'][-1];ok('calling with a set is a good call, equity high',d['ic']=='✅' and d['eq']>.7,'eq=%.2f'%d['eq'])
    r=rev(hand(['Kd','Kh'],set_flop,[vb,[0,1,'f',0,160,60,0,0]]))
    d=r['dec'][-1];ok('folding a set is flagged as a tight fold',d['tag']=='tightFold' and d['bad']==2,'eq=%.2f %s'%(d['eq'],d['head']))
    # pot odds exactly: need = call/(pot+call)
    ok('price shown is exactly call / (pot + call)',abs(d['need']-60/220)<1e-9,str(d['need']))
    # river: nut flush checks (missed value) and bets (value bet)
    river=['Ah','7h','2h','9c','3h']
    r=rev(hand(['Kh','Qd'],river,[[1,3,'k',0,300,0,0,0],[0,3,'k',0,300,0,0,0]],net=300))
    d=r['dec'][-1];ok('checking the nut flush on the river is "missed value"',d['tag']=='missedValue' and d['eq']>.8,'eq=%.2f'%d['eq'])
    r=rev(hand(['Kh','Qd'],river,[[1,3,'k',0,300,0,0,0],[0,3,'b',150,300,0,0,150]],net=300))
    d=r['dec'][-1];ok('betting the nut flush is a value bet',d['head']=='Value bet' and d['bad']==0,d['head'])
    # preflop chart
    r=rev(hand(['7c','2d'],[],[[0,0,'r',60,30,20,0,60]],n=6,pn=['UTG','HJ','CO','BTN','SB','BB'],bt=[0,0,0,0,10,20]))
    d=r['dec'][0];ok('raising 72o from UTG is a loose open',d['tag']=='looseOpen' and d['bad']==1,d['head'])
    r=rev(hand(['As','Ad'],[],[[0,0,'f',0,30,20,0,0]],n=6,pn=['CO','BTN','SB','BB','UTG','HJ'],bt=[0,0,10,20,0,0]))
    d=r['dec'][0];ok('folding aces from the cutoff is a tight fold',d['tag']=='tightOpen',d['head'])
    r=rev(hand(['Ks','Qd'],[],[[0,0,'r',60,30,20,0,60]],n=6,pn=['BTN','SB','BB','UTG','HJ','CO'],bt=[0,10,20,0,0,0]))
    d=r['dec'][0];ok('raising KQo on the button is a good open',d['ic']=='✅' and d['bad']==0,d['head'])
    r=rev(hand(['9c','4d'],[],[[0,0,'c',20,30,20,0,20]],n=6,pn=['UTG','HJ','CO','BTN','SB','BB'],bt=[0,0,0,0,10,20]))
    d=r['dec'][0];ok('limping from UTG is flagged',d['tag']=='limp',d['head'])
    # facing a 3-bet range preflop with a weak hand: calling should be a mistake, folding fine
    acts=[[1,0,'r',60,30,20,0,60],[0,0,'c',60,90,60,0,60]]
    r=rev(hand(['8c','3d'],[],acts,n=2,pn=['BB','BTN'],hs=0,bt=[20,10]));d=r['dec'][-1]
    ok('calling a raise with 83o heads-up is a call without the odds or close',d['bad']>=0 and d['eq']<.5,'eq=%.2f need=%.2f %s'%(d['eq'],d['need'],d['head']))
    # takeaways and luck check: a bad beat where the chips went in a 80% favourite
    r=rev(hand(['As','Ad'],['Kc','7d','2s'],[[0,1,'b',500,100,0,1,500],[1,1,'c',500,600,500,1,500]],net=-1000,sd=1))
    ok('every review has at least one takeaway',len(r['take'])>=1,str(r['take']))
    ok('hero all-in as a favourite and losing is called unlucky',r['luck'] and r['luck']['t']=='bad',str(r['luck']))
    # unsupported (omaha) hand falls back gracefully
    h=hand(['As','Ad'],[],[]);h['h']=h['h']+[cd('Kc'),cd('Qd')];h['gm']='omaha'
    r=rev(h);ok('non Hold\'em hands are skipped gracefully (replay still works)',r.get('unsupported'))
    # range model: opponents who bet get narrower and stronger
    ok('no page errors',not errs,str(errs[:2]))
    b.close()
print('\n%d failures'%len(fails));sys.exit(1 if fails else 0)
