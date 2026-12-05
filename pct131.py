"""pct131 (round 36): 9-handed is the table limit. The seat picker stops at 9 and every create path clamps to 9 (layout engine already tops out at 9 seats incl. you)."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
sub('<option>9</option><option>10</option></select>','<option>9</option></select>')
sub("size=size||+$('ssel').value;","size=Math.min(9,size||+$('ssel').value);")
open(F,'w',encoding='utf-8').write(t)
print('pct131 ok: max 9 seats')
