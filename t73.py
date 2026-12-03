import sys
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(1500)
  pg.evaluate("localStorage.setItem('pp_pps','off');document.getElementById('welcome').style.display='none'");pg.wait_for_timeout(800)
  for k,sel in [('tee','tee_bang'),('tee','tee_lucky'),('cardi','cd_argyle'),('cardi','cd_heart')]:
    pg.evaluate("([k,s])=>{document.getElementById('shoppanel').style.display='flex';cxTab=k;cxSel={k:k,id:s};drawShop()}",[k,sel]);pg.wait_for_timeout(600)
    pg.screenshot(path=f'/tmp/shop_{sel}.png')
  print(errs[:4]);b.close()
