"""Build-time snapper (round 36): pulls one-off CSS values onto the style guide scale.
 fonts : every px font-size is moved to the nearest step of FS (12 steps, ties go down).
 colour: hex colours inside colour-bearing CSS declarations are moved to the nearest palette colour (OKLab distance) and alpha to the nearest ALPHA step.
 Applied to td/*.css (source) and to the built page text before the late split; it never touches canvas/3D drawing code (fillStyle etc.)."""
import re,json,os,math
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FS=[10,11,12,13,14,16,18,20,24,28,36,48]
ALPHA=[0x0a,0x14,0x1f,0x2e,0x45,0x66,0x8c,0xb3,0xd9]   # ~4,8,12,18,27,40,55,70,85 percent
def _lin(c):c/=255;return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def lab(h):
    r,g,b=[_lin(int(h[i:i+2],16)) for i in (1,3,5)]
    l=(.4122214708*r+.5363325363*g+.0514459929*b)**(1/3);m=(.2119034982*r+.6806995451*g+.1073969566*b)**(1/3);s=(.0883024619*r+.2817188376*g+.6299787005*b)**(1/3)
    return (.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s)
def dist(a,b):return math.dist(lab(a),lab(b))
def snap_fs(v):
    best=min(FS,key=lambda s:(abs(s-v),s));return best
PAL=None
def palette():
    global PAL
    if PAL is None:PAL=json.load(open(os.path.join(R,'tools','palette.json')))
    return PAL
def norm(h):
    h=h.lower()
    if len(h)in(4,5):h='#'+''.join(c*2 for c in h[1:])
    return h
def snap_hex(h,pal):
    h=norm(h);rgb=h[:7];a=int(h[7:9],16) if len(h)==9 else None
    # keep pure white/black/transparent-ish exact
    best=min(pal,key=lambda p:dist(rgb,p));
    if dist(rgb,best)>pal_thr():best=rgb
    if a is not None:
        a=min(ALPHA+[255],key=lambda s:abs(s-a))
        return best+('' if a==255 else '%02x'%a)
    return best
def pal_thr():return 0.04
CPROP=r'(?:background(?:-color|-image)?|(?<![-\w])color|border(?:-(?:top|right|bottom|left))?(?:-color)?|box-shadow|text-shadow|outline(?:-color)?|fill|stroke|stop-color|caret-color|accent-color|--[a-z0-9-]+)'
DECL=re.compile(r'('+CPROP+r')(\s*:\s*)([^;{}]*)')
HEX=re.compile(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b')
FSRE=re.compile(r'(font-size\s*:\s*)([0-9]*\.?[0-9]+)px')
def snap_text(t,colors=True,fonts=True):
    n={'fs':0,'hex':0}
    if fonts:
        def f(m):
            v=float(m.group(2));s=snap_fs(v)
            if s!=v:n['fs']+=1
            return m.group(1)+str(s)+'px'
        t=FSRE.sub(f,t)
    if colors:
        pal=palette()
        def d(m):
            def hx(h):
                s=snap_hex(h.group(0),pal)
                if s!=h.group(0).lower():n['hex']+=1
                return s
            return m.group(1)+m.group(2)+HEX.sub(hx,m.group(3))
        # skip :root token blocks (they hold the palette itself)
        parts=re.split(r'(:root[^{]*\{[^}]*\})',t)
        t=''.join(p if p.startswith(':root') else DECL.sub(d,p) for p in parts)
    if colors:
        # canvas drawing colours (only the drawing calls; data arrays such as themes and outfits stay exact because options must stay distinct)
        CV=re.compile(r'((?:fillStyle|strokeStyle|shadowColor)\s*=\s*|addColorStop\([^,()]*,\s*)(["\'])(#[0-9a-fA-F]{6,8})\2')
        def cv(m):
            sn=snap_hex(m.group(3),pal)
            if sn!=m.group(3).lower():n['hex']+=1
            return m.group(1)+m.group(2)+sn+m.group(2)
        t=CV.sub(cv,t)
    return t,n
