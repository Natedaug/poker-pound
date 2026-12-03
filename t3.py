from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780)
  pg.add_init_script("window.__v=[];navigator.vibrate=function(x){window.__v.push(x);return true}")
  pg.reload();pg.clock.run_for(1500)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false;sb=null;SND=true;window.__s=[];for(const k of Object.keys(SFX)){const f=SFX[k];SFX[k]=function(){__s.push(k);return f.apply(this,arguments)}}")
  pg.evaluate("createTable('holdem',6)");pg.evaluate("window.__a=0")
  for i in range(600):
    pg.clock.run_for(100)
    if i%5==0:
      pg.evaluate("if(!over&&cur===ME&&P[ME]&&!P[ME].fold){const c=curBet>P[ME].bet;act(ME,c?'call':'check')}")
  print(pg.evaluate("[over,cur,ME,phase,board.length,G,MP&&MP.isHost]"));print(pg.evaluate("[__a,SND,__s.length,[...new Set(__s)],__v.length]"),errs)
  b.close()
