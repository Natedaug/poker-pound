"""tdlib: geometry + visual-regression harness for the poker table screen (round 27 `tabledesign`).
Used by t151_tabledesign.py. Playwright drives a real flat table (Poker only, software GL), puts it into a named STATE, and measures
every element group of the table screen. The OVERLAP DETECTOR fails on: any intersection between two groups (header parts, status line, each seat,
bet chips, pot, board, hero cards, activity line, action bar, slider, presets), any group outside the viewport, any group outside its parent
(seats/bets/pot/board inside the table), page scroll, text that is cut off (activity line, buttons), tap targets under 44 px, and any element
that must not be on the calm table (read chip, tells, helper bubble, mascots, tip coach, chips pill, toasts).
"""
import os,time,json,itertools
from playwright.sync_api import sync_playwright
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
SEEN="localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}))"
VIEWPORTS=[(320,568),(360,640),(375,812),(390,844),(430,932),(768,1024),(1024,768),(1280,720),(1440,900),(1920,1080),(812,375)]
CALM="*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}"

# Groups measured in the page. Each entry: name, selector, multi (one group per element), kind.
GEOM_JS=r"""(()=>{
const vis=e=>{let o=1;for(let n=e;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden')return false;o*=+cs.opacity}if(o<.05)return false;const r=e.getBoundingClientRect();return r.width>=1&&r.height>=1};
const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
const G=[];const add=(n,e,k,par)=>{if(e&&vis(e))G.push({n,k,r:box(e),par:par||''})};
const q=(s)=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
add('tbback',q('#tbback'),'hdr');add('tbtn',q('#tbtn'),'hdr');add('tbtown',q('#tbtown'),'hdr');add(q('header .ht .hb')?'chips':'title',q('header .ht .hb')||q('header .ht'),'hdr');add('ebtn',q('#ebtn'),'hdr');add('hbtn',q('#hbtn'),'hdr');add('chatb',q('#chatb'),'hdr');
add('sub',q('#sub'),'status');
qa('#seats .seat').forEach((s,i)=>{add('seat'+i,s,'seat','table');const inf=s.querySelector('.info'),cd=s.querySelector('.cards');inf&&vis(inf)&&G.push({n:'info'+i,k:'seatpart',r:box(inf),par:'seat'+i});cd&&vis(cd)&&cd.children.length&&G.push({n:'cards'+i,k:'seatpart',r:box(cd),par:'seat'+i});const sp=s.querySelector(':scope>.st>.pl'),hp=s.querySelector(':scope>.hs>.pl');sp&&vis(sp)&&G.push({n:'st'+i,k:'seatpart',r:box(sp),par:'seat'+i});hp&&vis(hp)&&G.push({n:'hs'+i,k:'seatpart',r:box(hp),par:'seat'+i})});
qa('#bets .bt:not(.fly)').forEach((b,i)=>add('bet'+i,b,'bet','table'));
add('pot',q('#pot .pp')||q('#pot'),'pot','table');
{const bn=q('#banner.show');if(bn&&vis(bn)){const ks=[...bn.children].filter(vis).map(box);if(ks.length)G.push({n:'banner',k:'pot',r:[Math.min(...ks.map(r=>r[0])),Math.min(...ks.map(r=>r[1])),Math.max(...ks.map(r=>r[2])),Math.max(...ks.map(r=>r[3]))],par:'table'})}}
{const sl=qa('#board .slot').filter(vis);if(sl.length){const rs=sl.map(box);G.push({n:'board',k:'board',r:[Math.min(...rs.map(r=>r[0])),Math.min(...rs.map(r=>r[1])),Math.max(...rs.map(r=>r[2])),Math.max(...rs.map(r=>r[3]))],par:'table'})}}
add('msg',q('#msg'),'activity');add('helper',q('#helper'),'activity');
['fold','call','raise'].forEach(i=>add(i,q('#'+i),'action'));add('sl',q('#sl'),'slider');qa('#ctl .q').forEach((b,i)=>add('q'+i,b,'preset'));
add('pre',q('#pre'),'action');add('next',q('#next'),'action');add('showb',q('#showb'),'action');add('drawb',q('#drawb'),'action');
const T=q('#table');let tb=null;if(T){const r=T.getBoundingClientRect();const kx=r.width/(T.offsetWidth||1),ky=r.height/(T.offsetHeight||1);tb=[r.left+T.clientLeft*kx,r.top+T.clientTop*ky,r.left+(T.clientLeft+T.clientWidth)*kx,r.top+(T.clientTop+T.clientHeight)*ky]}
// things that must NOT be visible on the calm table
const bad=[];['#tlread','.tltell','#pphb','#coach','.pipc','.pbud','#zbk','#ccchip','#toast.show','#duo','.mascot','#pip','#pop','.say','.bub','#live','#ccl','#tlov'].forEach(s=>qa(s).forEach(e=>{if(vis(e)&&!e.closest('#menu'))bad.push(s)}));
// text cut off
const cut=[];[['#msg',1],['#fold',0],['#call',0],['#raise',0],['#pre button',0],['#next',0],['#sub',0],['#ctl .q',0]].forEach(([s,v])=>qa(s).forEach(e=>{if(!vis(e))return;if(e.scrollHeight>e.clientHeight+1||(!v&&e.scrollWidth>e.clientWidth+1))cut.push(s+' '+e.scrollWidth+'x'+e.scrollHeight+' in '+e.clientWidth+'x'+e.clientHeight+' '+(e.textContent||'').slice(0,24))}));
const de=document.documentElement;
return {G,tb,vw:innerWidth,vh:innerHeight,bad,cut,scroll:Math.max(de.scrollHeight-innerHeight,document.body.scrollHeight-innerHeight,de.scrollWidth-innerWidth),dpr:devicePixelRatio,
 sheet:qa('.pfov,.ov.on,#welcome.on,#gt').filter(vis).map(e=>e.id||e.className)}})()"""

def inter(a,b,tol=1.0):
    w=min(a[2],b[2])-max(a[0],b[0]);h=min(a[3],b[3])-max(a[1],b[1])
    return w>tol and h>tol,(max(w,0)*max(h,0))

def analyse(m,allow=()):
    """returns list of issue strings for a measurement"""
    iss=[];G=m['G'];vw,vh=m['vw'],m['vh'];tb=m['tb']
    for g in G:
        r=g['r']
        if r[0]<-0.5 or r[1]<-0.5 or r[2]>vw+0.5 or r[3]>vh+0.5:iss.append('OUTSIDE viewport: %s %s'%(g['n'],[round(x) for x in r]))
        if g['par']=='table' and tb and (r[0]<tb[0]-0.5 or r[1]<tb[1]-0.5 or r[2]>tb[2]+0.5 or r[3]>tb[3]+0.5):iss.append('OUTSIDE table: %s %s table %s'%(g['n'],[round(x) for x in r],[round(x) for x in tb]))
    top=[g for g in G if g['k'] not in('seatpart',)]
    for a,b in itertools.combinations(top,2):
        if (a['n'],b['n']) in allow or (b['n'],a['n']) in allow:continue
        hit,ar=inter(a['r'],b['r'])
        if hit:iss.append('OVERLAP %s x %s (%d px2)'%(a['n'],b['n'],ar))
    # seat parts must not collide with other seats' parts or other groups (cards of seat i vs board etc. are covered by seat boxes) ; info vs cards of the same seat is fine
    # r29: the status pill and the hand-strength pill have their own rows: they never touch the info plate, each other, or the seat's cards
    SP=[g for g in G if g['k']=='seatpart']
    def part(i,k):return next((g for g in SP if g['n']==k+str(i)),None)
    for g in SP:
        if g['n'][:2] not in('st','hs'):continue
        i=g['n'][2:]
        for o in ('info','cards','st','hs'):
            if o==g['n'][:2]:continue
            q=part(i,o)
            if q and inter(g['r'],q['r'])[0]:iss.append('PILL OVERLAP %s x %s'%(g['n'],q['n']))
    for b in m['bad']:iss.append('FORBIDDEN visible: '+b)
    for c in m['cut']:iss.append('CUT OFF: '+c)
    if m['scroll']>1:iss.append('PAGE SCROLLS by %d px'%m['scroll'])
    for g in G:
        if g['k'] in('action','preset') or g['n'] in('tbtn','hbtn','ebtn','chatb','tbtown'):
            w=g['r'][2]-g['r'][0];h=g['r'][3]-g['r'][1]
            if min(w,h)<43.5:iss.append('TAP TARGET %s %dx%d < 44'%(g['n'],w,h))
    return iss

class Rig:
    def __init__(self,base,headless=True):
        self.base=base;self.p=sync_playwright().start();self.b=self.p.chromium.launch(args=ARGS)
        self.errs=[]
    def close(self):
        try:self.b.close();self.p.stop()
        except Exception:pass
    def page(self,vw,vh,dpr=2,mode='poker',gl=0,cpu=1):
        dpr=1 if vw>=1000 else dpr
        c=self.b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=dpr,has_touch=vw<800,is_mobile=vw<800)
        c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort());c.route('**unpkg.com**',lambda r:r.abort())
        pg=c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]))
        pg.add_init_script("try{localStorage.setItem('pp_style','%s');localStorage.setItem('pp_gl3','%d');%s}catch(e){}"%(mode,gl,SEEN))
        pg.ctx=c
        if os.environ.get('TD_LEAN')!='1':
            _g=pg.goto
            def _goto(url,**kw):
                r=_g(url,**kw)
                try:pg.wait_for_function("window.PPL&&(PPL.all||(PPL.done&&(PPL.world(),false)))",timeout=60000)
                except Exception:pass
                return r
            pg.goto=_goto
        return pg
    def table(self,pg,seats=6,game='holdem',full=False):
        pg.goto(self.base+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&typeof createTable==='function'",timeout=60000);pg.wait_for_timeout(600)
        pg.evaluate("document.querySelectorAll('.pfov,#welcome').forEach(o=>o.classList.remove('on'))")
        pg.evaluate("""async([g,n])=>{await createTable(g,n,0);if(MP&&MP.isHost){for(let i=0;i<n-1;i++)MP.q.push({k:'bot'});setTimeout(()=>{try{if(MP&&MP.idle&&over)newHand()}catch(e){}},200)}}""",[game,seats])
        pg.wait_for_function("typeof MP!=='undefined'&&MP&&!MP.idle&&P.filter(p=>!p.empty).length>=%d&&P[ME].hand&&P[ME].hand.length"%seats,timeout=30000)
        pg.add_style_tag(content=CALM)
    def goto(self,pg,state,tries=40):
        """advance real hands until `state` (preflop|flop|turn|river|showdown|allin); the game waits on my turn so the state is stable."""
        pg.evaluate("if(window.__nh)nextHand=window.__nh;SPD=.04")
        for _ in range(tries*60):
            ok=pg.evaluate("""(st)=>{
              if(typeof over==='undefined')return false;
              if(st==='showdown'){if(over&&WIN&&board.length>=5&&P.filter(p=>!p.fold&&!p.empty).length>1)return true}
              else if(!over&&cur===ME&&P[ME].hand.length){if(st==='preflop'&&board.length===0&&phase===0)return true;if(st==='flop'&&board.length===3)return true;if(st==='turn'&&board.length===4)return true;if(st==='river'&&board.length===5)return true;if(st==='allin'&&board.length>=0)return 'allin'}
              if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click();else if(MP&&MP.isHost&&!MP.pick){try{nextHand()}catch(x){}}}
              else if(cur===ME){const c=document.getElementById('call');c&&!c.disabled&&c.click()}
              return false}""",state)
            if ok=='allin':
                pg.evaluate("""(()=>{const sl=document.getElementById('sl');sl.value=sl.max;upd();document.getElementById('raise').click()})()""");pg.wait_for_timeout(150)
                break
            if ok:
                if state=='showdown':pg.evaluate("window.__nh=window.__nh||nextHand;nextHand=function(){}")
                break
            pg.wait_for_timeout(40)
        else:
            raise RuntimeError('state not reached: '+state)
        pg.evaluate("SPD=1");pg.wait_for_timeout(350)
    def mutate(self,pg,kind):
        """edge states on top of the current hand; render() redraws from state"""
        js={'longnames':"P.forEach((p,i)=>{if(!p.empty)p.n=i===ME?'Maximilian Longname':['Bartholomew-Jones','Wolfgang Amadeus','Guinevere Pendragon','Archibald Fotheringham','Penelope Wigglesworth','Maximilian Goldstein','Anastasia Romanova','Ferdinand Magellan'][i%8]});render()",
            'bigstacks':"P.forEach((p,i)=>{if(!p.empty)p.chips=[123456,987654,456789,234567,876543,765432,654321,543210,432109][i%9]});render()",
            'bigbets':"P.forEach((p,i)=>{if(!p.empty&&i!==ME)p.bet=[123456,98765,45678,23456,87654,76543,65432,54321,43210][i%9]});P[ME].bet=P[ME].bet||0;render()",
            'folded':"P.forEach((p,i)=>{if(!p.empty&&i!==ME&&i%2===1){p.fold=true;p.bet=0}});render()",
            'allbets':"P.forEach((p,i)=>{if(!p.empty)p.bet=[480,1200,360,5000,240,9900,60,2400,720][i%9]});render()"}[kind]
        pg.evaluate(js);pg.wait_for_timeout(250)
    def measure(self,pg):
        pg.wait_for_timeout(120)
        return pg.evaluate(GEOM_JS)

def contact_sheet(items,path,cols,cell_h=230,pad=6,label_h=16):
    """items: [(label,png_path)] ; builds a grid"""
    from PIL import Image,ImageDraw
    ims=[]
    for lab,pth in items:
        try:im=Image.open(pth).convert('RGB')
        except Exception:im=Image.new('RGB',(200,300),(60,0,0))
        s=cell_h/im.height;im=im.resize((max(1,int(im.width*s)),cell_h),Image.LANCZOS);ims.append((lab,im))
    rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
    colw=[max((r[c][1].width for r in rows if c<len(r)),default=0) for c in range(cols)]
    W=sum(colw)+pad*(cols+1);H=len(rows)*(cell_h+label_h+pad)+pad
    sh=Image.new('RGB',(W,H),(16,20,24));d=ImageDraw.Draw(sh)
    y=pad
    for r in rows:
        x=pad
        for c,(lab,im) in enumerate(r):
            d.text((x,y),lab,fill=(235,225,190));sh.paste(im,(x,y+label_h));x+=colw[c]+pad
        y+=cell_h+label_h+pad
    sh.save(path);return path

def pixdiff(a,b,thr=24):
    """fraction of pixels differing by > thr (any channel); size mismatch = 1.0"""
    from PIL import Image,ImageChops
    A=Image.open(a).convert('RGB');B=Image.open(b).convert('RGB')
    if A.size!=B.size:return 1.0
    d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>thr else 0)
    return sum(1 for v in d.getdata() if v)/(A.width*A.height)


# ---- round 28 (menudesk): MENU + main tabs geometry (Menu, Town, Compete, Collection, Profile); used by t151_tabledesign.py and t153_menudesk.py ----
MENU_GEOM=r"""(()=>{
const vis=e=>{if(!e)return false;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return false;const r=e.getBoundingClientRect();return r.width>=1&&r.height>=1};
const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
const nm=e=>(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/)[0]:'')||e.tagName;
const mb=document.querySelector('#menu .mbox'),bar=document.getElementById('tabbar');
const kids=mb?[...mb.children].filter(vis).map(e=>({n:nm(e),r:box(e)})):[];
const act=(()=>{for(const id of ['shoppanel','progpanel','lbpanel']){const p=document.getElementById(id);if(vis(p))return id}return null})();
const pb=act?document.querySelector('#'+act+' .pbox'):null;
const hb=document.getElementById('pphb');
const de=document.documentElement;
const cut=[];(act?[...document.querySelectorAll('#'+act+' button')]:[...document.querySelectorAll('#menu .mbox button')]).filter(vis).forEach(b=>{if(b.scrollWidth>b.clientWidth+2&&getComputedStyle(b).overflow!=='visible')cut.push(nm(b)+' '+b.scrollWidth+'>'+b.clientWidth)});
const small=[...document.querySelectorAll(act?'#'+act+' button':'#menu .mbox button')].filter(vis).filter(b=>{const r=b.getBoundingClientRect();return Math.min(r.width,r.height)<40}).map(nm);
return {vw:innerWidth,vh:innerHeight,kids,bar:vis(bar)?box(bar):null,barDir:bar?getComputedStyle(bar).flexDirection:'',mbox:mb&&vis(mb)?box(mb):null,mboxScroll:mb?[mb.scrollTop,mb.scrollHeight,mb.clientHeight]:null,act,pbox:pb&&vis(pb)?box(pb):null,pbVis:act?box(document.getElementById(act)):null,
 hb:vis(hb)?box(hb):null,hscroll:Math.max(de.scrollWidth-innerWidth,document.body.scrollWidth-innerWidth),cut,small}})()"""
def inter_m(a,b,tol=1.0):
    w=min(a[2],b[2])-max(a[0],b[0]);h=min(a[3],b[3])-max(a[1],b[1]);return w>tol and h>tol
def menu_issues(m,tab):
    iss=[];vw,vh=m['vw'],m['vh'];bar=m['bar'];rail=bool(bar and bar[2]-bar[0]<200 and m['barDir']=='column')
    if m['hscroll']>1:iss.append('PAGE SCROLLS sideways by %d px'%m['hscroll'])
    if m['act']:
        pb=m['pbox']
        if not pb:iss.append('panel %s has no visible box'%m['act'])
        else:
            if pb[0]<-0.5 or pb[2]>vw+0.5:iss.append('panel box outside viewport horizontally %s'%[round(x) for x in pb])
            if rail and bar and pb[0]<bar[2]-0.5:iss.append('panel box under the rail: %d < %d'%(pb[0],bar[2]))
    else:
        K=m['kids']
        for k in K:
            r=k['r']
            if r[0]<-0.5 or r[2]>vw+0.5:iss.append('OUTSIDE viewport: %s %s'%(k['n'],[round(x) for x in r]))
            if rail and bar and r[0]<bar[2]-0.5:iss.append('card under the rail: %s'%k['n'])
        for i in range(len(K)):
            for j in range(i+1,len(K)):
                if inter_m(K[i]['r'],K[j]['r']):iss.append('OVERLAP %s x %s'%(K[i]['n'],K[j]['n']))
        # scrolled to the bottom: the last card is clear of a bottom bar
        if K and bar and not rail and m.get('bottom'):
            last=max(m['bottom'],key=lambda k:k['r'][3]);
            if last['r'][3]>bar[1]+1:iss.append('last card %s is clipped by the bottom bar (%d > %d)'%(last['n'],last['r'][3],bar[1]))
        if m['hb'] and vw>=900:   # phones keep the draggable helper exactly as it was (mobile layout is pixel-stable by decision); on desktop it lives in the right margin
            for k in K:
                if inter_m(m['hb'],k['r'],2):iss.append('helper bubble overlaps %s'%k['n'])
    if vw>=900 and not m['act'] and m['mbox']:
        w=m['mbox'][2]-m['mbox'][0]
        if w<min(900,vw-260):iss.append('desktop menu is a narrow column: %d px wide in a %d px window'%(w,vw))
        if tab=='play' and len({round(k['r'][0]) for k in m['kids'] if k['r'][2]-k['r'][0]<w*0.7})<2:iss.append('no two-column layout on desktop')
    if vw>=900 and m['act'] and m['pbox'] and (m['pbox'][2]-m['pbox'][0])<min(700,vw-260):iss.append('desktop panel is a narrow column: %d px'%(m['pbox'][2]-m['pbox'][0]))
    for c in m['cut']:iss.append('CUT OFF button: '+c)
    return iss


# ---- round 29 (tableexit): Settings sheet geometry + overlap detector ----
SET_JS=r"""(()=>{
const P=document.getElementById('tpanel'),B=document.getElementById('tpbody');
const vis=e=>{for(let n=e;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden')return false}const r=e.getBoundingClientRect();return r.width>=1&&r.height>=1};
const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
const pr=P&&vis(P)?box(P):null;const br=B&&vis(B)?box(B):null;
const nm=e=>(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/)[0]:'')||e.tagName;
const rows=[...document.querySelectorAll('#tpanel .srow,#tpanel .sgh,#tpanel #tinfo,#tpanel #hostbtns,#tpanel #roster,#tpanel #verline,#tpanel #instnote')].filter(vis).map(e=>({n:nm(e)+' '+(e.textContent||'').trim().slice(0,22),r:box(e),h:e.getBoundingClientRect().height,sh:e.scrollHeight,ch:e.clientHeight,row:e.classList.contains('srow')}));
const parts=[];document.querySelectorAll('#tpanel .srow').forEach(r=>{if(!vis(r))return;const kids=[...r.children].filter(vis);kids.forEach(k=>parts.push({n:nm(r)+'>'+nm(k),r:box(k),p:nm(r),pr:box(r),tw:k.scrollWidth,cw:k.clientWidth,tag:k.tagName}))});
// layering: the element on top at the centre of every visible row must be inside that row (nothing drawn over it)
const layer=[];if(br)document.querySelectorAll('#tpanel .srow').forEach(r=>{if(!vis(r))return;const b=box(r);const cy=(Math.max(b[1],br[1])+Math.min(b[3],br[3]))/2,cx=(b[0]+b[2])/2;if(Math.min(b[3],br[3])-Math.max(b[1],br[1])<20)return;const t=document.elementFromPoint(cx,cy);if(!t||!(r===t||r.contains(t)))layer.push(nm(r)+' covered by '+(t?nm(t):'nothing'))});
const de=document.documentElement;const hdrs=[...document.querySelectorAll('#tpanel .sgh')].filter(vis).map(e=>e.textContent.trim());
const small=[...document.querySelectorAll('#tpanel button,#tpanel a.srow')].filter(vis).filter(b=>{const r=box(b);return Math.min(r[2]-r[0],r[3]-r[1])<43.5}).map(nm);
return {vw:innerWidth,vh:innerHeight,pr,br,rows,parts,layer,hdrs,small,scrollable:B?[B.scrollTop,B.scrollHeight,B.clientHeight]:null,pscroll:P?[P.scrollHeight,P.clientHeight]:null,page:Math.max(de.scrollHeight-innerHeight,document.body.scrollHeight-innerHeight,de.scrollWidth-innerWidth),
 open:[...document.querySelectorAll('#tpanel .sg.fold')].map(s=>s.classList.contains('open')),tback:(()=>{const b=document.getElementById('tbback');return b&&vis(b)?box(b):null})()}})()"""
def settings_issues(m):
    iss=[];vw,vh=m['vw'],m['vh'];pr=m['pr'];br=m['br']
    if not pr:return ['settings sheet not visible']
    if pr[0]<-0.5 or pr[2]>vw+0.5 or pr[1]<-0.5 or pr[3]>vh+0.5:iss.append('SHEET outside viewport %s'%[round(x) for x in pr])
    if m['page']>1:iss.append('PAGE SCROLLS by %d'%m['page'])
    if m['pscroll'] and m['pscroll'][0]>m['pscroll'][1]+1:iss.append('sheet itself scrolls (scroll must live in #tpbody) %s'%m['pscroll'])
    R=m['rows']
    for r in R:
        if r['row'] and r['h']<55.5:iss.append('ROW under 56 px: %s %.0f'%(r['n'],r['h']))
        if r['r'][0]<pr[0]-0.5 or r['r'][2]>pr[2]+0.5:iss.append('ROW outside sheet horizontally: %s'%r['n'])
        if r['sh']>r['ch']+1 and r['row']:iss.append('ROW content overflows: %s %d>%d'%(r['n'],r['sh'],r['ch']))
    # rows are stacked: no two rows intersect (only the clipped, visible part of the scroll area counts)
    vr=[r for r in R if br and min(r['r'][3],br[3])-max(r['r'][1],br[1])>1]
    for i in range(len(vr)):
        for j in range(i+1,len(vr)):
            a,b=vr[i]['r'],vr[j]['r']
            if min(a[2],b[2])-max(a[0],b[0])>1 and min(a[3],b[3])-max(a[1],b[1])>1:iss.append('ROWS OVERLAP %s x %s'%(vr[i]['n'],vr[j]['n']))
    # label vs control inside a row never collide and stay inside the row with 16 px padding
    by={}
    for p in m['parts']:by.setdefault(p['p'],[]).append(p)
    for k,ps in by.items():
        for i in range(len(ps)):
            a=ps[i]
            if a['r'][0]<a['pr'][0]+15.5 or a['r'][2]>a['pr'][2]-15.5:iss.append('PADDING under 16 px in %s (%s)'%(k,a['n'].split('>')[1]))
            for j in range(i+1,len(ps)):
                b=ps[j];
                if min(a['r'][2],b['r'][2])-max(a['r'][0],b['r'][0])>1 and min(a['r'][3],b['r'][3])-max(a['r'][1],b['r'][1])>1:iss.append('LABEL x CONTROL overlap %s | %s'%(a['n'],b['n']))
    for l in m['layer']:iss.append('LAYER '+l)
    for s in m['small']:iss.append('TAP TARGET under 44: '+s)
    return iss
