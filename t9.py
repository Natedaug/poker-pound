from playwright.sync_api import sync_playwright
from base import page
import sys
with sync_playwright() as p:
  b,pg,errs=page(p,390,820)
  pg.clock.run_for(1200)
  pg.evaluate("SEEN.welcome=1;TIPS_ON=false;PROG.ach=['bay','sov','act2','champ3','first_win'];PROG.hands=300;PROG.wins=60;PROG.cx={wk:1,wkb:2,wkw:0,arc:12,known:[]};ACC={id:'u',username:'Me',avatar:'😎',color:'#2b5d9a',bankroll:50000}")
  pg.evaluate("(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()");pg.evaluate("$('bshop').click()");pg.clock.run_for(300)
  print(pg.evaluate("[$('shoppanel').style.display,document.querySelectorAll('.cxi').length,CX.length,cxCount()]"),errs)
  for k in ['felt','back','chip','frame','rail','btn','title']:
    pg.evaluate("cxTab='%s';cxSel=null;drawShop()"%k)
    pg.evaluate("document.querySelectorAll('.cxi')[3].click()")
    pg.screenshot(path='cx_%s.png'%k)
  pg.evaluate("cxTab='felt';cxSel={k:'felt',id:'bayneon'};drawShop();document.querySelector('.cxdet button').click()");pg.clock.run_for(200)
  print(pg.evaluate("[PROG.shop.eq,getComputedStyle(document.documentElement).getPropertyValue('--f1')]"),errs)
  b.close()
