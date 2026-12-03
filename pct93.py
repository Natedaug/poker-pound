import os,re,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
# ---- plain-language microcopy: developer/setup strings that leaked into the UI, and a few stiff labels ----
COPY=[
 ("Could not load. Did you run supabase-update-3.sql?","Couldn’t load the leaderboard. Check your connection and try again."),
 ("Clone needs supabase-update-6.sql to be run first.","Your clone isn’t available right now. Try again later."),
 ("The wall opens once <b>supabase-update-9.sql</b> has been run.","The wall isn’t open yet. Check back soon."),
 ("Run supabase-update-9.sql first.","That isn’t available right now. Try again later."),
 ("Weekly board not set up yet (run supabase-update-12.sql).","The weekly board isn’t open yet. Check back soon."),
 ("New here? Enter an email and password and we’ll create your account. Already have one? Same thing, it signs you in. If an old account was wiped, use the same email and pick any password: it’s set up fresh.","New or returning? Enter your email and a password. We’ll sign you in, or set up your account if you’re new."),
 ("Could not load. Did you run the latest supabase-update files?","Couldn’t load this right now. Check your connection and try again."),
 ("async function loadBoard(){\n const r=await sb.from('profiles')","async function loadBoard(){\n if(!sb)return;\n const r=await sb.from('profiles')"),
 ("Table speed (host)","Table speed"),
]
for a,b in COPY:
    n=t.count(a)
    if n==0:print('COPY MISS',a[:50]);continue
    t=t.replace(a,b)
M='/* ---------- v98: duck the 3D town\'s ambience while a game overlay covers it. The lab already handles {t:\'duck\', on}; the page now sends it. ---------- */'
assert t.count(M)==1
js=open(os.path.join(R,'ct93.js'),encoding='utf-8').read()
t=t.replace(M,js+'\n'+M)
open(F,'w',encoding='utf-8').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
