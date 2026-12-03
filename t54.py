import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1500)
  pg.evaluate("openTown()");pg.wait_for_timeout(9000)
  print('fr',pg.evaluate("[TW3.on,TW3.ready,TW3.sc,TW.sc,!!document.getElementById('tw3')]"))
  pg.screenshot(path='t54_a.png')
  # simulate enter message -> casino
  pg.evaluate("window.postMessage({pp3d:1,t:'act',id:'shop'},'*')");pg.wait_for_timeout(1200)
  pg.screenshot(path='t54_b.png')
  print(errs[:5]);b.close()
