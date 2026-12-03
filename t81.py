import sys
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(800)
  pg.evaluate("PROG.met=PROG.met||{};PROG.met['Shark']=30;menuChat('Shark')");pg.wait_for_timeout(1500)
  pg.screenshot(path='/tmp/dlg0.png')
  pg.evaluate("[...document.querySelectorAll('#dlgc button')][2].click()");pg.wait_for_timeout(1800);pg.screenshot(path='/tmp/dlg1.png')
  print(pg.evaluate("document.getElementById('dlgq').textContent"))
  pg.evaluate("[...document.querySelectorAll('#dlgc button')].find(b=>/Back/.test(b.textContent)).click()");pg.wait_for_timeout(500)
  pg.evaluate("[...document.querySelectorAll('#dlgc button')].pop().click()");pg.wait_for_timeout(300)
  pg.evaluate("[...document.querySelectorAll('#dlgc button')].find(b=>/Read me/.test(b.textContent)).click()");pg.wait_for_timeout(1800);print(pg.evaluate("document.getElementById('dlgq').textContent"))
  print(errs[:4]);b.close()
