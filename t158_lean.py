"""t158 (round 34 townlazy): the menu loads without any Town code; Town loads only when asked, with Pip & Pop on the loading screen; no auto Pip & Pop over the menu."""
import sys,os,json
os.environ['TD_LEAN']='1'
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'tests'))
import tdlib
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
fails=0
def ok(c,m):
    global fails
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails+=1
r=tdlib.Rig(BASE)
def fresh(prog):
    pg=r.page(390,844,mode='full');pg.errs=[];pg.reqs=[]
    pg.on('request',lambda q:pg.reqs.append(q.url))
    pg.add_init_script("localStorage.setItem('pp_prog',%r)"%json.dumps(prog))
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=60000)
    return pg
pg=fresh({"hands":30,"camp":8,"xp":1200})
pg.wait_for_timeout(6000)
ok(not pg.evaluate("PPL.all"),'A world set not loaded after 6s on the menu')
ok(not [u for u in pg.reqs if '/late/g' in u],'A no world chunk requested (%s)'%[u.split('/')[-1] for u in pg.reqs if '/late/g' in u])
rows=pg.evaluate("[...document.querySelectorAll('#townlist .twl-r')].map(e=>[e.innerText.split('\\n')[1],e.classList.contains('lk'),!!e.querySelector('button')])")
ok(len(rows)==7,'B Town list shows all 7 towns in the lean menu %s'%rows)
ok(rows[0][2] and rows[1][2] and not rows[1][1],'B Poker Town and Neon Bay (campaign 8) unlocked with Go')
ok(all(x[1] and not x[2] for x in rows[2:]),'B Port, Carnival, Shack, Sovereign, Home grayed, no Go')
ok(pg.evaluate("!!document.getElementById('leanmore')&&!!document.getElementById('campcard')"),'B Campaign card and the Next up/Story/Arcade stub are there')
ok('Match 2 of 7' in pg.evaluate("document.querySelector('#leanmore .lr').innerText"),'B Next up row in the lean menu names the real next campaign match')
ok(pg.evaluate("!document.querySelector('#duo.on')&&!document.querySelector('#phxn.on')"),'C no Pip & Pop pop-up over the menu')
ok(not pg.errs,'D no script errors %s'%pg.errs)
# Town tab with a slow world: loader with Pip & Pop
pg.evaluate("""window.__w=PPL.world;PPL.world=function(){return window.__w.apply(this,arguments).then(x=>new Promise(r=>setTimeout(()=>r(x),4000)))};document.querySelector('#tabbar button[data-t=town]').click()""")
pg.wait_for_timeout(1000)
t=pg.evaluate("(()=>{const o=document.getElementById('pplw');return o?[o.className,o.innerText]:null})()")
ok(t and 'on' in t[0] and 'PIP' in t[1] and 'POP' in t[1] and 'Tip:' in t[1],'E loader shows Pip, Pop and a tip %s'%(t and t[1][:80].replace('\n',' ')))
pg.wait_for_function("PPL.all&&!document.getElementById('pplw')",timeout=60000);pg.wait_for_timeout(2500)
ok(pg.evaluate("sessionStorage.getItem('pp_tab')")=='town' and pg.evaluate("!!document.getElementById('twcv')"),'F Town tab opened with the real Town after loading')
ok(pg.evaluate("getComputedStyle(document.getElementById('leanmore')).display")=='none','F stub hidden once the world is in')
ok(not pg.errs,'F no script errors %s'%pg.errs)
pg.ctx.close()
# Go on Neon Bay from the list
pg=fresh({"hands":30,"camp":8,"xp":1200});pg.wait_for_timeout(1500)
pg.evaluate("[...document.querySelectorAll('#townlist .twl-r')][1].querySelector('button').click()")
pg.wait_for_function("PPL.all",timeout=60000);pg.wait_for_timeout(5000)
ok(pg.evaluate("TW.sc")=='bay','G Go on Neon Bay lands in Neon Bay (%s)'%pg.evaluate("TW.sc"))
ok(not pg.errs,'G no script errors %s'%pg.errs)
pg.ctx.close()
pg=fresh({"hands":30,"camp":8,"xp":1200});pg.wait_for_timeout(1500)
pg.evaluate("[...document.querySelectorAll('#townlist .twl-r')][0].querySelector('button').click()")
pg.wait_for_function("PPL.all",timeout=60000);pg.wait_for_timeout(5000)
ok(pg.evaluate("TW.open")==1,'G2 Go on Poker Town walks into Poker Town (TW.open=%s)'%pg.evaluate("TW.open"))
pg.ctx.close()
# stub Open loads the world and stays on the menu
pg=fresh({"hands":30,"camp":8,"xp":1200});pg.wait_for_timeout(1500)
pg.evaluate("document.querySelector('#leanmore .lr:last-child').click()")
pg.wait_for_function("PPL.all",timeout=60000);pg.wait_for_timeout(2500)
ok(pg.evaluate("!TW.open&&!!document.getElementById('nextup')"),'H stub Open loads Next up and stays on the menu')
ok(not pg.errs,'H no script errors %s'%pg.errs)
print('failures',fails);sys.exit(1 if fails else 0)
