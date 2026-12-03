import os,re,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- ct114: the town HUD diet, game-page half (CSS + the Journal button bridge). ----
t=open(F,encoding='utf-8').read()
i0=t.rindex('</script>')
js=open(os.path.join(R,'ct114.js'),encoding='utf-8').read()
t=t[:i0]+js+'\n'+t[i0:]
open(F,'w',encoding='utf-8').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
