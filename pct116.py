import os,re,subprocess,shutil
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- ct116 (round 21, `worldstate`): per-town alive/rot world state, the replay loop, the menu skin. Game-page half; the lab half is lab-src/t3/world/worldstate.js. ----
t=open(F,encoding='utf-8').read()
if 'v115 (round 21): world state' not in t:
    i0=t.rindex('</script>')
    js=open(os.path.join(R,'ct116.js'),encoding='utf-8').read()
    t=t[:i0]+js+'\n'+t[i0:]
    open(F,'w',encoding='utf-8').write(t)
os.makedirs(os.path.join(R,'pkg','story'),exist_ok=True)
shutil.copy(os.path.join(R,'story','world.json'),os.path.join(R,'pkg','story','world.json'))
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
