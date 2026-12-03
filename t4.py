from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780)
  pg.add_init_script("window.__v=[];navigator.vibrate=function(x){window.__v.push(x);return true}")
  pg.reload();pg.clock.run_for(1500)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false;sb=null;SND=true;window.__s=[];for(const k of Object.keys(SFX)){const f=SFX[k];SFX[k]=function(){__s.push(k);return f.apply(this,arguments)}}")
  pg.evaluate("createTable('holdem',6)")
  pg.clock.run_for(800)
  for _ in range(10):
    pg.evaluate("(document.querySelector('.seat.addable')||{click(){}}).click()");pg.clock.run_for(150)
  for i in range(300):
    pg.clock.run_for(100)
    
    pg.evaluate("if(!over&&cur===ME&&P[ME]&&!P[ME].fold&&canAct(P[ME]))act(ME,curBet>P[ME].bet?'call':'check')")
  print(pg.evaluate("[over,cur,G,P.filter(p=>!p.empty&&!p.out).length,document.querySelectorAll('.seat.addable').length,msgs.join()]"));print(pg.evaluate("[__s.length,[...new Set(__s)],__v.length]"),errs)
  b.close()
