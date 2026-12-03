import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct55.js').read()+'\n'+M)
a="['play','♠','Play']";assert t.count(a)==1;t=t.replace(a,"['play','☰','Menu']")
d.t=t;d.save()
