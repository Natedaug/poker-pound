"""round 28 menudesk: load sequence of the menu for a RETURNING player, table first frame, desktop menu, menu geometry.
python3 t153_menudesk.py [base_url] [--quick] [--tag NAME]
 A. LOAD SEQUENCE (frames recorded by CDP screencast + a 50 ms DOM sampler + layout-shift observer). A returning signed-in player (Supabase session key present, profile row arrives after a 3.5 s round trip,
    local guest save Lv 3 left over exactly as in the creator's recording): from the first moment the menu is on screen it must NEVER show the new-guest state (Guest / Quick start / Sign in, Player nickname row,
    'Play your first hand' for a player with hands), the hero label must not change after the first paint, and layout shifts must stay under CLS 0.05. Two sub-cases: snapshot present (2nd visit: the name,
    level and chips are on the first painted frame) and no snapshot yet (1st visit after the update: a masked skeleton, never a wrong identity). A returning GUEST (no session) keeps the guest card, stable label.
 B. TABLE FIRST FRAME: tapping Random game / Quick Seat: the first frame that shows the table screen already has seats, names, stacks, controls in their zones.
 C. DESKTOP MENU: 1280/1440/1920 wide: fluid max width, two columns from 900, rail/top nav, nothing clipped under the bar, Pip never over content. 390 and 360 pixel-stable vs baseline.
 D. MENU + TABS geometry detector across the viewport matrix (Menu, Town, Compete, Collection, Profile).
Exit code 1 on any FAIL."""
import sys,os,json,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'tests'))
import mdlib,tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8471')
QUICK='--quick' in sys.argv
TAG=sys.argv[sys.argv.index('--tag')+1] if '--tag' in sys.argv else 'after'
OUT='/tmp/md/'+TAG;os.makedirs(OUT,exist_ok=True)
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x,flush=True)
    if not c:fails.append(n)
def analyse(S,ev,cls,label,identity=None,hands_ok=True,guest_ok=False):
    """S: sampler rows. returns list of problems from the first sample where the menu is displayed"""
    rows=[s for s in S if s.get('menu')=='flex']
    prob=[]
    if not rows:return ['menu never displayed']
    bad=[s for s in rows if (s['guest'] and not guest_ok)]
    if bad:prob.append('guest state visible at %d ms: acct=%r hero=%r nick=%s'%(bad[0]['t'],bad[0]['acct'],bad[0]['hero'],bad[0]['nick']))
    btn=[]
    for s in rows:
        if s['btn'] is not None and (not btn or btn[-1]!=s['btn']):btn.append(s['btn'])
    if len(btn)>1:prob.append('hero button label changed: %s'%btn)
    hero=[]
    for s in rows:
        if s['hero'] is not None and (not hero or hero[-1]!=s['hero']):hero.append(s['hero'])
    if len(hero)>1:prob.append('hero title changed: %s'%hero)
    if identity:
        first=next((s for s in rows if s['acct']),None)
        if first and identity not in first['acct']:prob.append('first painted identity %r lacks %r'%(first['acct'],identity))
    if cls>0.05:prob.append('CLS %.3f > 0.05 %s'%(cls,[e for e in ev if e[0]=='ls'][:8]))
    return prob
def run_load(rig,vw,vh,case,cpu=1,tag=''):
    """case: snap | first | guest"""
    prof=mdlib.PROFILE if case!='guest' else None
    sb=mdlib.fake_sb(prof,3500)
    seed=mdlib.seed_js(returning=(case!='guest'))
    pg=rig.page(vw,vh,sb=sb,seed=seed,cpu=cpu)
    url=BASE+'/index.html'
    if case=='snap':   # first visit writes the snapshot through the real code path
        pg.goto(url);pg.wait_for_function("!!localStorage.getItem('pp_snap')",timeout=30000);pg.wait_for_timeout(500)
        snap=json.loads(pg.evaluate("localStorage.getItem('pp_snap')"))
        pg.evaluate("window.__S=[]")
    fr=rig.film(pg,url,ms=9000 if cpu==1 else 14000,out=OUT+'/film_%s_%dx%d_%s'%(case,vw,vh,tag))
    S=pg.evaluate('window.__S');ev=pg.evaluate('window.__ev');cls=pg.evaluate('window.__cls')
    name='%s_%dx%d%s'%(case,vw,vh,tag)
    mdlib.strip(fr,OUT+'/strip_%s.png'%name,cols=8,cell_w=170,step_ms=500)
    ident={'snap':'Natedaug','first':None,'guest':None}[case]
    prob=analyse(S,ev,cls,name,identity=ident,guest_ok=(case=='guest'))
    if case=='first':
        rows=[s for s in S if s.get('menu')=='flex' and not s['guest']]
    ok('A load %s %dx%d cpu%dx: no guest flash, stable label, CLS %.3f'%(case,vw,vh,cpu,cls),not prob and not pg.errs,'; '.join(prob+pg.errs[:2]))
    pg.ctx.close()
    return cls
def run_table(rig,vw,vh,style,cpu=1):
    """B. returning player (signed in, fake realtime channel 350 ms) taps Random game (or Quick Seat): the first frame on which the menu is gone must already show the seats, names, pot and controls."""
    pg=rig.page(vw,vh,sb=mdlib.fake_sb(mdlib.PROFILE,500),seed=mdlib.seed_js(returning=True,style=style),cpu=cpu)
    pg.add_init_script(TBL_SAMPLER)
    pg.goto(BASE+'/index.html',wait_until='commit')
    pg.wait_for_function("getComputedStyle(document.getElementById('menu')).display==='flex'&&!document.documentElement.classList.contains('pp-pend')&&!!ACC&&PPL.done",timeout=90000)
    pg.wait_for_timeout(500)
    btn=pg.locator('#pfquick:visible, #hero button:visible').filter(has_text='Random').or_(pg.locator('#pfquick:visible')).or_(pg.locator('#hero button:visible').filter(has_text='Quick')).first
    bb=btn.bounding_box()
    pg.evaluate('window.__clicked=performance.now()');pg.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
    pg.wait_for_function("window.__T.some(v=>v.c&&v.menu==='none')",timeout=30000);pg.wait_for_timeout(600)
    T=pg.evaluate('window.__T');i=next(k for k,v in enumerate(T) if v['c'] and v['menu']=='none');f=T[i]
    ms=int(f['t']-pg.evaluate('window.__clicked'))
    good=f['seats']>=2 and f['names']==f['seats'] and f['ctl']>=1 and f['pot'].startswith('Pot') and f['hero']>=1
    ok('B table first frame %s %dx%d cpu%dx: seats %d, names %d, pot %r, controls %d, hero cards %d; tap to first table frame %d ms'%(style,vw,vh,cpu,f['seats'],f['names'],f['pot'],f['ctl'],f['hero'],ms),good and not pg.errs,'; '.join(pg.errs[:2]))
    pg.screenshot(path=OUT+'/table_%s_%dx%d.png'%(style,vw,vh))
    pg.ctx.close();return ms
TBL_SAMPLER=r"""window.__T=[];window.__vis=()=>{const q=s=>document.querySelector(s);const m=q('#menu');return {menu:m?getComputedStyle(m).display:'',seats:[...document.querySelectorAll('#seats .seat')].filter(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>4&&r.height>4&&cs.visibility!=='hidden'&&+cs.opacity>.05}).length,names:[...document.querySelectorAll('#seats .seat .nm')].filter(e=>e.getBoundingClientRect().width>2&&(e.textContent||'').trim()).length,hero:[...document.querySelectorAll('#s0 .cards .card')].filter(e=>e.getBoundingClientRect().width>2).length,ctl:['#fold','#call','#pre','#next'].filter(s=>{const e=q(s);return e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>5}).length,pot:(q('#pot')||{}).textContent||''}};const f=()=>{const v=__vis();v.c=window.__clicked?1:0;v.t=performance.now();__T.push(v);requestAnimationFrame(f)};f()"""

def run_menu_matrix(rig,vps):
    cells,sheet,smalls=mdlib.menu_matrix(rig,BASE,vps,OUT,log=lambda *a:None)
    total=0;bad=0
    for k,v in cells.items():
        if k.startswith('_'):continue
        total+=1;bad+=1 if v else 0;ok('D menu geometry %s'%k,not v,'; '.join(v[:3]))
    return sheet,total,bad,smalls
def mobile_baseline(rig,vps):
    """C. below 900 px nothing may change: same state, same pixels (new build vs the pp-v112 baseline served on :8472)."""
    for vw,vh in vps:
        ps=[]
        for base,tag in((BASE,'new'),('http://localhost:8472','old')):
            pg=rig.page(vw,vh,sb=None,seed=mdlib.seed_js(returning=False,style='full'),sampler=False)
            pg.goto(base+'/index.html');pg.wait_for_function("getComputedStyle(document.getElementById('menu')).display==='flex'&&PPL.done",timeout=60000)
            pg.add_style_tag(content='#toast,#pip,#pphb{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}');pg.wait_for_timeout(6500)
            # the pp-v112 build orders the cards below the Town button by whichever late chunk arrives first (Lilly or Next up, different on every load): compare down to the Town button
            clip=pg.evaluate("(()=>{const d=document.getElementById('d1town').getBoundingClientRect();return Math.min(innerHeight,Math.ceil(d.bottom))})()")
            p=OUT+'/mob_%s_%dx%d.png'%(tag,vw,vh);pg.screenshot(path=p,clip={'x':0,'y':0,'width':vw,'height':min(clip,vh-70)});ps.append(p);pg.ctx.close()
        d=tdlib.pixdiff(ps[0],ps[1])
        ok('C mobile pixel-stable %dx%d (%.3f%% pixels differ from pp-v112)'%(vw,vh,d*100),d<0.005)
rig=mdlib.Rig(BASE)
try:
    vps=[(390,780),(1280,800)] if QUICK else [(390,780),(360,640),(1280,800),(1920,1080)]
    for vw,vh in vps:
        for case in('snap','first','guest'):
            run_load(rig,vw,vh,case)
    run_load(rig,390,780,'snap',cpu=4,tag='_cpu4')
    for vw,vh in ([(390,780),(1280,800)] if QUICK else [(390,780),(360,640),(1280,800),(1920,1080)]):
        for style in('full','poker'):
            print("table",vw,vh,style,flush=True);run_table(rig,vw,vh,style)
    run_table(rig,1280,800,'full',cpu=4)
    ('--base' in sys.argv) and mobile_baseline(rig,[(390,780),(360,640)] if QUICK else [(390,780),(360,640),(320,568),(430,932)])
    VPS=[(390,844),(1024,768),(1440,900)] if QUICK else tdlib.VIEWPORTS
    sheet,total,bad,smalls=run_menu_matrix(rig,VPS)
    print('menu cells %d, with issues %d; buttons under 40 px (info): %s'%(total,bad,dict(sorted(smalls.items(),key=lambda x:-x[1])[:8])))
    cols=5
    tdlib.contact_sheet(sheet,os.path.join(HERE,'contact_%s_menu.png'%TAG),cols,cell_h=300)
finally:
    rig.close()
print('\n== FAILS: %d'%len(fails),fails)
sys.exit(1 if fails else 0)
