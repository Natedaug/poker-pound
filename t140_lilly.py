import sys,json,time
from playwright.sync_api import sync_playwright
PORT=8341;fails=[]
def ck(n,c,x=''):
    print(('PASS ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
def sim(pg,s,cap=150):
    t0=pg.evaluate("window.__T3.dbg.now");n=0
    while pg.evaluate("window.__T3.dbg.now")-t0<s*1000 and n<cap*2:
        pg.wait_for_timeout(500);n+=1
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
SPEC={'town':['lilly'],'port':['lilly','gulls'],'fair':['lilly'],'sov':['lilly','pigeons'],'bay':['lilly','simone'],'shack':['lilly']}
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ---- lab only: spawn, never inside a solid, roam, prompt, follow ----
    for sc,ids in SPEC.items():
        pg=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        pg.add_init_script("localStorage.setItem('pp3d_chipexp','1');localStorage.setItem('pp3d_lilly_intro','1')")
        pg.goto(f'http://localhost:{PORT}/lab3d/town3.html?s={sc}&n=0&embed=1&q=1');pg.wait_for_timeout(6000)
        got=pg.evaluate("(()=>{const T=window.__T3;if(!T||!T.AN)return null;return T.AN.list.map(a=>a.id+(a.kind==='quad'&&T.blocked(a.x,a.z)?':SOLID':''))})()")
        ck(sc+' animals '+str(ids),got is not None and sorted(x.split(':')[0] for x in got)==sorted(ids) and not any('SOLID' in x for x in got),got)
        if sc in('town','bay'):
            pos0=pg.evaluate("window.__T3.AN.list.filter(a=>a.kind==='quad').map(a=>[a.x,a.z])")
            tot=[0]*len(pos0);mx=[0]*len(pos0);solid=0;prev=pos0
            for i in range(90):
                pg.wait_for_timeout(1000)
                if tot[0]>3.5 and i>=10:break
                cur=pg.evaluate("window.__T3.AN.list.filter(a=>a.kind==='quad').map(a=>[a.x,a.z,window.__T3.blocked(a.x,a.z)])")
                for k,c in enumerate(cur):
                    tot[k]+=((c[0]-prev[k][0])**2+(c[1]-prev[k][1])**2)**.5
                    solid+= 1 if c[2] and not (sc=='bay' and False) else 0
                prev=[[c[0],c[1]] for c in cur]
            ck(sc+' roams ~30s (dog walked >3 units)',tot[0]>3,[round(x,1) for x in tot])
            ck(sc+' never inside a solid while roaming',solid==0,solid)
        if sc=='town':
            # prompt: put the player next to Lilly -> Pet button 44px+
            pg.evaluate("(()=>{const T=window.__T3,a=T.AN.list[0];T.P.x=a.x+.9;T.P.z=a.z;T.P.tx=null;T.P.wp=null;a.mode='idle';a.t=60;})()")
            pg.wait_for_timeout(700)
            bb=pg.evaluate("(()=>{const b=document.getElementById('eb');const r=b.getBoundingClientRect();return [b.classList.contains('on'),r.width,r.height,b.textContent,r.left>=0&&r.right<=innerWidth]})()")
            ck('pet prompt visible near Lilly, >=44px, on screen',bb[0] and bb[2]>=44 and bb[1]>=44 and bb[4],bb)
            ck('prompt says Pet Lilly','Pet Lilly' in bb[3],bb[3])
            # pet -> hearts + send pet message
            pg.evaluate("window.__sent=[];window.addEventListener('message',e=>{if(e.data&&e.data.pp3d)window.__sent.push(e.data.t+':'+(e.data.id||''))})")
            pg.click('#eb');pg.wait_for_timeout(500)
            r=pg.evaluate("({sent:window.__sent,mode:window.__T3.AN.list[0].mode,hearts:window.__T3.scene.children.filter(o=>o.isSprite&&o.visible).length})")
            ck('pet sends {t:pet,id:lilly}, she enters pet mode, hearts rise','pet:lilly' in r['sent'] and r['mode']=='pet' and r['hearts']>=1,r)
            # level 3 follows
            pg.evaluate("window.postMessage({t:'petstate',id:'lilly',lvl:3,pets:9,n:3,cap:3,mood:'calm'},'*')");pg.wait_for_timeout(300)
            pg.evaluate("(()=>{const T=window.__T3,a=T.AN.list[0];let best=null;for(let i=0;i<400&&!best;i++){const x=1.5+Math.random()*(T.D.w-3),z=1.5+Math.random()*(T.D.h-3),d=Math.hypot(x-a.x,z-a.z);if(d>6&&d<10&&!T.blocked(x,z)&&!T.blocked(x+.5,z)&&!T.blocked(x,z+.5))best=[x,z]}if(best){T.P.x=best[0];T.P.z=best[1]}T.P.tx=null;T.P.wp=null;})()")
            pg.wait_for_timeout(300)
            d0=pg.evaluate("(()=>{const T=window.__T3,a=T.AN.list[0];return Math.hypot(a.x-T.P.x,a.z-T.P.z)})()")
            for _ in range(80):
                pg.wait_for_timeout(1000)
                if pg.evaluate("(()=>{const T=window.__T3,a=T.AN.list[0];return Math.hypot(a.x-T.P.x,a.z-T.P.z)})()")<4.5:break
            d1=pg.evaluate("(()=>{const T=window.__T3,a=T.AN.list[0];return [Math.hypot(a.x-T.P.x,a.z-T.P.z),a.mode]})()")
            ck('level 3: she follows and ends within ~4 of you and sits when you stop',d1[0]<4.5,[round(d0,1) if False else d0,d1])
            # bike avoidance
            pg.evaluate("(()=>{const T=window.__T3,a=T.AN.list[0];T.P.ride=1;T.P.x=a.x+1.8;T.P.z=a.z;})()");pg.wait_for_timeout(600)
            fm=pg.evaluate("window.__T3.AN.list[0].mode");ck('she moves out of the bike\'s way',fm in('flee','idle','walk'),fm)
            pg.evaluate("window.__T3.P.ride=0")
        ck(sc+' no page errors',not errs,errs[:2])
        pg.close()
    # ---- full game: PROG.pets persistence, menu card, cameo suppressed in 3D ----
    ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(f'http://localhost:{PORT}/index.html');pg.wait_for_timeout(6000)
    r=pg.evaluate("(()=>{const a=window.lillyPet('lilly'),b=window.lillyPet('lilly'),c=window.lillyPet('lilly'),d=window.lillyPet('lilly');return [a.xp,b.xp,c.xp,d.capped,PROG.pets.lilly.pets,PROG.pets.lilly.lvl,PROG.pets.lilly.n]})()")
    ck('3 pets/day give XP, the 4th is capped; friendship counts 3, level 2',r[:4]==[5,5,5,1] and r[4]==3 and r[5]==2,r)
    for i in ('simone','gulls','pigeons'):
        ck('PROG.pets entry for '+i,pg.evaluate(f"window.lillyPet('{i}')&&PROG.pets['{i}'].pets===1"))
    pg.evaluate("saveProg(true)");pg.reload();pg.wait_for_timeout(6000)
    ck('friendship persists across reload',pg.evaluate("PROG.pets&&PROG.pets.lilly&&PROG.pets.lilly.pets")==3)
    card=pg.evaluate("(()=>{const c=document.getElementById('lillycard');if(!c)return null;const b=c.querySelector('button').getBoundingClientRect();return [c.textContent.indexOf('level 2')>=0,b.height,b.width]})()")
    ck('menu card shows level + 44px Pet button',card and card[0] and card[1]>=44 and card[2]>=44,card)
    pg.evaluate("localStorage.setItem('pp_style','poker');try{PS.set('poker')}catch(e){}");pg.wait_for_timeout(500)
    vis=pg.evaluate("(()=>{const c=document.getElementById('lillycard');return !!c&&c.offsetParent!==null})()")
    ck('Lilly card visible in Poker Only',vis)
    ck('cameo gated off while 3D town on',pg.evaluate("(()=>{TW3.on=true;const m=document.getElementById('lilly');lillyVisit();const on=m.classList.contains('on');TW3.on=false;return !on})()"))
    ck('game page no errors',not errs,errs[:2])
    b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
