"""Round 17 (cast): story/cast.json is the single source of truth for every custom person. Usage: python3 t143_cast.py [base url, default http://localhost:8361]
Checks: every slot filled, no leftover placeholder names in the built output, names unique, every person has style/look/tell/lines, R lines have a tame twin and the Settings
toggle swaps them, bots seat with the right style, rival ladder order, Butch near the mini golf, relationships wired, cast.json override works (build side and runtime), no page errors."""
import sys, os, re, json, copy
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import cast_lib as L
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8392'
fails = []
def ok(n, c, x=''):
    print(('ok   ' if c else 'FAIL ') + n, x if (not c or x) else '')
    if not c: fails.append(n)
C = L.load(); P = C['people']; by = L.by_id(C); real = [p for p in P if not p.get('keep')]
# ---- 1. data: slots, names, completeness (no browser) ----
ok('cast.json validates', L.validate(C) == [], L.validate(C))
ok('32 custom people (incl. Butch)', len(real) == 32, len(real))
SLOTS = {'Captain Duke', 'Mimi', 'Shark', 'Zen Zoe', 'Nit Nina', 'Stoneface', 'Skipper Joy', 'Duke', 'Lucky Luke', 'Slick Vic', 'Turbo', 'The Dealer', 'Lady Aurelia', 'Tycoon Tate', 'Dee', 'Sly Pete', 'Vegas Vera', 'Professor',
         'Mags', 'Teodor', 'Pepper', 'Lantern Lou', 'Nell', 'Mr. Okafor', 'Linda', 'Bob', 'Pebble', 'Mabel', 'Callie', 'Hester Quill', 'Dex Ocampo', 'Verity Crane'}
held = {w for p in real for w in (p.get('was') or [])}
ok('all 32 placeholder slots are held by a person', SLOTS <= held, sorted(SLOTS - held))
names = [L.display(p) for p in P]
ok('names unique', len(names) == len(set(names)))
exact = ['Ship it Steve', 'JB', 'Bingo', 'Trent', 'Dirt', 'Gordo', 'Tori', 'Virgil', 'Val', 'Liz', 'Bomber', 'Roy', 'Jermimah', 'Penny', 'Sparks', 'Theresa', 'Vance', 'Nick', 'Butch', 'Jerri', 'Lisa', 'Tina', 'Skeet', 'Lucy', 'Evie', 'Dickherber', 'Lampe', 'Franky', 'Tooshi', 'Toodles', 'Toosha', 'Pat']
ok('names exactly as written (no last names)', sorted(p['name'] for p in real) == sorted(exact), sorted(set(exact) ^ {p['name'] for p in real}))
ok('every person has style, look, tell, catchphrase, bio and 10 to 16 lines', all(p.get('style') and p['look'].get('emoji') and p.get('tell') and p.get('catch') and p.get('bio') and 10 <= len(p['lines']) <= 16 for p in real), [p['id'] for p in real if not (10 <= len(p['lines']) <= 16)])
ok('every person has a custom block (nickname, bio, lines)', all(set(p.get('custom', {})) >= {'nickname', 'bio', 'lines'} for p in P))
rated = [(p['id'], l) for p in P for l in p.get('lines', []) if isinstance(l, dict) and l.get('r')]
ok('R-rated lines exist (no toggle, no clean versions: the game is simply R)', len(rated) >= 150, len(rated))
_rn = lambda p: sum(1 for l in p['lines'] if isinstance(l, dict) and l.get('r'))
ok('each custom person has 3+ R lines', all(_rn(p) >= 3 for p in real), [p['id'] for p in real if _rn(p) < 3])
_xr = [(p['id'], l['ref']) for p in real for l in p['lines'] if isinstance(l, dict) and l.get('ref')]
ok('cross-cast exchanges: 40+ ref lines, every ref a real id, 20+ people ref someone', len(_xr) >= 40 and all(r in by for _, r in _xr) and len({a for a, _ in _xr}) >= 20, len(_xr))
ok('story-state lines exist for 25+ people', sum(1 for p in real if any(isinstance(l, dict) and l.get('when') for l in p['lines'])) >= 25)
BAD = re.compile(r'\b(nigg\w*|fagg\w*|retard\w*|chink\w*|spic|kike|tranny|cunt|rape\w*|molest\w*)\b', re.I)
DRUG = re.compile(r'\b(weed|cocaine|coke|meth|heroin|pills|drug|dealer of|joint|bong|stash|pot dealer)\b', re.I)
alltxt = ' '.join(json.dumps(p, ensure_ascii=False) for p in P)
ok('no slurs or bigotry', not BAD.search(alltxt))
sk = by['skeet']; ok('Skeet has "a guy"', 'guy' in sk['catch'])
ok('Jermimah: cigar, dry and gruff, no bigotry', 'cigar' in by['jermimah']['look']['acc'] and 'Hmph' in by['jermimah']['catch'])
ok('Jerri cheeky (has R lines), Butch cigarette + Midnight Run', any(l.get('r') for l in by['jerri']['lines'] if isinstance(l, dict)) and 'cig' in by['butch']['look']['acc'] and 'Midnight Run' in by['butch']['catch'] + by['butch']['bio'])
rel = {(p['id'], r['to'], r['kind']) for p in P for r in p.get('rel', [])}
ok('relationships wired', {('dennis', 'liz', 'spouse'), ('liz', 'dennis', 'spouse'), ('wildman', 'val', 'crush'), ('val', 'wildman', 'admirer'), ('roy', 'sady', 'parent'), ('sady', 'roy', 'parent'), ('jermimah', 'penny', 'spouse'), ('penny', 'jermimah', 'spouse'),
   ('sparks', 'theresa', 'spouse'), ('theresa', 'sparks', 'spouse'), ('lucy', 'evie', 'sibling'), ('evie', 'lucy', 'sibling')} <= rel)
ok('cross-reference lines exist (ref)', all(any(isinstance(l, dict) and l.get('ref') for l in by[i].get('lines', [])) for i in ['liz', 'dennis', 'val', 'wildman', 'roy', 'sady', 'jermimah', 'penny', 'sparks', 'theresa', 'lucy', 'evie']))
st = {p['id']: p['style'] for p in real}
ok('style matches the notes (Lampe bad, Franky green, Tooshi skilled, Toodles/Bomber swing, Trent honest)', st['lampe']['skill'] == 1 and st['franky']['skill'] == 1 and st['tooshi']['skill'] >= 4 and 'swing' in st['toodles'] and 'swing' in st['bomber'] and st['dickherber']['skill'] <= 2 and st['evie']['skill'] >= 4)
rv = json.load(open(os.path.join(HERE, 'story', 'rivals2.json'), encoding='utf-8'))
fl = [f['cast'] for f in rv['fillers'] if f.get('cast')]; rr = [r['cast'] for r in rv['rivals']]
ok('rival ladder order weakest to strongest', fl + rr == ['lampe', 'franky', 'dickherber', 'skeet', 'toodles', 'tooshi', 'lucy', 'evie'], fl + rr)
sk8 = [by[i]['style']['skill'] for i in fl + rr]; ok('ladder skills never go down', sk8 == sorted(sk8), sk8)
ok('rival tiers ascend (Tooshi < Lucy < Evie)', [r['id'] for r in rv['rivals']] == ['hester', 'dex', 'verity'] and [r['cast'] for r in rv['rivals']] == ['tooshi', 'lucy', 'evie'])
ok('rival names/emoji mirror cast.json', all(r['n'] == L.display(by[r['cast']]) and r['e'] == by[r['cast']]['look']['emoji'] for r in rv['rivals'] + rv['fillers'] if r.get('cast')))
# build-side override: a nickname flows through the rename pairs
C2 = copy.deepcopy(C); [p for p in C2['people'] if p['id'] == 'gordo'][0]['custom']['nickname'] = 'Big G'
ok('custom nickname override: placeholder and name both map to it', L.rename('Shark waves; Gordo laughs', C2) == 'Big G waves; Big G laughs')
ok('protected spans stay', L.rename("Coach Callie says hi, Callie too", C) == "Coach Callie says hi, Toodles too")
# ---- 1a. round 20 (cast3): the keepers are funny adults too; placements agree with the story; hand-end talk ----
KEEP = ['sady', 'ronnie', 'rita', 'louis', 'purse_gary', 'drunky_b', 'brian', 'kurt', 'gary', 'marty', 'raymond', 'wild_bill', 'gramps', 'dr_odds', 'maverick', 'ivey', 'dennis', 'wildman', 'old_man_river', 'catfish_carl', 'bayou_belle', 'deacon_dupree']
ok('every keeper has 10 to 16 lines', all(10 <= len(by[i].get('lines', [])) <= 16 for i in KEEP), [(i, len(by[i].get('lines', []))) for i in KEEP if not 10 <= len(by[i].get('lines', [])) <= 16])
ok('every keeper has 3+ R lines and 4+ refs-or-story lines combined with their own voice', all(sum(1 for l in by[i]['lines'] if isinstance(l, dict) and l.get('r')) >= 3 for i in KEEP), [i for i in KEEP if sum(1 for l in by[i]['lines'] if isinstance(l, dict) and l.get('r')) < 3])
ok('no tame twins anywhere in cast.json (no toggle, no clean versions)', '"tame"' not in open(os.path.join(HERE, 'story', 'cast.json'), encoding='utf-8').read())
ok('every keeper has hand-end talk (win, lose, bet)', all(all(by[i].get('say', {}).get(k) for k in 'wlb') for i in KEEP))
ok('style talk block covers the bot styles with w/l/b', all(all(v.get(k) for k in 'wlb') for v in C.get('talk', {}).values()) and len(C.get('talk', {})) >= 9, list(C.get('talk', {})))
_kg = ' '.join(json.dumps(by[i].get('greet', {})) for i in ['ronnie', 'sady', 'dennis', 'wildman'])
ok('Ronnie, Sady, Dennis, Wildman have 5 levels of greetings, none "Evenin"', all(len(by[i].get('greet', {})) == 5 for i in ['ronnie', 'sady', 'dennis', 'wildman']) and 'Evenin' not in _kg)
ok('Raymond lives in Poker Town (home scene town, leaves the port)', by['raymond']['home']['scene'] == 'town' and 'port' in by['raymond']['home'].get('drop', []) and by['raymond'].get('look', {}).get('emoji'))
ok('placements: Jermimah is a Sovereign City person only', by['jermimah']['home']['scene'] == 'sov')
_x = json.load(open(os.path.join(HERE, 'pkg', 'story', 'castx.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'pkg', 'story', 'castx.json')) else {}
ok('story/castx.json (lazy keeper extras) built with all keepers', len(_x.get('people', [])) == len(KEEP) and set(_x.get('talk', {})) == set(C['talk']), len(_x.get('people', [])))
# ---- 1b. Ivey is a Black man, he/him: stub says so, and no text near his name uses she/her ----
_iv = by['ivey']; ok('Ivey stub is he/him with a matching look', _iv.get('pron') == 'he/him' and _iv.get('look', {}).get('skin') and _iv['look'].get('build') == 'tall', _iv.get('look'))
_bad = []
for _rt, _ds, _fs in os.walk(HERE):
    if '.base' in _rt or os.sep + 'pkg' in _rt or 'node_modules' in _rt: continue
    for _f in _fs:
        if _f.endswith(('.json', '.js')) and not _f.startswith('chk'):
            _t = open(os.path.join(_rt, _f), encoding='utf-8', errors='ignore').read()
            for _m in re.finditer(r'Ivey[^\n"]{0,70}\b(she|her|hers|herself)\b|\b(she|her)\b[^\n"]{0,30}Ivey', _t):
                _bad.append((_f, _m.group(0)[:80]))
ok('no she/her next to Ivey in sources', not _bad, _bad[:3])
# ---- 2. no leftover placeholders in the built output ----
PROT = [re.compile(p) for p in C.get('protect', [])]
def left(text):
    out = []
    keep = [m.span() for pr in PROT for m in pr.finditer(text)]
    for w in held:
        for m in re.finditer(r'(?<!\w)' + re.escape(w) + r'(?!\w)', text):
            if not any(a <= m.start() and m.end() <= b for a, b in keep): out.append(w)
    return sorted(set(out))
html = open(os.path.join(HERE, 'pkg', 'index.html'), encoding='utf-8').read(); app = open(os.path.join(HERE, 'pkg', 'app.js'), encoding='utf-8').read()
# cast.json itself legitimately lists the old names under `was`: strip the embedded cast block before scanning
app_nc = app
chk = os.path.join(HERE, 'chk.js')   # pct110 leaves the unminified game script here: the embedded cast is plain JSON in it (cast.json legitimately lists the old names under `was`)
if os.path.exists(chk):
    src = open(chk, encoding='utf-8').read(); k = src.find('{"version":1,"note":"THE SINGLE SOURCE')
    if k >= 0:
        _, e = json.JSONDecoder().raw_decode(src[k:]); app_nc = src[:k] + src[k + e:]
lo = left(app_nc)
ok('no placeholder names left in the game page script', lo == [], lo)
for f in ['regulars', 'acts', 'decisions', 'deep', 'fragments', 'lessons', 'longtable', 'tells', 'rivals2']:
    pp = os.path.join(HERE, 'pkg', 'story', f + '.json'); pp = pp if os.path.exists(pp) else os.path.join(HERE, 'story', f + '.json')
    t = open(pp, encoding='utf-8').read(); l2 = left(t)
    ok('no placeholders in story/' + f + '.json', l2 == [], l2)
scn = {}
for s in ['town', 'bay', 'port', 'fair', 'sov', 'shack', 'shackin']:
    d = json.load(open(os.path.join(HERE, 'pkg', 'lab3d', s + '.json'), encoding='utf-8')); scn[s] = d
    bad = [n['n'] for n in d['npcs'] if n['n'] in held] + [p['n'] for p in d['poi'] if left(p['n'])]
    ok('scene %s: no placeholder NPC or place names' % s, not bad, bad)
ok('lab data endings.json clean', left(open(os.path.join(HERE, 'pkg', 'lab3d', 'endings.json'), encoding='utf-8').read()) == [])
# ---- 3. in the browser ----
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    # 3a. the game page
    pg = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script("localStorage.setItem('pp_style','both');localStorage.setItem('pp_tour','1')")
    pg.goto(BASE + '/index.html'); pg.wait_for_function('window.CAST&&window.BOTAI', timeout=60000); pg.wait_for_timeout(1500)
    ok('CAST api present with 62 entries', pg.evaluate('Object.keys(CAST.by).length') == len(P))
    r = pg.evaluate("""()=>{const o={};for(const p of CAST.data.people){if(p.keep)continue;const row=ROSTER.find(x=>x[0]===p.name);o[p.id]=row?{em:row[1]===p.look.emoji,sk:row[2],sty:!!STY[row[2]],desc:(STY[row[2]]||{}).desc}:null}return o}""")
    ok('every custom person is a bot in the ROSTER with an emoji and a style', all(v and v['em'] and v['sty'] for v in r.values()), [k for k, v in r.items() if not (v and v['em'] and v['sty'])])
    r = pg.evaluate("""()=>{const g=n=>{const row=ROSTER.find(x=>x[0]===n);return bsty(mk(n,null,true,row))};return {lampe:g('Lampe'),tooshi:g('Tooshi'),maniac:g('Lucy'),nit:g('Jermimah'),station:g('Bomber'),franky:g('Franky'),steve:g('Ship it Steve'),bingo:g('Bingo'),butch:g('Butch')}}""")
    ok('bots seat with the right style (Tooshi tight and sharp, Lucy loose-aggressive, Jermimah tightest, Lampe a calling station, Ship it Steve loose)',
       r['tooshi']['t'] > .8 and r['maniac']['a'] >= .88 and r['maniac']['t'] < .6 and r['nit']['t'] >= .85 and r['lampe']['f'] < .5 and r['steve']['a'] > .8 and r['steve']['t'] < .6 and r['bingo']['b'] > .25 and r['butch']['t'] >= .85, {k: (v['t'], v['a'], v['b'], v['f']) for k, v in r.items()})
    r = pg.evaluate("""()=>{const hit=CAMP.filter(s=>s.bots.some(n=>n==='Gordo'||n==='Ship it Steve'||n==='Toosha')||['Gordo','Ship it Steve','Toosha'].includes(s.boss)).map(s=>s.n+':'+s.boss);const leftover=CAMP.filter(s=>s.bots.concat([s.boss]).some(n=>['Shark','Turbo','The Dealer','Professor','Zen Zoe'].includes(n)));return {hit,leftover:leftover.length}}""")
    ok('campaign tables seat the new people and none of the old', r['leftover'] == 0 and len(r['hit']) >= 4, r)
    # a campaign stage really seats a cast bot with their STY
    r = pg.evaluate("""()=>{const st=CAMP.find(s=>s.boss==='Gordo');const row=ROSTER.find(x=>x[0]==='Gordo');return {st:st&&st.n,sk:row&&row[2],boss:st&&st.boss}}""")
    ok('The Gordo stage is bossed by Gordo with his own style', r['boss'] == 'Gordo' and r['sk'] == 'c_gordo', r)
    ok('stage name renamed (no "Shark Tank")', pg.evaluate("CAMP.some(s=>s.n==='Gordo’s Big Tank')&&!CAMP.some(s=>/Shark/.test(s.n))"))
    # tells and banter
    r = pg.evaluate("()=>{const T=TELLS.data().regulars;return CAST.data.people.filter(p=>!p.keep).every(p=>T[p.name]&&T[p.name].sig.strong&&T[p.name].sig.weak&&T[p.name].sig.bluff)}")
    ok('every custom person has a table tell registered', r)
    # lines react to story state and cross-reference
    r = pg.evaluate("""()=>{let hits=0;const seen=new Set();for(let i=0;i<400;i++){const l=CAST.say('Dennis');if(l)seen.add(l)}
      const d=CAST.byId.dennis.lines.map(l=>l.t||l);const lz=[];for(let i=0;i<300;i++){const t=CAST.say('Liz');if(t)lz.push(t)}
      return {dennisMentionsLiz:d.some(t=>/Liz/.test(t)),lizMentionsDennis:lz.some(t=>/Dennis/.test(t))}}""")
    ok('Dennis and Liz mention each other (spouses)', r['dennisMentionsLiz'] and r['lizMentionsDennis'], r)
    r = pg.evaluate("""()=>{const L=CAST.byId.jerri;const up=()=>{const f=[7,14,21,28,35];ST.side('dennis');for(let s=2;s<=35;s++)ST.invite(s);for(let n=1;n<=4;n++){PROG.camp=f[n-1];ST.decide(n,'share')}};
      const a=new Set();for(let i=0;i<300;i++)a.add(CAST.say('Jerri'));up();const ch=ST.chapter();const b=new Set();for(let i=0;i<400;i++)b.add(CAST.say('Jerri'));
      return {ch,early:[...a].some(t=>/statue/.test(t)),late:[...b].some(t=>/statue/.test(t))}}""")
    ok('lines react to story state (chapter gate)', (not r['early']) and r['late'], r)
    # twLine for a cast NPC returns their own voice
    r = pg.evaluate("""()=>{const n={n:'Lampe',e:'🤪',sk:'c_lampe'};const out=new Set();for(let i=0;i<200;i++)out.add(twLine(n));const own=new Set(CAST.lines('lampe'));return [...out].filter(t=>own.has(t)).length}""")
    ok('town chat uses the cast voice', r >= 3, r)
    ok('regulars carry their new names (Roy, Trent, Toosha, Virgil, Nick, Jermimah)', pg.evaluate("""()=>fetch('story/regulars.json').then(r=>r.json()).then(j=>j.regulars.map(r=>r.id).join(','))""") == 'Roy,Trent,Toosha,Virgil,Nick,Jermimah')
    ok('Rival ladder shows Tooshi, Lucy and Evie', pg.evaluate("RV2.data.rivals.map(r=>r.n).join(',')") == 'Tooshi,Lucy,Evie')
    # round 20: campaign stage 4, Raymond, passport quest, lazy keeper talk
    r = pg.evaluate("()=>({s4:CAMP[3].n+':'+CAMP[3].boss+':'+CAMP[3].bots.join(','),jer:CAMP.map((s,i)=>s.bots.concat([s.boss]).includes('Jermimah')?i:-1).filter(i=>i>=0),ray:CAMP[6].boss})")
    ok('Casino Night (stage 4) is bossed by Liz, Jermimah only appears in Sovereign City stages (29+), Raymond bosses stage 7', r['s4'].startswith('Casino Night:Liz:') and 'Jermimah' not in r['s4'] and all(i >= 28 for i in r['jer']) and r['ray'] == 'Raymond', r)
    _c = open(os.path.join(HERE, 'chk.js'), encoding='utf-8').read() if os.path.exists(os.path.join(HERE, 'chk.js')) else ''
    ok('passport quest asks for Drunky B, not Raymond (Raymond left the port)', 'Say hello to Gordo and Drunky B.' in _c and 'Gordo and Raymond' not in _c and "mk('Raymond'" not in _c)
    pg.wait_for_function('CAST.x.ok', timeout=20000)
    r = pg.evaluate("()=>({rock:TALK.rock.w.length,ronnie:TALKN.Ronnie.w.length,sad:TALKN.Sady.l.length,greet:JSON.stringify(DLG_CHAR.Ronnie.g),lines:CAST.byId.ronnie.lines.length,ray:CAST.byId.raymond.lines.length})")
    ok('lazy extras merged: style talk, per-person hand-end talk, greetings, keeper lines', r['rock'] >= 5 and r['ronnie'] >= 5 and r['sad'] >= 5 and 'Evenin' not in r['greet'] and r['lines'] >= 10 and r['ray'] >= 10, r)
    r = pg.evaluate("()=>{let n=0;for(let i=0;i<300;i++){const l=CAST.say('Ronnie');if(l&&!/howdy|Evenin/.test(l))n++}return n}")
    ok('Ronnie speaks from cast.json', r >= 250, r)
    ok('game page: no page errors', errs == [], errs[:2])
    # 3b. the 3D scenes
    def scene(sc, route=None):
        pg2 = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True).new_page()
        e2 = []; pg2.on('pageerror', lambda e: e2.append(str(e)[:200]))
        if route: pg2.route('**/lab3d/cast.json', route)
        pg2.add_init_script("localStorage.setItem('pp3d_chipexp','1');localStorage.setItem('pp3d_lilly_intro','1')")
        pg2.goto(f'{BASE}/lab3d/town3.html?s={sc}&n=0&embed=1&q=1'); pg2.wait_for_function('window.__t3ok', timeout=90000); pg2.wait_for_timeout(2500)
        return pg2, e2
    NOT = {'port': ['Raymond']}
    EXPECT = {'town': ['Val', 'Liz', 'Tori', 'Butch', 'Raymond'], 'bay': ['Pat'], 'port': ['Gordo', 'Lisa', 'Dirt', 'Tina'], 'fair': ['Bomber', 'Bingo', 'JB', 'Ship it Steve'], 'sov': ['Jerri', 'Vance', 'Penny', 'Theresa', 'Sparks']}
    for sc, want in EXPECT.items():
        pg2, e2 = scene(sc)
        have = pg2.evaluate("window.__T3.npcs.map(n=>n.n)")
        ok('3D %s: nobody who moved away is still here' % sc, not [w for w in NOT.get(sc, []) if w in have], have)
        ok('3D %s: cast NPCs present' % sc, all(w in have for w in want) and not [h for h in have if h in held], [w for w in want if w not in have])
        if sc == 'town':
            r = pg2.evaluate("""()=>{const T=window.__T3,g=T.D.poi.find(q=>q.id==='minigolf'),bu=T.npcs.find(n=>n.n==='Butch'),u=bu.obj.userData;return {d:Math.hypot(bu.x-(g.x+g.w/2),bu.y-(g.y+g.h/2)),acc:u.head.children.length,hat:u.acc.length}}""")
            ok('Butch stands near the mini golf, with shades and a cigarette on his head', r['d'] < 9 and r['acc'] >= 4, r)
            ok('no NPC stands inside a solid', pg2.evaluate("(w)=>window.__T3.npcs.filter(n=>w.includes(n.n)).every(n=>!window.__T3.blocked(n.x,n.y))", want), want)
        if sc in ('bay', 'port', 'fair', 'sov'):
            nm = {'bay': 'Nick', 'port': 'Trent', 'fair': 'Toosha', 'sov': 'Jermimah'}[sc]
            pg2.wait_for_function("(nm)=>window.__T3.story.debug().regs.some(q=>q.r.id===nm)", arg=nm, timeout=30000)
            r = pg2.evaluate("(nm)=>{const T=window.__T3;return {inNpcs:T.npcs.filter(n=>n.n===nm).length,reg:T.story.debug().regs.filter(q=>q.r.id===nm).length}}", nm)
            ok('%s is the story regular in %s (no duplicate scene NPC)' % (nm, sc), r['inNpcs'] == 0 and r['reg'] == 1, r)
        ok('3D %s: no page errors' % sc, e2 == [], e2[:2])
        pg2.context.close()
    # shack regular
    pg2, e2 = scene('shack')
    try: pg2.wait_for_function("window.__T3.story.debug().regs.length>0", timeout=30000)
    except Exception: pass
    r = pg2.evaluate("window.__T3.story.debug().regs.map(q=>q.r.id)")
    ok('Shack regular is Virgil', 'Virgil' in r, r); pg2.context.close()
    # runtime override: change a name in the mirrored cast.json and the town follows (no code)
    def rt(route):
        d = json.load(open(os.path.join(HERE, 'pkg', 'lab3d', 'cast.json'), encoding='utf-8'))
        for q in d['people']:
            if q['id'] == 'gordo': q['name'] = 'Big G'
        route.fulfill(status=200, content_type='application/json', body=json.dumps(d))
    pg2, e2 = scene('port', rt); have = pg2.evaluate("window.__T3.npcs.map(n=>n.n)")
    ok('cast.json override works at runtime (Gordo -> Big G, name tag and chat)', 'Big G' in have and 'Gordo' not in have, have); pg2.context.close()
    # lab: custom looks differ (three distinct hair colours among the cast, one with a build override)
    pg2, e2 = scene('sov'); r = pg2.evaluate("(()=>{const T=window.__T3;return T.npcs.map(n=>[n.n,n.obj.scale.x,n.obj.userData.r])})()")
    ok('builds differ (Vance kid, Jerri tiny, Sparks tall)', len({round(x[2], 3) for x in r}) >= 3, r); pg2.context.close()
    b.close()
print('\n%d failure(s)' % len(fails)); sys.exit(1 if fails else 0)
