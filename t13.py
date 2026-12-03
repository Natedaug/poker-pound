from playwright.sync_api import sync_playwright
from base import page
HIDE="(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()"
with sync_playwright() as p:
  b,pg,errs=page(p,390,820,tabs=True)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE);pg.clock.run_for(1700)
  bar=lambda:pg.evaluate("[getComputedStyle($('tabbar')).display,[...document.querySelectorAll('#tabbar button.on')].map(b=>b.dataset.t).join()]")
  print('start',bar())
  for t in ['town','coll','prof','play','weekly']:
    pg.evaluate("menuTab('%s')"%t);pg.clock.run_for(300);print(t,bar(),pg.evaluate("[...document.querySelectorAll('#menu .mbox>*:not(.tbh)')].map(e=>e.id||e.className.split(' ')[0]).join(',')"));pg.screenshot(path='tb_%s.png'%t)
  pg.evaluate("menuTab('coll')");pg.clock.run_for(200);pg.evaluate("menuTab('town')");pg.clock.run_for(200)
  print('after coll->town',pg.evaluate("[getComputedStyle($('shoppanel')).display]"),bar(),errs)
  b.close()
