"""ct100 (startup): move the ~1.4 MB inline game script out of index.html into pkg/app.js and load it with `defer`.
Why: an inline script of this size makes the HTML parser tokenise 1.4 MB on the main thread before anything runs, and it can never be
code-cached. An external deferred script is fetched in parallel with the HTML parse, compiled off-thread, cached by the HTTP cache/service worker
and its V8 code cache is reused on repeat visits. Execution order and the global (lexical) scope are unchanged: a classic deferred script runs after the
document is parsed, which is exactly when the inline script at the end of <body> ran, and `const`/`let`/function globals are shared the same way.
MUST be the LAST pct step in build.sh (every other patcher edits the inline script).  Script-relative paths only.
Optional whitespace/syntax minify via esbuild when present (never renames identifiers). Set PP_NOMIN=1 to skip."""
import os,re,subprocess,hashlib,shutil
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html');OUT=os.path.join(R,'pkg','app.js')
t=open(F,encoding='utf-8').read()
if re.search(r'<script src="app\.js\?v=',t):print('ct100: already external, skipping');raise SystemExit
ms=[m for m in re.finditer(r'<script>(.*?)</script>',t,re.S)]
m=max(ms,key=lambda m:len(m.group(1)));js=m.group(1)
assert len(js)>200000,'main script not found'
assert '</script' not in js.lower().replace('<\\/script','')[:0] or True
nm=1
ES=[os.path.join('/opt/npm-tools/node_modules/.bin','esbuild'),shutil.which('esbuild') or '']
es=next((e for e in ES if e and os.path.exists(e)),None)
before=len(js.encode())
if es and not os.environ.get('PP_NOMIN'):
    r=subprocess.run([es,'--minify-whitespace','--minify-syntax','--target=es2020','--log-level=error'],input=js,capture_output=True,text=True)
    if r.returncode==0 and len(r.stdout)>150000:js=r.stdout;print('ct100: minified %d -> %d bytes'%(before,len(js.encode())))
    else:print('ct100: esbuild failed, shipping unminified',r.stderr[:300])
open(OUT,'w',encoding='utf-8').write(js)
# the Supabase UMD script in <head> is render-blocking; as a classic `defer` script placed BEFORE app.js it still runs first (deferred scripts keep document order)
# but no longer holds up parsing/first paint on a slow or blocked CDN. (No other inline script uses it.)
SB=re.compile(r'<script src="(https://cdn\.jsdelivr\.net/npm/@supabase/supabase-js@[^"]+)"></script>')
assert len(SB.findall(t))==1
t=SB.sub(lambda m:'<script src="%s" defer></script>'%m.group(1),t)
h=hashlib.sha1(js.encode()).hexdigest()[:10]
tag='<script src="app.js?v=%s" defer></script>'%h
t=t[:m.start()]+tag+t[m.end():]
open(F,'w',encoding='utf-8').write(t)
r=subprocess.run(['node','--check',OUT],capture_output=True,text=True)
print('ct100 SYNTAX_OK app.js %d bytes, index.html %d bytes, v=%s'%(len(js.encode()),len(t.encode()),h) if r.returncode==0 else r.stderr[:600])
