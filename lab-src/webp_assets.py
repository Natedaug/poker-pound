#!/usr/bin/env python3
"""labperf: shrink the scene JSONs in pkg/lab3d by re-encoding every embedded PNG data URI (ground, building and prop textures) as LOSSLESS WebP.
Lossless means the decoded pixels are identical (verified here per image, alpha included), so nothing changes visually; the JSON format is unchanged (same keys, `data:` URIs).
Before converting, the original JSON is kept as <scene>.png.json for browsers without WebP (world/data.js fetches it only then; sw.js must not precache it).
Idempotent: JSONs that no longer hold PNG data URIs are skipped. Needs Pillow with WebP; skipped (nothing changes) when it is missing.
Run by build_t3.py. Paths are relative to this file."""
import os,json,io,base64,sys,glob
R=os.path.dirname(os.path.abspath(__file__));O=os.path.join(os.path.dirname(R),'pkg','lab3d')
PNG='data:image/png;base64,'
def main(quiet=False):
    try:
        from PIL import Image
        import numpy as np
        io.BytesIO()
        b=io.BytesIO();Image.new('RGBA',(2,2)).save(b,'WEBP',lossless=True)
    except Exception as e:
        print('webp_assets: skipped (Pillow/WebP/numpy unavailable: %s)'%e);return
    tot0=tot1=0
    for f in sorted(glob.glob(O+'/*.json')):
        name=os.path.basename(f)
        if name.endswith('.png.json'):continue
        txt=open(f,encoding='utf-8').read()
        if PNG not in txt:continue
        try:d=json.loads(txt)
        except Exception:continue
        if not isinstance(d,dict) or 'poi' not in d:continue
        n=[0,0,0]
        def conv(u):
            raw=base64.b64decode(u[len(PNG):]);im=Image.open(io.BytesIO(raw));im.load()
            im=im.convert('RGBA');b=io.BytesIO();im.save(b,'WEBP',lossless=True,quality=100,method=6,exact=True);w=b.getvalue()
            back=Image.open(io.BytesIO(w)).convert('RGBA')
            if len(w)>=len(raw) or not np.array_equal(np.asarray(back),np.asarray(im)):n[2]+=1;return u
            n[0]+=len(raw);n[1]+=len(w);return 'data:image/webp;base64,'+base64.b64encode(w).decode()
        def walk(o):
            if isinstance(o,str):return conv(o) if o.startswith(PNG) else o
            if isinstance(o,dict):return {k:walk(v) for k,v in o.items()}
            if isinstance(o,list):return [walk(v) for v in o]
            return o
        out=walk(d)
        open(f[:-5]+'.png.json','w',encoding='utf-8').write(txt)          # legacy copy (original PNGs)
        s=json.dumps(out,separators=(',',':'),ensure_ascii=False)
        open(f,'w',encoding='utf-8').write(s)
        tot0+=len(txt);tot1+=len(s)
        if not quiet:print('webp_assets %-12s png %6d KB -> webp %6d KB (json %d -> %d KB)%s'%(name,n[0]//1024,n[1]//1024,len(txt)//1024,len(s)//1024,'  (kept %d as PNG)'%n[2] if n[2] else ''))
    if tot0 and not quiet:print('webp_assets total json %d KB -> %d KB'%(tot0//1024,tot1//1024))
if __name__=='__main__':main()
