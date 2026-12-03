import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1500)
  pg.evaluate("document.getElementById('bshop').click()")
  for i in range(14):
    pg.wait_for_timeout(1000)
    st=pg.evaluate("[TW.open,TW3.on,TW3.ready,TW.sc,getComputedStyle($('twpanel')).display,document.getElementById('cm')?getComputedStyle(document.getElementById('cm')).display:'-']")
    print(i,st)
    if i==3:pg.screenshot(path='t55_a.png')
  pg.screenshot(path='t55_b.png')
  # world map board act
  pg.evaluate("window.postMessage({pp3d:1,t:'act',id:'worldmap'},'*')");pg.wait_for_timeout(800)
  pg.screenshot(path='t55_c.png')
  print(errs[:5]);b.close()
