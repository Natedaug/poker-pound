"""Cast helpers shared by pct110.py and t143_cast.py (reconstructed 2026-12-03 after the original was lost;
verified by rebuilding pkg/ and diffing it against the committed output).
Single source of truth: story/cast.json."""
import json, os, re
R = os.path.dirname(os.path.abspath(__file__))

def load(path=None):
    return json.load(open(path or os.path.join(R, 'story', 'cast.json'), encoding='utf-8'))

def display(p):
    return (p.get('custom') or {}).get('nickname') or p['name']

def by_id(C):
    return {p['id']: p for p in C['people']}

def validate(C):
    errs = []; seen = set()
    for p in C.get('people') or []:
        i = p.get('id')
        if not i: errs.append('person without id: %r' % (p.get('name'),)); continue
        if i in seen: errs.append('duplicate id ' + i)
        seen.add(i)
        if not p.get('name'): errs.append(i + ': no name')
        for w in p.get('was') or []:
            if not isinstance(w, str) or not w: errs.append(i + ': bad was entry')
        for pat in C.get('protect') or []:
            try: re.compile(pat)
            except re.error as e: errs.append('protect pattern %r: %s' % (pat, e))
    return errs

def pairs(C):
    """(placeholder or old name, new display name), longest first, only where they differ."""
    out = {}
    for p in C['people']:
        d = display(p)
        for w in list(p.get('was') or []) + [p['name']]:
            if w and w != d: out[w] = d
    return sorted(out.items(), key=lambda kv: -len(kv[0]))

def rename(text, C, rep=None):
    """Rewrite placeholder names (was) and custom nicknames to the person who took the slot. Protected spans
    (cast.json `protect`, regexes) are left alone. rep, if given, collects one entry per replacement."""
    prot = []
    def hide(m):
        prot.append(m.group(0)); return '\x00%d\x00' % (len(prot) - 1)
    for pat in C.get('protect') or []:
        text = re.sub(pat, hide, text)
    for a, b in sorted((C.get('renames') or {}).items(), key=lambda kv: -len(kv[0])):
        if a in text:
            if rep is not None: rep.extend([a] * text.count(a))
            text = text.replace(a, b)
    for w, d in pairs(C):
        rx = re.compile(r'(?<!\w)' + re.escape(w) + r'(?!\w)')
        if rep is not None: rep.extend([w] * len(rx.findall(text)))
        if not re.fullmatch(r'[A-Za-z_$][\w$]*', d):
            # an unquoted object key (Turbo:[...]) would break if the new name has spaces/punctuation: quote it
            text = re.sub(r'(?<=[{,\s])' + re.escape(w) + r'(?=\s*:(?!:))', lambda m: '"' + d + '"', text)
        text = rx.sub(lambda m: d, text)
    return re.sub('\x00(\\d+)\x00', lambda m: prot[int(m.group(1))], text)

def slim(C):
    keys = ('id', 'name', 'was', 'home', 'role', 'look', 'keep')
    ppl = []
    for p in C['people']:
        q = {k: p[k] for k in keys if k in p}
        q['built'] = display(p)
        ppl.append(q)
    return {'version': 1, 'people': ppl}
