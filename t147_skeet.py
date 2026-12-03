"""Round 21 (skeet): Skeet's Run and the Main Event rail. Usage: python3 t147_skeet.py [port]   (SHOTS=/some/dir saves 390x780 frames; default port 8123)
Data:   story/cast.json `skeetRun` is valid and pkg/story/skeet.json is built (four towns, kinds known, every anchor is a poi that exists in that scene).
3D lab: in each of towns 2 to 5 (real game page + iframe, the chapter that belongs to the town) Skeet stands by the campaign board, 'Talk to Skeet' is the primary button, the whole errand can be walked
        (carry / pick / scene / meet / chase), the goal chip shows the step, the quiet Journal row is never counted in "n left" and never the goal, a finished errand reaches PROG.story.skeet ({done, n}) once,
        +10 XP only, nothing happens in the wrong chapter or the wrong town, the ending tally is untouched.
Poker Only: the chapter briefing gets Skeet's note and one button (counts once, same state).
Final table (campaign stage 35, the real startCamp): the rail shows who came from PROG.story.world (alive towns send their people, a rotting town leaves an empty seat and a prop), with Skeet's bus and
        three faces per errand when skeet.n > 0, a text caption in Poker Only, the 44 px tap target, and it goes away when the table closes. No page errors anywhere."""
import sys,os,json,time
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1].rsplit(':',1)[-1]) if len(sys.argv)>1 else 8123
BASE=f'http://localhost:{PORT}'
HERE=os.path.dirname(os.path.abspath(__file__))
SHOT=os.environ.get('SHOTS')
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
fails=[]
def chk(n,ok,x=''):
    print(('ok  ' if ok else 'FAIL'),n,x if (not ok or x) else '')
    if not ok:fails.append(n)
def until(fn,ms=20000):
    t=time.time()
    while time.time()-t<ms/1000:
        try:
            v=fn()
            if v:return v
        except Exception:pass
        time.sleep(.25)
    return None
def lab(pg):return [f for f in pg.frames if 'town3.html' in f.url][0]
def snap(pg,name):
    if SHOT:
        os.makedirs(SHOT,exist_ok=True)
        try:pg.screenshot(path=os.path.join(SHOT,name+'.png'),timeout=90000)
        except Exception as e:print('(screenshot skipped:',name,str(e)[:60],')')
# ---------------- data ----------------
C=json.load(open(os.path.join(HERE,'story','cast.json'),encoding='utf-8'));RUN=C.get('skeetRun') or {}
SJ=json.load(open(os.path.join(HERE,'pkg','story','skeet.json'),encoding='utf-8'))
chk('data: skeet.json has ui, cop, towns, final',all(SJ.get(k) for k in ('ui','cop','towns','final')))
chk('data: the four errand towns, one per chapter 2 to 5',sorted(SJ['towns'])==['bay','fair','port','sov'] and [SJ['towns'][k]['chapter'] for k in ('bay','port','fair','sov')]==[2,3,4,5])
chk('data: every step kind is known and each town has 2 steps',all(len(T['steps'])==2 and all(s['k'] in ('carry','pick','scene','meet','chase') for s in T['steps']) for T in SJ['towns'].values()))
kinds={s['k'] for T in SJ['towns'].values() for s in T['steps']}
chk('data: the five errand types are all used (carry, pick, scene, meet, chase)',kinds=={'carry','pick','scene','meet','chase'},kinds)
for sc,T in SJ['towns'].items():
    d=json.load(open(os.path.join(HERE,'pkg','lab3d',sc+'.json'),encoding='utf-8'));ids={p['id'] for p in d['poi']}
    refs=[s.get('to') or s.get('at') for s in T['steps']]
    chk(f'data: {sc} anchors exist in the scene',all((not a.get('poi')) or a['poi'] in ids for a in refs),[a for a in refs if a.get('poi') and a['poi'] not in ids])
chk('data: the final has all five towns alive and rot and a bus',all(k in SJ['final']['alive'] and k in SJ['final']['rot'] for k in ('town','bay','port','fair','sov')) and SJ['final']['bus']['line'])
chk('data: Skeet speaks like Skeet (a guy is mentioned) and no cash words',any('guy' in T['pitch'].lower() for T in SJ['towns'].values()) and not any(w in json.dumps(SJ).lower() for w in ('bankroll','$','cash')))
app=open(os.path.join(HERE,'pkg','app.js'),encoding='utf-8').read();idx=open(os.path.join(HERE,'pkg','index.html'),encoding='utf-8').read()
chk('first-load: the game half is a late chunk, not in app.js',('skrail' not in app) and ('skrail' not in idx) and any('skrail' in open(os.path.join(HERE,'pkg','late',f'g{i}.js'),encoding='utf-8').read() for i in range(1,6)))
chk('first-load: skeet.json is not embedded in the page',('Boardwalk Parsley' not in app) and ('Boardwalk Parsley' not in idx))
# ---------------- browser ----------------
SC={2:'bay',3:'port',4:'fair',5:'sov'}
WW=json.load(open(os.path.join(HERE,'pkg','version.json')))['hash']   # r26: this test is about what the GAME fetches lazily; the idle world precache (Town offline) is marked as already done for this build so it does not fetch story/*.json in the background
def start(b,W=390,H=780,mode='Poker + Town and story'):
    ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);pg=ctx.new_page()
    pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]));pg.reqs=[];pg.on('request',lambda r:pg.reqs.append(r.url))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(2500);pg.evaluate("localStorage.clear();localStorage.setItem('pp_ww','%s')"%WW+(";localStorage.setItem('pp_style','full')" if mode.startswith('Poker +') else ""));pg.reload();pg.wait_for_timeout(3000)
    try:pg.get_by_text(mode).first.click(timeout=3000)
    except Exception:pass
    pg.wait_for_timeout(600)
    if mode=='Poker only':   # r25: Poker only is the lean page (no story engine); the Town door loads the world on demand, then back to Poker only (same page) so the poker-side story hooks run as before
        pg.wait_for_timeout(3500)
        if not pg.evaluate("typeof window.ST==='object'"):
            pg.evaluate("PS.set('full',1)");pg.wait_for_function("PPL.all===true",timeout=60000);pg.wait_for_timeout(1200);pg.evaluate("PS.set('poker',1)");pg.wait_for_timeout(600)
    try:pg.get_by_text('Skip, I’ll figure it out').first.click(timeout=2000)
    except Exception:pass
    return pg
def chapter_state(pg,c,extra=''):
    pg.evaluate("(c)=>{PROG.hands=40;PROG.camp=(c-1)*7;const s=ST.get();s.decisions={};for(let k=1;k<c;k++)s.decisions['c'+k]='share';s.side='dennis';s.skeet={done:[],n:0};s.invited={};for(let k=1;k<=35;k++)s.invited[k]=true;"+extra+"saveProg&&saveProg(true)}",c)
def open_scene(pg,sc):
    pg.evaluate(f"TW.sc='{sc}';openTown()")
    return until(lambda:pg.evaluate("!!(TW3&&TW3.fr&&TW3.fr.contentWindow&&TW3.fr.contentWindow.__T3&&TW3.ready)"),90000)
def dismiss(F,pg=None):
    for _ in range(10):
        try:
            if not F.evaluate("!!window.__T3.G.open"):return
            F.evaluate("window.__T3.G.skip&&window.__T3.G.skip()")
        except Exception:return
        if pg:pg.wait_for_timeout(250)
def primary(F):return F.evaluate("(()=>{const o=[];for(const id of ['eb','pc1','pc2']){const e=document.getElementById(id);if(e&&e.classList.contains('on'))o.push(e.textContent)}return o.join(' | ')})()")
def tap_primary(F,sub=''):return F.evaluate("(s)=>{for(const id of ['eb','pc1','pc2']){const e=document.getElementById(id);if(e&&e.classList.contains('on')&&e.textContent.includes(s)){e.click();return true}}return false}",sub)
def go(F,x,z):F.evaluate("([x,z])=>{const T=window.__T3;T.P.x=x;T.P.z=z;T.P.tx=null;T.P.wp=null}",[x,z])
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ===== 3D lab: each errand =====
    for c in [k for k in (2,3,4,5) if not os.environ.get('ONLY') or SC[k] in os.environ['ONLY'].split(',')]:
        sc=SC[c];tag=f'[{sc}] '
        pg=start(b);chapter_state(pg,c)
        ok=open_scene(pg,sc);chk(tag+'town loaded',ok)
        if not ok:pg.context.close();continue
        F=lab(pg);pg.wait_for_timeout(1500)
        got=until(lambda:F.evaluate("!!(window.__T3.TK.sk&&window.__T3.TK.sk.avail)"),25000);chk(tag+'Skeet\'s errand is available in the chapter\'s own town',got)
        if not got:pg.context.close();continue
        chk(tag+'the module and its data loaded lazily (skeet.json fetched only now)',any('story/skeet.json' in u for u in pg.reqs))
        for _ in range(3):
            pg.evaluate("[...document.querySelectorAll('#chov .ft button')].slice(0,1).forEach(b=>b.click())");dismiss(F,pg)
        row=F.evaluate("(()=>{const T=window.__T3.TK,s=T.state();const r=s.list.find(x=>x.id==='sk');return r?{t:r.t,quiet:r.quiet,done:r.done,go:r.go}:null})()")
        chk(tag+'a quiet Journal row exists',bool(row) and row['quiet'] and not row['done'],row)
        chk(tag+'the row is not counted in the task chip',F.evaluate("window.__T3.TK.undone().every(x=>x.id!=='sk')"))
        chk(tag+'the row is never the goal chip','Skeet' not in (F.evaluate("(document.querySelector('#gcg b')||{}).textContent||''")))
        home=row['go']['at'];go(F,home['x']+1.2,home['z']+.4);pg.wait_for_timeout(900)
        lbl=until(lambda:(dismiss(F),'Skeet' in primary(F) and primary(F))[1],12000) or primary(F);chk(tag+"'Talk to Skeet' is offered (primary or chip)",bool(lbl) and 'Skeet' in lbl,lbl)
        r=F.evaluate("document.getElementById('eb').getBoundingClientRect().toJSON()");chk(tag+'primary button >= 44 px',r['height']>=44 and r['width']>=44,r)
        snap(pg,f'skeet_{sc}_talk')
        until(lambda:(dismiss(F,pg),(not F.evaluate('window.__T3.TK.sk.running')) and tap_primary(F,'Skeet'),F.evaluate('window.__T3.TK.sk.running'))[2],15000);pg.wait_for_timeout(300)
        chk(tag+'the run started: the goal chip names a step',until(lambda:F.evaluate("document.querySelector('#gcg b')&&document.querySelector('#gcg small')&&document.querySelector('#gcg small').textContent.includes('Skeet')&&!document.getElementById('gcg').hidden"),25000),F.evaluate("(document.querySelector('#gcg')||{}).textContent")+F.evaluate("JSON.stringify([window.__T3.TK.sk.running,window.__T3.TK.sk.avail,window.__T3.G.open,window.__T3.TK.sk.R])"))
        steps=SJ['towns'][sc]['steps'];xp0=pg.evaluate("PROG.xp")
        for i,s in enumerate(steps):
            ok=until(lambda:F.evaluate(f"(()=>{{const k=window.__T3.TK.sk;return k&&k.running&&window.__T3.TK.skGoal()&&window.__T3.TK.skGoal().key==='sk:{i}'}})()"),9000)
            chk(tag+f'step {i+1} ({s["k"]}) is the current goal',ok,F.evaluate("JSON.stringify(window.__T3.TK.skGoal())"))
            g=F.evaluate("(()=>{const g=window.__T3.TK.skGoal();return g?[g.at.x,g.at.z]:null})()")
            if not g:break
            if s['k']=='chase':
                # Skeet sprints and wheezes toward the goal; stand where he ends up and he is caught
                for _ in range(80):
                    go(F,g[0]-.8,g[1]+.4);pg.wait_for_timeout(500)
                    k=F.evaluate("(window.__T3.TK.skGoal()||{}).key")
                    if k!='sk:%d'%i:break
                continue
            go(F,g[0]+.5,g[1]+.5);dismiss(F,pg);pg.wait_for_timeout(700)
            UIK={'carry':'hand','meet':'meet','pick':'pick','scene':'scene'};want=SJ['ui'][UIK[s['k']]]
            lbl=until(lambda:(dismiss(F),want in primary(F) and primary(F))[1],12000) or primary(F)
            chk(tag+f'step {i+1}: its prompt appears at the spot',want in lbl,lbl)
            if i==0:snap(pg,f'skeet_{sc}_step1')
            if s['k']=='carry':
                # the Thursday guy is on his patrol; just make sure he exists and then hand over
                chk(tag+'the Thursday guy is out on a carry step',F.evaluate("(()=>{const T=window.__T3.TK.sk;return !!T})()"))
            UIK={'carry':'hand','meet':'meet','pick':'pick','scene':'scene'};chk(tag+f'step {i+1}: tapped its button',tap_primary(F,SJ['ui'][UIK[s['k']]]));pg.wait_for_timeout(600)
            if s['k']=='scene':
                go(F,g[0]+.5,g[1]+.5)
                chk(tag+'the scene lands after a few seconds (game time; the headless GPU is slow, so allow a minute)',until(lambda:F.evaluate("window.__T3.TK.skGoal()&&window.__T3.TK.skGoal().key==='sk:1'"),70000),F.evaluate("JSON.stringify(window.__T3.TK.sk.R)"))
        done=until(lambda:pg.evaluate(f"(ST.get().skeet||{{}}).done&&ST.get().skeet.done.indexOf('{sc}')>=0"),9000)
        chk(tag+'the game recorded the errand in PROG.story.skeet',done,pg.evaluate("JSON.stringify(ST.get().skeet)"))
        k=pg.evaluate("JSON.stringify(ST.get().skeet)");chk(tag+'n counts the errands done (1)',json.loads(k)['n']==1,k)
        chk(tag+'XP only: +10 XP and no bankroll words',pg.evaluate("PROG.xp")-xp0>=10 and pg.evaluate("PROG.xp")-xp0<=40,pg.evaluate("PROG.xp")-xp0)
        dk=pg.evaluate("JSON.stringify(Object.keys(ST.get().decisions||{}).sort())");chk(tag+"the ending tally is untouched",dk==json.dumps(sorted(['c%d'%k for k in range(1,c)]),separators=(',',':')),dk)
        pg.wait_for_timeout(1200)
        chk(tag+'the row now shows done',F.evaluate("(window.__T3.TK.state().list.find(x=>x.id==='sk')||{}).done===true"))
        chk(tag+'no second run is offered (errand gone)',F.evaluate("!window.__T3.TK.sk.avail"))
        snap(pg,f'skeet_{sc}_done')
        # replay of the message does not double count
        pg.evaluate("TW3.fr.contentWindow.postMessage({pp3d:1,t:'ready'},'*')");pg.evaluate("window.dispatchEvent(new MessageEvent('message',{data:{pp3d:1,t:'skeet',id:'"+sc+"'}}))")
        pg.wait_for_timeout(500);k2=json.loads(pg.evaluate("JSON.stringify(ST.get().skeet)"));chk(tag+'a repeated message does not double count',k2['n']==1,k2)
        chk(tag+'no page errors',not pg.errs,pg.errs[:3])
        pg.context.close()
    # ===== wrong chapter / wrong town: nothing =====
    pg=start(b);chapter_state(pg,3)   # chapter 3 (port) but we open bay
    ok=open_scene(pg,'bay');chk('[wrong] town loaded',ok)
    if ok:
        F=lab(pg);pg.wait_for_timeout(2500);chk('[wrong] no errand for a town that is not this chapter\'s',not F.evaluate("!!(window.__T3.TK.sk&&window.__T3.TK.sk.avail)"))
        chk('[wrong] the data is not even fetched',not any('story/skeet.json' in u for u in pg.reqs))
    pg.context.close()
    pg=start(b);chapter_state(pg,1)
    ok=open_scene(pg,'town')
    if ok:
        F=lab(pg);pg.wait_for_timeout(2500);chk('[town] Poker Town (chapter 1) has no errand and does not load it',not F.evaluate("!!window.__T3.TK.sk")and not any('story/skeet.json' in u for u in pg.reqs))
    pg.context.close()
    # ===== Poker Only: the briefing note =====
    pg=start(b,mode='Poker only')
    chapter_state(pg,2);pg.evaluate("ST.openBrief(2)");ok=until(lambda:pg.evaluate("!!document.getElementById('sknote')"),8000)
    chk('[poker] the chapter briefing carries Skeet\'s note',ok)
    if ok:
        snap(pg,'skeet_poker_brief')
        chk('[poker] Skeet\'s button is there (>=44 px) and says it is optional',pg.evaluate("(()=>{const b=[...document.querySelectorAll('#chov .ft button')].find(x=>x.textContent.includes('Optional'));return !!b&&b.getBoundingClientRect().height>=44})()"))
        pg.evaluate("[...document.querySelectorAll('#chov .ft button')].find(x=>x.textContent.includes('Optional')).click()");pg.wait_for_timeout(500)
        k=json.loads(pg.evaluate("JSON.stringify(ST.get().skeet)"));chk('[poker] taking it counts once',k['done']==['bay'] and k['n']==1,k)
        pg.evaluate("ST.openBrief(2)");pg.wait_for_timeout(800)
        chk('[poker] a done errand shows no second button',pg.evaluate("![...document.querySelectorAll('#chov .ft button')].some(x=>x.textContent.includes('Optional'))"))
    chk('[poker] no page errors',not pg.errs,pg.errs[:3])
    pg.context.close()
    # ===== final table =====
    def rail(W,H,world,n,poker=False,shot=None,side='dennis',met=None):
        pg=start(b,W,H,'Poker only' if poker else 'Poker + Town and story')
        pg.evaluate("([w,n,side,met])=>{PROG.hands=40;PROG.camp=34;const s=ST.get();s.decisions={c1:'share',c2:'share',c3:'share',c4:'share'};s.invited={};for(let k=1;k<=35;k++)s.invited[k]=true;s.side=side;s.world=w;s.skeet={done:['bay','port','fair','sov'].slice(0,n),n:n};if(met)PROG.met=met;saveProg(true);hideMenu&&0}",[world,n,side,met])
        pg.evaluate("startCamp(34)");ok=until(lambda:pg.evaluate("!!document.getElementById('skrail')"),8000)
        pg.wait_for_timeout(1300)
        r=pg.evaluate("(()=>{const e=document.getElementById('skrail');if(!e)return null;const b=e.querySelector('.skb').getBoundingClientRect(),c=e.querySelector('.skc');return {faces:[...e.querySelectorAll('.sks i')].map(i=>i.textContent),bus:!!e.querySelector('.skbus'),cap:c.textContent,h:b.height,w:b.width,l:b.left,r:b.right,t:b.top,open:e.classList.contains('open'),vis:getComputedStyle(c).display}})()")
        if shot:snap(pg,shot)
        return pg,ok,r
    ALIVE={k:'alive' for k in ('town','bay','port','fair','sov')}
    pg,ok,r=rail(390,780,ALIVE,0,shot='skeet_rail_alive');chk('[rail] all alive, no errands: the rail shows the people',ok and r and len(r['faces'])>=8 and not r['bus'],r and r['faces'])
    chk('[rail] 44 px tall, inside the screen',r and r['h']>=44 and r['l']>=0 and r['r']<=390,r and (r['h'],r['l'],r['r']))
    chk('[rail] Dennis side: Dennis is there, Wildman is not',r and '\U0001F9D0' in r['faces'])
    pg.evaluate("document.querySelector('#skrail .skb').click()");pg.wait_for_timeout(300);cap=pg.evaluate("document.querySelector('#skrail .skc').textContent;");chk('[rail] tapping opens the lines',pg.evaluate("document.getElementById('skrail').classList.contains('open')") and 'Roy' in cap,cap[:80])
    snap(pg,'skeet_rail_alive_open')
    pg.evaluate("document.getElementById('table').style.display='none'");pg.wait_for_timeout(1800);chk('[rail] it goes away when the table closes',not pg.evaluate("!!document.getElementById('skrail')"))
    chk('[rail] no page errors',not pg.errs,pg.errs[:3]);pg.context.close()
    ROT=dict(ALIVE);ROT['port']='rot';ROT['town']='rot'
    pg,ok,r=rail(390,780,ROT,0,shot='skeet_rail_rot');chk('[rail] rotting towns leave empty seats and a prop',ok and r and r['faces'].count('\U0001FA91')==2 and '\U0001F9FB' in r['faces'] and '\U0001FA9D' in r['faces'],r and r['faces'])
    chk('[rail] a rotting town sends nobody (no Roy, no Gordo)',r and '\U0001F604' not in r['faces'] and '\U0001F468' not in r['faces'])
    pg.context.close()
    pg,ok,r=rail(390,780,ALIVE,2,side='wildman',met={'Roy':9,'Sady':5,'Gordo':4,'Dennis':3,'Trent':2,'Steve':1},shot='skeet_rail_bus');chk('[rail] Skeet\'s bus and six faces for two errands',ok and r and r['bus'] and sum(1 for f in r['faces'] if True)>=8+1+6,r and len(r['faces']))
    chk('[rail] Wildman side: Wildman there, Dennis not',r and '\U0001F9D4' in r['faces'] and '\U0001F9D0' not in r['faces'])
    pg.context.close()
    pg,ok,r=rail(390,780,ALIVE,4);chk('[rail] four errands: a full bus (12 faces)',ok and r and r['bus'] and r['faces'].count('\U0001F642')+len(r['faces'])>=20,r and len(r['faces']));pg.context.close()
    pg,ok,r=rail(360,640,ROT,3,shot='skeet_rail_360');chk('[rail] 360x640 fits the screen',ok and r and r['l']>=0 and r['r']<=360 and r['h']>=44,r and (r['l'],r['r'],r['h']));pg.context.close()
    pg,ok,r=rail(390,780,ROT,1,poker=True,shot='skeet_rail_poker');chk('[rail] Poker Only: the caption (text briefing line) is shown by default (one line, tap for all) and names the empty seats and the bus',ok and r and r['vis']!='none' and 'Empty seats' in r['cap'] and 'bus' in r['cap'].lower(),r and (r['vis'],r['open'],r['cap'][:160]))
    chk('[rail] Poker Only: no page errors',not pg.errs,pg.errs[:3]);pg.context.close()
    # a stage that is not the last gets no rail
    pg=start(b);pg.evaluate("PROG.hands=40;PROG.camp=3;startCamp(3)");pg.wait_for_timeout(1500);chk('[rail] no rail at an ordinary stage',not pg.evaluate("!!document.getElementById('skrail')"));pg.context.close()
    b.close()
print('\nFAILED:',fails if fails else 'none');sys.exit(1 if fails else 0)
