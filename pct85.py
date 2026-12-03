import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- load + schema-check story/tells.json, embed into the single-file build ----
D=json.load(open(os.path.join(R,'story','tells.json'),encoding='utf-8'))
errs=[];K=('strong','weak','bluff')
for k in K+('idle',):
    if len(D['gestures'].get(k,[]))<3:errs.append('gestures.'+k+' needs 3+')
    for g in D['gestures'].get(k,[]):
        if not(g.get('g') and g.get('s') and '{n}' in g.get('t','')):errs.append('bad gesture in '+k)
for n,r in D['regulars'].items():
    for k in K:
        if not(r['sig'].get(k,{}).get('g') and r['sig'][k].get('t')):errs.append(n+' sig '+k)
    for need in D['rules']['trustSteps']:
        if str(need) not in r['lines']:errs.append(n+' missing line '+str(need))
for k in('first','open','right','wrong','none'):
    if not D['pip'].get(k):errs.append('pip.'+k)
for k in('open','right','wrong'):
    if not D['pop'].get(k):errs.append('pop.'+k)
if not all(D['naite'].get(k) for k in('title','text','line','pop')):errs.append('naite')
if errs:raise SystemExit('TELLS DATA ERRORS: '+'; '.join(errs))
t=open(F).read()
M='/* ---------- v98: duck the 3D town\'s ambience while a game overlay covers it. The lab already handles {t:\'duck\', on}; the page now sends it. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct85.js'),encoding='utf-8').read()
assert js.count('/*__TELLS_DATA__*/null')==1
js=js.replace('/*__TELLS_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
