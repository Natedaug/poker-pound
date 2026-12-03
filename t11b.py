from playwright.sync_api import sync_playwright
from base import page
HIDE="(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()"
with sync_playwright() as p:
  b,pg,errs=page(p,390,820)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE)
  pg.screenshot(path='th_menu.png');print(pg.evaluate("[!!$('hero'),!!$('tstyle'),document.documentElement.dataset.th||'modern']"),errs)
  pg.click('#twenter');
  for i in range(30):pg.clock.run_for(50)
  pg.evaluate("PROG.tq=PROG.tq||{a:{},d:[],v:{},y:{}}")
  for sc in ['bay','sov','shack','port','fair']:
    try:
      pg.evaluate("twScene('%s')"%sc)
      for i in range(25):pg.clock.run_for(50)
      print(sc,pg.evaluate("[document.documentElement.dataset.th,getComputedStyle(document.documentElement).getPropertyValue('--gold'),$('twlv').textContent]"));pg.screenshot(path='th_%s.png'%sc)
    except Exception as e:print(sc,'ERR',str(e)[:80])
  pg.evaluate("twScene('town')")
  for i in range(25):pg.clock.run_for(50)
  print('town',pg.evaluate("[document.documentElement.dataset.th||'modern']"),errs)
  b.close()
