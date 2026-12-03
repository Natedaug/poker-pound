import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- load + schema-check story/rivals2.json, embed into the single-file build (ct101: the second Rival ladder) ----
D=json.load(open(os.path.join(R,'story','rivals2.json'),encoding='utf-8'))
errs=[]
for k in ('rules','fillers','quirks','rivals','ui'):
    if k not in D:errs.append('missing '+k)
if not errs:
    ru=D['rules']
    for k in ('seats','bb','stack','hands','levels','base','tierMax','easeAfter','tellRel','unlockHands','respectWins','memBB','xp'):
        if k not in ru:errs.append('rules.'+k)
    if len(ru['hands'])!=ru['tierMax']+1 or len(ru['levels'])!=ru['tierMax']+1:errs.append('hands/levels need tierMax+1 entries')
    if any(not 1<=l<=5 for l in ru['levels']):errs.append('levels must be 1..5')
    if ru['seats']!=4:errs.append('the table builder seats exactly 4')
    for q in D['quirks']:
        for k in ('id','n','d','say'):
            if k not in q:errs.append('quirk.'+k)
        for k,v in q.get('d',{}).items():
            if k not in ('t','a','b','f') or abs(v)>0.08:errs.append('quirk %s delta %s out of range'%(q.get('id'),k))
    if len(D['fillers'])<4:errs.append('need at least 4 fillers')
    ids=[r['id'] for r in D['rivals']];sks=[r['sk'] for r in D['rivals']];names=[r['n'] for r in D['rivals']];tid=[]
    if len(set(ids))!=len(ids) or len(set(sks))!=len(sks) or len(set(names))!=len(names):errs.append('duplicate rival id/sk/name')
    if len(ids)!=3:errs.append('expected 3 rivals')
    for i in ids:
        if i not in ru['base']:errs.append('rules.base.'+i)
    A=('rock','maniac','station','trickster','reg')
    if len(set(r['arch'] for r in D['rivals']))!=len(D['rivals']):errs.append('rivals must have distinct archetypes')
    for r in D['rivals']:
        n=r.get('id')
        if r.get('arch') not in A:errs.append(n+'.arch')
        for k in ('n','e','role','sk','style','blurb','tip','pip','pop','tell','say','intro','mem','win','lose','defeat','respect','peer','titles'):
            if not r.get(k):errs.append(n+'.'+k)
        for k in ('t','a','b','f','c','k','z','x','d','desc'):
            if k not in r.get('style',{}):errs.append(n+'.style.'+k)
        for k in ('strong','weak','bluff'):
            g=r.get('tell',{}).get('sig',{}).get(k)
            if not(g and g.get('g') and g.get('s') and '' != g.get('t','')):errs.append(n+'.tell.sig.'+k)
        for k in ('3','6','9'):
            l=r.get('tell',{}).get('lines',{}).get(k)
            if not(isinstance(l,list) and len(l)==2):errs.append(n+'.tell.lines.'+k)
        if not 0.5<=r.get('tell',{}).get('rel',0)<=0.95:errs.append(n+'.tell.rel')
        for k in ('w','l','b'):
            if len(r.get('say',{}).get(k,[]))<1:errs.append(n+'.say.'+k)
        for k in ('sl','sw','fb','rf','none'):
            if len(r.get('mem',{}).get(k,[]))<1:errs.append(n+'.mem.'+k)
        for k in ('intro','defeat','respect'):
            for l in r.get(k,[]):
                if not(isinstance(l,list) and len(l)==2):errs.append(n+'.'+k+' line')
        if len(r.get('titles',[]))!=2:errs.append(n+'.titles needs 2')
        for t in r.get('titles',[]):
            if t['id'] in tid:errs.append('duplicate title '+t['id'])
            tid.append(t['id'])
            if t.get('r') not in ('common','rare','epic','legendary'):errs.append(t['id']+'.r')
    for k in ('head','plain','sub','locked','after','unreadTell','tellOff','fair'):
        if k not in D['ui']:errs.append('ui.'+k)
if errs:raise SystemExit('RIVALS2 DATA ERRORS: '+'; '.join(errs))
t=open(F).read()
M='/* ---------- v98: duck the 3D town\'s ambience while a game overlay covers it. The lab already handles {t:\'duck\', on}; the page now sends it. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct101.js'),encoding='utf-8').read()
assert js.count('/*__RV2_DATA__*/null')==1
js=js.replace('/*__RV2_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
