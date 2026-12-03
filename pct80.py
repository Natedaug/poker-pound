import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F).read()
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct80.js')).read()
data=json.dumps({'f':json.load(open(os.path.join(R,'story','factions.json'))),'r':json.load(open(os.path.join(R,'story','rival.json')))},ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
assert js.count('/*TMP_DATA*/')==1
js=js.replace('/*TMP_DATA*/{f:{encounters:[],factions:{},rules:{}},r:{}}',data)
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
j=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(j)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
