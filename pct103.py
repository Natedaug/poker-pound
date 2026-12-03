import os,re,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- ct103 (round 13b): Pip and Pop cameos in the 3D town become a lab guide card (game-page half) ----
t=open(F).read()
M="/* ---------- v98: duck the 3D town's ambience while a game overlay covers it."
assert t.count(M)==1
js=open(os.path.join(R,'ct103.js'),encoding='utf-8').read()
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
