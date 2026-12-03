import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
import json
js=open('/home/claude/work/ct72c.js').read()+'\n'+open('/home/claude/work/ct72.js').read().replace('/*FITS_JSON*/',open('/home/claude/work/lab-src/data/outfits.json').read().strip())
t=t.replace(M,js+'\n'+M)
A="const n=(TW.npcs||[]).find(x=>x.n===name);if(!n)return;const text=TW.sc==='hike'"
assert t.count(A)==1
t=t.replace(A,"const n=(TW.npcs||[]).find(x=>x.n===name);if(!n){window.dlgRole&&dlgRole(name);return}const text=TW.sc==='hike'")
B=" if(TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'say',n:n.n,text:text},'*')}catch(e){console.error(e)}};"
assert t.count(B)==1
t=t.replace(B," if(window.dlgOpen&&TW.sc!=='hike'&&dlgOpen(n,text))return;\n"+B)
d.t=t;d.save()
