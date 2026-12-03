import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(1500)
  pg.wait_for_function("document.getElementById('pphb').classList.contains('on')",timeout=15000);pg.wait_for_timeout(900);print('btn on:',pg.evaluate("document.getElementById('pphb').className"),pg.evaluate("phxCtx()"))
  pg.screenshot(path='/tmp/h_menu.png')
  pg.click('#pphb');pg.wait_for_timeout(900);pg.screenshot(path='/tmp/h_open.png')
  pg.click('.phx-r button >> nth=1');pg.wait_for_timeout(1300);pg.screenshot(path='/tmp/h_spot.png')
  pg.click('#phxdone');pg.wait_for_timeout(300)
  pg.evaluate("menuTab('town')");pg.wait_for_timeout(2800);pg.screenshot(path='/tmp/h_town.png')
  print('ctx',pg.evaluate("phxCtx()"),'nudge',pg.evaluate("document.getElementById('phxn').className"))
  pg.evaluate("document.getElementById('twenter').click()");pg.wait_for_timeout(9000);print('world ctx',pg.evaluate("phxCtx()"),pg.evaluate("document.getElementById('pphb').className"))
  pg.screenshot(path='/tmp/h_world.png')
  pg.click('#pphb');pg.wait_for_timeout(900);pg.screenshot(path='/tmp/h_world_open.png')
  pg.evaluate("phxHideAll();hideTown()");pg.wait_for_timeout(500)
  pg.evaluate("createTable('holdem',6,0)");pg.wait_for_timeout(6000)
  print('table ctx',pg.evaluate("phxCtx()"),pg.evaluate("document.body.className"))
  pg.screenshot(path='/tmp/h_table.png')
  pg.click('#pphb');pg.wait_for_timeout(900);pg.screenshot(path='/tmp/h_table_open.png')
  pg.click('.phx-r button >> nth=0');pg.wait_for_timeout(1200);pg.screenshot(path='/tmp/h_table_spot.png')
  print(errs[:4]);b.close()
