import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct6.js').read()+'\n'+M)
o="|shack|shackin)"
assert t.count(o)==2,t.count(o)
t=t.replace(o,"|shack|shackin|hall_town|hall_bay|hall_port|hall_fair|hall_sov)")
d.t=t;d.save()
