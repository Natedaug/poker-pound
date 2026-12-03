import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1200)
  pg.evaluate("localStorage.setItem('pp_pps','off')")
  pg.evaluate("openTown()");pg.wait_for_timeout(7000)
  pg.evaluate("window.postMessage({pp3d:1,t:'act',id:'worldmap'},'*')");pg.wait_for_timeout(900)
  print(pg.evaluate("[getComputedStyle($('twpanel')).display,$('twpt').textContent]"))
  pg.evaluate("document.querySelector('#twpbody g[data-n=bay]')&&0")
  pg.screenshot(path='t56.png');print(errs[:4]);b.close()
