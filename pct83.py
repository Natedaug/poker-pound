import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
D=json.load(open(os.path.join(R,'story','lessons.json'),encoding='utf-8'))
errs=[];ids=set()
EVS={'pos_early_fold','pos_late_win','odds_call_ok','odds_fold_ok','fold_strong','bluff_win','read_tight_fold','read_loose_call'}
for l in D['lessons']:
    if l['id'] in ids:errs.append('dup '+l['id'])
    ids.add(l['id'])
    for k in ('title','concept','blurb','steps','hints','win','done','pass','for','why','when'):
        if k not in l:errs.append(l['id']+' missing '+k)
    for s in l.get('steps',[]):
        if s['ev'] not in EVS:errs.append(l['id']+' unknown event '+s['ev'])
    for k in ('win','done','pass'):
        for v in ('p','o'):
            if not l.get(k,{}).get(v):errs.append('%s.%s.%s empty'%(l['id'],k,v))
if errs:raise SystemExit('LESSON DATA ERRORS: '+'; '.join(errs))
t=open(F).read()
M="/* ---------- v98: duck the 3D town's ambience while a game overlay covers it."
assert t.count(M)==1
js=open(os.path.join(R,'ct83.js'),encoding='utf-8').read()
assert js.count('/*__LSN_DATA__*/null')==1
js=js.replace('/*__LSN_DATA__*/null',json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t.replace(M,js+'\n'+M)
open(F,'w').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
