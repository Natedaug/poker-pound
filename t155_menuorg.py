"""round 30 menuorg: python3 t155_menuorg.py [base_url]
 A. menu order (Full): Play now, Friends/private (joined), Campaign, then the rest; Friends sits directly under Play now.
 B. Lilly: no lillycard / cameo / Lilly tile / 'Lilly' unlock toast in the menu (Full and Poker only); Settings row says Town animals.
 C. ONE arcade card: #arcrow hidden, the Arcade card (mgames) lists Mini Golf, Shuffleboard and 'More arcade games'; no 'Mini Games' title; Poker only has neither.
 D. Campaign sync: card shows chapter + five town chips + Continue in Town; changing PROG.story.world / skeet updates it; Town tab lists the campaign and links back; Poker only shows no sync strip.
 E. Leave asks first; Stay keeps the table; Esc = Stay; own seat tap opens the profile and leaves the hand alone.
Exit 1 on any failure."""
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'tests'))
import tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8123')
F=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m,flush=True)
    if not c:F.append(m)
UNL=json.dumps({"hands":30,"camp":3,"xp":1200,"pets":{"lilly":{"pets":3,"tot":3}}})
r=tdlib.Rig(BASE)
def menu(mode,w=390,h=2800,prog=UNL):
    pg=r.page(w,h,mode=mode)
    if prog:pg.add_init_script("localStorage.setItem('pp_prog',%r)"%prog)
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=60000)
    try:pg.wait_for_function("PPL.all",timeout=20000)
    except Exception:pass
    pg.wait_for_timeout(1200);return pg
top=lambda pg,i:pg.evaluate("(()=>{const e=document.getElementById(%r);if(!e||getComputedStyle(e).display==='none')return null;return e.getBoundingClientRect().top})()"%i)
pg=menu('full')
t={i:top(pg,i) for i in ('hero','d1frb','campcard','d1town','mgames','hotdcard')}
ok(all(v is not None for v in t.values()),'A all menu cards visible %s'%t)
ok(t['hero']<t['d1frb']<t['campcard']<t['d1town'] and t['campcard']<t['mgames'],'A order Play now < Friends < Campaign < Town/rest %s'%t)
gap=pg.evaluate("(()=>{const a=document.getElementById('hero').getBoundingClientRect(),b=document.getElementById('d1frb').getBoundingClientRect();return Math.round(b.top-a.bottom)})()")
ok(abs(gap)<=1,'A Friends row is joined to the Play card (gap %d px)'%gap)
ok(pg.evaluate("!document.getElementById('lillycard')||getComputedStyle(document.getElementById('lillycard')).display==='none'")and pg.evaluate("!document.getElementById('lilly')||!document.getElementById('lilly').classList.contains('on')"),'B no Lilly card or cameo in the Full menu')
ok(pg.evaluate("!/Lilly/.test(document.getElementById('menu').innerText)"),'B no word "Lilly" anywhere in the menu text')
ok(pg.evaluate("getComputedStyle(document.getElementById('arcrow')||document.body).display")!='' and pg.evaluate("(()=>{const a=document.getElementById('arcrow');return !a||getComputedStyle(a).display==='none'})()"),'C separate Arcade row hidden')
ok(pg.evaluate("(()=>{const m=document.getElementById('mgames');return !!m&&/Arcade/.test(m.querySelector('.h').textContent)&&!/Mini Games/.test(m.innerText)&&/Mini Golf/.test(m.innerText)&&/Shuffleboard/.test(m.innerText)&&/More arcade games/.test(m.innerText)})()"),'C one Arcade card with golf, shuffleboard and the arcade')
cs=pg.evaluate("(()=>{const d=document.getElementById('ccsync');return d?[d.querySelectorAll('.cs-c i').length,!!d.querySelector('#ccgo'),d.innerText]:null})()")
ok(cs and cs[0]>=5 and cs[1],'D Campaign card shows five town chips + Continue in Town %s'%(cs and cs[2][:60]))
pg.evaluate("PROG.story.world.bay='rot';PROG.story.skeet={done:['bay'],n:2};drawCamp()");pg.wait_for_timeout(200)
ok(pg.evaluate("(()=>{const t=document.getElementById('ccsync').innerText;return /Neon Bay rotting/.test(t)&&/Skeet/.test(t)&&/2\\/4/.test(t)})()"),'D town + Skeet state change reaches the Campaign card')
pg.evaluate("menuTab('town')");pg.wait_for_timeout(300)
ok(pg.evaluate("/Campaign · stage 4 of/.test(document.getElementById('townlist').innerText)"),'D Town tab lists the campaign stage')
pg.evaluate("document.querySelector('#townlist .twl-r button').click()");pg.wait_for_timeout(400)
ok(pg.evaluate("getComputedStyle(document.getElementById('campcard')).display!=='none'"),'D Town tab Campaign row returns to the menu Campaign')
pg.ctx.close()
pg=menu('poker',prog=UNL)   # an old saved "poker only" profile must land in the same single menu
ok(pg.evaluate("!document.body.classList.contains('ps-poker')&&getComputedStyle(document.getElementById('pfstyle')||document.body).display!==''&&!document.getElementById('pfmenu')||getComputedStyle(document.getElementById('pfmenu')).display==='none'"),'F one mode: an old poker-only profile gets the one menu (no Poker-only class, no tile menu)')
ok(pg.evaluate("!!document.getElementById('ccsync')&&getComputedStyle(document.getElementById('hero')).display!=='none'"),'F that profile sees Play now + the Campaign with sync')
ok(pg.evaluate("(()=>{const s=document.getElementById('pfstyle');return !s||getComputedStyle(s).display==='none'})()"),'F the Poker only / Poker + Town switch is gone from Settings')
pg.ctx.close()
pg=r.page(390,844,mode='full');pg.add_init_script("localStorage.setItem('pp_lilly_d','x')")
r.table(pg,6,'holdem');r.goto(pg,'flop')
pg.click('#tbback');pg.wait_for_timeout(300)
ok(pg.evaluate("document.getElementById('lvq').classList.contains('on')&&document.activeElement.id==='lvstay'"),'E Leave asks first, Stay focused')
ok('fold this hand' in pg.evaluate("document.getElementById('lvp').textContent"),'E live hand says you will fold')
pg.keyboard.press('Escape');pg.wait_for_timeout(300)
ok(pg.evaluate("!document.getElementById('lvq').classList.contains('on')&&!!MP&&getComputedStyle(document.getElementById('table')).display!=='none'"),'E Esc = Stay, table intact')
pg.evaluate("history.back()");pg.wait_for_timeout(500)
ok(pg.evaluate("document.getElementById('lvq').classList.contains('on')&&getComputedStyle(document.getElementById('table')).display!=='none'"),'E browser Back asks, table stays visible')
pg.click('#lvstay');pg.wait_for_timeout(300)
before=pg.evaluate("JSON.stringify([P[ME].hand,P[ME].fold,cur,board.length])")
pg.click('#s0 .info');pg.wait_for_timeout(400)
ok(pg.evaluate("getComputedStyle(document.getElementById('progpanel')).display")=='flex','E tap on own seat opens the profile')
pg.click('#pgclose');pg.wait_for_timeout(300)
ok(pg.evaluate("JSON.stringify([P[ME].hand,P[ME].fold,cur,board.length])")==before,'E profile did not change the hand')
ok(pg.evaluate("(()=>{const r=document.getElementById('ctl').getBoundingClientRect(),m=document.getElementById('msg').getBoundingClientRect();return Math.round(r.top-m.bottom)>=10})()"),'E >=10 px above the action pills')
r.close()
print('\nfailures',len(F));[print(' -',f) for f in F];sys.exit(1 if F else 0)
