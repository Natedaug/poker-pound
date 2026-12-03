from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780)
  pg.clock.run_for(1500)
  print(pg.evaluate("[document.querySelectorAll('.srow').length,document.querySelector('#snd').parentElement.outerHTML, document.querySelectorAll('#hap').length]"),errs)
  b.close()
