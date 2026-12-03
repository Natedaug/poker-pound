import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct5.js').read()+'\n'+M)
def R(o,n,c=1):
    global t
    assert t.count(o)==c,(t.count(o),o[:80]);t=t.replace(o,n)
# banner shorter
R("e.style.transform='translate(-50%,-6px)'},5200)","e.style.transform='translate(-50%,-6px)'},2600)")
# town: road to Neon Bay at the TOP, scenic trail at the BOTTOM
R("const GATE={id:'trail',n:'Scenic Trail',e:'🥾',x:6.2,y:.4,w:1.6,h:1.4,dx:7,dy:2.3,btn:'🥾 Take the scenic trail',draw:(c,p,night,t)=>{const x=6.1*TT,y=.5*TT;","const GATE={id:'trail',n:'Scenic Trail',e:'🥾',x:6.2,y:22.3,w:1.6,h:1.4,dx:7,dy:23.7,btn:'🥾 Take the scenic trail',draw:(c,p,night,t)=>{const x=6.1*TT,y=22.5*TT;")
R("const ROAD={id:'road',n:'Road to Neon Bay',e:'🌃',x:6.2,y:22.3,w:1.6,h:1.2,dx:7,dy:23.3,btn:'🌃 Follow the road to Neon Bay',draw:(c,p,night,t)=>{const x=6.4*TT,y=22.5*TT;","const ROAD={id:'road',n:'Road to Neon Bay',e:'🌃',x:6.2,y:.4,w:1.6,h:1.2,dx:7,dy:2.3,btn:'🌃 Follow the road to Neon Bay',draw:(c,p,night,t)=>{const x=6.4*TT,y=.9*TT;")
R("TW.py=from==='rd1'?21.3:3.7}","TW.py=from==='rd1'?3.7:21.3}")
# fair: swamp exit on the WEST edge; shack: Carnival Row exit on the EAST
R("x:15.4,y:13.6,w:2,h:1.2,dx:16.2,dy:14.4,ns:1,btn:'🐊 Take the Bayou Trail","x:.5,y:13.6,w:2,h:1.2,dx:1.6,dy:14.4,ns:1,btn:'🐊 Take the Bayou Trail")
R("if(n==='fair'&&f==='rd5'){TW.px=15.2;TW.py=14.9}","if(n==='fair'&&f==='rd5'){TW.px=2.4;TW.py=14.9}")
R("x:6,y:18.5,w:2,h:1.2,dx:7,dy:17.9,ns:1,btn:'🛣️ Take the Bayou Trail to Carnival Row'","x:11.9,y:15.6,w:2,h:1.2,dx:12.9,dy:16.6,ns:1,btn:'🛣️ Take the Bayou Trail to Carnival Row'")
R("}else{TW.px=7;TW.py=16.4}","}else{TW.px=12.2;TW.py=16.8}")
d.t=t;d.save()
