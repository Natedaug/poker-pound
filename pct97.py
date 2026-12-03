import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- load + schema-check story/botai.json, embed into the single-file build ----
D=json.load(open(os.path.join(R,'story','botai.json'),encoding='utf-8'))
errs=[]
A=('rock','maniac','station','trickster','reg')
for a in A:
    q=D['arch'].get(a)
    if not q:errs.append('arch.'+a);continue
    for k in('label','icon','blurb','tip','pop','S','x'):
        if not q.get(k):errs.append(a+'.'+k)
    for k in('t','a','b','f','c','k','z','x'):
        if k not in q['S']:errs.append(a+'.S.'+k)
    s=D['say'].get(a,{})
    for k in('w','l','b','bubble','burst','final','headsup','out','knock','up','caught'):
        if len(s.get(k,[]))<1:errs.append('say.'+a+'.'+k)
for sk,a in D['map'].items():
    if a not in A:errs.append('map '+sk)
if len(D['levels'])!=5:errs.append('levels needs 5')
for k in('bubble','burst','final','three','headsup','level'):
    m=D['tour']['moments'].get(k)
    if not(m and m.get('k') and m.get('t')):errs.append('moment '+k)
for n,v in D['named'].items():
    for k,l in v.items():
        if not(isinstance(l,list) and l):errs.append('named '+n+'.'+k)
if errs:raise SystemExit('BOTAI DATA ERRORS: '+'; '.join(errs))
t=open(F).read()
M='/* ---------- v98: duck the 3D town\'s ambience while a game overlay covers it. The lab already handles {t:\'duck\', on}; the page now sends it. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct97.js'),encoding='utf-8').read()
assert js.count('/*__BOTAI_DATA__*/null')==1
js=js.replace('/*__BOTAI_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
