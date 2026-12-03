import sys
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False,tabs=True)
  pg.wait_for_timeout(2500)
  print(pg.evaluate("(()=>{const s=[...document.querySelectorAll('.seat')];return s.length+' '+(s[0]?s[0].outerHTML.slice(0,500):'')+' ME='+(typeof ME!=='undefined'?ME:'?')})()"))
  b.close()
