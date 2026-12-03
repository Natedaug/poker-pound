from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780)
  pg.evaluate("localStorage.setItem('pp_town','1')");pg.reload();pg.clock.run_for(1500)
  print(pg.evaluate("[TW.open,getComputedStyle($('menu')).display,localStorage.getItem('pp_town')]"),errs);b.close()
