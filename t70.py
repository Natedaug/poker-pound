import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(1500)
  print(pg.evaluate("({menu:phxVis('menu'),welcome:phxVis('welcome'),au:phxVis('au'),rpanel:phxVis('rpanel'),MP:typeof MP!=='undefined'&&!!MP,gt:GT.on,shown:PHX.shown,cls:document.getElementById('pphb').className,disp:getComputedStyle(document.getElementById('pphb')).display})"))
  print(errs[:4]);b.close()
