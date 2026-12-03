"""Correctness tests for the coach's equity / odds / outs math against an independent brute-force enumerator written here in Python.
Run: python3 t112_math.py   (needs node). Exit code 1 on any failure."""
import itertools,json,random,subprocess,sys,os,math
HERE=os.path.dirname(os.path.abspath(__file__))
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
# ---- independent evaluator (best 5 of 7 by category + sorted ranks), no code shared with the JS ----
def r5(c):
    rs=sorted((x>>2 for x in c),reverse=True);ss=[x&3 for x in c]
    fl=len(set(ss))==1;cnt={}
    for r in rs:cnt[r]=cnt.get(r,0)+1
    g=sorted(cnt.items(),key=lambda t:(-t[1],-t[0]));shape=tuple(t[1] for t in g);rk=[t[0] for t in g]
    u=sorted(set(rs),reverse=True);st=None
    if len(u)==5:
        if u[0]-u[4]==4:st=u[0]
        elif u==[12,3,2,1,0]:st=3
    if st is not None and fl:return(8,st)
    if shape==(4,1):return(7,*rk)
    if shape==(3,2):return(6,*rk)
    if fl:return(5,*rs)
    if st is not None:return(4,st)
    if shape==(3,1,1):return(3,*rk)
    if shape==(2,2,1):return(2,*rk)
    if shape==(2,1,1,1):return(1,*rk)
    return(0,*rs)
def e7(c):return max(r5(x) for x in itertools.combinations(c,5))
def rnd_cards(R,n,ex=()):
    u=set(ex);o=[]
    while len(o)<n:
        c=R.randrange(52)
        if c not in u:u.add(c);o.append(c)
    return o
def node(req):
    p=subprocess.run(['node',os.path.join(HERE,'t112_math.js')],input=json.dumps(req),capture_output=True,text=True)
    if p.returncode:print(p.stderr[:800]);sys.exit(2)
    return json.loads(p.stdout)
R=random.Random(20260);
# 1. evaluator ordering on 30000 random 7-card showdowns plus 4000 hands biased to pairs/flushes/straights
pairs=[];exp=[]
for i in range(30000):
    cs=rnd_cards(R,14);a,b=cs[:7],cs[7:]
    pairs.append([a,b]);x,y=e7(a),e7(b);exp.append(1 if x>y else -1 if x<y else 0)
for i in range(4000):
    base=rnd_cards(R,5);a=base+rnd_cards(R,2,base)
    ranks=[R.randrange(13) for _ in range(3)];b=[ranks[0]*4+R.randrange(4),ranks[0]*4+R.randrange(4),ranks[1]*4+R.randrange(4),ranks[1]*4+R.randrange(4),ranks[2]*4+R.randrange(4),R.randrange(52),R.randrange(52)]
    if len(set(a))==7 and len(set(b))==7:
        pairs.append([a,b]);x,y=e7(a),e7(b);exp.append(1 if x>y else -1 if x<y else 0)
r=node({'pairs':pairs})
bad=[i for i,(g,w) in enumerate(zip(r['pairs'],exp)) if g!=w]
ok('7-card evaluator agrees with brute force on %d showdowns'%len(pairs),not bad,'mismatches=%d'%len(bad))
# 2. exact heads-up equity against a weighted range, brute force over every combo and runout
def brute(hole,board,opps,weights=None):
    """opps: list of ranges; each range = list of (a,b,w). Full enumeration of opponent hands (all combos jointly) and all runouts."""
    dead=set(hole+board);rest=[c for c in range(52) if c not in dead];k=5-len(board);tot=0;win=0
    def rec(i,used,wt,pick):
        nonlocal tot,win
        if i==len(opps):
            rr=[c for c in rest if c not in used]
            for run in itertools.combinations(rr,k):
                bd=board+list(run);h=e7(hole+bd);best=max(e7(list(p)+bd) for p in pick)
                sc=1.0 if h>best else (1.0/(1+sum(1 for p in pick if e7(list(p)+bd)==h)) if h==best else 0.0)
                tot+=wt;win+=wt*sc
            return
        for a,b,w in opps[i]:
            if a in used or b in used or a in dead or b in dead:continue
            rec(i+1,used|{a,b},wt*w,pick+[(a,b)])
    rec(0,set(),1.0,[]);return win/tot
reqs=[];exps=[]
for t in range(10):
    n=R.choice([3,4,5]);cs=rnd_cards(R,2+n+4)
    hole,board=cs[:2],cs[2:2+n];opp=[]
    pool=[c for c in range(52) if c not in cs[:2+n]]
    combos=[(a,b) for a,b in itertools.combinations(pool,2)];R.shuffle(combos)
    rng=[(a,b,R.choice([.2,.5,1,1,2])) for a,b in combos[:(14 if n==3 else 40)]]
    reqs.append({'hole':hole,'board':board,'opps':[rng]});exps.append(brute(hole,board,[rng]))
res=node({'eq':reqs})['eq']
errs=[abs(g['eq']-w) for g,w in zip(res,exps)]
ok('exact equity vs weighted range matches brute force (%d scenarios, flop/turn/river)'%len(res),max(errs)<1e-9 and all(g['exact'] for g in res),'max err=%.2e'%max(errs))
# 3. Monte Carlo multiway, compared with exhaustive enumeration on the turn (two opponents, specific hands) and with a flop 3-way
reqs=[];exps=[]
for t in range(6):
    n=4 if t<4 else 3;cs=rnd_cards(R,2+n+4);hole,board=cs[:2],cs[2:2+n];o1=cs[2+n:4+n];o2=[c for c in rnd_cards(R,2,cs)]
    reqs.append({'hole':hole,'board':board,'opps':[[[o1[0],o1[1],1]],[[o2[0],o2[1],1]]],'sims':60000,'seed':t+1});exps.append(brute(hole,board,[[(o1[0],o1[1],1)],[(o2[0],o2[1],1)]]))
res=node({'eq':reqs})['eq'];errs=[abs(g['eq']-w) for g,w in zip(res,exps)]
ok('Monte Carlo 3-way equity within 4 standard errors of exact enumeration',all(abs(g['eq']-w)<=4*g['se']+.003 for g,w in zip(res,exps)),'max err=%.4f'%max(errs))
# 4. preflop: the textbook AA vs KK (suits differ) is 81.95% for aces; 72o vs AKo etc. only used as sanity
res=node({'eq':[{'hole':[48,49],'board':[],'opps':[[[44,45,1]]],'sims':120000,'seed':5}]})['eq'][0]
ok('AA vs KK preflop is about 82%',abs(res['eq']-.8195)<.012,'got %.4f'%res['eq'])
# 5. pot odds, price, EV, hit chance
def C(n,k):return math.comb(n,k) if 0<=k<=n else 0
f=node({'fn':{'call':50,'pot':150,'bet':50,'potBefore':100,'eq':.4,'outs':9,'unseen':47,'k':2}})['fn']
ok('pot odds: call 50 into 150 needs 25%',abs(f['potOdds']-.25)<1e-12)
ok('same price from the pot before the bet (bet 50 into 100)',abs(f['facePrice']-.25)<1e-12)
ok('EV of a call = eq*(pot+call)-call',abs(f['evCall']-(.4*200-50))<1e-9,str(f['evCall']))
bf=1-C(47-9,2)/C(47,2)
ok('hit chance for 9 outs with two cards to come (35.0%)',abs(f['hit']-bf)<1e-12 and abs(f['hit']-.3496)<.001,'%.4f'%f['hit'])
ok('rule of 4 for 9 outs',f['rule']==36)
# price identity against brute force: calling is break-even exactly when equity == price
for pot,bet in[(100,50),(60,60),(300,200),(80,20)]:
    r=node({'fn':{'call':bet,'pot':pot+bet,'bet':bet,'potBefore':pot,'eq':bet/(pot+2*bet),'outs':1,'unseen':47,'k':1}})['fn']
    ok('break-even at the quoted price (pot %d bet %d)'%(pot,bet),abs(r['evCall'])<1e-9 and abs(r['potOdds']-bet/(pot+2*bet))<1e-12)
# 6. outs: the drill generator's outs counts vs Python brute force, per draw type
def cat7(c):return e7(c)[0]
def py_outs(hole,board,kind):
    dead=set(hole+board);b0=cat7(hole+board);L=[]
    for c in range(52):
        if c in dead:continue
        a=cat7(hole+board+[c])
        if kind=='flush' and a>=5 and b0<5:L.append(c)
        elif kind=='straight' and 4<=a<5 and b0<4:L.append(c)
        elif kind=='sf' and a>=4 and b0<4:L.append(c)
        elif kind=='trips' and a>=3 and b0<3:L.append(c)
    return L
mo=node({'mkouts':{'types':['flush','oesd','gut','combo','set'],'n':25}})['mkouts']
good=0;tot=0;want={'flush':9,'oesd':8,'gut':4,'set':2}
for o in mo:
    if o.get('none'):continue
    tot+=1;L=py_outs(o['hole'],o['board'],o['kind'])
    if sorted(L)==sorted(o['list']) and len(L)==o['n'] and (o['type'] not in want or o['n']==want[o['type']]):good+=1
ok('drill outs: %d scenarios, every count equals brute force (and the textbook 9/8/4/2)'%tot,tot>=100 and good==tot,'%d/%d'%(good,tot))
mo2=node({'mkouts':{'types':['over'],'n':25}})['mkouts']
good=0;tot=0
for o in mo2:
    if o.get('none'):continue
    tot+=1;hr={x>>2 for x in o['hole']};L=[c for c in range(52) if c not in set(o['hole']+o['board']) and (c>>2) in hr]
    good+= (sorted(L)==sorted(o['list']))
ok('drill outs: two overcards have exactly 6 outs (3 + 3) and the list matches',tot>=20 and good==tot,'%d/%d'%(good,tot))
# 7. generated drill questions are well formed and their keyed answer is right
dq=node({'drl':{'kinds':['pot','outs','range','mix'],'n':120}})['drl']
okc=0
for q in dq:
    okc+= 0<=q['ans']<len(q['ch']) and len(set(q['ch']))==len(q['ch']) and len(q['ch'])>=2
ok('drill questions: %d generated, answers in range, choices distinct'%len(dq),okc==len(dq),'%d/%d'%(okc,len(dq)))
pq=[q for q in dq if q.get('t')=='price']
pok=0
for q in pq:
    import re
    m=re.search(r'pot is \$(\d+)\. Your opponent bets \$(\d+)',q['q']);P,B=int(m[1]),int(m[2]);pok+= q['ch'][q['ans']]==str(round(B/(P+2*B)*100))+'%'
ok('pot-price drill answers equal B/(P+2B)',len(pq)>10 and pok==len(pq),'%d/%d'%(pok,len(pq)))
# 8. preflop ordering and narrowing behave sensibly
o=node({'order':1})['order']
ok('169 hand classes, AA first, 72o near the bottom',o['n']==169 and o['top'][0]=='AA' and o['pctAA']<.01 and o['pct72']>.9,json.dumps(o))
ok('range sizes: top 15% is ~200 combos (of 1326)',190<=o['open'][0]<=215,str(o['open']))
nr=node({'narrow':[{'hole':[48,36],'board':[20,29,41]},{'hole':[8,12],'board':[24,25,40,2]},{'hole':[50,51],'board':[0,5,10,15,20]}]})['narrow']
ok('betting narrows a range to stronger hands, so your equity falls',all(x['bet']<x['full'] for x in nr),json.dumps([(round(x['full'],3),round(x['bet'],3)) for x in nr]))
print('\n%d failures'%len(fails));sys.exit(1 if fails else 0)
