"""Round 21 (worldstate): per-town alive/rot world state, menu skin, replay loop, run counter, lab rot look.
Usage: python3 t146_world.py [base_url, default http://localhost:8123]   (SHOTS=/some/dir saves 390x780 frames: rot per town, alive, menu skins)
Part A (game page): defaults (all alive, run 1, skeet {done:[],n:0}); setWorld persists across a reload; ST.decide maps Share -> alive and Shortcut -> rot; a later shared-table decision revives the nearest
  earlier rotted town (and says so); the menu skin attribute follows the world (none / warm / mid / dim) with CSS variables only; the decision sheet shows the returning tempter's offer on run 2+ in a thriving town and
  the revive line in a rotted town; the replay loop (ST.newRun after an ending): run counter +1, world / XP / wardrobe kept, story progress reset, ending cleared, camp 0; cast lines: rotLine is stable per person,
  run greetings come from the data; no page errors.
Part B (lab, embed): each of the five scenes gets {t:'world'}: rot shows the overlay, litter and boards (one instanced mesh), dimmed lights, zombie pose and a stopped clock; alive restores everything (revive);
  an alive town is never touched (no overlay, no litter); the lab never throws."""
import sys, os, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123'
SHOT = os.environ.get('SHOTS')
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
fails = []
def chk(n, ok, x=''):
    print(('ok   ' if ok else 'FAIL ') + n, x if (not ok or x) else '')
    if not ok: fails.append(n)
def shot(pg, name):
    if SHOT:
        os.makedirs(SHOT, exist_ok=True)
        try: pg.screenshot(path=os.path.join(SHOT, name + '.png'), timeout=120000)
        except Exception as e: print('note  screenshot', name, 'failed:', str(e)[:80])
def game(b, clear=True):
    ctx = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True, service_workers='block')   # the auto-update reload would race the checks
    ctx.route('**/*supabase*/**', lambda r: r.abort()); ctx.route('**://cdn.jsdelivr.net/**', lambda r: r.abort()); ctx.route('**://unpkg.com/**', lambda r: r.abort())   # no cloud account: saves go to localStorage, so persistence is deterministic
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(3000)
    if clear:
        pg.evaluate("localStorage.clear();localStorage.setItem('pp_guide','off');localStorage.setItem('pp_style','full')"); pg.reload()   # r26: an empty profile is lean until it chooses; these tests are about the world, so they choose Poker + Town first
    for _ in range(40):
        if pg.evaluate("!!(window.ST&&ST.setWorld&&window.PPL&&PPL.done)"): break
        pg.wait_for_timeout(400)
    pg.wait_for_timeout(600)
    return ctx, pg, errs
def partA(b):
    ctx, pg, errs = game(b)
    chk('A0 late block loaded: ST.world / setWorld / newRun exist', pg.evaluate("typeof ST.world==='function'&&typeof ST.setWorld==='function'&&typeof ST.newRun==='function'"))
    chk('A1 default: every town alive, run 1, skeet {done:[],n:0}', pg.evaluate("['town','bay','port','fair','sov'].every(k=>ST.world(k)==='alive')&&ST.run()===1&&JSON.stringify(ST.get().skeet)==='{\"done\":[],\"n\":0}'"))
    chk('A2 no skin attribute on a fresh save', pg.evaluate("!document.documentElement.getAttribute('data-ws')"))
    chk('A3 bad keys and values are refused', pg.evaluate("ST.setWorld('mars','rot')===false&&ST.setWorld('bay','rotten')===false&&ST.world('mars')==='alive'"))
    # persistence
    pg.evaluate("ST.setWorld('bay','rot')"); pg.wait_for_timeout(400)
    chk('A4 setWorld flips one town only', pg.evaluate("ST.world('bay')==='rot'&&ST.world('town')==='alive'&&ST.world('port')==='alive'"))
    chk('A5 the lab mirror payload carries the state', pg.evaluate("ST.worldAll().bay==='rot'&&Object.keys(ST.worldAll()).length===5"))
    pg.reload()
    for _ in range(40):
        if pg.evaluate("!!(window.ST&&ST.setWorld&&window.PPL&&PPL.done)"): break
        pg.wait_for_timeout(400)
    chk('A6 the state persists across a reload', pg.evaluate("ST.world('bay')==='rot'&&ST.world('town')==='alive'"))
    chk('A6b ...and is in PROG.story.world (the shared contract)', pg.evaluate("PROG.story.world.bay==='rot'"))
    # skin
    sk = lambda: pg.evaluate("document.documentElement.getAttribute('data-ws')")
    chk('A7 one rot town, nothing else decided: skin mid', sk() == 'mid', sk())
    pg.evaluate("ST.setWorld('port','rot');ST.setWorld('fair','rot')")
    chk('A8 three rot towns: skin dim', sk() == 'dim', sk())
    pg.evaluate("document.getElementById('menu').style.display='flex'")
    cv = pg.evaluate("getComputedStyle(document.getElementById('menu')).getPropertyValue('--bg').trim()")
    chk('A8b the dim skin is CSS variables on the menu', cv == '#0b1310', cv); shot(pg, 'menu_dim')
    pg.evaluate("['town','bay','port','fair','sov'].forEach(k=>ST.setWorld(k,'alive'))")
    chk('A9 every town decided alive: skin warm', sk() == 'warm', sk()); shot(pg, 'menu_warm')
    cv = pg.evaluate("getComputedStyle(document.getElementById('menu')).getPropertyValue('--bg').trim()")
    chk('A9b the warm skin is CSS variables too', cv == '#0b2b21', cv)
    pg.evaluate("document.getElementById('menu').style.display='none'")
    # decisions -> world (the real ST.decide path)
    pg.evaluate("PROG.camp=7;for(let s=2;s<=7;s++)ST.invite(s)")
    ok1 = pg.evaluate("ST.decide(1,'short')")
    chk('A10 Shortcut at the first decision rots Poker Town', ok1 and pg.evaluate("ST.world('town')==='rot'&&ST.get().wset.town===1"))
    pg.evaluate("PROG.camp=14;for(let s=2;s<=14;s++)ST.invite(s);ST.side('wildman')")
    ok2 = pg.evaluate("ST.decide(2,'share')")
    chk('A11 Share at chapter 2 makes Neon Bay alive AND starts reviving the nearest earlier rotted town', ok2 and pg.evaluate("ST.world('bay')==='alive'&&ST.world('town')==='alive'"))
    pg.evaluate("PROG.camp=21;for(let s=2;s<=21;s++)ST.invite(s)")
    ok3 = pg.evaluate("ST.decide(3,'short')")
    chk('A12 Shortcut at chapter 3 rots the port and revives nobody', ok3 and pg.evaluate("ST.world('port')==='rot'&&ST.world('bay')==='alive'&&ST.world('town')==='alive'"))
    pg.evaluate("PROG.camp=28;for(let s=2;s<=28;s++)ST.invite(s)")
    pg.evaluate("ST.decide(4,'share')")
    chk('A13 Share at chapter 4 turns the fair alive and revives the port (nearest earlier rot)', pg.evaluate("ST.world('fair')==='alive'&&ST.world('port')==='alive'"))
    # the decision sheet: offers and revive lines (data loads lazily)
    pg.wait_for_timeout(800)
    chk('A14 world.json loaded lazily', pg.evaluate("!!ST.worldData()&&!!ST.worldData().offers&&!!ST.worldData().rot"))
    pg.evaluate("ST.setWorld('sov','rot')")
    B = pg.evaluate("(()=>{const B=ST.decisionData(5);const c={share:Object.assign({},B.share),short:Object.assign({},B.short),scene:B.scene.slice()};ST.worldOffer(5,c);return {share:c.share.sub,n:c.scene.length-B.scene.length}})()")
    chk('A15 a rotted town adds the revive line to the shared option', 'skyline' in B['share'].lower() or 'relight' in B['share'].lower(), B['share'][-70:])
    pg.evaluate("ST.setWorld('sov','alive')")
    B1 = pg.evaluate("(()=>{const B=ST.decisionData(5);const c={share:Object.assign({},B.share),short:Object.assign({},B.short),scene:B.scene.slice()};ST.worldOffer(5,c);return {l:c.short.label,n:c.scene.length-B.scene.length}})()")
    chk('A16 run 1, thriving town: the offer is unchanged', B1['n'] == 0 and 'better offer' not in B1['l'], B1)
    # replay loop
    pg.evaluate("ST.get().ending='A';ST.get().run=1;PROG.xp=1234;ST.get().skeet={done:['x'],n:1}")
    xp0 = pg.evaluate("PROG.xp|0"); w0 = pg.evaluate("JSON.stringify(ST.worldAll())")
    chk('A17 newRun refuses without an ending', pg.evaluate("(()=>{const e=ST.get().ending;ST.get().ending=null;const r=ST.newRun();ST.get().ending=e;return r===false})()"))
    pg.evaluate("ST.setWorld('town','rot')"); w0 = pg.evaluate("JSON.stringify(ST.worldAll())")
    pg.evaluate("window.__mark=1;ST.newRun()")
    pg.wait_for_timeout(1500)
    chk('A17b no page reload (a signed-in cloud save could lose the race with a reload)', pg.evaluate("window.__mark===1&&ST.run()===2&&PROG.camp===0"))
    pg.reload()      # persistence: the new run is in the saved progress
    for _ in range(40):
        if pg.evaluate("!!(window.ST&&ST.setWorld&&window.PPL&&PPL.done)"): break
        pg.wait_for_timeout(400)
    chk('A18 run counter went to 2', pg.evaluate("ST.run()===2"), pg.evaluate("ST.run()"))
    chk('A19 the world carried over unchanged', pg.evaluate("JSON.stringify(ST.worldAll())") == w0)
    chk('A20 XP kept', pg.evaluate("PROG.xp|0") == xp0, (pg.evaluate("PROG.xp|0"), xp0))
    chk('A21 story progress reset: no decisions, chapter 1, camp 0, no ending, no side', pg.evaluate("Object.keys(ST.get().decisions).length===0&&ST.chapter()===1&&(PROG.camp|0)===0&&!ST.get().ending&&ST.side()==null"))
    chk('A22 skeet progress reset to {done:[],n:0}', pg.evaluate("JSON.stringify(ST.get().skeet)==='{\"done\":[],\"n\":0}'"))
    chk('A23 the last ending is remembered', pg.evaluate("ST.get().lastEnding==='A'"))
    # run 2: rotted town reopens; thriving town gets the better offer
    pg.wait_for_timeout(900)
    pg.evaluate("PROG.camp=7;for(let s=2;s<=7;s++)ST.invite(s)")
    chk('A24 run 2: the first decision is open again in a rotted Poker Town', pg.evaluate("ST.pending()&&ST.pending().t==='decide'&&ST.pending().c===1"))
    R1 = pg.evaluate("(()=>{const B=ST.decisionData(1);const c={share:Object.assign({},B.share),short:Object.assign({},B.short),scene:B.scene.slice()};ST.worldOffer(1,c);return c.share.sub})()")
    chk('A25 ...and its shared option says it can bring the town back', 'lights' in R1.lower(), R1[-60:])
    pg.evaluate("ST.setWorld('bay','alive')")
    R2 = pg.evaluate("(()=>{const B=ST.decisionData(2);const c={share:Object.assign({},B.share),short:Object.assign({},B.short),scene:B.scene.slice()};ST.worldOffer(2,c);return {l:c.short.label,n:c.scene.length-B.scene.length}})()")
    chk('A26 run 2: a thriving town gets the returning tempter\'s better offer', R2['n'] == 1 and 'better offer' in R2['l'], R2)
    # a rotted town: share revives
    pg.evaluate("ST.decide(1,'share')")
    chk('A27 run 2: Share at the rotted town revives it', pg.evaluate("ST.world('town')==='alive'"))
    # cast lines
    ra = pg.evaluate("[ST.rotLine('Roy'),ST.rotLine('Roy'),ST.rotLine('Nobody Special'),ST.rotLine('Nobody Special')]")
    chk('A28 rot lines: Roy has his own worn line; others draw a stable default', ra[0] == ra[1] and ra[2] == ra[3] and ra[0] != ra[2] and len(ra[0]) > 5, ra)
    chk('A29 data: every key person has 1-2 rot lines, default pool 6+, run greetings for 2, 3 and 4+', pg.evaluate("(()=>{const D=ST.worldData();return Object.values(D.rot.people).every(a=>a.length>=1&&a.length<=2)&&Object.keys(D.rot.people).length>=20&&D.rot.default.length>=6&&['2','3','4'].every(k=>D.runs[k].length>=4)&&/Back so soon/.test(D.runs['2'][0])&&/You again/.test(D.runs['3'][0])})()"))
    # Next Up after an ending
    pg.evaluate("ST.get().ending='B'")
    nu = pg.evaluate("(()=>{let o=null;const r=ST.nextUp((ic,t,s,fn)=>{o={ic,t,s};return o});return o})()")
    chk('A30 Next Up offers the next run after an ending', bool(nu) and 'Run 3' in nu['t'], nu)
    pg.evaluate("ST.openNewRun()"); pg.wait_for_timeout(300)
    chk('A31 the new-run sheet opens, two 44px+ buttons', pg.evaluate("(()=>{const o=document.getElementById('wsov');if(!o)return false;const b=[...o.querySelectorAll('button')];return b.length===2&&b.every(x=>x.getBoundingClientRect().height>=44)})()"))
    shot(pg, 'newrun_sheet')
    pg.evaluate("document.querySelectorAll('#wsov button')[1].click()")
    chk('A32 Not yet closes it and changes nothing', pg.evaluate("!document.getElementById('wsov')&&ST.run()===2"))
    chk('A33 no page errors (game)', not errs, errs)
    ctx.close()
def lab(b, sc, extra=''):
    ctx = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(BASE + '/lab3d/town3.html?s=%s&n=0&q=1&embed=1%s' % (sc, extra))
    for _ in range(100):
        if pg.evaluate("!!(window.__T3&&window.__t3ok&&window.__T3.ws)"): break
        pg.wait_for_timeout(700)
    pg.evaluate("window.__T3.epic.skip&&window.__T3.epic.skip()"); pg.wait_for_timeout(500)
    for _ in range(40):                                  # the entry guide card freezes the town a few seconds after the load; skip it like a player would
        if pg.evaluate("window.__T3.G.frozen"): break
        pg.wait_for_timeout(500)
    for _ in range(6):
        if not pg.evaluate("window.__T3.G.locked||window.__T3.G.open||window.__T3.G.frozen"): break
        pg.evaluate("window.__T3.G.skip()"); pg.wait_for_timeout(1500)
    return ctx, pg, errs
def until(pg, expr, ms=45000):
    for _ in range(ms // 500):
        if pg.evaluate(expr): return True
        pg.wait_for_timeout(500)
    return False
def post(pg, d, w=1800):
    pg.evaluate("d=>window.dispatchEvent(new MessageEvent('message',{data:d}))", d); pg.wait_for_timeout(w)
def partB(b):
    W = lambda **k: {'pp3d': 1, 't': 'world', 'w': dict({'town': 'alive', 'bay': 'alive', 'port': 'alive', 'fair': 'alive', 'sov': 'alive'}, **k)}
    for sc in ['town', 'bay', 'port', 'fair', 'sov']:
        ctx, pg, errs = lab(b, sc)
        chk('B-%s alive at start: no overlay, no litter, lights untouched' % sc, pg.evaluate("(()=>{const w=__T3.ws;return w.rot===0&&!document.getElementById('wsrot')})()"))
        pre = pg.evaluate("[__T3.scene.children.filter(o=>o.isHemisphereLight).map(o=>o.intensity)[0]||0]")[0]
        post(pg, W(**{sc: 'alive'}), 600)
        chk('B-%s an alive message leaves an alive town completely alone' % sc, pg.evaluate("!document.getElementById('wsrot')&&__T3.ws.rot===0"))
        shot(pg, 'lab_%s_alive' % sc) if sc in ('port', 'fair') else None
        post(pg, W(**{sc: 'rot'}), 300); until(pg, '__T3.ws.k>=.999&&__T3.npcs.every(n=>n.obj.userData.head.rotation.x>.3||!__T3.ws.rot)')
        info = pg.evaluate("(()=>{const w=__T3.ws,o=document.getElementById('wsrot'),h=__T3.scene.children.find(o=>o.isHemisphereLight);const lit=__T3.scene.children.find(o=>o.isInstancedMesh&&o.userData.endFx);return {rot:w.rot,k:w.k,op:o?+o.style.opacity:-1,lit:!!lit&&lit.visible,n:lit?lit.count:0,hemi:h?h.intensity:0,tOff:w.tOff}})()")
        chk('B-%s rot: flag, overlay and litter/boards on, hemi light dimmed' % sc, info['rot'] == 1 and info['op'] > .9 and info['lit'] and info['n'] >= 20 and info['hemi'] < pre * .85, (info, pre))
        t1 = pg.evaluate("__T3.ws.tOff"); until(pg, '__T3.ws.tOff>%f+.2' % t1, 20000); t2 = pg.evaluate("__T3.ws.tOff")
        chk('B-%s rot: the ride/crane clock is stopped (tOff grows)' % sc, t2 > t1 + .15, (t1, t2))
        z = pg.evaluate("(()=>{const n=__T3.npcs[0];if(!n)return null;return {rx:n.obj.rotation.x,hx:n.obj.userData.head.rotation.x,c:n.obj.userData.head.material.color.getHex()}})()")
        chk('B-%s rot: people slump (lean, hanging head, grey-green face)' % sc, z is None or (z['rx'] > .1 and z['hx'] > .3 and z['c'] != 0xffffff), z)
        shot(pg, 'lab_%s_rot' % sc)
        if sc in ('port', 'bay'):
            post(pg, W(**{sc: 'alive'}), 300); until(pg, '__T3.ws.k<=.001')
            back = pg.evaluate("(()=>{const w=__T3.ws,o=document.getElementById('wsrot'),h=__T3.scene.children.find(o=>o.isHemisphereLight);const lit=__T3.scene.children.find(o=>o.isInstancedMesh&&o.userData.endFx);return {rot:w.rot,k:w.k,op:o?+o.style.opacity:-1,lit:lit?lit.visible:false,hemi:h?h.intensity:0}})()")
            chk('B-%s revive: rot flag off, overlay clear, litter hidden, light restored' % sc, back['rot'] == 0 and back['op'] == 0 and not back['lit'] and abs(back['hemi'] - pre) < .05, (back, pre))
            pg.wait_for_timeout(2800)   # rides and cranes ease up to speed over about 2 s (round 22); measure once they are at full speed
            n0 = pg.evaluate("__T3.ws.tOff"); pg.wait_for_timeout(2500); n1 = pg.evaluate("__T3.ws.tOff")
            chk('B-%s revive: the clock runs again' % sc, n1 == n0)
            shot(pg, 'lab_%s_revived' % sc)
        chk('B-%s no page errors (lab)' % sc, not errs, errs)
        ctx.close()
    # another town's rot does not touch this one
    ctx, pg, errs = lab(b, 'port')
    post(pg, W(bay='rot', fair='rot'), 800)
    chk('B-iso a message about other towns leaves this town alive', pg.evaluate("__T3.ws.rot===0&&!document.getElementById('wsrot')"))
    ctx.close()
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    partA(b); partB(b); b.close()
print('\n%d failed' % len(fails), fails)
sys.exit(1 if fails else 0)
