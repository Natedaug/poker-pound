"""ct115 (round 21, `skeet`): Skeet's Run and the Main Event rail.
  1. story/cast.json `skeetRun` -> pkg/story/skeet.json (towns, ui, cop, final): fetched lazily by the 3D lab (errands) and the game page (the rail). Precached through version.json's story list.
  2. appends ct115.js (game-page half) to the game page script; it is a late chunk (late.json group g4), so first-load weight does not grow.
Script-relative paths only. Runs after pct110 (the cast) and before pct114/pct112."""
import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
C=json.load(open(os.path.join(R,'story','cast.json'),encoding='utf-8'));run=C.get('skeetRun')
assert run,'story/cast.json has no skeetRun'
need=('ui','cop','towns','final')
for k in need:assert run.get(k),'skeetRun.'+k+' missing'
for sc,T in run['towns'].items():
    assert sc in ('bay','port','fair','sov'),'skeetRun town '+sc
    for s in T['steps']:assert s['k'] in ('carry','pick','scene','meet','chase'),'unknown step kind '+s['k']
os.makedirs(os.path.join(R,'pkg','story'),exist_ok=True)
json.dump({k:run[k] for k in need},open(os.path.join(R,'pkg','story','skeet.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
t=open(F,encoding='utf-8').read()
if 'v115 (round 21, skeet)' not in t:
    i0=t.rindex('</script>')
    js=open(os.path.join(R,'ct115.js'),encoding='utf-8').read()
    t=t[:i0]+js+'\n'+t[i0:]
    open(F,'w',encoding='utf-8').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
print('pct115: skeet.json %d bytes'%os.path.getsize(os.path.join(R,'pkg','story','skeet.json')))
