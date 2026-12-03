import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1200)
  pg.evaluate("localStorage.setItem('pp_pps','off')")
  pg.evaluate("openTown()");pg.wait_for_timeout(9000)
  print('town',pg.evaluate("[TW3.on,TW3.ready,TW3.fr&&TW3.fr.src.slice(-90)]"))
  fr=[f for f in pg.frames if 'lab3d' in f.url][0]
  print('gate',fr.evaluate("typeof GATE!=='undefined'&&GATE?[GATE.x,GATE.z]:null"))
  fr.evaluate("enterRoom(D.poi.find(p=>p.id==='bikepark'))")
  pg.wait_for_timeout(9000)
  print('park',pg.evaluate("[TW3.ready,TW3.fr.src.slice(-110)]"))
  pg.screenshot(path='t58_a.png')
  fr=[f for f in pg.frames if 'lab3d' in f.url][0]
  print(fr.evaluate("[SC,BK.lines.length,D.poi.map(p=>p.id)]"))
  fr.evaluate("enterRoom(D.poi.find(p=>p.id==='toTown'))")
  pg.wait_for_timeout(9000)
  fr=[f for f in pg.frames if 'lab3d' in f.url][0]
  print('back',fr.evaluate("SC"));pg.screenshot(path='t58_b.png');print(errs[:4]);b.close()
