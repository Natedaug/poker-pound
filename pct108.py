import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- ct108 (round 16, tasks3d): town tasks in the 3D lab, game-page half. Embeds story/tasks3d.json; the lab receives it in its first {t:'tasks'} message (no extra file to host or cache). ----
D=json.load(open(os.path.join(R,'story','tasks3d.json'),encoding='utf-8'))
ACTS=json.load(open(os.path.join(R,'story','acts.json'),encoding='utf-8'))['acts']
errs=[]
ids=[t for a in ACTS for t in a['tasks']]
for i in ids:
    if i not in D['tasks']:errs.append('tasks3d.json is missing '+i)
for k,v in D['tasks'].items():
    if k not in ids:errs.append('tasks3d.json has an unknown task '+k)
    if v['kind'] not in('talk','tempter','derived'):errs.append(k+' kind')
    if v['kind']=='talk' and not v.get('npcs'):errs.append(k+' needs npcs')
    if v['kind']=='tempter' and not v.get('ids'):errs.append(k+' needs ids')
    if 'done' in v and (v['done'][0] not in('pip','pop') or not v['done'][1]):errs.append(k+' done line')
for c in '12345':
    if c not in D['chapterDone']:errs.append('chapterDone '+c)
if errs:raise SystemExit('TASKS3D DATA ERRORS: '+'; '.join(errs))
t=open(F,encoding='utf-8').read()
i0=t.rindex('</script>')   # the end of the inline script: after storycore (ct78) and the chapter engine (ct104), whose ST.* this block extends
js=open(os.path.join(R,'ct108.js'),encoding='utf-8').read()
assert js.count('/*__T3D_DATA__*/null')==1
js=js.replace('/*__T3D_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t[:i0]+js+'\n'+t[i0:]
open(F,'w',encoding='utf-8').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
