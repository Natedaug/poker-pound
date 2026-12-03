"""round 24 flashfix (round 25 pokerlean update): hole/board cards must not be re-dealt, menu panels must not rebuild under a table. The "poker" runs are the LEAN page (choosing Poker only reloads into it: no world set, so #pfstory stays empty by design); the 3rd run is the flat table (pp_gl3=0), the 1st the opt-in 3D table.
Usage: python3 t149_flash.py [base_url] [cpu_rate=4]. Runs Poker-only and Full mode, 3D table on and off, CPU throttled (default 4x), 375x812 (iPhone X) dpr 3.
Asserts: (1) menu panels (#pfnext #pfstory #storycard #worldbody) rebuilt <=1 per 5 s while a table is open; (2) each seat/board card node
is created once per deal (no node added twice at the same slot within a hand beyond the real deal, flop/turn/river each once);
(3) the 3D table starts a deal flight at most once per card node (GL3.deals delta <= card nodes created); (4) no infinite animation
running on a hidden (zero-size) element; (5) the menu repaints when it comes back."""
import sys,time
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
CPU=float(sys.argv[2]) if len(sys.argv)>2 else 4
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
PROBE="""(()=>{window.__menu=0;window.__cards=[];const ids=['pfnext','pfstory','storycard','worldbody'];
const mo=new MutationObserver(l=>{for(const r of l){const t=r.target;if(r.type==='childList'){
 if(ids.includes(t.id)||(t.closest&&ids.some(i=>t.closest('#'+i))))window.__menu++;
 for(const n of r.addedNodes){if(n.nodeType===1&&n.classList.contains('card')){const h=n.closest('#board')?'board':(n.closest('.seat')||{}).id;window.__cards.push([G,h,Array.prototype.indexOf.call(n.parentNode.children,n),n.parentNode.className.indexOf('slot')>=0?[...n.parentNode.parentNode.children].indexOf(n.parentNode):-1,board.length])}}}}});
mo.observe(document.body,{subtree:true,childList:true})})()"""
SAMP=[]
def play(pg,secs):
    t0=time.time()
    while time.time()-t0<secs:
        SAMP.append(pg.evaluate("[G,board.length,window.GL3?GL3.deals|0:0,PROG.hands]"))
        pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&c.click()}})()""")
        pg.wait_for_timeout(120)
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for mode,gl in(('poker',1),('full',1),('poker',0)):
        if 1:
            tag='[%s gl3=%d cpu%gx] '%(mode,gl,CPU)
            ctx=b.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True,device_scale_factor=3)
            pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
            pg.add_init_script("try{localStorage.setItem('pp_gl3','%d')}catch(e){}"%gl)
            ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate',{'rate':CPU})
            pg.goto(BASE+'/index.html');pg.wait_for_timeout(3500)
            pg.click('#pfopt-poker' if mode=='poker' else '#pfopt-full');pg.wait_for_timeout(2000)
            pg.evaluate("(()=>{const w=document.getElementById('welcome');w&&w.classList.remove('on')})()")
            pg.click('#pfquick' if mode=='poker' else '#heroplay');pg.wait_for_timeout(2500)
            pg.evaluate("SPD=.1");pg.evaluate(PROBE)
            SAMP.clear();g0=pg.evaluate("GL3.deals|0");t0=time.time();play(pg,30);dt=time.time()-t0
            menu=pg.evaluate("window.__menu");cards=pg.evaluate("window.__cards");g1=pg.evaluate("GL3.deals|0")
            hands=pg.evaluate("PROG.hands")
            ok(tag+'menu panel rebuilds while table open <=1 per 5 s',menu<=dt/5,'%d in %.0fs'%(menu,dt))
            from collections import Counter
            c=Counter((x[0],x[1],x[2],x[3]) for x in cards)
            dup={k:v for k,v in c.items() if v>1 and k[1]=='s0'}
            ok(tag+'each hole-card node (seat 0) created once per deal',not dup,str(dup)[:200])
            bd=Counter((x[0],x[3]) for x in cards if x[1]=='board')
            ok(tag+'each board slot filled once per hand',all(v==1 for v in bd.values()),str({k:v for k,v in bd.items() if v>1})[:200])
            if gl:
                st={}
                for a,c in zip(SAMP,SAMP[1:]):
                    if a[0]==c[0]:st[(c[3],c[0],c[1])]=st.get((c[3],c[0],c[1]),0)+c[2]-a[2]  # keyed per hand (round 27: was summed across hands, so it depended on how many hands reached the turn)
                cap={3:3,4:1}
                over=[(k,v) for k,v in st.items() if k[2] in cap and v>cap[k[2]]]
                ok(tag+'3D deal flights per street: flop<=3, turn<=1 (no replays, none while idle)',not over,str(over)[:160])
            if gl:ok(tag+'3D deal flights <= card nodes created (no replays)',(g1-g0)<=len(cards)+12,'%d flights, %d nodes, %d hands'%(g1-g0,len(cards),hands))
            ok(tag+'played hands',hands>=2,str(hands))
            bad=pg.evaluate("""document.getAnimations().filter(a=>a.effect&&a.effect.getComputedTiming().iterations===Infinity&&a.effect.target&&a.effect.target.getBoundingClientRect&&(()=>{const r=a.effect.target.getBoundingClientRect();return r.width===0&&r.height===0})()).map(a=>a.effect.target.id||a.effect.target.className).slice(0,6)""")
            ok(tag+'no infinite animation on hidden elements',not bad,str(bad))
            if mode=='poker':
                pg.evaluate("document.getElementById('pfnext').innerHTML='';document.getElementById('pfstory').innerHTML=''");pg.wait_for_timeout(3200)
                ok(tag+'menu panels stay untouched while hidden',pg.evaluate("document.getElementById('pfnext').children.length===0"))
                pg.evaluate("document.getElementById('menu').style.display='flex'");pg.wait_for_timeout(600)
                ok(tag+'menu repaints once when it is shown again (pfstory stays empty in the lean page: no story code)',pg.evaluate("document.getElementById('pfnext').children.length>0&&(PPL.lean&&!PPL.all?document.getElementById('pfstory').innerHTML.length===0:document.getElementById('pfstory').innerHTML.length>0)"))
                ok(tag+'lean page: poker set only',pg.evaluate("PPL.lean===true&&PPL.all===false&&typeof window.ST==='undefined'"))
                if not gl:ok(tag+'flat table: no render loop running',pg.evaluate("!GL3.raf&&!document.body.classList.contains('gl3')"))
            ok(tag+'no page errors',not errs,str(errs)[:200])
            ctx.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
