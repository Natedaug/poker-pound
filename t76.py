import sys
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(800)
  pg.evaluate("(()=>{const q=ctQ();delete q.y.wharf;delete q.y.wheel;ctDaily('wharf',0,()=>{})})()");pg.wait_for_timeout(500)
  pg.screenshot(path='/tmp/fish0.png')
  # wait for bite then tap, then reel taps
  for i in range(40):
    t=pg.evaluate("[...document.querySelectorAll('#zmain button')].pop().textContent")
    if 'NOW' in t:break
    pg.wait_for_timeout(200)
  print('btn',t)
  pg.evaluate("[...document.querySelectorAll('#zmain button')].pop().click()");pg.wait_for_timeout(300)
  pg.screenshot(path='/tmp/fish1.png')
  for i in range(12):
    pg.evaluate("[...document.querySelectorAll('#zmain button')].pop().click()");pg.wait_for_timeout(260)
  pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/fish2.png')
  pg.evaluate("(()=>{const q=ctQ();delete q.y.wheel;ctDaily('wheel',0,()=>{})})()");pg.wait_for_timeout(500)
  pg.screenshot(path='/tmp/wheel0.png')
  pg.evaluate("(()=>{const bt=[...document.querySelectorAll('#zmain button')].pop();bt.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))})()");pg.wait_for_timeout(900)
  pg.evaluate("dispatchEvent(new PointerEvent('pointerup'))");pg.wait_for_timeout(2000);pg.screenshot(path='/tmp/wheel1.png')
  pg.wait_for_timeout(5500);pg.screenshot(path='/tmp/wheel2.png');print(errs[:4]);b.close()
