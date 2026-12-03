from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780)
  pg.clock.run_for(1500)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=true;sb=null;SND=false");pg.evaluate("createTable('holdem',6)")
  pg.clock.run_for(800)
  for _ in range(10):
    pg.evaluate("(document.querySelector('.seat.addable')||{click(){}}).click()");pg.clock.run_for(150)
  got=0
  for i in range(3000):
    pg.clock.run_for(100)
    pg.evaluate("if(!over&&P[ME])handStart=P[ME].chips+P[ME].tot+700");pg.evaluate("if(!over&&cur===ME&&P[ME]&&!P[ME].fold&&canAct(P[ME]))act(ME,curBet>P[ME].bet?'call':'check')")
    if i%20==0 and pg.evaluate("!!LASTREV"):
      got=1;break
  print('got',got,i,pg.evaluate("LASTREV&&[LASTREV.loss,LASTREV.rs.length]"))
  for _ in range(40):pg.clock.run_for(100)
  print('prompt',pg.evaluate("[cmCard.style.display,!!$('rvyes')]"))
  pg.evaluate("rvOpen()");pg.screenshot(path='rv.png')
  print(pg.evaluate("cmCard.innerText"))
  pg.evaluate("$('hbtn').click()");print(pg.evaluate("$('hlist').firstChild.textContent"),errs)
  b.close()
