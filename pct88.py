import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- load + schema-check story/longtable.json, then embed it in the single-file build ----
D=json.load(open(os.path.join(R,'story','longtable.json'),encoding='utf-8'))
errs=[]
for k in ('seasons','adj','noun','fallbackRegulars','templates','kindIcon','rival','stakes','beginLines','seasonLines','tokens','titles','guests','notes'):
    if k not in D:errs.append('missing '+k)
if not errs:
    for kind in ('request','read','collect'):
        ts=D['templates'].get(kind,[])
        if not any(t.get('w',0)>0 for t in ts):errs.append('no weighted template for '+kind)
        for t in ts:
            for r in ('m','n','t','s','grow','w'):
                if r not in t:errs.append('template %s missing %s'%(kind,r))
            if len(t.get('n',[]))!=2 or t['n'][0]>t['n'][1]:errs.append('bad n range in '+str(t.get('t')))
    for r in ('names','roman','intro','miss','won','take','share','base','baseRate','addRate','maxRate','addHands'):
        if r not in D['rival']:errs.append('rival missing '+r)
    ids=[t['id'] for t in D['titles']]
    if len(set(ids))!=len(ids):errs.append('duplicate title id')
    for s in D['stakes']:
        for r in ('n','sol','pound','blurb'):
            if r not in s:errs.append('stake missing '+r)
    for n in D['notes']:
        if len(n)!=2:errs.append('note needs [title,text]')
    if len(D['guests'])!=len(set(D['guests'])):errs.append('duplicate guest')
if errs:raise SystemExit('LONGTABLE DATA ERRORS: '+'; '.join(errs))
t=open(F).read()
M='/* ---------- v98: duck the 3D town\'s ambience while a game overlay covers it. The lab already handles {t:\'duck\', on}; the page now sends it. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct88.js'),encoding='utf-8').read()
assert js.count('/*__LT_DATA__*/null')==1
js=js.replace('/*__LT_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
