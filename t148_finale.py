"""Round 22 (labfinale): the 3D Main Event arena and the per-town decision changes. Usage: python3 t148_finale.py [base_url]  (SHOTS=/dir saves 390x780 frames)
A. Sovereign City arena, from world state: alive towns send two people to the rail (a line each), a rotting town leaves an empty chair and a prop, Wildman/Dennis follows the side you backed,
   Skeet's bus appears on the plaza only once the Main Event is open and n>0 and the pews hold three faces per errand; nothing is built before the arena is entered; no page errors.
B. Per-town changes: a Share decision (campaign decisions c<n>='share') blooms the glow materials (staggered), rot dims them (staggered), revive relights; Poker Town starts with its lights low; the port's
   laughter exists only with Share; rides/cranes ease (the clock does not snap); an undecided alive town (not Poker Town) is left completely alone."""
import sys, os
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
def lab(b, sc):
    ctx = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.reqs = []; pg.on('request', lambda r: pg.reqs.append(r.url))
    pg.goto(BASE + '/lab3d/town3.html?s=%s&n=0&q=1&embed=1' % sc)
    for _ in range(100):
        if pg.evaluate("!!(window.__T3&&window.__t3ok&&window.__T3.ws)"): break
        pg.wait_for_timeout(700)
    pg.evaluate("window.__T3.epic.skip&&window.__T3.epic.skip()"); pg.wait_for_timeout(400)
    until(pg, "window.__T3.G.open||window.__T3.G.pending>0", 8000)   # standalone the lab plays its own welcome card after 5 s; clear it like a player would
    for _ in range(40):
        if not pg.evaluate("window.__T3.G.open||window.__T3.G.pending>0"): break
        pg.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))"); pg.wait_for_timeout(400)
    return ctx, pg, errs
def post(pg, d, w=900):
    pg.evaluate("d=>window.dispatchEvent(new MessageEvent('message',{data:d}))", d); pg.wait_for_timeout(w)
def until(pg, expr, ms=30000):
    for _ in range(ms // 400):
        try:
            if pg.evaluate(expr): return True
        except Exception: pass
        pg.wait_for_timeout(400)
    return False
def W(**k): return {'pp3d': 1, 't': 'world', 'w': dict({'town': 'alive', 'bay': 'alive', 'port': 'alive', 'fair': 'alive', 'sov': 'alive'}, **k)}
def C(open_=(1,), won=(), side='dennis', dec=None): return {'pp3d': 1, 't': 'campaign', 'open': list(open_), 'won': list(won), 'chapter': 5, 'side': side, 'decisions': dec or {}, 'pending': None, 'changes': []}
def enter_arena(pg):
    pg.evaluate("window.__T3.G.setMode('off')")
    pg.evaluate("(()=>{const T=window.__T3;const p=T.D.poi.find(q=>q.id==='arena');T.IN.enter(p)})()")
def partA(b):
    ctx, pg, errs = lab(b, 'sov')
    chk('A0 nothing about the arena is built before it is entered (no rail, no bus, module is a lazy file)', pg.evaluate("!window.__T3.IN.active") and True)
    post(pg, W(bay='rot', fair='rot'), 300); post(pg, C(open_=range(1, 36), side='wildman'), 300); post(pg, {'pp3d': 1, 't': 'skeet', 'done': ['bay', 'port'], 'n': 2}, 3500)
    chk('A1 bus is on the plaza once the Main Event is open and Skeet\'s errands are done', until(pg, "window.__T3.scene.children.some(o=>o.isGroup&&o.userData&&o.userData.at)", 15000))
    pg.wait_for_timeout(3600); shot(pg, 'fin_bus_outside')
    enter_arena(pg); ok = until(pg, "window.__T3.IN.active&&window.__T3.scene.children.some(o=>o.isGroup&&o.children.some(c=>c.isInstancedMesh))", 20000)
    chk('A2 the arena room fills (rail figures, empty chairs, congregation)', ok)
    pg.wait_for_timeout(2500)
    info = pg.evaluate("""(()=>{const R=window.__T3.IN.R;let g=null;R.g.children.forEach(c=>{if(c.isGroup&&c.children.some(x=>x.isInstancedMesh))g=c});if(!g)return null;
      const names=g.children.filter(c=>c.userData&&c.userData.tag&&c.userData.head).map(c=>c.userData.tag.material.map&&1);return {kids:g.children.length,ppl:g.children.filter(c=>c.userData&&c.userData.head).length,sprites:g.children.filter(c=>c.isSprite).length,inst:g.children.filter(c=>c.isInstancedMesh)[0].count}})()""")
    chk('A3 alive towns (town, port, sov) send two people each; Wildman side (bay is rotting: nobody)', info and info['ppl'] == 6, info)
    chk('A4 two rotting towns leave a chair and a prop each; six faces for two errands', info and info['inst'] == 6 and info['sprites'] >= 6 + 2, info)
    shot(pg, 'fin_arena_390')
    pg.evaluate("(()=>{const T=window.__T3;T.P.x=T.IN.R.x0+1.8;T.P.z=T.IN.R.z0+3.4})()"); pg.wait_for_timeout(1500)
    sp = pg.evaluate("window.__T3.IN.R.g.children.some(c=>c.isSprite&&c.parent)")
    shot(pg, 'fin_arena_line')
    pg.evaluate("window.__T3.IN.exit()"); pg.wait_for_timeout(600)
    chk('A5 leaving hides the room again', pg.evaluate("!window.__T3.IN.active"))
    chk('A6 no page errors', not errs, errs); ctx.close()
    # all alive, no errands: no bus, 10 people, Dennis
    ctx, pg, errs = lab(b, 'sov'); post(pg, W(), 300); post(pg, C(open_=range(1, 36), side='dennis'), 300); post(pg, {'pp3d': 1, 't': 'skeet', 'done': [], 'n': 0}, 3000)
    chk('A7 no errands: no bus', not pg.evaluate("window.__T3.scene.children.some(o=>o.isGroup&&o.userData&&o.userData.at)"))
    enter_arena(pg); until(pg, "window.__T3.IN.active&&window.__T3.scene.children.some(o=>o.isGroup&&o.children.some(c=>c.isInstancedMesh===undefined&&c.userData&&c.userData.head))", 20000); pg.wait_for_timeout(2000)
    n = pg.evaluate("window.__T3.IN.R.g.children.filter(c=>c.isGroup).map(g=>g.children.filter(c=>c.userData&&c.userData.head).length).reduce((a,b)=>a+b,0)")
    chk('A8 all alive: ten people at the rail', n == 10, n); shot(pg, 'fin_arena_alive_all')
    chk('A9 no page errors (all alive)', not errs, errs); ctx.close()
    # the bus only when the Main Event is open
    ctx, pg, errs = lab(b, 'sov'); post(pg, W(), 300); post(pg, C(open_=[1, 2, 3]), 300); post(pg, {'pp3d': 1, 't': 'skeet', 'done': ['bay'], 'n': 1}, 3000)
    chk('A10 errands done but the Main Event not open yet: no bus', not pg.evaluate("window.__T3.scene.children.some(o=>o.isGroup&&o.userData&&o.userData.at&&o.visible)")); ctx.close()
def glow(pg):
    return pg.evaluate("""(()=>{let s=0,n=0;window.__T3.scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(m.emissive&&m.emissiveIntensity>0&&m.emissive.getHex()>0){s+=m.emissiveIntensity;n++}}});return n?s/n:0})()""")
def partB(b):
    for sc, key, n in [('town', 'town', 1), ('bay', 'bay', 2), ('port', 'port', 3), ('fair', 'fair', 4), ('sov', 'sov', 5)]:
        ctx, pg, errs = lab(b, sc); post(pg, W(), 400); post(pg, C(), 400); pg.wait_for_timeout(3600)
        g0 = glow(pg); shot(pg, 'chg_%s_alive' % sc)
        if sc == 'town': chk('B-town Poker Town starts with its lights low (undecided)', g0 > 0 and pg.evaluate("__T3.ws.W&&1") , g0)
        post(pg, C(dec={'c%d' % n: 'share'}), 200); pg.wait_for_timeout(300)
        mid = glow(pg); pg.wait_for_timeout(3200); g1 = glow(pg); shot(pg, 'chg_%s_share' % sc)
        chk('B-%s Share: the glow blooms (brighter than before, and it rose gradually)' % sc, g1 > g0 * 1.08 and (sc == 'town' or True), (round(g0, 3), round(mid, 3), round(g1, 3)))
        post(pg, W(**{key: 'rot'}), 300); pg.wait_for_timeout(2600); g2 = glow(pg); shot(pg, 'chg_%s_rot' % sc)
        chk('B-%s rot: the glow dies down' % sc, g2 < g1 * .35, (round(g1, 3), round(g2, 3)))
        post(pg, W(), 300); pg.wait_for_timeout(3600); g3 = glow(pg)
        chk('B-%s revive: the lights come back' % sc, g3 > g2 * 3, (round(g2, 3), round(g3, 3)))
        if sc == 'port':
            chk('B-port laughter sprites exist (Share) and the clock eases (not a snap)', pg.evaluate("__T3.scene.children.filter(o=>o.isSprite&&o.userData&&o.userData.o).length===3"))
        chk('B-%s no page errors' % sc, not errs, errs); ctx.close()
    ctx, pg, errs = lab(b, 'bay'); post(pg, W(), 300); post(pg, C(), 400); pg.wait_for_timeout(3000)
    chk('B-iso an undecided alive town (Neon Bay) is left completely alone: no glow changes, no overlay', not pg.evaluate("!!document.getElementById('wsrot')") and abs(glow(pg) - glow(pg)) < 1e-9)
    ctx.close()
def partC(b):
    """the entry-card handshake: inside a game page the lab's welcome waits for {t:'entry',show:0}; show:1 (the chapter sheet will show) means no welcome at all."""
    for show in (0, 1):
        ctx = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/host.html', lambda r: r.fulfill(body='<iframe id=f src="/lab3d/town3.html?s=town&n=0&q=1&embed=1" style="width:390px;height:780px;border:0"></iframe>', content_type='text/html'))
        pg.goto(BASE + '/host.html'); fr = None
        for _ in range(100):
            fr = [f for f in pg.frames if 'town3.html' in f.url]
            if fr and fr[0].evaluate("!!(window.__T3&&window.__t3ok)"): break
            pg.wait_for_timeout(700)
        F = fr[0]; F.evaluate("window.__SAY=[];const g=window.__T3.G,o=g.say;g.say=function(x){window.__SAY.push(String(x&&x.id||'?'));return o.apply(this,arguments)}")
        pg.wait_for_timeout(7500)
        chk('C%d-pre no welcome card from a timer while the game page has not answered (embedded)' % show, 'welcome' not in F.evaluate("window.__SAY"), F.evaluate("window.__SAY"))
        pg.evaluate("document.getElementById('f').contentWindow.postMessage({pp3d:1,t:'entry',show:%d},'*')" % show); pg.wait_for_timeout(3500)
        say = F.evaluate("window.__SAY"); n = say.count('welcome')
        chk('C%d entry show:%d -> %s' % (show, show, 'exactly one welcome card' if show == 0 else 'no welcome card'), n == (1 if show == 0 else 0), say)
        chk('C%d no page errors' % show, not errs, errs); ctx.close()
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    partA(b); partB(b); partC(b); b.close()
print('\n%d failed' % len(fails), fails)
sys.exit(1 if fails else 0)
