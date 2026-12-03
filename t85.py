import sys
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(800)
  pg.evaluate("hotdOpen()");pg.wait_for_timeout(500)
  pg.evaluate("document.querySelector('#hdbtns button').click()");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/h1.png')
  pg.evaluate("document.getElementById('hdprac').click()");pg.wait_for_timeout(400)
  pg.evaluate("document.querySelectorAll('#hdbtns button')[1].click()");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/h2.png')
  print(pg.evaluate("[PROG.hotdp,document.getElementById('hdDots')&&document.getElementById('hdDots').textContent]"),errs[:3]);b.close()
