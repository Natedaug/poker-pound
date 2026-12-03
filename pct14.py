import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
n=t.count('£');t=t.replace('£','$');print('pounds->dollars',n)
d.t=t;d.save()
