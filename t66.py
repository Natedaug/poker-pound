import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,1400,800,url='http://localhost:8123/lab3d/town.html?embed=1&q=x',clock=False)
  pg.add_init_script("")
  pg.wait_for_timeout(6000)
  pg.evaluate("""()=>{window.__c={d:0,tri:0,f:0,fbo:0};const g=gl;const de=g.drawElements.bind(g),da=g.drawArrays.bind(g);g.drawElements=function(m,n,t,o){__c.d++;__c.tri+=n/3;return de(m,n,t,o)};g.drawArrays=function(m,f,n){__c.d++;__c.tri+=n/3;return da(m,f,n)};const bf=g.bindFramebuffer.bind(g);g.bindFramebuffer=function(t,f){__c.fbo++;return bf(t,f)};const r=window.requestAnimationFrame;}""")
  pg.wait_for_timeout(100)
  for q in (1,2):
    pg.evaluate("q=>{quality=q;size()}",q);pg.wait_for_timeout(2500)
    pg.evaluate("__c.d=0;__c.tri=0;__c.fbo=0;window.__n=0;(function f(){__n++;requestAnimationFrame(f)})()");pg.wait_for_timeout(3000)
    print('quality',q,pg.evaluate("({n:__n,draws_per_frame:Math.round(__c.d/__n),tris_per_frame:Math.round(__c.tri/__n),fbo_binds_per_frame:+(__c.fbo/__n).toFixed(1),w:cv.width,h:cv.height})"))
  b.close()
