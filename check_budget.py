#!/usr/bin/env python3
"""Standing weight budget: run after every build (build.sh calls it). Fails (exit 1) if the first-load bundle grows past the ratchet in budget.json. Lower the numbers when a lighter-load round lands; never raise them without the creator's say-so."""
import gzip,json,os,sys
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'pkg')
B=json.load(open(os.path.join(R,'budget.json')))
def gz(f):return len(gzip.compress(open(os.path.join(P,f),'rb').read(),6))
cur={'app.js.gz':gz('app.js'),'index.html.gz':gz('index.html')}
bad=0
for k,v in cur.items():
    lim=B.get(k);flag=''
    if lim and v>lim:flag='  OVER BUDGET by %d'%(v-lim);bad=1
    print('%-14s %8d  budget %s%s'%(k,v,lim,flag))
sys.exit(bad)
