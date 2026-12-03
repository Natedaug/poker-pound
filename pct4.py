import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct4.js').read()+'\n'+M)
o="x:6.2,y:5.4,w:1.2,h:1.2,dx:6.8,dy:6.4"
assert t.count(o)==1
t=t.replace(o,"x:5.1,y:11.3,w:1.2,h:1.2,dx:5.7,dy:12.3")
d.t=t;d.save()
