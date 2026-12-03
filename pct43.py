import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct43.js').read()+'\n'+M)
a="for(let y=vy0;y<vy1;y++)for(let x=vx0;x<vx1;x++)twTile(c,x,y);"
assert t.count(a)==1
t=t.replace(a,a+" try{twPre(c,t,night)}catch(e){}")
b=" const b=TW.bub;if(b&&b.until>t){"
assert t.count(b)==1
t=t.replace(b," try{twFx(c,t,night)}catch(e){}\n"+b)
d.t=t;d.save()
