#!/usr/bin/env python3
"""Style audit (round 35). Counts how far the shipped CSS/JS drifts from STYLE_GUIDE.md and ratchets: numbers may go down, never up.
  python3 tools/style_audit.py            report
  python3 tools/style_audit.py --check    exit 1 when a metric is above style_baseline.json (+1% slack)
  python3 tools/style_audit.py --save     write the current numbers as the new baseline (do this after a cleanup, never to hide a regression)
  python3 tools/style_audit.py --top      list the most repeated rule bodies (the best places to merge)"""
import re,glob,json,os,sys,collections
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.join(R,'pkg')
def rd(f):return open(f,encoding='utf-8').read()
src=[rd(os.path.join(P,'index.html')),rd(os.path.join(P,'app.js')),rd(os.path.join(P,'td.css'))]+[rd(f) for f in sorted(glob.glob(os.path.join(P,'late','*.js')))]
txt='\n'.join(src)
SCALE_FS={10,11,12,13,14,16,18,20,24,28,36,48};SCALE_R={0,4,6,12,16,22,50,999}
# drop :root blocks (tokens are allowed to hold literals)
body=re.sub(r':root[^{]*\{[^}]*\}','',txt)
hexes=re.findall(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b',body)
fs=[float(x) for x in re.findall(r'font-size:\s*([0-9.]+)px',body)]
rr=[float(x) for x in re.findall(r'border-radius:\s*([0-9.]+)px',body)]
zi=set(re.findall(r'z-index:\s*(-?\d+)',body))
rules=re.findall(r'\{([^{}]{40,400})\}',re.sub(r'/\*.*?\*/','',txt,flags=re.S))
cnt=collections.Counter(r.strip() for r in rules if ':' in r and '=>' not in r and 'function' not in r and 'return' not in r)
dups=sum(n-1 for b,n in cnt.items() if n>=3)
M={'hex_literals':len(hexes),'hex_distinct':len(set(h.lower() for h in hexes)),'font_sizes_off_scale':sum(1 for x in fs if x not in SCALE_FS),'font_sizes_distinct':len(set(fs)),
   'radii_off_scale':sum(1 for x in rr if x not in SCALE_R),'radii_distinct':len(set(rr)),'z_index_distinct':len(zi),'token_uses':len(re.findall(r'var\(--',body)),
   'duplicate_rule_bodies':dups,'js_style_writes':len(re.findall(r'\.style\.',body)),'inline_style_attrs':len(re.findall(r'style="',body))}
BAD_UP=[k for k in M if k!='token_uses']
BF=os.path.join(R,'style_baseline.json')
if '--top' in sys.argv:
    for b,n in cnt.most_common(25):
        if n>=3:print(n,'x',b[:130])
    sys.exit(0)
print('style audit')
base=json.load(open(BF)) if os.path.exists(BF) else {}
bad=0
for k,v in M.items():
    b=base.get(k);flag=''
    if b is not None:
        up=(v>b*1.01+0.5) if k in BAD_UP else (v<b*0.99-0.5)
        flag='  <-- WORSE than baseline %s'%b if up else ('  (baseline %s)'%b)
        bad+=up
    print('  %-24s %6d%s'%(k,v,flag))
if '--save' in sys.argv:json.dump(M,open(BF,'w'),indent=1);print('baseline saved')
if '--check' in sys.argv and bad:print('FAIL: %d metric(s) got worse. Use tokens/pp- classes (STYLE_GUIDE.md) or run --top to find what to merge.'%bad);sys.exit(1)
