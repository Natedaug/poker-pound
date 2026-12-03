import sys;sys.path.insert(0,'/home/claude/work/tr7')
from cap import *
c=Cap('tourhub');c.go(pre="localStorage.setItem('pp_phx','{\"table_n\":1,\"play_n\":1}');")
c.pg.evaluate("document.getElementById('welcome').style.display='none'");c.wait(2500)
c.pg.screenshot(path='/tmp/hub.png')
c.tap('#thsg');c.wait(3000);print(c.pg.evaluate("[!!document.querySelector('#table'),typeof MP!=='undefined'&&!!MP&&!!MP.tour]"))
c.close()
