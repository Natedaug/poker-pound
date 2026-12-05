"""pct129 (round 36): snap font sizes and CSS colours in the built page onto the style-guide scale/palette (tools/snap.py). Runs before the late split."""
import os,sys
R=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(R,'tools'))
import snap
F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
t,n=snap.snap_text(t)
open(F,'w',encoding='utf-8').write(t)
print('pct129 snapped',n)
