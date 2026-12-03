import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- load + schema-check story/weekly.json, then embed in the single-file build ----
D=json.load(open(os.path.join(R,'story','weekly.json'),encoding='utf-8'))['weekly']
errs=[];K={'hands','wins','xp','pound','visit'}
ids=[e.get('id') for e in D]
if None in ids or len(set(ids))!=len(ids):errs.append('weekly: missing or duplicate id')
for e in D:
    for r in ('name','icon','tag','blurb','pip','pop','palette','props','quests','reward'):
        if not e.get(r):errs.append('%s missing %s'%(e.get('id'),r))
    qs=e.get('quests',[])
    if not 2<=len(qs)<=3:errs.append('%s needs 2-3 quests'%e.get('id'))
    for q in qs:
        if q.get('k') not in K or not q.get('n') or not q.get('t') or not q.get('id'):errs.append('%s bad quest %s'%(e.get('id'),q))
    c=e.get('reward',{}).get('cos','')
    if c and c.count(':')!=1:errs.append('%s bad cosmetic id'%e.get('id'))
if errs:raise SystemExit('WEEKLY DATA ERRORS: '+'; '.join(errs))
t=open(F).read()
M='/* ---------- v98: duck the 3D town\'s ambience while a game overlay covers it. The lab already handles {t:\'duck\', on}; the page now sends it. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct87.js'),encoding='utf-8').read()
assert js.count('/*__WK_DATA__*/null')==1
js=js.replace('/*__WK_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
