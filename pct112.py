"""ct112 (loadlight): cut the first-load game script. Blocks listed in late.json are moved out of the inline script into ordered LATE chunks (pkg/late/gN.js)
that a tiny loader (window.PPL) fetches in the background right after the first paint, in their original order, so the menu is interactive after the core script only.
Nothing is renamed or rewritten; a late block is the same text that used to sit in the single script (they are IIFEs/blocks wrapping globals, so they work the same later).
Runs just BEFORE pct100 (which externalises + minifies what is left). Needs node + acorn (/opt/npm-tools). PP_NOLATE=1 keeps the old single script. Script-relative paths only."""
import os,re,sys,json,subprocess,hashlib,shutil,tempfile
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html');OUT=os.path.join(R,'pkg','late')
if os.environ.get('PP_NOLATE'):print('ct112: PP_NOLATE set, single script kept');raise SystemExit
t=open(F,encoding='utf-8').read()
if re.search(r'<script src="app\.js\?v=',t):print('ct112: already external, skipping');raise SystemExit
ms=[m for m in re.finditer(r'<script>(.*?)</script>',t,re.S)];m=max(ms,key=lambda m:len(m.group(1)));js=m.group(1)
assert len(js)>500000,'main script not found'
tmp=tempfile.mkdtemp(prefix='ct112_');src=os.path.join(tmp,'in.js');open(src,'w',encoding='utf-8').write(js)
if os.environ.get('PP_DUMP'):shutil.copy(src,os.environ['PP_DUMP'])
r=subprocess.run(['node',os.path.join(R,'late_split.js'),src,os.path.join(R,'late.json'),os.path.join(tmp,'out')],capture_output=True,text=True)
if r.returncode:
    print('ct112: split failed (%d): %s -> shipping the single script'%(r.returncode,r.stderr.strip()[:400]));shutil.rmtree(tmp,ignore_errors=True)
    if r.returncode in (3,4):raise SystemExit('ct112: late.json is wrong: '+r.stderr.strip()[:400])
    raise SystemExit
sm=json.loads(r.stdout);core=open(os.path.join(tmp,'out','core.js'),encoding='utf-8').read()
ES=[os.path.join('/opt/npm-tools/node_modules/.bin','esbuild'),shutil.which('esbuild') or '']
es=next((e for e in ES if e and os.path.exists(e)),None)
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
files=[];wflags=[];tot=0
for g in sm['groups']:
    c=open(os.path.join(tmp,'out',g['name']+'.js'),encoding='utf-8').read()
    if es and not os.environ.get('PP_NOMIN'):
        rr=subprocess.run([es,'--minify-whitespace','--minify-syntax','--target=es2020','--log-level=error'],input=c,capture_output=True,text=True)
        if rr.returncode==0 and rr.stdout:c=rr.stdout
        else:print('ct112: esbuild failed on',g['name'],rr.stderr[:200])
    p=os.path.join(OUT,g['name']+'.js');open(p,'w',encoding='utf-8').write(c)
    ck=subprocess.run(['node','--check',p],capture_output=True,text=True)
    if ck.returncode:raise SystemExit('ct112: chunk %s does not parse: %s'%(g['name'],ck.stderr[:300]))
    h=hashlib.sha1(c.encode()).hexdigest()[:10];files.append('late/%s.js?v=%s'%(g['name'],h));wflags.append(1 if g.get('world') else 0);tot+=len(c.encode())
    print('ct112: %s %d bytes, %d blocks'%(g['name'],len(c.encode()),len(g['blocks'])))
loader=r"""
/* ---------- late chunks (ct112). PPL (defined at the top of this script) starts the late chunks now: first paint, then every chunk back to back in source order. ---------- */
/* Safety net for the first seconds of a slow first visit: a tap on a button before the late chunks have run is held (the button dims at once) and replayed the moment they are in, so it never hits code that has not arrived. Repeat visits never see this (the chunks are in before the first paint). */
if(!PPL.done)document.addEventListener('click',e=>{if(PPL.done)return;const t=e.target&&e.target.closest&&e.target.closest('button,a,[role=button]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();if(t.__pplq)return;t.__pplq=1;const o=t.style.opacity;t.style.opacity='.55';PPL.ready(()=>{t.style.opacity=o;t.__pplq=0;t.click()})},true);
PPL.arm();
"""
pre=r"""/* ---------- late chunks (ct112, round 25 pokerlean). The blocks cut out of this script (late.json) are fetched in the background from the very start (low priority) and run in their original order.
   Two sets: the POKER set (coach, bot AI, tells, epic moments, social, perf, lessons: needed by the poker door) and the WORLD set (towns, story, cast, Pip & Pop, arcade, dialogue, endings, ...).
   Full mode loads both. Poker only ("lean": pp_style=poker, or a brand-new visit that has not chosen yet) loads the poker set only; the world set loads on demand: PPL.world() -> promise.
   PPL.done = the set this mode needs is in; PPL.all = the world set is in as well (always true in Full mode); PPL.ready(fn) waits for ALL (world code), PPL.pready(fn) for the mode's own set. ---------- */
window.PPL=(()=>{const F=%s,Wf=%s,lean=false,/* r30: one mode. Nobody loads a 'poker only' subset any more; the world set loads with everything else */
 E=F.map((u,i)=>i).filter(i=>!lean||!Wf[i]),Wi=F.map((u,i)=>i).filter(i=>Wf[i]&&lean),
 L={done:false,all:false,lean,i:0,n:E.length,got:0,failed:[],cbs:[],pcbs:[],ready(f){L.all?f():L.cbs.push(f)},pready(f){L.done?f():L.pcbs.push(f)}},X=[];let armed=false,on=0,wp=null;if(lean)try{document.documentElement.classList.add('pp-lean')}catch(e){}
 const fetchU=(u,pri)=>{let q;try{q=fetch(u,pri?{priority:pri}:undefined)}catch(e){q=Promise.reject(e)}return q.then(r=>r.ok?r.text():null).catch(()=>null)};
 const warm=()=>{try{if(!('serviceWorker' in navigator))return;const go=()=>{const u0=[...document.scripts].map(s=>s.src).find(u=>/\/app\.js\?v=/.test(u));(u0?[u0]:[]).concat([...document.querySelectorAll('link[href^="td.css"]')].map(l=>l.href)).concat(E.map(i=>F[i])).concat(lean?[]:['story/castx.json']).forEach(u=>fetch(u).catch(()=>{}))};if(navigator.serviceWorker.controller)go();else navigator.serviceWorker.addEventListener('controllerchange',go,{once:true})}catch(e){}};
 /* r26: after the first Town visit (the world set is in), fetch the rest of what the 3D town needs (lab scripts, scene json, story json, the town pages) at idle so Town works offline. The service worker caches whatever is fetched. Skipped on Data Saver; once per build (pp_ww = version hash). */
 const warmW=()=>{try{const nc=navigator.connection;/* r32: only on a fast unmetered connection (never on cellular, Data Saver, or where the connection type is unknown such as iPhone Safari/Brave), and only after the first Town visit */if(L.ww||!('serviceWorker' in navigator)||!nc||nc.saveData||nc.type==='cellular'||!/4g/.test(nc.effectiveType||''))return;L.ww=1;
  const go=()=>{(window.requestIdleCallback||(f=>setTimeout(f,4000)))(()=>{fetch('version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{let seen='';try{seen=localStorage.getItem('pp_ww')||''}catch(e){}if(seen===v.hash)return;const l=(v.world||[]).slice();
   try{['town','bay','port','fair','sov','shack','shackin'].forEach(s=>{const u=window.tw3Url&&tw3Url(s);if(u&&l.indexOf(u)<0)l.unshift(u)})}catch(e){}
   const nx=()=>{const u=l.shift();if(!u){L.wwDone=true;try{localStorage.setItem('pp_ww',v.hash)}catch(e){}return}fetch(u,{priority:'low'}).catch(()=>{}).then(()=>setTimeout(nx,40))};nx()}).catch(()=>{})},{timeout:10000})};
  if(navigator.serviceWorker.controller)go();else navigator.serviceWorker.addEventListener('controllerchange',go,{once:true})}catch(e){}};
 const run1=i=>{const tx=X[i];if(tx==null)L.failed.push(F[i]);else{const s=document.createElement('script');s.textContent=tx+'\n//# sourceURL='+F[i].split('?')[0];document.head.appendChild(s);s.remove()}};
 const fin=()=>{L.done=true;if(!lean)L.all=true;try{dispatchEvent(new Event('pp:late'))}catch(e){}L.pcbs.splice(0).forEach(f=>{try{f()}catch(e){console.error(e)}});if(L.all)finAll();warm()};
 const finAll=()=>{L.all=true;try{document.documentElement.classList.remove('pp-lean')}catch(e){}try{dispatchEvent(new Event('pp:world'))}catch(e){}L.cbs.splice(0).forEach(f=>{try{f()}catch(e){console.error(e)}});L.warmW=warmW};/* r32: the offline Town prefetch (3 MB) no longer starts on its own: Town open calls PPL.warmW() */
 const go=sync=>{if(on||!armed||L.got<E.length)return;on=1;if(sync){E.forEach(run1);L.i=E.length;fin()}else{const nx=()=>{if(L.i>=E.length)return fin();run1(E[L.i++]);setTimeout(nx,0)};nx()}};
 L.arm=()=>{armed=true;go(true)};
 L.world=()=>{if(L.all)return Promise.resolve();if(!lean)return new Promise(r=>L.ready(r));if(wp)return wp;L.wloading=true;try{dispatchEvent(new Event('pp:worldload'))}catch(e){}
  wp=Promise.all(Wi.map(i=>fetchU(F[i]).then(tx=>{X[i]=tx}))).then(()=>new Promise(r0=>L.pready(r0))).then(()=>new Promise(res=>{const nx=k=>{if(k>=Wi.length){L.wloading=false;finAll();return res()}run1(Wi[k]);setTimeout(()=>nx(k+1),0)};if(Wi.some(i=>X[i]==null)){L.wloading=false;wp=null;L.failed.push('world');try{dispatchEvent(new Event('pp:worldfail'))}catch(e){}return res()}nx(0)}));return wp};
 E.forEach(i=>{fetchU(F[i],'low').then(tx=>{X[i]=tx;L.got++;go(false)})});
 return L})();
""" % (json.dumps(files),json.dumps(wflags))
core2=pre+core.rstrip()+'\n'+loader
open(src,'w',encoding='utf-8').write(core2)
ck=subprocess.run(['node','--check',src],capture_output=True,text=True)
if ck.returncode:raise SystemExit('ct112: core does not parse: '+ck.stderr[:400])
t=t[:m.start(1)]+core2+t[m.end(1):]
# r32 note: preloading the late chunks from the HTML was tried and made the first paint slower (they share bandwidth with app.js), so it was removed
open(F,'w',encoding='utf-8').write(t);shutil.rmtree(tmp,ignore_errors=True)
print('ct112 SYNTAX_OK core %d -> %d chars; %d late chunks, %d bytes minified'%(len(js),len(core2),len(files),tot))
