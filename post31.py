import re
p='/home/claude/work/pkg/index.html';s=open(p).read()
def a(m):
    al=m.group(1);pct=round(int(al,16)/255*100) if al else 100
    return 'color-mix(in srgb,var(--bg) %d%%,transparent)'%pct if pct<100 else 'var(--bg)'
def b(m):
    base='color-mix(in srgb,var(--bg) 82%,#000)'
    if not m.group(1):return base
    return 'color-mix(in srgb,%s %d%%,transparent)'%(base,round(int(m.group(1),16)/255*100))
s=s.replace('--bg:#0A1F1A','--bg:@@BG@@')
s=re.sub(r'#0[aA]1[fF]1[aA]([0-9a-fA-F]{2})?(?![0-9a-fA-F])',a,s)
s=re.sub(r'#0[bB]1[aA]16([0-9a-fA-F]{2})?(?![0-9a-fA-F])',b,s)
s=s.replace('<meta name="theme-color" content="var(--bg)">','<meta name="theme-color" content="#0A1F1A">')
s=s.replace("m.content=t?t.bg:'var(--bg)'","m.content=t?t.bg:'#0A1F1A'")
s=s.replace('--bg:@@BG@@','--bg:#0A1F1A')
open(p,'w').write(s)
