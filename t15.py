from playwright.sync_api import sync_playwright
from base import page
HIDE="(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()"
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,tabs=True)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE);pg.clock.run_for(900)
  print('new',pg.evaluate("$('hero').innerText.replace(/\\n/g,' | ')"),pg.evaluate("getComputedStyle($('heroplay')).display"))
  pg.evaluate("PROG.hands=12");pg.clock.run_for(3000)
  print('ret',pg.evaluate("$('hero').innerText.replace(/\\n/g,' | ')"));pg.screenshot(path='h_ret.png')
  pg.evaluate("[...document.querySelectorAll('#hero .hrow button')][0].click()");pg.clock.run_for(1500)
  print('camp',pg.evaluate("[!!MP,MP&&MP.camp&&MP.camp.i,MP&&MP.game]"),errs)
  b.close()
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,tabs=True)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE);pg.evaluate("PROG.hands=40");pg.clock.run_for(3000)
  pg.evaluate("[...document.querySelectorAll('#hero .hrow button')][1].click()");pg.clock.run_for(1500)
  print('rand',pg.evaluate("[!!MP,MP&&MP.game,MP&&MP.camp]"),errs)
  b.close()
