from playwright.sync_api import sync_playwright
from base import page
exec(open('t6.py').read().split('with sync_playwright')[0])
with sync_playwright() as p:
  for tag,mine,acc in [('guest','null',0),('none','null',1),('done',"{rk:2,place:4,field:45,hands:50,claimed:false,done:true}",1)]:
    b,pg,errs=page(p,390,820)
    pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(500)
    pg.evaluate(M%mine)
    if not acc:pg.evaluate("ACC=null")
    pg.evaluate("drawAcct()");pg.clock.run_for(1200)
    print(tag,pg.evaluate("[$('wkrow').innerText.replace(/\\n/g,' | ')]"),errs)
    pg.evaluate("$('wkrow').scrollIntoView()");pg.screenshot(path='wkm_%s.png'%tag)
    if tag=='none':
      pg.evaluate("$('twenter').click()");pg.clock.run_for(1500)
      pg.evaluate("twAct('tourney')");pg.clock.run_for(300);print(pg.evaluate("$('twpanel').innerText.replace(/\\n/g,' | ').slice(0,200)"))
      pg.screenshot(path='wkh.png')
      pg.evaluate("twPanelBtn=0;[...document.querySelectorAll('#twpbody button')][0].click()");pg.clock.run_for(1500)
      print(pg.evaluate("[!!MP,MP&&MP.tour&&MP.tour.name,MP&&MP.tour&&MP.tour.wk,TW.fromTown,$('tbtown').style.display]"),errs)
    b.close()
