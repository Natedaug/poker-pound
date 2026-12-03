import os,re,shutil,json,subprocess
HERE=os.path.dirname(os.path.abspath(__file__));F=os.path.join(HERE,'pkg','index.html')
t=open(F).read()
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open(os.path.join(HERE,'ct79.js'),encoding='utf-8').read()+'\n'+M)
open(F,'w').write(t)
# story data: validated, then served next to the page (the lab fetches ../story/*.json)
S=os.path.join(HERE,'story');O=os.path.join(HERE,'pkg','story');os.makedirs(O,exist_ok=True)
fr=json.load(open(os.path.join(S,'fragments.json'),encoding='utf-8'));rg=json.load(open(os.path.join(S,'regulars.json'),encoding='utf-8'))
ids={f['id'] for f in fr['fragments']};errs=[]
for f in fr['fragments']:
    if f.get('script') and not f.get('title'):errs.append(f['id']+' no title')
for r in rg['regulars']:
    for k in ('greet','ask','busy','found','done','trust','idle','quest','reward','xp','key','e','col'):
        if k not in r:errs.append(r['id']+' missing '+k)
    if r.get('tell') and r['tell'] not in ids:errs.append(r['id']+' unknown tell')
if errs:raise SystemExit('FRAGMENT DATA ERRORS: '+'; '.join(errs))
for n in ('fragments.json','regulars.json'):shutil.copy(os.path.join(S,n),os.path.join(O,n))
js=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(HERE,'chk.js'),'w').write(js)
r=subprocess.run(['node','--check',os.path.join(HERE,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
