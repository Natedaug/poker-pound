import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct3.js').read().replace('sfx&&0;','')+'\n'+M)
def R(old,new,c=1):
    global t
    assert t.count(old)==c,(t.count(old),old[:90]);t=t.replace(old,new)
R("const tier=botTier(),pool=ROSTER.filter(r=>used.indexOf(r[0])<0)","const tier=botTier(),pool=ROSTER.filter(r=>used.indexOf(r[0])<0&&SHACK_ONLY.indexOf(r[0])<0)")
t=t.replace("/^(bay|sov|port|fair|shack)$/.test(TW.sc)","/^(bay|sov|port|fair|shack|shackin)$/.test(TW.sc)").replace("/^(bay|sov|port|fair|shack)\\|/.test(bk)","/^(bay|sov|port|fair|shack|shackin)\\|/.test(bk)")
d.t=t;d.save()
