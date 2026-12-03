import os,re,json,subprocess,glob
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- load + schema-check story/*.json, then embed them in the single-file build ----
D={}
for k in ('acts','fragments','factions','regulars','endings'):
    p=os.path.join(R,'story',k+'.json')
    D[k]=json.load(open(p,encoding='utf-8'))[k]
    if isinstance(D[k],dict): D[k]=[dict(v,id=v.get('id',kk)) for kk,v in D[k].items()]   # tolerate id-keyed objects (tempters' factions.json)
LV={'light','standard','deep'};errs=[]
def uniq(name,items):
    ids=[x.get('id') for x in items]
    if None in ids or len(set(ids))!=len(ids):errs.append(name+': missing or duplicate id')
for k in D:uniq(k,D[k])
fid={f['id'] for f in D['fragments']}
for f in D['fragments']:
    for r in ('title','text','town'):
        if not f.get(r):errs.append('fragment %s missing %s'%(f['id'],r))
    if f.get('lvl','light') not in LV:errs.append('fragment %s bad lvl'%f['id'])
for a in D['acts']:
    for b in a['beats']:
        for i in ([b['when']['frag']] if isinstance(b.get('when',{}).get('frag'),str) else b.get('when',{}).get('frag',[])):
            if i not in fid:errs.append('beat %s references unknown fragment %s'%(b['id'],i))
for r in D['regulars']:
    if len(r.get('steps',[]))!=3:errs.append('regular %s needs 3 steps'%r['id'])
towns={f['town'] for f in D['fragments']}
for t in ('town','port','fair','bay','shack','sov'):
    if t not in towns:errs.append('no fragment for town '+t)
if errs:raise SystemExit('STORY DATA ERRORS: '+'; '.join(errs))
t=open(F).read()
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct78.js'),encoding='utf-8').read()
assert js.count('/*__ST_DATA__*/null')==1
js=js.replace('/*__ST_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
