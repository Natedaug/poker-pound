"""Writes pkg/version.json and copies selftest/ into pkg/selftest/. Run LAST in build.sh.
The build name comes from pkg/sw.js (const C='pp-v##'), the single source of truth; nothing here duplicates the number."""
import os,re,json,hashlib,shutil,glob,datetime
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'pkg')
sw=open(os.path.join(P,'sw.js')).read()
m=re.search(r"const\s+C\s*=\s*'([^']+)'",sw);assert m,'cache name not found in sw.js'
h=hashlib.sha256();h.update(open(os.path.join(P,'index.html'),'rb').read())
lab=sorted(glob.glob(os.path.join(P,'lab3d','t3','**','*.js'),recursive=True))+[os.path.join(P,'lab3d','town3.html')]
for f in lab:
    if os.path.exists(f):h.update(os.path.relpath(f,P).encode());h.update(open(f,'rb').read())
rel=lambda d,pat:sorted(os.path.relpath(x,P).replace(os.sep,'/') for x in glob.glob(os.path.join(P,d,pat)))
v={'build':m.group(1),'date':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d'),'hash':h.hexdigest()[:16],
 'story':rel('story','*.json'),'late':rel('late','*.js'),'scenes':[f'lab3d/{s}.json' for s in ('town','bay','port','fair','sov','shack') if os.path.exists(os.path.join(P,'lab3d',s+'.json'))]}
# r26: the world set manifest (what the 3D town needs offline). The loader (PPL.warmWorld) fetches it at idle after the first Town visit; the service worker caches what is fetched.
try:
    h3=re.search(r'town3\.css\?v=(\w+)',open(os.path.join(P,'lab3d','town3.html'),encoding='utf-8').read()).group(1)
except Exception:h3=''
t3=sorted(os.path.relpath(x,P).replace(os.sep,'/') for x in glob.glob(os.path.join(P,'lab3d','t3','**','*'),recursive=True) if os.path.isfile(x) and not x.endswith(('.png','.jpg','.map')))
t3=[u+('?v='+h3 if (u.endswith('/main.js') and u=='lab3d/t3/main.js') or u=='lab3d/t3/town3.css' else '') for u in t3 if h3 or True]
sc=[f'lab3d/{n}.json' for n in ('town','bay','port','fair','sov','shack','shackin','cast','outfits') if os.path.exists(os.path.join(P,'lab3d',n+'.json'))]
v['world']=t3+sc+rel('story','*.json')
json.dump(v,open(os.path.join(P,'version.json'),'w'),indent=1)
for nm in ('selftest','styleguide'):
    S=os.path.join(R,nm)
    if os.path.isdir(S):
        D=os.path.join(P,nm);shutil.rmtree(D,ignore_errors=True);shutil.copytree(S,D)
print('version',v['build'],v['date'],v['hash'])
