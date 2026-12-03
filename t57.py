import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1200)
  pg.evaluate("localStorage.setItem('pp_pps','off');try{PROG.keys=1}catch(e){}")
  pg.evaluate("openTown();twScene('shack','rd5')");pg.wait_for_timeout(9000)
  print(pg.evaluate("[TW.sc,TW3.on,TW3.ready,TW3.sc]"))
  pg.screenshot(path='t57_a.png')
  pg.evaluate("twScene('shackin','shack')");pg.wait_for_timeout(9000)
  print(pg.evaluate("[TW.sc,TW3.on,TW3.ready,TW3.sc]"))
  pg.screenshot(path='t57_b.png');print(errs[:4]);b.close()
