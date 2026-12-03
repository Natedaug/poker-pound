"""round 16 tasks3d: per-town story tasks in the 3D lab.
Usage: python3 t142_tasks3d.py [base_url]   (SHOTS=/some/dir saves two phone-size frames)
Part A (lab, embed mode, the game's {t:'tasks'} message simulated from story/acts.json + story/tasks3d.json), chapters 1..5 in their own towns:
  the ONE goal chip (round 20: ui/goal.js; the old corner chip is kept only as hidden state) shows the first task (>=44px, no overlap with other HUD pieces at 390x760 and 320x568), the Town Journal lists the chapter's tasks (rows >=44px), the natural triggers emit
  {t:'task',id} exactly once (4 named hellos in Poker Town, Wildman in Neon Bay, the tempter figures in Carnival Row and Sovereign City), nothing fires for another chapter,
  in another town, for an unrelated person, after the task is done, or in guide mode; chip hides when nothing is left, indoors-equivalents (guide card open) and off-chapter; "Show me" peeks the camera;
  the Dennis-or-Wildman row asks the game to open the pick; no page errors in any scene.
Part B (the real game page and its iframe): the game mirrors the chapter's tasks, accepts the emitted ids once (flag + 5 XP, never bankroll), rejects another chapter's ids and non-emitter ids,
  derives the rest (met, friends, fragments, pilgrimage, settled encounters), Poker Only sends on:false, Dennis-or-Wildman works with only ONE side heard, and after the tasks the finale is the next objective and opens.
  Chapters 1..5 are played in order with documented shortcuts (PROG.camp and invitations are set instead of playing 35 matches)."""
import sys,os,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8352'
SHOT=os.environ.get('SHOTS')
R=os.path.dirname(os.path.abspath(__file__))
ACTS=json.load(open(os.path.join(R,'story','acts.json'),encoding='utf-8'))['acts']
CFG=json.load(open(os.path.join(R,'story','tasks3d.json'),encoding='utf-8'))
FIN=[7,14,21,28,35]
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def chk(n,ok,x=''):
    print(('ok  ' if ok else 'FAIL'),n,x)
    if not ok:fails.append(n)
def msg(c,done=(),on=True,side=None):
    a=ACTS[c-1];beats={b['id']:b for b in a['beats']}
    return {'t':'tasks','on':on,'chapter':c,'scene':a['scene'],'title':a['title'],
            'list':[{'id':i,'t':beats[i]['t'],'hint':beats[i].get('hint',''),'done':i in done,'go':beats[i].get('go')} for i in a['tasks']] if on else [],
            'finale':{'stage':FIN[c-1],'name':'The Finale','open':False},'side':side,'cfg':CFG}
def post(pg,d,w=450):
    pg.evaluate("d=>window.dispatchEvent(new MessageEvent('message',{data:d}))",d);pg.wait_for_timeout(w)
def boot(pg,url):
    pg.goto(url)
    for i in range(90):
        if pg.evaluate("!!(window.__T3&&window.__t3ok)"):break
        pg.wait_for_timeout(700)
    pg.evaluate("window.__T3.epic.skip&&window.__T3.epic.skip()");pg.wait_for_timeout(500)
REC="window.__REC=[];try{window.parent.postMessage=(m,t)=>{window.__REC.push(m);}}catch(e){}"
def until(pg,expr,ms=12000):
    for _ in range(ms//250):
        if pg.evaluate(expr):return True
        pg.wait_for_timeout(250)
    return False
def sent(pg,t):return pg.evaluate("t=>window.__REC.filter(m=>m&&m.t===t)",t)
def tasks_sent(pg):return [m['id'] for m in sent(pg,'task')]
TAPNPC="""async (n)=>{const T=window.__T3,o=T.npcs.find(q=>q.n===n);if(!o)return 'missing';for(let i=0;i<5&&(T.G.locked||T.G.open);i++){T.G.skip();await new Promise(r=>setTimeout(r,1300))}T.P.x=o.x+1.4;T.P.z=o.y+1.4;T.P.tx=null;T.P.wp=null;T.rig.snap(T.P.x,T.P.z);
 await new Promise(r=>setTimeout(r,650));const V=T.rig.cam.position.constructor;const v=new V(o.x,0,o.y).project(T.rig.cam);T.tap((v.x*.5+.5)*innerWidth,(1-(v.y*.5+.5))*innerHeight);return 'ok'}"""
TAPTEMP="""async (id)=>{const T=window.__T3,q=T.TMP.acts.get(id);if(!q)return 'missing';for(let i=0;i<5&&(T.G.locked||T.G.open);i++){T.G.skip();await new Promise(r=>setTimeout(r,1300))}T.P.x=q.x+2;T.P.z=q.z+2;T.P.tx=null;T.P.wp=null;T.rig.snap(T.P.x,T.P.z);
 await new Promise(r=>setTimeout(r,650));const V=T.rig.cam.position.constructor;const v=new V(q.x,0,q.z).project(T.rig.cam);T.tap((v.x*.5+.5)*innerWidth,(1-(v.y*.5+.5))*innerHeight);return 'ok'}"""
def tapn(pg,n,fn=None):
    """r26: tap a person until the game gets their hello. The first tap can land while the town's entry/guide card is opening (it eats the tap): skip the guide and retry, up to 4 times."""
    r=None
    for _ in range(4):
        r=pg.evaluate(TAPNPC,n);pg.wait_for_timeout(450)
        if [m for m in sent(pg,'npc') if m.get('n')==n] or tasks_sent(pg):return r
        pg.evaluate("window.__T3.G.open&&window.__T3.G.skip()");pg.wait_for_timeout(900)
    return r
def tapt(pg,i):
    r=None
    for _ in range(4):
        r=pg.evaluate(TAPTEMP,i);pg.wait_for_timeout(500)
        if tasks_sent(pg):return r
        pg.evaluate("window.__T3.G.open&&window.__T3.G.skip()");pg.wait_for_timeout(900)
    return r
def rect(pg,sel):return pg.evaluate("s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||r.width<2)return null;return [r.left,r.top,r.right,r.bottom]}",sel)
def overlaps(a,b):return a and b and a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]
OTHER=['#mm','#gcj','#jb','#hb','#btns','#rc','#eb','#pb','#toast','#gdq','#sp']
SCN=['town','bay','port','fair','sov']
def partA(b):
    for c,sc in enumerate(SCN,1):
        for (W,H) in ((390,760),(320,568)):
            ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);ctx.add_init_script("try{localStorage.setItem('pp3d_chipexp','1');localStorage.removeItem('pp3d_tk_v1')}catch(e){}");pg=ctx.new_page()
            errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
            boot(pg,BASE+'/lab3d/town3.html?s=%s&n=0&q=1&embed=1'%sc);pg.evaluate(REC)
            tag='[%s ch%d %dx%d] '%(sc,c,W,H)
            chk(tag+'chip hidden before any message',not pg.evaluate("window.__T3.TK.chipOn"))
            post(pg,msg(c,on=False));chk(tag+'chip hidden when on=false (Poker Only / chapter over)',not pg.evaluate("window.__T3.TK.chipOn"))
            # a message for another chapter's town: chip hidden here
            other=(c%5)+1;post(pg,msg(other));chk(tag+'chip hidden in a town that is not the chapter town',not pg.evaluate("window.__T3.TK.chipOn"))
            pg.evaluate(REC)
            post(pg,msg(c))
            pg.evaluate("window.__T3.G.open&&window.__T3.G.skip()")
            chk(tag+'chip shown',until(pg,"window.__T3.TK.chipOn"))
            pg.wait_for_timeout(700);r=rect(pg,'#gcg');chk(tag+'goal chip is >=44px and on screen',r and r[2]-r[0]>=44 and r[3]-r[1]>=44 and r[0]>=0 and r[2]<=W and r[3]<=H,r)
            clash=[s for s in OTHER if overlaps(r,rect(pg,s))];chk(tag+'goal chip overlaps no other HUD piece',not clash,clash)
            chk(tag+'goal chip names the first task',pg.evaluate("document.querySelector('#gcg b').textContent").startswith(ACTS[c-1]['beats'][[b['id'] for b in ACTS[c-1]['beats']].index(ACTS[c-1]['tasks'][0])]['t']),pg.evaluate("document.querySelector('#gcg b').textContent"))
            chk(tag+'task counter',('%d'%c) in pg.evaluate("document.getElementById('tk').textContent") and ('%d left'%len(ACTS[c-1]['tasks'])) in pg.evaluate("document.getElementById('tk').textContent"),pg.evaluate("document.getElementById('tk').textContent"))
            pg.evaluate("window.__T3.G.open&&window.__T3.G.skip()");until(pg,"window.__T3.TK.chipOn");pg.wait_for_timeout(300)   # a first-visit guide card can open late and rightly hides the chip
            pg.click('#gcj');until(pg,"!!document.querySelector('#jr.on')",8000);pg.wait_for_timeout(300)
            pg.wait_for_timeout(700)   # the drawer slides in; measure it at rest
            rows=pg.evaluate("(()=>{const o=[];let on=0;for(const e of document.querySelectorAll('#jrb>*')){if(e.tagName==='H4'){on=e.textContent==='Next';continue}if(on&&e.classList.contains('jr')&&!e.textContent.includes('Chapter briefing')&&!e.textContent.includes('Skeet\\u0027s run')){const r=e.getBoundingClientRect();o.push([Math.round(r.width),Math.round(r.height),e.textContent])}}return o})()")
            chk(tag+'Journal lists the chapter tasks, rows >=44px',len(rows)==len(ACTS[c-1]['tasks']) and all(w>=44 and h>=44 for w,h,_ in rows),rows)
            pr=rect(pg,'#jrp');chk(tag+'Journal fits on screen',pr and pr[0]>=0 and pr[2]<=W and pr[1]>=0 and pr[3]<=H,pr)
            xr=rect(pg,'#jrx');chk(tag+'close button >=44px',xr and xr[2]-xr[0]>=44 and xr[3]-xr[1]>=44,xr)
            if SHOT and W==390:pg.screenshot(path=os.path.join(SHOT,'tasks_card_%s.png'%sc))
            pg.keyboard.press('Escape');pg.wait_for_timeout(200);chk(tag+'Escape closes the Journal',not pg.evaluate("!!document.querySelector('#jr.on')"))
            if W==320:
                # guide card open -> chip hides; closes -> returns
                pg.evaluate("window.__T3.G.say({who:'pip',text:'hello',id:'x'})");pg.wait_for_timeout(500)
                chk(tag+'chip hides while the guide card is open',until(pg,"!window.__T3.TK.chipOn"))
                pg.evaluate("window.__T3.G.skip()");chk(tag+'chip returns after the guide',until(pg,"window.__T3.TK.chipOn"))
                pg.evaluate("window.__T3.G.say({who:'pip',text:'hello2',id:'y'})");pg.wait_for_timeout(1000)
                pg.evaluate(REC);pg.evaluate("()=>{const T=window.__T3,o=T.npcs[0];const V=T.rig.cam.position.constructor,v=new V(o.x,0,o.y).project(T.rig.cam);T.tap((v.x*.5+.5)*innerWidth,(1-(v.y*.5+.5))*innerHeight)}")   # taps while locked do nothing
                chk(tag+'no emission while the guide card is open',not tasks_sent(pg))
                pg.evaluate("window.__T3.G.skip()");pg.wait_for_timeout(1500)
            chk(tag+'no page errors',not errs,errs);ctx.close()
def part_triggers(b):
    ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);ctx.add_init_script("try{localStorage.setItem('pp3d_chipexp','1');localStorage.removeItem('pp3d_tk_v1')}catch(e){}");pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    # chapter 1, Poker Town: four named hellos
    boot(pg,BASE+'/lab3d/town3.html?s=town&n=0&q=1&embed=1');pg.evaluate(REC);post(pg,msg(1))
    names=CFG['tasks']['c1_meet']['npcs']
    have=pg.evaluate("n=>n.filter(x=>window.__T3.npcs.some(q=>q.n===x))",names);chk('c1: the four named people stand in the town (names come from data)',have==names,have)
    pg.evaluate(TAPNPC,'Rita');pg.wait_for_timeout(300);chk('c1: an unrelated person fires nothing',not tasks_sent(pg),tasks_sent(pg))
    for i,n in enumerate(names):
        r=tapn(pg,n)   # r26: retries with the guide skipped (the first tap can open Pip's guide card instead of the chat)
        if i<len(names)-1:chk('c1: hello %d (%s) alone does not complete it'%(i+1,n),'c1_meet' not in tasks_sent(pg),(r,tasks_sent(pg)))
    pg.wait_for_timeout(300);chk('c1: the fourth hello emits c1_meet',tasks_sent(pg).count('c1_meet')==1,tasks_sent(pg))
    for n in names:pg.evaluate(TAPNPC,n);pg.wait_for_timeout(250)
    chk('c1: tapping them again does not emit twice (flags are set once)',tasks_sent(pg).count('c1_meet')==1,tasks_sent(pg))
    chk('c1: only emitter tasks fire (no c1_help / c1_plaque from the lab)',set(tasks_sent(pg))<={'c1_meet'},tasks_sent(pg))
    # game answers: c1_meet done -> chip counts down and Pip/Pop line is queued; then everything done -> chip hides
    post(pg,msg(1,done={'c1_meet'}),600);chk('c1: chip counts down after the game confirms',('2 left') in pg.evaluate("document.getElementById('tk').textContent"),pg.evaluate("document.getElementById('tk').textContent"))
    chk('c1: Pip or Pop says the c1_meet line from the data (quiet card, no lock)',until(pg,"(()=>{const q=document.getElementById('gdq');return !!q&&q.classList.contains('on')&&q.textContent.includes('Four hellos')})()",8000),pg.evaluate("document.getElementById('gdq')&&document.getElementById('gdq').textContent"))
    post(pg,msg(1,done=set(ACTS[0]['tasks'])),600);chk('c1: chip hides once nothing is left',until(pg,"!window.__T3.TK.chipOn"))
    chk('c1: the chapter-done line (finale pointer) opens the guide card',until(pg,"window.__T3.G.open",9000) and 'The Finale' in pg.evaluate("document.querySelector('#gdc .gt').textContent"),pg.evaluate("document.querySelector('#gdc .gt')&&document.querySelector('#gdc .gt').textContent"))
    pg.evaluate("window.__T3.G.skip()");until(pg,"!window.__T3.G.locked",4000)
    # after done: tapping a hello again does not emit
    pg.evaluate(REC);pg.evaluate(TAPNPC,names[0]);pg.wait_for_timeout(300);chk('c1: nothing fires after the tasks are done',not tasks_sent(pg))
    # a different chapter's message in this town: chip hidden and no emission
    post(pg,msg(2));pg.evaluate(REC);pg.evaluate(TAPNPC,names[1]);pg.wait_for_timeout(300);chk('c2 list in the c1 town: no emission',not tasks_sent(pg),tasks_sent(pg))
    # 'Show me' on a person: camera peeks
    post(pg,msg(1));until(pg,"window.__T3.TK.chipOn");pg.click('#gcj');until(pg,"!!document.querySelector('#jr.on')",8000);pg.wait_for_timeout(300)
    pg.evaluate("[...document.querySelectorAll('#jrb .jr em')].filter(e=>e.textContent==='Show me')[1].closest('button').click()")
    chk('c1: "Show me" closes the Journal and the camera peeks at the person',(not pg.evaluate("!!document.querySelector('#jr.on')")) and until(pg,"Math.hypot(window.__T3.rig.panX,window.__T3.rig.panZ)>.5"),pg.evaluate("[window.__T3.rig.panX,window.__T3.rig.panZ]"))
    chk('c1: no page errors',not errs,errs);ctx.close()
    # chapter 2, Neon Bay: Wildman alone is enough for 'heard'; the pick row opens the game's sheet
    ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);ctx.add_init_script("try{localStorage.setItem('pp3d_chipexp','1');localStorage.removeItem('pp3d_tk_v1')}catch(e){}");pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    boot(pg,BASE+'/lab3d/town3.html?s=bay&n=0&q=1&embed=1');pg.evaluate(REC);post(pg,msg(2,done={'c2_walk'}))
    tapn(pg,CFG['tasks']['c2_heard']['npcs'][0])
    chk('c2: one person (Wildman) is enough to emit c2_heard',tasks_sent(pg)==['c2_heard'],tasks_sent(pg))
    post(pg,msg(2,done={'c2_walk','c2_heard'}),600)
    chk('c2: chip glows once the pick is the next thing',pg.evaluate("document.getElementById('tk').classList.contains('hot')"))
    until(pg,"window.__T3.TK.chipOn");pg.click('#gcj');until(pg,"!!document.querySelector('#jr.on')",8000);pg.wait_for_timeout(300)
    chk('c2: the pick row has a Choose button',pg.evaluate("[...document.querySelectorAll('#jrb .jr em')].some(e=>e.textContent==='Choose')"))
    pg.evaluate("window.__REC.length=0");pg.evaluate("[...document.querySelectorAll('#jrb .jr')].find(r=>{const e=r.querySelector('em');return e&&e.textContent==='Choose'}).click()");pg.wait_for_timeout(300)
    chk('c2: tapping it asks the game to open the side pick',any(m.get('k')=='side' for m in sent(pg,'chapter')),sent(pg,'chapter'))
    post(pg,msg(2,done={'c2_walk','c2_heard','c2_side'},side='wildman'),600);chk('c2: chip hides after the pick and the walk',until(pg,"!window.__T3.TK.chipOn"))
    chk('c2: no page errors',not errs,errs);ctx.close()
    # chapters 4 and 5: tempter figures
    for c,sc,ids in ((4,'fair',['gh_fair']),(5,'sov',['gh_sov','io_sov'])):
        ctx=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True);ctx.add_init_script("try{localStorage.setItem('pp3d_chipexp','1');localStorage.removeItem('pp3d_tk_v1')}catch(e){}");pg=ctx.new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
        boot(pg,BASE+'/lab3d/town3.html?s=%s&n=0&q=1&embed=1'%sc);pg.evaluate(REC)
        post(pg,{'t':'tempt','k':'sync','actors':[{'id':i,'kind':'gilded' if i.startswith('gh') else 'iron','n':'Someone','e':'🧐'} for i in ids],'thin':0,'gone':[],'back':[]},900)
        # off-chapter: a chapter-1 list in this town does nothing
        post(pg,msg(1));pg.evaluate(TAPTEMP,ids[-1]);pg.wait_for_timeout(400);chk('c%d: no emission for another chapter'%c,not tasks_sent(pg),tasks_sent(pg))
        post(pg,msg(c));pg.evaluate(REC);r=tapt(pg,ids[-1])
        meet=[m for m in sent(pg,'tempt') if m.get('k')=='meet']
        chk('c%d: tapping the figure asks the game to open the offer (existing behaviour) and emits %s'%(c,'c%d_%s'%(c,'offer' if c==4 else 'offers')),meet and tasks_sent(pg)==['c4_offer' if c==4 else 'c5_offers'],(r,meet,tasks_sent(pg)))
        pg.evaluate(TAPTEMP,ids[-1]);pg.wait_for_timeout(600);chk('c%d: a second tap does not emit again'%c,len(tasks_sent(pg))==1,tasks_sent(pg))
        chk('c%d: no page errors'%c,not errs,errs);ctx.close()
def game_ctx(b,w=390,h=780):
    pg=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3500)
    pg.evaluate("localStorage.clear();localStorage.setItem('pp3d_chipexp','1');localStorage.setItem('pp_guide','off');localStorage.setItem('pp_style','full')");pg.reload();pg.wait_for_timeout(3500)
    try:pg.get_by_text('Poker + Town and story').first.click(timeout=3000)
    except Exception as e:pass
    pg.wait_for_timeout(500)
    try:pg.get_by_text('Skip, I’ll figure it out').first.click(timeout=2000)
    except Exception as e:pass
    return pg,errs
def snap(pg):return pg.evaluate("T3D108.snap(0)")
def ids_done(pg):
    s=snap(pg);return s,[x['id'] for x in s['list'] if x['done']]
def partB(b):
    pg,errs=game_ctx(b)
    chk('game: block present',pg.evaluate("typeof T3D108==='object'&&typeof ST.chapter==='function'"))
    # --- chapter 1 ---
    s=snap(pg);chk('ch1: snapshot is on, chapter 1, town, three tasks',s['on'] and s['chapter']==1 and s['scene']=='town' and [x['id'] for x in s['list']]==ACTS[0]['tasks'],[x['id'] for x in s['list']])
    chk('ch1: every row has a title and a hint from acts.json',all(x['t'] and x['hint'] for x in s['list']))
    pg.evaluate("PROG.bank0=PROG.bank;window.__x0=PROG.xp|0");bank0=pg.evaluate("PROG.bank!=null?PROG.bank:(PROG.chips||0)")
    # another chapter's id and a non-emitter id are refused
    post(pg,{'pp3d':1,'t':'task','id':'c2_heard'});post(pg,{'pp3d':1,'t':'task','id':'c1_help'})
    f=pg.evaluate("ST.get().flags");chk('ch1: another chapter\'s task and a derived task are refused',not f.get('tk_c2_heard') and not f.get('tk_c1_help') and not f.get('c2_heard'),f)
    x0=pg.evaluate("PROG.xp|0");post(pg,{'pp3d':1,'t':'task','id':'c1_meet'});x1=pg.evaluate("PROG.xp|0")
    chk('ch1: c1_meet accepted once: flag set, +5 XP',pg.evaluate("!!ST.get().flags.tk_c1_meet")and x1-x0==5,(x0,x1))
    post(pg,{'pp3d':1,'t':'task','id':'c1_meet'});x2=pg.evaluate("PROG.xp|0");chk('ch1: a repeat gives nothing',x2==x1,(x1,x2))
    chk('ch1: rewards are XP only (bankroll untouched)',pg.evaluate("PROG.bank!=null?PROG.bank:(PROG.chips||0)")==bank0)
    s,d=ids_done(pg);chk('ch1: c1_meet shows done',d==['c1_meet'],d)
    # derived tasks: friends, fragment
    pg.evaluate("ST.friend('Roy',2)");s,d=ids_done(pg);chk('ch1: c1_help follows Roy\'s friendship (derived)','c1_help' in d,d)
    pg.evaluate("ST.add('f_plaque')");s,d=ids_done(pg);chk('ch1: c1_plaque follows the fragment (derived)',d==['c1_meet','c1_help','c1_plaque'],d)
    cur=pg.evaluate("(()=>{const o=ST.objectives(1).find(x=>!x.d);return o&&o.id})()");chk('ch1: after the tasks, the next objective is the finale',cur=='c1_finale',cur)
    pg.evaluate("for(let s=2;s<=7;s++)ST.invite(s);PROG.camp=6")
    chk('ch1: the finale (stage 7) is open after the tasks and the earlier matches',pg.evaluate("ST.campaignOpen(7)"))
    # Poker Only: on=false
    pg.evaluate("PS.set('poker')");pg.wait_for_timeout(400);chk('Poker Only: tasks are off (the briefing replaces them)',snap(pg)['on']==False and snap(pg)['list']==[],snap(pg)['on'])
    pg.evaluate("PS.set('full')");pg.wait_for_timeout(400);chk('Back to Poker + Town: tasks return with progress intact',snap(pg)['on'] and len([x for x in snap(pg)['list'] if x['done']])==3)
    # win the finale and decide -> chapter 2
    pg.evaluate("PROG.camp=7");chk('ch1: tasks are off once the finale is won (the decision comes first)',snap(pg)['on']==False)
    pg.evaluate("ST.decide(1,'share')");s=snap(pg)
    # --- chapter 2 ---
    chk('ch2: chapter 2 started with its three tasks in Neon Bay',s['chapter']==2 and s['scene']=='bay' and s['on'] and [x['id'] for x in s['list']]==ACTS[1]['tasks'],(s['chapter'],s['scene']))
    xa=pg.evaluate("PROG.xp|0");post(pg,{'pp3d':1,'t':'task','id':'c1_meet'});post(pg,{'pp3d':1,'t':'task','id':'c1_help'});chk('ch2: last chapter\'s task ids give nothing now',pg.evaluate("PROG.xp|0")==xa and not pg.evaluate("ST.get().flags.tk_c1_help"),xa)
    pg.evaluate("ST.get().flags.visit_bay=1");s,d=ids_done(pg);chk('ch2: c2_walk is derived from visiting the bay',d==['c2_walk'],d)
    post(pg,{'pp3d':1,'t':'task','id':'c2_heard'});s,d=ids_done(pg);chk('ch2: Wildman alone: c2_heard accepted (Dennis not required)',d==['c2_walk','c2_heard'],d)
    chk('ch2: ...and it sets the flag the chapter reads',pg.evaluate("ST.get().flags.c2_heard===1"))
    post(pg,{'pp3d':1,'t':'chapter','k':'side'},700);chk('ch2: the lab can open the Dennis-or-Wildman pick (both sides offered, either one enough)',pg.evaluate("(()=>{const e=document.getElementById('chov');return !!e&&/whose side/i.test(e.querySelector('h3').textContent)&&[...e.querySelectorAll('button')].filter(b=>/Back (Dennis|Wildman)/.test(b.textContent)).length===2})()"))
    pg.evaluate("[...document.querySelectorAll('#chov button')].find(b=>/Not yet/.test(b.textContent)).click()");pg.wait_for_timeout(300)
    chk('ch2: "Not yet" leaves the pick open for later',pg.evaluate("ST.side()")==None)
    pg.evaluate("PROG.camp=14;for(let s=2;s<=14;s++)ST.invite(s)")
    chk('ch2: deciding without a side is refused',pg.evaluate("ST.decide(2,'share')")==False)
    pg.evaluate("ST.side('wildman')");s,d=ids_done(pg)
    chk('ch2: picking ONE side (Wildman) completes c2_side',d==['c2_walk','c2_heard','c2_side'] or (not s['on'] and pg.evaluate("ST.side()")=='wildman'),(d,s['on']))
    chk('ch2: the tempter follows the pick (wildman -> iron)',pg.evaluate("ST.tempter()")=='iron')
    chk('ch2: the decision works with only one side heard',pg.evaluate("ST.decide(2,'short')")==True and pg.evaluate("ST.chapter()")==3)
    # --- chapter 3: all derived ---
    s=snap(pg);chk('ch3: Port Meridian tasks, all derived',s['chapter']==3 and s['scene']=='port' and [x['id'] for x in s['list']]==ACTS[2]['tasks'])
    pg.evaluate("ST.friend('Trent',2);PROG.pilg=Object.assign(PROG.pilg||{},{port:1})");s,d=ids_done(pg)
    chk('ch3: friendship + the shrine complete the list',len(d)==3,d)
    pg.evaluate("PROG.camp=21;for(let s=2;s<=21;s++)ST.invite(s)");pg.evaluate("ST.decide(3,'share')")
    # --- chapter 4: offer heard / settled encounter ---
    s=snap(pg);chk('ch4: Carnival Row tasks',s['chapter']==4 and s['scene']=='fair')
    post(pg,{'pp3d':1,'t':'task','id':'c4_offer'});s,d=ids_done(pg);chk('ch4: the operator\'s offer, once the lab says you heard it',d==['c4_offer'],d)
    pg.evaluate("ST.get().flags.tk_c4_offer=0;ST.get().flags.c4_offer=0;ST.get().deals.push({id:'gh_fair:walk'})");s,d=ids_done(pg)
    chk('ch4: an offer you settled earlier counts as heard',d==['c4_offer'],d)
    pg.evaluate("ST.friend('Toosha',2)");s,d=ids_done(pg);chk('ch4: Toosha\'s two steps are derived',len(d)==3,d)
    pg.evaluate("PROG.camp=28;for(let s=2;s<=28;s++)ST.invite(s)");pg.evaluate("ST.decide(4,'share')")
    # --- chapter 5 ---
    s=snap(pg);chk('ch5: Sovereign City tasks',s['chapter']==5 and s['scene']=='sov')
    post(pg,{'pp3d':1,'t':'task','id':'c5_offers'});pg.evaluate("ST.friend('Jermimah',1);PROG.pilg.sov=1");s,d=ids_done(pg)
    chk('ch5: all three tasks done (offers via the lab, Okafor and the shrine derived)',len(d)==3,d)
    cur=pg.evaluate("(()=>{const o=ST.objectives(5).find(x=>!x.d);return o&&o.id})()");chk('ch5: next objective is the finale',cur=='c5_finale',cur)
    pg.evaluate("PROG.camp=35;for(let s=2;s<=35;s++)ST.invite(s)");pg.evaluate("ST.decide(5,'share')")
    chk('after the last decision the tracker is off for good',snap(pg)['on']==False)
    chk('game: no page errors',not errs,errs);pg.context.close()
    # --- the real lab inside the game page: mirror, chip, taps ---
    pg,errs=game_ctx(b)
    pg.evaluate("PROG.hands=40;saveProg&&saveProg(true)");pg.evaluate("TW.sc='town';openTown()")
    for i in range(70):
        if pg.evaluate("!!(TW3&&TW3.fr&&TW3.fr.contentWindow&&TW3.fr.contentWindow.__T3&&TW3.ready)"):break
        pg.wait_for_timeout(700)
    pg.wait_for_timeout(3500)
    for _ in range(4):
        pg.evaluate("[...document.querySelectorAll('#chov .ft button')].forEach(b=>/Skip|Continue/.test(b.textContent)&&b.click())");pg.wait_for_timeout(700)
    F=[f for f in pg.frames if 'town3.html' in f.url][0]
    F.evaluate("window.__T3.epic.skip&&window.__T3.epic.skip()");pg.wait_for_timeout(1500)
    st=F.evaluate("window.__T3.TK.state()");chk('real lab: the game mirrored chapter 1 (3 tasks, on)',st['on'] and st['chapter']==1 and len(st['list'])==3 and st['scene']=='town',st['chapter'])
    chk('real lab: the data (cfg) arrived with the first message',F.evaluate("!!(window.__T3.TK.cfg&&window.__T3.TK.cfg.tasks.c1_meet)"))
    chk('real lab: chip is visible',F.evaluate("window.__T3.TK.chipOn"))
    if SHOT:pg.screenshot(path=os.path.join(SHOT,'tasks_game_chip.png'))
    names=CFG['tasks']['c1_meet']['npcs']
    for n in names:F.evaluate(TAPNPC,n);pg.wait_for_timeout(900)
    pg.wait_for_timeout(1500)
    chk('real lab: four real taps set the game flag once',pg.evaluate("ST.get().flags.tk_c1_meet===1"),pg.evaluate("JSON.stringify(PROG.met)"))
    st=F.evaluate("window.__T3.TK.state()");chk('real lab: the chip counts down from the game\'s answer',any(x['id']=='c1_meet' and x['done'] for x in st['list']),[x['done'] for x in st['list']])
    chk('real lab: no page errors',not errs,errs);pg.context.close()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    PART=os.environ.get('PART','ABC')
    if 'A' in PART:partA(b)
    if 'B' in PART:part_triggers(b)
    if 'C' in PART:partB(b)
    b.close()
print('FAILS',fails);sys.exit(1 if fails else 0)
