import sys
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(800)
  pg.evaluate("zPlay('shell')");pg.wait_for_timeout(500)
  print(pg.evaluate("[...document.querySelectorAll('#zgov button')].map(b=>b.textContent)"))
  pg.evaluate("[...document.querySelectorAll('#zgov button')].find(b=>/Free practice/.test(b.textContent)).click()");pg.wait_for_timeout(800)
  pg.evaluate("(()=>{const bd=document.querySelector('#zgov').lastElementChild;zResult('shell',bd.tagName?document.querySelector('#zgov > div:last-child')||bd:bd,0,2,'You found it')})()");pg.wait_for_timeout(500)
  pg.screenshot(path='/tmp/prac.png');print(errs[:4]);b.close()
