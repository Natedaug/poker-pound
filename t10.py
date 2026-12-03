import sys;sys.path.insert(0,'/home/claude/work/tr7')
from cap import *
c=Cap('ten');c.go(pre="localStorage.setItem('pp_phx','{\"table_n\":1,\"play_n\":1}');")
c.pg.evaluate("document.getElementById('welcome').style.display='none'");c.wait(1200)
c.pg.evaluate("createTable('holdem',10)");c.wait(2500)
for i in range(9):
    c.pg.evaluate("(()=>{const b=[...document.querySelectorAll('#seats .seat.addable')][0];b&&b.click()})()");c.wait(300)
c.wait(4000)
c.pg.screenshot(path='/tmp/ten.png')
print(c.pg.evaluate("""(()=>{const s=[...document.querySelectorAll('#seats .seat')];const a=[];const B=['fold','call','raise'].map(i=>document.getElementById(i).getBoundingClientRect());
return {n:s.length,vis:s.filter(e=>e.getBoundingClientRect().width>4).length,btnTop:Math.min(...B.map(r=>r.top)),size:[innerWidth,innerHeight],
tiny:s.map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),Math.round(r.bottom)]})}})()"""))
c.close()
