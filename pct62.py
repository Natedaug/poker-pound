import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
import json
t=t.replace(M,open('/home/claude/work/ct62.js').read().replace('/*FACTS*/{}',open('/home/claude/work/lab-src/data/facts.json').read())+'\n'+M)
d.t=t;d.save()
