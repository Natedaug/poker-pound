from playwright.sync_api import sync_playwright
from base import page
HIDE="(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()"
with sync_playwright() as p:
  b,pg,errs=page(p,390,820,tabs=True)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE)
  for t in ['play','town','weekly']:
    pg.evaluate("menuTab('%s')"%t);pg.clock.run_for(200);pg.screenshot(path='tab_%s.png'%t)
    print(t,pg.evaluate("[...document.querySelectorAll('#menu .mbox>*:not(.tbh)')].map(e=>e.id||e.className.split(' ')[0]).join(',')"))
  pg.evaluate("menuTab('coll')");print('coll',pg.evaluate("$('shoppanel').style.display"))
  pg.evaluate("$('shopclose').click();menuTab('prof')");pg.clock.run_for(200);print('prof',pg.evaluate("[...document.querySelectorAll('[id*=panel],[id$=pnl]')].filter(e=>getComputedStyle(e).display!=='none'&&getComputedStyle(e).position==='fixed').map(e=>e.id)"),errs)
  b.close()
