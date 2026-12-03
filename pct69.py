import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
import json
js=open('/home/claude/work/ct69.js').read().replace('/*FITS_JSON*/',open('/home/claude/work/lab-src/data/outfits.json').read().strip())
t=t.replace(M,js+'\n'+M)
d.t=t;d.save()
