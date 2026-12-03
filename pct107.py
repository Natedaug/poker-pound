import os,re,subprocess,json,shutil
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- ct107 (round 15): town animals, game-page half ----
t=open(F).read()
M="/* ---------- v98: duck the 3D town's ambience while a game overlay covers it."
assert t.count(M)==1
t=t.replace(M,open(os.path.join(R,'ct107.js'),encoding='utf-8').read()+'\n'+M)
open(F,'w').write(t)
O=os.path.join(R,'pkg','story');os.makedirs(O,exist_ok=True)
j=json.load(open(os.path.join(R,'story','lilly.json'),encoding='utf-8'))
for k in ('lilly','simone','gulls','pigeons'):assert k in j and 'pet' in j[k],k
shutil.copy(os.path.join(R,'story','lilly.json'),os.path.join(O,'lilly.json'))
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
