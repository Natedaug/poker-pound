import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct13.js').read()+'\n'+M)
import re
def rep(a,b,n=1):
    global t
    assert t.count(a)==n,(a,t.count(a))
    t=t.replace(a,b)
rep("(STY[P[i].sk]||STY.bal).d*SPD","botThink(P[i])")
rep("setTimeout(()=>{if(g===G)loop()},500*SPD)}","setTimeout(()=>{if(g===G)loop()},640*SPD)}")
rep("(live().filter(canAct).length<2?1100:400)*SPD","(live().filter(canAct).length<2?1300:520)*SPD",2)
rep("setTimeout(()=>{if(g===G)loop()},600*SPD)}","setTimeout(()=>{if(g===G)loop()},720*SPD)}")
H1='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;800&display=swap">'
assert t.count(H1)==1
t=t.replace(H1,'<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;800&display=swap" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript>'+H1+'</noscript>')
a=t.index("const tint=c.createLinearGradient(0,0,0,TW.H);")
b=t.index("c.fillStyle=tint;c.fillRect(0,0,TW.W,TW.H);",a)+len("c.fillStyle=tint;c.fillRect(0,0,TW.W,TW.H);")
t=t[:a]+"zVig(c,night);"+t[b:]
m=re.search(r"const vg=c\.createRadialGradient\(TW\.W/2,TW\.H/2,Math\.min\(TW\.W,TW\.H\)\*\.35.*?c\.fillStyle=vg;c\.fillRect\(0,0,TW\.W,TW\.H\);",t,re.S)
assert m and len(m.group(0))<400
t=t[:m.start()]+t[m.end():]
d.t=t;d.save()
