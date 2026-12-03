import sys
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(800)
  for n in ['Ronnie','Sady']:
    pg.evaluate("PROG.met=PROG.met||{};PROG.met['%s']=40;menuChat('%s')"%(n,n));pg.wait_for_timeout(1200)
    print(n,pg.evaluate("[...document.querySelectorAll('#dlgc button')].map(b=>b.textContent)"))
    pg.evaluate("[...document.querySelectorAll('#dlgc button')].find(b=>/boots|quiz/.test(b.textContent)).click()");pg.wait_for_timeout(1500)
    print(pg.evaluate("document.getElementById('dlgq').textContent")[:120])
    pg.evaluate("[...document.querySelectorAll('#dlgc button')][0].click()");pg.wait_for_timeout(1200)
    print(pg.evaluate("document.getElementById('dlgq').textContent")[:120])
    pg.evaluate("[...document.querySelectorAll('#dlgc button')].find(b=>/Bye/.test(b.textContent))?.click()");pg.wait_for_timeout(400)
  print(errs[:4]);b.close()
