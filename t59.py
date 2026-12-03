import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1200)
  pg.evaluate("localStorage.setItem('pp_pps','off');PROG.home.s=2")
  pg.evaluate("openTown()");pg.wait_for_timeout(9000)
  print(pg.evaluate("TW3.fr.src.slice(-40)"))
  fr=[f for f in pg.frames if 'lab3d' in f.url][0]
  print(fr.evaluate("[HS,D.poi.some(p=>p.id==='homeplot')]"))
  pg.evaluate("twAct('homeplot')");pg.wait_for_timeout(800)
  print(pg.evaluate("[$('twpanel').style.display,[...$('twpbody').querySelectorAll('b')].map(x=>x.textContent)]"))
  pg.screenshot(path='t59_a.png')
  print(pg.evaluate("[...$('twpbody').querySelectorAll('select')].map(s=>[...s.options].map(o=>o.value).join(','))"));pg.evaluate("hostHome('omaha',0,false)");pg.wait_for_timeout(4000)
  print(pg.evaluate("[!!MP,MP&&MP.priv,MP&&MP.home,MP&&MP.code]"));pg.screenshot(path='t59_b.png');print(errs[:4]);b.close()
