"""Round 16 (prompts): the unified interaction prompt stack (ui/prompts.js). Usage: python3 t141_prompts.py [port]"""
import sys,json,os
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]) if len(sys.argv)>1 else 8351
HERE=os.path.dirname(os.path.abspath(__file__));fails=[]
def ck(n,c,x=''):
    print(('PASS ' if c else 'FAIL ')+n,x if (not c or x) else '')
    if not c:fails.append(n)
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def load(b,sc,w=390,h=760):
    pg=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True).new_page()
    pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]))
    pg.add_init_script("localStorage.setItem('pp3d_chipexp','1');localStorage.setItem('pp3d_lilly_intro','1')")
    pg.goto(f'http://localhost:{PORT}/lab3d/town3.html?s={sc}&n=0&embed=1&q=1');pg.wait_for_function('window.__t3ok',timeout=90000);pg.wait_for_timeout(2500)
    pg.evaluate("window.__sent=[];window.addEventListener('message',e=>{if(e.data&&e.data.pp3d)window.__sent.push(e.data.t+':'+(e.data.n||e.data.id||''))})")
    return pg
ST="JSON.stringify(window.__T3.PM.state())"
def st(pg,pred=None,tries=16):
    """poll the prompt state until pred(state) holds (swiftshader is slow under load); returns the last state either way"""
    for _ in range(tries):
        s=json.loads(pg.evaluate(ST))
        if pred is None:
            if s['primary'] or s['hidden']:return s
        elif pred(s):return s
        pg.wait_for_timeout(500)
    return s
def place(pg,x,z):
    pg.evaluate("([x,z])=>{const T=window.__T3;T.P.x=x;T.P.z=z;T.P.tx=null;T.P.wp=null;T.rig.snap(x,z)}",[x,z]);pg.wait_for_timeout(500)
def labels(s):return ([s['primary']['label']] if s['primary'] else [])+[c['label'] for c in s['chips']]
RECT="""(ids)=>{const o={};for(const id of ids){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;o[id]=[r.left,r.top,r.right,r.bottom]}return o}"""
HUD=['rb','jb','rc','hb','mm','qc-wrap','pd','wkchip','vb','shb','sq','tour','disc','rk','cmp','bbst','bsty','gdc','toast']
def overlap(a,b):return a[0]<b[2]-1 and b[0]<a[2]-1 and a[1]<b[3]-1 and b[1]<a[3]-1
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ---------- 1. the creator's repro: mini golf + a passer-by ----------
    pg=load(b,'town')
    gp=pg.evaluate("(()=>{const q=window.__T3.D.poi.find(q=>q.id==='minigolf');return [q.x+q.w/2,q.y+q.h+.6]})()")
    pg.evaluate("([x,z])=>{const n=window.__T3.npcs[0];n.x=n.hx=x+1.1;n.y=n.hz=z+.2;n.tx=null;n.w=1e9}",gp)
    place(pg,gp[0],gp[1]);s=st(pg,lambda s:(s['primary'] or {}).get('label')=='\u26f3 Play mini golf')
    ck('golf: primary says Play mini golf',s['primary'] and s['primary']['label']=='⛳ Play mini golf',s)
    ck('golf: the passer-by is offered as a chip',any('Chat with' in c['label'] for c in s['chips']),s)
    pg.click('#pc1');pg.wait_for_timeout(300)
    ck('golf: tapping the chip chats (npc message sent)',any(m.startswith('npc:') for m in pg.evaluate('window.__sent')),pg.evaluate('window.__sent'))
    pg.evaluate("window.postMessage({pp3d:1,t:'pause'},'*')");pg.wait_for_timeout(400)
    ck('chat open: prompts hidden',st(pg,lambda s:s['hidden'])['hidden'] and not pg.evaluate("document.getElementById('eb').classList.contains('on')"))
    pg.evaluate("window.postMessage({pp3d:1,t:'resume'},'*')");pg.wait_for_timeout(400)
    ck('chat closed: Play prompt back at once',(st(pg,lambda s:(s['primary'] or {}).get('label')=='\u26f3 Play mini golf')['primary'] or {}).get('label')=='⛳ Play mini golf',st(pg))
    place(pg,gp[0]+6,gp[1]+2);ck('walked away: no golf prompt',not any('mini golf' in l for l in labels(st(pg,lambda s:not any('mini golf' in l for l in labels(s))))),st(pg))
    place(pg,gp[0],gp[1]);ck('returned: Play mini golf offered again',(st(pg,lambda s:(s['primary'] or {}).get('label')=='\u26f3 Play mini golf')['primary'] or {}).get('label')=='⛳ Play mini golf',st(pg))
    pg.click('#eb');pg.wait_for_timeout(700)
    ck('tapping Play opens golf',pg.evaluate("document.getElementById('golf').classList.contains('on')"))
    ck('golf open: prompts hidden',st(pg,lambda s:s['hidden'])['hidden'])
    pg.evaluate("document.getElementById('gx').click()");pg.wait_for_timeout(700)
    ck('golf closed: Play prompt returns without moving',(st(pg,lambda s:(s['primary'] or {}).get('label')=='\u26f3 Play mini golf')['primary'] or {}).get('label')=='⛳ Play mini golf',st(pg))
    # ---------- 2. hysteresis: two rivals at near-equal scores must not flicker ----------
    place(pg,22,31)
    r=pg.evaluate("""()=>{const T=window.__T3,PM=T.PM;window.__hy={a:1.0,b:1.0};
      PM.register('hyA',()=>window.__hy?{id:'hyA',d:window.__hy.a,label:'A',pri:5}:null);PM.register('hyB',()=>window.__hy?{id:'hyB',d:window.__hy.b,label:'B',pri:5}:null);
      let t=performance.now(),prev=null,sw=0,seq=[];
      for(let i=0;i<60;i++){t+=16.7;window.__hy.a=1.0+.25*Math.sin(i*.9);window.__hy.b=1.0+.25*Math.cos(i*1.3);PM.update(t);const s=PM.state(),id=s.primary&&s.primary.label;seq.push(id);if(prev&&id!==prev)sw++;prev=id}
      // a clearly closer rival does take over (after the dwell)
      window.__hy.a=3;window.__hy.b=.2;for(let i=0;i<40;i++){t+=16.7;PM.update(t)}const f=PM.state().primary&&PM.state().primary.label;
      window.__hy=null;return {sw,f,first:seq.slice(0,12).join('')}}""")
    ck('hysteresis: <=1 primary switch over 60 frames of noisy near-ties',r['sw']<=1,r)
    ck('hysteresis: a clearly closer rival takes focus',r['f']=='B',r)
    ck('no page errors (golf)',not pg.errs,pg.errs);pg.close()
    # ---------- 3. two animals + a door at once, two phone sizes ----------
    for (w,h) in [(390,760),(360,640)]:
        pg=load(b,'bay',w,h)
        door=pg.evaluate("(()=>{const q=window.__T3.D.poi.find(q=>q.id==='tower');return [q.x+q.w/2,q.y+q.h+.4]})()")
        pg.evaluate("([x,z])=>{const T=window.__T3;T.AN.list.filter(a=>a.kind==='quad').forEach((a,i)=>{a.x=x+(i?-.9:.9);a.z=z+.5;a.mode='idle';a.t=600;a.path=null;a.grp.visible=true})}",door)
        place(pg,door[0],door[1]);s=st(pg,lambda s:s['primary'] and len(s['chips'])==2)
        ck('%dx%d: one primary + two chips'%(w,h),s['primary'] and len(s['chips'])==2,s)
        labs=labels(s);ck('%dx%d: door and both animals offered'%(w,h),any('Go inside' in l for l in labs) and any('Pet Lilly' in l for l in labs) and any('Pet Simone' in l for l in labs),labs)
        R=pg.evaluate(RECT,['eb','pc1','pc2']+HUD);mine=['eb','pc1','pc2'];bad=[]
        for i in mine:
            if i not in R:continue
            r=R[i];hh=r[3]-r[1];ww=r[2]-r[0]
            if hh<44 or ww<44 or r[0]<0 or r[2]>w or r[1]<0 or r[3]>h:bad.append(('size/edge',i,r))
            for o in HUD:
                if o in R and overlap(r,R[o]) and o not in('toast',):bad.append(('overlap',i,o,r,R[o]))
        for i in range(3):
            for j in range(i+1,3):
                if mine[i] in R and mine[j] in R and overlap(R[mine[i]],R[mine[j]]):bad.append(('self-overlap',mine[i],mine[j]))
        ck('%dx%d: buttons >=44px, on screen, no overlap with each other or the HUD'%(w,h),not bad,bad)
        if (w,h)==(390,760):
            pg.screenshot(path='/tmp/claude-0/scr/p141_bay.png')
            # tapping a chip performs that action
            pg.evaluate("window.__sent.length=0")
            lab=[c for c in s['chips'] if 'Pet' in c['label']]
            if lab:
                idx=[c['id'] for c in s['chips']].index(lab[0]['id'])+1;pg.click('#pc%d'%idx);pg.wait_for_timeout(400)
                ck('chip tap pets that animal',any(m.startswith('pet:') for m in pg.evaluate('window.__sent')),pg.evaluate('window.__sent'))
            # ---------- 4. guide mode clears the prompts ----------
            place(pg,door[0],door[1]);pg.wait_for_timeout(500)
            pg.evaluate("window.postMessage({pp3d:1,t:'guide',id:'t141',steps:[{who:'pip',text:'Hello there'},{who:'pop',text:'And me'}]},'*')");pg.wait_for_timeout(1500)
            ck('guide open: prompt stack cleared',st(pg,lambda s:s['hidden'])['hidden'] and not pg.evaluate("document.getElementById('pm').classList.contains('on')"),st(pg))
            for _ in range(4):
                if pg.evaluate("document.getElementById('gdc').classList.contains('on')"):
                    pg.evaluate("(()=>{const b=document.querySelector('#gdc .gskip');if(b)b.click()})()");pg.wait_for_timeout(1500)
            ck('guide closed: prompts come back',not st(pg,lambda s:not s['hidden'] and s['primary'])['hidden'] and st(pg)['primary'] is not None,st(pg))
        ck('%dx%d: no page errors'%(w,h),not pg.errs,pg.errs);pg.close()
    # ---------- 5. town regulars and the plaque ----------
    pg=load(b,'town')
    pg.wait_for_timeout(2500)
    info=pg.evaluate("(()=>{const d=window.__T3.story.debug();return d.regs.map(r=>[r.r.id,r.x,r.z])})()")
    if info:
        n,x,z=info[0];place(pg,x+1.2,z+.4);s=st(pg,lambda s:s['primary'] and 'Talk to' in s['primary']['label'])
        ck('regular: "Talk to %s" is the primary'%n,s['primary'] and s['primary']['label']=='\U0001F4AC Talk to '+n,s)
        pg.click('#eb');pg.wait_for_timeout(900)
        ck('talking: prompts hidden behind the dialogue',st(pg,lambda s:s['hidden'])['hidden'] and not pg.evaluate("document.getElementById('eb').classList.contains('on')"),st(pg))
        for _ in range(40):
            if not pg.evaluate("window.__T3.story.busy"):break
            pg.evaluate("(()=>{const b=document.querySelector('#sd .sd-skip');if(b)b.click()})()")
            pg.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");pg.wait_for_timeout(600)
        pg.wait_for_timeout(600)
        ck('dialogue over: prompts recomputed (nothing stuck hidden)',not st(pg)['hidden'],st(pg))
    else:print('SKIP regulars (none loaded in the standalone lab)')
    ck('no page errors (town regulars)',not pg.errs,pg.errs);pg.close()
    b.close()
print('\nFAILS:',fails if fails else 'none')
sys.exit(1 if fails else 0)
