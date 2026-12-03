"""ct110 (round 17, `cast`): the custom cast. Reads story/cast.json (the single source of truth) and
  1. validates it and checks that story/regulars.json and story/rivals2.json agree with it (run `python3 cast_sync.py` to fix drift),
  2. rewrites every placeholder name (`was`) left in the built game page, the story copies and the lab scene files to the person who took the slot (cast_lib.pairs),
  3. embeds the cast into the game page (ct110.js, which wires styles, tells, talk, Settings "Mature humor"), mirrors a slim copy to pkg/lab3d/cast.json for the 3D lab,
  4. appends "Editing the cast" to pkg/README.md.
Idempotent, script-relative paths only. Runs after every other patcher except pct100 (which must stay last)."""
import os, re, json, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, R)
import cast_lib as L
F = os.path.join(R, 'pkg', 'index.html')
C = L.load()
errs = L.validate(C)
by = L.by_id(C)
# --- sync checks (names and emojis of the story regulars and the rival ladder come from cast.json) ---
reg = json.load(open(os.path.join(R, 'story', 'regulars.json'), encoding='utf-8'))['regulars']
slot = {p['home']['regular']: p for p in C['people'] if (p.get('home') or {}).get('regular')}
for r in reg:
    p = slot.get(r['key'])
    if not p:
        errs.append('regulars.json: no cast person for slot ' + r['key']); continue
    if r['id'] != L.display(p) or r['n'] != L.display(p):
        errs.append('regulars.json %s should be named %s (run cast_sync.py)' % (r['key'], L.display(p)))
riv = json.load(open(os.path.join(R, 'story', 'rivals2.json'), encoding='utf-8'))
for r in riv['rivals'] + riv['fillers']:
    if r.get('cast') and (r['n'] != L.display(by[r['cast']])):
        errs.append('rivals2.json %s should be named %s (run cast_sync.py)' % (r.get('id') or r['n'], L.display(by[r['cast']])))
if errs:
    raise SystemExit('CAST ERRORS: ' + '; '.join(errs))
rep = []
# --- 2a. the game page ---
t = open(F, encoding='utf-8').read()
# plain text edits to the game page (cast.json `page`: find/repl pairs; each must match exactly once, so drift in the base breaks the build loudly)
for e in C.get('page') or []:
    assert t.count(e['find']) == 1, 'cast.json page edit does not match once: ' + e['find'][:50]
    t = t.replace(e['find'], e['repl'])
# campaign stage overrides (cast.json `campaign`): a stage whose boss lives in another town gets a person from the right one (audit P1-9). Runs BEFORE the placeholder rename.
for ov in C.get('campaign') or []:
    m = re.search(r"\{n:'" + re.escape(ov['stage']) + r"',[^\n]*", t)
    assert m, 'campaign override: stage not found: ' + ov['stage']
    line = m.group(0)
    for a, b in ov['sub']:
        assert a in line, 'campaign override: %r not in the %s stage' % (a, ov['stage'])
        line = line.replace(a, b)
    t = t[:m.start()] + line + t[m.end():]
t2 = L.rename(t, C, rep)
leftt = t2
# --- 3. embed (AFTER the rename so the cast text itself is never rewritten) ---
if 'v110 (round 17): the cast' not in t2:
    js = open(os.path.join(R, 'ct110.js'), encoding='utf-8').read()
    assert js.count('/*__CAST_DATA__*/null') == 1
    full = dict(C); full.pop('protect', None); full.pop('campaign', None); full.pop('page', None); full.pop('skeetRun', None)   # r21: Skeet's errands load lazily from story/skeet.json (pct115)
    # keeper lines, hand-end talk and greetings load lazily (story/castx.json, written below): the first-load bundle must not grow
    full['people'] = [dict(p) for p in full['people']]
    for p in full['people']:
        if p.get('keep'):
            for k in ('lines', 'say', 'greet'):
                p.pop(k, None)
    full.pop('talk', None)
    js = js.replace('/*__CAST_DATA__*/null', json.dumps(full, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    i0 = t2.rindex('</script>')
    t2 = t2[:i0] + js + '\n' + t2[i0:]
open(F, 'w', encoding='utf-8').write(t2)
c = re.search(r'<script>(.*)</script>', t2, re.S).group(1)
open(os.path.join(R, 'chk.js'), 'w').write(c)
r = subprocess.run(['node', '--check', os.path.join(R, 'chk.js')], capture_output=True, text=True)
print('SYNTAX_OK' if r.returncode == 0 else r.stderr[:600])
# --- 2b. story copies and lab data (JSON text: only quoted values, never the base64 textures) ---
n = 0
for d, pat in (('story', '*.json'), (os.path.join('lab3d'), 'endings.json')):
    base = os.path.join(R, 'pkg', d)
    if not os.path.isdir(base): continue
    for f in sorted(os.listdir(base)):
        if f == 'cast.json' or not f.endswith('.json'): continue
        if d == 'lab3d' and f != 'endings.json': continue
        p = os.path.join(base, f); a = open(p, encoding='utf-8').read(); b = L.rename(a, C)
        if a != b: open(p, 'w', encoding='utf-8').write(b); n += 1
# scene files: npc names/emoji and poi names only; slots held by a story regular are dropped (the regular stands by the statue)
mp = {w: p for p in C['people'] for w in (p.get('was') or [])}
VAL = re.compile(r'("n"\s*:\s*)"((?:[^"\\]|\\.)*)"')
def enc(s): return json.dumps(s, ensure_ascii=True)
sc = 0
for f in sorted(os.listdir(os.path.join(R, 'pkg', 'lab3d'))):
    if not re.match(r'^(town|bay|port|fair|sov|shack|shackin)(\.png)?\.json$', f): continue
    p = os.path.join(R, 'pkg', 'lab3d', f); a = open(p, encoding='utf-8').read(); b = a
    scene = f.split('.')[0]
    OBJ = r'\{"n"\s*:\s*%s\s*,\s*"e"\s*:\s*"[^"]*"\s*,\s*"x"\s*:\s*[^,}]*,\s*"y"\s*:\s*[^}]*\}'
    for per in C['people']:
        names = set(per.get('was') or []) | {per['name'], L.display(per)}
        reg = (per.get('home') or {}).get('regular') and per['home'].get('scene') == scene
        for w in names:
            if reg:
                b = re.sub(r',?\s*' + OBJ % re.escape(enc(w)), '', b)
            elif w != L.display(per) or per.get('look'):
                if per.get('look'):
                    b = re.sub(r'\{"n"\s*:\s*%s\s*,\s*"e"\s*:\s*"[^"]*"' % re.escape(enc(w)), lambda m: '{"n":%s,"e":%s' % (json.dumps(L.display(per), ensure_ascii=False), json.dumps(per['look']['emoji'], ensure_ascii=False)), b)
    b = re.sub(r'"npcs"\s*:\s*\[\s*,', '"npcs":[', b)
    def pv(m):
        v = json.loads('"' + m.group(2) + '"'); u = L.rename(v, C)
        return m.group(1) + enc(u) if u != v else m.group(0)
    b = VAL.sub(pv, b)
    if a != b: open(p, 'w', encoding='utf-8').write(b); sc += 1
# --- 3a. lazy extras: keeper lines, hand-end talk, greetings, style talk (ct110.js fetches this on idle) ---
os.makedirs(os.path.join(R, 'pkg', 'story'), exist_ok=True)
ex = {'people': [{k: p[k] for k in ('id', 'name', 'lines', 'say', 'greet') if k in p} for p in C['people'] if p.get('keep') and p.get('lines')], 'talk': C.get('talk') or {}}
json.dump(ex, open(os.path.join(R, 'pkg', 'story', 'castx.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# --- 3b. slim cast for the lab ---
sl = L.slim(C); sl['renames'] = C.get('renames') or {}
json.dump(sl, open(os.path.join(R, 'pkg', 'lab3d', 'cast.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# --- 4. docs ---
rd = os.path.join(R, 'pkg', 'README.md'); doc = open(os.path.join(R, 'story', 'CAST.md'), encoding='utf-8').read()
if os.path.exists(rd):
    x = open(rd, encoding='utf-8').read()
    if '## Editing the cast' not in x: open(rd, 'w', encoding='utf-8').write(x.rstrip() + '\n\n' + doc)
left = []
for w in {w for p in C['people'] for w in (p.get('was') or [])}:
    k = len(re.findall(r'(?<!\w)' + re.escape(w) + r'(?!\w)', leftt))
    if k: left.append((w, k))
print('pct110: %d renames in the game page, %d story/lab data files, %d scene files; leftover placeholder mentions (protected spans): %s' % (len(rep), n, sc, left))
