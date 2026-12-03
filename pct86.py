import os,re,json,shutil,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
S=os.path.join(R,'story');O=os.path.join(R,'pkg','story');os.makedirs(O,exist_ok=True)
ld=lambda n:json.load(open(os.path.join(S,n+'.json'),encoding='utf-8'))
X=ld('deep');FR=ld('fragments');RG=ld('regulars')
errs=[];COND={'hands','wins','met','frag','frags','pilg','sol','flag','ending','level'}
speakers=set(FR['speakers'])|{r['key'] for r in RG['regulars']}
ids={f['id'] for f in FR['fragments']}
def nodes(where,ns):
    for n in ns:
        if 'ch' in n:continue
        if 'n' in n:continue
        if n.get('s') not in speakers or not n.get('t'):errs.append('%s: bad node %r'%(where,n))
for f in X['fragments']:
    w=f['id']
    if not re.match(r'^f_deep_',w):errs.append(w+': id must start f_deep_')
    if w in ids:errs.append(w+': duplicate id')
    ids.add(w)
    for k in ('title','text','town'):
        if not f.get(k):errs.append(w+' missing '+k)
    if f.get('lvl')!='deep':errs.append(w+' must be lvl deep')
    if not set(f.get('when',{}))<=COND:errs.append(w+': unknown condition')
    for i in ([f['when']['frag']] if isinstance(f.get('when',{}).get('frag'),str) else f.get('when',{}).get('frag',[])):
        if i not in ids:errs.append(w+': when references unknown fragment '+i)
    if f.get('script'):
        nodes(w,f['script'])
        if f.get('giver') not in {r['key'] for r in RG['regulars']}:errs.append(w+': scripted fragment needs a regular as giver')
    elif not f.get('when'):errs.append(w+': needs a script or a when')
byid={r['id']:r for r in RG['regulars']}
for name,r in X['regulars'].items():
    if name not in byid:errs.append('unknown regular '+name);continue
    if r['bfrag'] not in ids:errs.append(name+': unknown bfrag')
    nodes(name+'.backstory',r['backstory'])
    if not any(f['id']==r['bfrag'] and f.get('giver')==byid[name]['key'] for f in X['fragments']):errs.append(name+': bfrag giver mismatch')
for name in byid:
    if name not in X['regulars']:errs.append(name+': no backstory')
for b in X['banter']:
    if not set(b['when'])<=COND:errs.append(b['id']+': unknown condition')
    nodes(b['id'],b['lines'])
    if any(l['s'] not in ('pip','pop') for l in b['lines']):errs.append(b['id']+': banter is Pip and Pop only')
if len({b['id'] for b in X['banter']})!=len(X['banter']):errs.append('duplicate banter id')
# lab data: merge the overlay into copies of the source JSON (idempotent, always from story/)
def target(key):
    if key.startswith('f_'):
        for f in FR['fragments']:
            if f['id']==key:return f['script']
    else:
        n,fld=key.rsplit('.',1)
        return byid[n][fld]
    errs.append('inject: unknown target '+key);return []
for j in X['inject']:
    t=target(j['in']);ix=[i for i,n in enumerate(t) if str(n.get('t','')).startswith(j['after'])]
    if len(ix)!=1:errs.append('inject %s after %r matched %d nodes'%(j['in'],j['after'],len(ix)));continue
    t[ix[0]+1:ix[0]+1]=j['nodes'];nodes('inject '+j['in'],j['nodes'])
for name,r in X['regulars'].items():
    byid[name]['backstory']=r['backstory'];byid[name]['bfrag']=r['bfrag']
FR['fragments']+=X['fragments']
if errs:raise SystemExit('DEEP DATA ERRORS: '+'; '.join(errs))
for n,d in (('fragments',FR),('regulars',RG)):
    json.dump(d,open(os.path.join(O,n+'.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
# page data: only what the game needs (no scripts or backstories)
G={'fragments':[{k:v for k,v in f.items() if k not in ('script','after')} for f in X['fragments']],'banter':X['banter']}
t=open(F).read()
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct86.js'),encoding='utf-8').read()
assert js.count('/*__DEEP_DATA__*/null')==1
js=js.replace('/*__DEEP_DATA__*/null',json.dumps(G,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
