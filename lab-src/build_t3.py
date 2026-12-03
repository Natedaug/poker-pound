#!/usr/bin/env python3
"""Builds pkg/lab3d/town3.html + pkg/lab3d/t3/ (three.js modular engine). Run after build_lab.py."""
import os,shutil,hashlib,glob
R=os.path.dirname(os.path.abspath(__file__));O=os.path.join(os.path.dirname(R),'pkg','lab3d');T=O+'/t3'
shutil.rmtree(T,ignore_errors=True);os.makedirs(T+'/vendor')
for d in ['core','ui','world','actors','game']:shutil.copytree(R+'/t3/'+d,T+'/'+d)
shutil.copy(R+'/t3/main.js',T+'/main.js');shutil.copy(R+'/t3/shell/town3.css',T+'/town3.css')
V=R+'/experimental/vendor'
for f in ['three.module.js','three.core.js']:shutil.copy(V+'/'+f,T+'/vendor/'+f)
for d in ['postprocessing','shaders']:shutil.copytree(V+'/'+d,T+'/vendor/'+d)
h=hashlib.md5(b''.join(open(f,'rb').read() for f in sorted(glob.glob(T+'/**/*.js',recursive=True)+[T+'/town3.css']) if 'vendor' not in f)).hexdigest()[:8]
open(O+'/town3.html','w').write(open(R+'/t3/shell/town3.html').read().replace('@V@',h))
import glob as _g
for f in _g.glob(R+'/data/*.json'):shutil.copy(f,O+'/'+os.path.basename(f))
# perf (ct95): minify the shipped modules (esbuild whitespace+syntax for our code, full minify for vendored three). Skipped silently if esbuild is missing or NOMIN=1.
import subprocess
def _esb():
    for c in [os.environ.get('ESBUILD',''),shutil.which('esbuild') or '','/opt/npm-tools/node_modules/esbuild/bin/esbuild',os.path.join(R,'tools','node_modules','.bin','esbuild')]:
        if c and os.path.exists(c):return c
E=None if os.environ.get('NOMIN')=='1' else _esb()
if E:
    b0=b1=0
    for f in glob.glob(T+'/**/*.js',recursive=True):
        vend='/vendor/' in f;a=os.path.getsize(f)
        r=subprocess.run([E,f,'--allow-overwrite','--format=esm','--target=es2020','--legal-comments=none','--log-level=error','--outfile='+f]+(['--minify'] if vend else ['--minify-whitespace','--minify-syntax']),capture_output=True,text=True)
        if r.returncode:print('minify failed for',f,r.stderr[:200]);continue
        b0+=a;b1+=os.path.getsize(f)
    print('t3 minified %d KB -> %d KB'%(b0//1024,b1//1024))
else:print('t3 NOT minified (esbuild not found)')
print('t3 built',h)
# labperf: re-encode the PNG textures embedded in the scene JSONs as lossless WebP (pixel-identical, ~65% smaller); keeps <scene>.png.json for old browsers
try:
    import sys as _s;_s.path.insert(0,R);import webp_assets;webp_assets.main()
except Exception as _e:print('webp_assets failed (JSONs left as they were):',_e)
