"""td_quick: one viewport, a few states, prints issues and writes /tmp/td/q_<vp>_<state>.png.  python3 tests/td_quick.py 390x844 flop,allbets [seats]"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tdlib
vp=tuple(int(x) for x in sys.argv[1].split('x'));states=sys.argv[2].split(',');seats=int(sys.argv[3]) if len(sys.argv)>3 else 6
r=tdlib.Rig('http://localhost:8481');pg=r.page(*vp);os.makedirs('/tmp/td',exist_ok=True)
try:
    r.table(pg,seats)
    for st in states:
        if st in('folded','longnames','bigstacks','bigbets','allbets'):
            if st=='folded':r.goto(pg,'flop')
            r.mutate(pg,st)
        else:r.goto(pg,st)
        m=r.measure(pg);iss=tdlib.analyse(m);p='/tmp/td/q_%dx%d_%d_%s.png'%(vp[0],vp[1],seats,st);pg.screenshot(path=p)
        print(st,len(iss),iss[:8],p)
    print('errs',pg.errs)
finally:
    r.close()
