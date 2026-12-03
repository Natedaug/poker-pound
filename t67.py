import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,1100,700,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off')")
  pg.evaluate("openTown()");pg.wait_for_timeout(9000)
  print(pg.evaluate("""()=>({menu:getComputedStyle(document.getElementById('menu')).display,welcome:getComputedStyle(document.getElementById('welcome')).display,tableVisible:!!document.getElementById('table').offsetParent,twn:getComputedStyle(document.getElementById('twn')).display,gl3:document.body.className,gl3on:GL3.on,gl3ok:GL3.ok})"""))
  print(pg.evaluate("""()=>{const c=document.getElementById('gl3d');return [c.width,c.height,getComputedStyle(c).display]}"""))
  b.close()
