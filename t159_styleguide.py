"""t159: the style guide page renders from the real tokens and components; ppSheet/ppEl work."""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'tests'))
import tdlib
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123';f=0
def ok(c,m):
    global f;print(('ok   ' if c else 'FAIL ')+m);f+=0 if c else 1
r=tdlib.Rig(B)
for w in (320,390,1280):
    pg=r.page(w,800,mode='full');pg.errs=[]
    pg.goto(B+'/styleguide/index.html');pg.wait_for_timeout(800)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'%d: no horizontal overflow'%w)
    ok(pg.evaluate("getComputedStyle(document.querySelector('.pp-btn--primary')).backgroundColor")=='rgb(232, 19, 95)','%d: primary button uses --pink'%w)
    ok(pg.evaluate("[...document.querySelectorAll('.pp-btn,.pp-iconbtn,.pp-input')].every(e=>e.getBoundingClientRect().height>=35)"),'%d: controls tall enough'%w)
    ok(not pg.errs,'%d: no errors'%w);pg.ctx.close()
pg=r.page(390,800,mode='full');pg.errs=[];pg.goto(B+'/index.html')
pg.wait_for_function("typeof ppSheet==='function'",timeout=60000)
pg.evaluate("window.__s=ppSheet({title:'Test',body:ppEl('p','pp-small',{text:'hi'}),actions:[{t:'Cancel'},{t:'OK',cls:'pp-btn--primary',fn:()=>window.__ok=1}]})");pg.wait_for_timeout(400)
ok(pg.evaluate("document.querySelector('.pp-scrim.on .pp-sheet h2').textContent")=='Test','ppSheet opens')
pg.evaluate("document.querySelector('.pp-sheet__ft .pp-btn--primary').click()");pg.wait_for_timeout(500)
ok(pg.evaluate("window.__ok===1&&!document.querySelector('.pp-scrim')"),'action runs and the sheet closes')
ok(not pg.errs,'no errors');print('failures',f);sys.exit(1 if f else 0)
