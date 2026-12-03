import os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(HERE, 'pkg', 'index.html')
t = open(F).read()
M = '/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M) == 1
t = t.replace(M, open(os.path.join(HERE, 'ct76.js')).read() + '\n' + M)
# cheap Lighthouse/SEO win: a meta description (none before)
T = '<meta name="theme-color" content="#0A1F1A">'
assert t.count(T) == 1
t = t.replace(T, '<meta name="description" content="Poker Pound: free-to-play poker with friends and bots. Texas Hold\'em, Omaha, tournaments, mini-games and a 3D town to explore. Play for XP and cosmetics, never real money.">' + T)
open(F, 'w').write(t)
js = re.search(r'<script>(.*)</script>', t, re.S).group(1)
chk = os.path.join(HERE, 'chk.js'); open(chk, 'w').write(js)
r = subprocess.run(['node', '--check', chk], capture_output=True, text=True)
print('SYNTAX_OK' if r.returncode == 0 else r.stderr[:600])
