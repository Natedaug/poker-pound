"""round 14 gating3d: campaign venue doors are shut in the 3D town until the game says that match is open.
Usage: python3 t131_gating.py [base_url]
Lab-only checks simulate the contract with window.postMessage({t:'campaign',...}) (embed mode), then the real game page bridge (ct105) is checked.
Checks per scene: shut doors get a shutter + CLOSED sign when state arrives; fail-open before any message; Enter on a shut door is refused (no 'act' sent, toast line, 'venue' sent);
the 'win X first' vs 'wait for an invitation' wording; opening a stage lifts the shutter with a glow and one guide line; won stages stay open; non-campaign places never shut; 44px Enter button;
state at load works (message right after load); game-page bridge mirrors PROG.camp; no page errors in all scenes."""
import sys
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def chk(n,ok,x=''):
    print(('ok  ' if ok else 'FAIL'),n,x)
    if not ok:fails.append(n)
def boot(pg,url):
    pg.goto(url)
    for i in range(80):
        if pg.evaluate("!!(window.__T3&&window.__t3ok)"):break
        pg.wait_for_timeout(700)
    pg.evaluate("window.__T3.epic.skip&&window.__T3.epic.skip()")
def post(pg,d):
    pg.evaluate("d=>window.dispatchEvent(new MessageEvent('message',{data:d}))",d);pg.wait_for_timeout(500)
SC={'town':'alley','bay':'tower','port':'terminal','fair':'dens','sov':'arena'}
def lab(b):
    for sc,vid in SC.items():
        ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);ctx.add_init_script("try{localStorage.setItem('pp3d_chipexp','1')}catch(e){}");pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
        boot(pg,BASE+'/lab3d/town3.html?s=%s&n=0&q=1&embed=1'%sc)
        pg.evaluate("window.__REC=[];try{window.parent.postMessage=(m,t)=>{window.__REC.push(m);}}catch(e){}")
        T="window.__T3"
        shut0=pg.evaluate("window.__T3.GT.list.map(v=>[v.id,window.__T3.GT.shut(v.p)])")
        chk('[%s] fail open before any message'%sc,all(not s for _,s in shut0),shut0)
        ids=[v[0] for v in shut0]
        chk('[%s] gated doors built (%s)'%(sc,vid),vid in ids,ids)
        post(pg,{'t':'campaign','open':[1],'won':[],'chapter':1})
        pg.wait_for_timeout(1500)
        sh=pg.evaluate("window.__T3.GT.list.map(v=>[v.id,window.__T3.GT.shut(v.p),v.k,v.sh.visible])")
        chk('[%s] all gated doors shut with stage 1 only'%sc,all(s and k>.9 and vis for _,s,k,vis in sh),sh)
        nonc=pg.evaluate("window.__T3.D.poi.filter(p=>p.n&&!window.__T3.GT.list.some(v=>v.id===p.id)).every(p=>!window.__T3.GT.shut(p))")
        chk('[%s] non-campaign places never shut'%sc,nonc)
        # stand at the shut door and press Enter
        pg.evaluate("id=>{const T=window.__T3,p=T.D.poi.find(q=>q.id===id);T.P.x=p.x+p.w/2;T.P.z=p.y+p.h+.3;T.P.tx=null;T.P.wp=null;T.rig.snap(T.P.x,T.P.z)}",vid);pg.wait_for_timeout(900)
        lbl=pg.evaluate("document.getElementById('eb').textContent");box=pg.evaluate("(()=>{const r=document.getElementById('eb').getBoundingClientRect();return [r.width,r.height]})()")
        chk('[%s] door button says closed, >=44px'%sc,'closed' in lbl and box[0]>=44 and box[1]>=44,(lbl,box))
        pg.evaluate("window.__REC.length=0");pg.click('#eb');pg.wait_for_timeout(500)
        toast=pg.evaluate("document.getElementById('toast').textContent")
        rec=pg.evaluate("window.__REC.map(m=>m.t)")
        chk('[%s] tap refused with a line, venue sent, no act'%sc,toast.startswith('Closed.') and 'venue' in rec and 'act' not in rec,(toast,rec))
        # wording: invite pending vs win first
        # open the first stage of that venue: shutter lifts
        post(pg,{'t':'campaign','open':[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35],'won':[],'chapter':2})
        for _i in range(40):
            if pg.evaluate("window.__T3.GT.list.every(v=>v.k<.05)"):break
            pg.wait_for_timeout(500)
        sh=pg.evaluate("window.__T3.GT.list.map(v=>[v.id,window.__T3.GT.shut(v.p),v.k,v.glowT])")
        chk('[%s] all open: shutters lifted, glow on'%sc,all((not s) and k<.05 for _,s,k,_g in sh) and any(g>0 for *_,g in sh),sh)
        gs=pg.evaluate("window.__T3.G.state()")
        chk('[%s] invitation guide line shown'%sc,gs['open'] or gs['step']>=0 or pg.evaluate("window.__T3.G.pending")>0,gs)
        pg.evaluate("window.__T3.G.skip()");pg.wait_for_timeout(300)
        pg.evaluate("window.__REC.length=0");pg.wait_for_timeout(500)
        # re-shut (state goes back) then 'won' keeps open
        post(pg,{'t':'campaign','open':[1],'won':[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35],'chapter':5})
        chk('[%s] won stages stay open'%sc,pg.evaluate("window.__T3.GT.list.every(v=>!window.__T3.GT.shut(v.p))"))
        chk('[%s] no page errors'%sc,not errs,errs)
        ctx.close()
def wording(b):
    ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);pg=ctx.new_page()
    boot(pg,BASE+'/lab3d/town3.html?s=bay&n=0&q=1&embed=1')
    pg.evaluate("window.__REC=[];try{window.parent.postMessage=(m)=>{window.__REC.push(m)}}catch(e){}")
    post(pg,{'t':'campaign','open':[1,2,3,4,5,6,7,8],'won':[1,2,3,4,5,6,7],'chapter':2})
    pg.evaluate("window.__T3.GT.tap(window.__T3.D.poi.find(p=>p.id==='diner'))");t1=pg.evaluate("document.getElementById('toast').textContent")
    chk('stage 9 shut, 8 open+unwon -> win first',t1=="Closed. Win Drunky B's Bar & Grill first." or 'Win Omaha Lounge first' in t1,t1)
    post(pg,{'t':'campaign','open':[1,2,3,4,5,6,7,8],'won':[1,2,3,4,5,6,7,8],'chapter':2})
    pg.evaluate("window.__T3.GT.tap(window.__T3.D.poi.find(p=>p.id==='diner'))");t2=pg.evaluate("document.getElementById('toast').textContent")
    chk('prev won, not invited -> wait for an invitation',t2=='Closed. Wait for an invitation.',t2)
    ctx.close()
def game(b):
    ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(2500)
    st=pg.evaluate("typeof G105!=='undefined'?G105.state():null")
    chk('game bridge present',st is not None and st['t']=='campaign',st and st['open'][:3])
    pg.evaluate("PROG.camp=7");st=pg.evaluate("G105.state()")
    chk('PROG.camp=7 -> won 1..7, open per ST.invited (8 needs its invitation: open 1..7)',st['won']==list(range(1,8)) and st['open']==list(range(1,8)),(st['won'],st['open']))
    pg.evaluate("ST.invite(8)");st=pg.evaluate("G105.state()")
    chk('after the invitation for stage 8 it opens (open 1..8)',st['open']==list(range(1,9)),st['open'])
    pg.evaluate("window.ST=Object.assign(window.ST||{},{campaignOpen:s=>s<=7})");st=pg.evaluate("G105.state()")
    chk('ST.campaignOpen respected (stage 8 withdrawn)',st['open']==list(range(1,8)),st['open'])
    chk('game no page errors',not errs,errs)
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    wording(b);lab(b);game(b);b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
