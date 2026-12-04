"""round 31 townlist: python3 t156_townlist.py [base_url]
 A. the menu lists every town; locked ones are grayed (opacity<1) with a lock and what unlocks them; no locked row has a Go button.
 B. a town is unlocked when its campaign gate is cleared (camp>=14 -> Port Meridian) even if never visited; it has Go; Go opens that town.
 C. clearing a stage redraws the list (no reload).
 D. Left-handed layout starts Off for everyone, even with the old pp_left=1 saved.
Exit 1 on any failure."""
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'tests'))
import tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8123')
F=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m,flush=True)
    if not c:F.append(m)
r=tdlib.Rig(BASE)
def menu(camp,extra=''):
    pg=r.page(390,2800,mode='full')
    pg.add_init_script("localStorage.setItem('pp_prog',%r);%s"%(json.dumps({"hands":30,"camp":camp,"xp":1200}),extra))
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=60000)
    try:pg.wait_for_function("PPL.all",timeout=20000)
    except Exception:pass
    pg.wait_for_timeout(1500);return pg
ROWS="[...document.querySelectorAll('#townlist .twl-r')].map(e=>({n:e.querySelector('b').textContent,lk:e.classList.contains('lk'),go:!!e.querySelector('button'),op:+getComputedStyle(e).opacity,vis:e.getBoundingClientRect().height>0}))"
pg=menu(3);rows=pg.evaluate(ROWS)
ok(len(rows)>=6 and all(x['vis'] for x in rows),'A every town is listed %s'%[x['n'] for x in rows])
ok(all(x['op']<1 and not x['go'] for x in rows if x['lk']) and sum(x['lk'] for x in rows)>=5,'A locked rows are grayed and have no Go')
ok(rows[0]['n']=='Poker Town' and rows[0]['go'] and not rows[0]['lk'],'A Poker Town is open with Go')
ok(pg.evaluate("(()=>{const e=document.getElementById('d1town');return !e||getComputedStyle(e).display==='none'})()"),'A the old single Town button is gone')
pg.evaluate("PROG.camp=15;drawCamp()");pg.wait_for_timeout(300)
rows=pg.evaluate(ROWS);d={x['n']:x for x in rows}
ok(not d['Neon Bay']['lk'] and d['Neon Bay']['go'] and not d['Port Meridian']['lk'] and d['Port Meridian']['go'],'B/C camp 15 unlocks Neon Bay and Port Meridian without a reload')
ok(d['Carnival Row']['lk'] and d['Carnival Row']['op']<1,'B Carnival Row is still locked and grayed')
ok(pg.evaluate("(()=>{const r=[...document.querySelectorAll('#townlist .twl-r')].find(e=>/Port Meridian/.test(e.innerText)),c=getComputedStyle(r),b=getComputedStyle(r.querySelector('button'));return c.borderTopColor==='rgb(232, 19, 95)'&&b.backgroundColor==='rgb(232, 19, 95)'})()"),'E unlocked towns have the pink outline and pink button')
ok(pg.evaluate("(()=>{const a=getComputedStyle(document.getElementById('d1frb')),b=getComputedStyle(document.querySelector('#campcard .cc-h b'));return a.color===b.color&&a.fontSize===b.fontSize&&a.fontFamily===b.fontFamily})()"),'F Friends header matches the Campaign header (font, size, colour)')
pg.evaluate("document.getElementById('more').open=false");pg.wait_for_timeout(300)
ok(pg.evaluate("(()=>{const m=document.getElementById('more'),w=m.getBoundingClientRect().right;return m.open&&[...m.querySelectorAll('select,input#pwin')].every(e=>e.getBoundingClientRect().right<=w+0.5)})()"),'G More options stays open and nothing spills past its box')
pg.evaluate("[...document.querySelectorAll('#townlist .twl-r')].find(e=>/Port Meridian/.test(e.innerText)).querySelector('button').click()");pg.wait_for_timeout(3000)
ok(pg.evaluate("TW.open&&TW.sc")=='port','B Go starts Port Meridian (scene %s)'%pg.evaluate("TW.sc"))
pg.ctx.close()
pg=menu(3);ok(pg.evaluate("LEFTY")==False and not pg.evaluate("document.body.classList.contains('lefty')"),'D left-handed layout is Off by default')
pg.ctx.close()
pg=menu(3,"localStorage.setItem('pp_left','1');");ok(pg.evaluate("LEFTY")==False,'D an old saved pp_left=1 no longer turns it on')
pg.evaluate("document.getElementById('lefty').click()");ok(pg.evaluate("LEFTY")==True and pg.evaluate("localStorage.getItem('pp_left2')")=='1','D the toggle still works and is remembered')
pg.ctx.close()
pg.ctx.close()
# H. desktop order (>=900px): Next up on top, Play + Friends beside the Campaign (joined), New to poker where the Town list was, Town list lower
pg=r.page(1280,2300,mode='full')
pg.add_init_script("localStorage.setItem('pp_prog',%r)"%json.dumps({"hands":0,"camp":0,"xp":0}))
pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=60000)
try:pg.wait_for_function("PPL.all",timeout=20000)
except Exception:pass
pg.wait_for_timeout(1500)
R=pg.evaluate("(()=>{const o={};for(const i of ['nextup','hero','frcard','campcard','townlist']){const e=document.getElementById(i),b=e.getBoundingClientRect();o[i]=[b.left,b.top,b.width,b.bottom]}const l=document.querySelector('.trow.learn').getBoundingClientRect();o.learn=[l.left,l.top,l.width,l.bottom];return o})()")
ok(R['nextup'][1]<R['hero'][1] and R['nextup'][1]<R['campcard'][1],'H desktop: Next up is above the Play card and the Campaign')
ok(R['hero'][0]>R['campcard'][0] and abs(R['hero'][1]-R['campcard'][1])<4,'H desktop: Play your first hand sits beside the Campaign')
ok(abs(R['frcard'][1]-R['hero'][3])<=1 and R['frcard'][0]==R['hero'][0],'H desktop: Friends and private tables stay joined under the Play card')
ok(R['learn'][1]>=R['townlist'][3]-1,'H desktop: New to poker sits below the Town list')
# J. desktop top band with the Guest card showing: Guest row full width, nickname + Player card share the next row, Play card still beside the Campaign
pg.evaluate("const a=document.getElementById('acct');a.style.display='flex';a.innerHTML='<div class=ai><b>Guest</b></div><button>Quick start</button>'");pg.wait_for_timeout(300)
T=pg.evaluate("(()=>{const o={};for(const i of ['acct','namerow','progcard','nextup','hero','campcard']){const b=document.getElementById(i).getBoundingClientRect();o[i]=[b.left,b.top,b.width,b.bottom]}return o})()")
ok(T['acct'][2]>1000 and T['acct'][3]<=T['namerow'][1],'J Guest card is its own full-width row')
ok(abs(T['namerow'][1]-T['progcard'][1])<3,'J nickname and Player card share a row')
ok(T['nextup'][1]>=T['progcard'][3] and abs(T['hero'][1]-T['campcard'][1])<4,'J Next up under the top band; Play card still beside the Campaign')
pg.ctx.close()
# I. the Play card says Play now once you have played
pg=menu(3);ok(pg.evaluate("document.querySelector('#hero b').textContent")=='Play now','I returning player: the Play card says "Play now"')
print('failures',len(F));sys.exit(1 if F else 0)
