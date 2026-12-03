"""td_realhand: the mandatory real-hand check. Software GL on, real hands played (not state fixtures), film strip of the table every ~150 ms for the first
street changes, GL3.deals counted, hole-card node replacements counted, overlap detector run at every street.
python3 tests/td_realhand.py [base_url] [out_dir]   -> writes film_<config>.png contact strips into out_dir (default /tmp/td/film) and prints counts.
Configs: poker flat, poker 3D (pp_gl3=1), full flat, full 3D."""
import sys,os,time,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tdlib
from PIL import Image
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8461')
OUT=next((a for a in sys.argv[1:] if a.startswith('/')),'/tmp/td/film');os.makedirs(OUT,exist_ok=True)
CONF=[('poker_flat','poker',0),('poker_3d','poker',1),('full_flat','full',0),('full_3d','full',1)]
only=[a for a in sys.argv[1:] if a.startswith('--only=')]
if only:CONF=[c for c in CONF if c[0] in only[0][7:].split(',')]
r=tdlib.Rig(BASE);fails=[]
for name,mode,gl in CONF:
    pg=r.page(390,844,mode=mode,gl=gl)
    try:
        if mode=='full':
            pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&typeof createTable==='function'",timeout=90000)
        r.table(pg,6)
        pg.evaluate("document.querySelectorAll('style').forEach(s=>{if(s.textContent.startsWith('*,*::before,*::after{animation:none'))s.remove()})")
        pg.evaluate("window.__nodes={};new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('card')&&n.closest('#s0')){const k=G+':'+[...n.parentNode.children].indexOf(n);window.__nodes[k]=(window.__nodes[k]||0)+1}}).observe(document.getElementById('s0'),{subtree:true,childList:true})")
        d0=pg.evaluate("window.GL3?GL3.deals|0:0");h0=pg.evaluate("PROG.hands");frames=[];issues=[];t0=time.time();last=-1;pg.evaluate("SPD=.6")
        while time.time()-t0<60 and pg.evaluate("PROG.hands")-h0<2:
            st=pg.evaluate("[G,board.length,over?1:0]")
            if st[0]!=last or len(frames)<6:
                pass
            pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&!c.disabled&&c.click()}})()""")
            if len(frames)<24:
                p=os.path.join(OUT,'f_%s_%02d.png'%(name,len(frames)));pg.screenshot(path=p);frames.append((p,st))
                m=r.measure(pg);iss=tdlib.analyse(m)
                if iss:issues.append((st,iss[:3]))
            else:pg.wait_for_timeout(100)
        d1=pg.evaluate("window.GL3?GL3.deals|0:0");nodes=pg.evaluate("window.__nodes");dup={k:v for k,v in nodes.items() if v>1}
        hands=pg.evaluate("PROG.hands")-h0
        print('%-11s hands %d  GL3.deals +%d  frames %d  hole-card nodes replaced twice: %s  geometry issues: %s  gl3 body class: %s  errs %s'%(name,hands,d1-d0,len(frames),dup or 'none',issues[:2] or 'none',pg.evaluate("document.body.classList.contains('gl3')"),pg.errs[:2]))
        if dup or pg.errs:fails.append(name)
        # film strip: 12 frames, table crop only
        ims=[Image.open(p).convert('RGB') for p,_ in frames[:12]]
        if ims:
            w,h=ims[0].size;s=0.33;tw,th=int(w*s),int(h*s);sh=Image.new('RGB',(tw*6,th*2),(10,14,12))
            for i,im in enumerate(ims):sh.paste(im.resize((tw,th)),((i%6)*tw,(i//6)*th))
            sh.save(os.path.join(OUT,'film_%s.png'%name))
    finally:
        pg.ctx.close()
r.close()
print('FAILS',fails) if fails else print('real-hand check done')
