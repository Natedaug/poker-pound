import sys,os
os.environ['GL']='1'
sys.path.insert(0,'/home/claude/work')
from playwright.sync_api import sync_playwright
from base import page
with sync_playwright() as p:
  b,pg,errs=page(p,390,780,url='http://localhost:8123/index.html',clock=False)
  pg.wait_for_timeout(1200)
  pg.evaluate("localStorage.setItem('pp_pps','off')")
  pg.evaluate("openTown()");pg.wait_for_timeout(9000)
  fr=[f for f in pg.frames if 'lab3d' in f.url][0]
  info=fr.evaluate("(()=>{const n=npcs[0];return [n.n,n.x,n.y,P.x,P.z]})()");print(info)
  # tap on NPC: project to screen
  sp=fr.evaluate("(()=>{const n=npcs[0];const v=[n.x,.1,n.y,1],m=VP;const o=[0,0,0,0];for(let i=0;i<4;i++)o[i]=m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]*v[3];return [(o[0]/o[3]*.5+.5)*innerWidth,(1-(o[1]/o[3]*.5+.5))*innerHeight]})()");print(sp)
  fr.evaluate("npcs[0].x=P.x+1.5;npcs[0].y=P.z+1.0;npcs[0].hx=npcs[0].x;npcs[0].hz=npcs[0].y");pg.wait_for_timeout(600)
  sp=fr.evaluate("(()=>{const n=npcs[0];const v=[n.x,.3,n.y,1],m=VP;const o=[0,0,0,0];for(let i=0;i<4;i++)o[i]=m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]*v[3];return [(o[0]/o[3]*.5+.5)*innerWidth,(1-(o[1]/o[3]*.5+.5))*innerHeight]})()")
  fr.evaluate("tap(%f,%f)"%(sp[0],sp[1]));pg.wait_for_timeout(1500)
  print(fr.evaluate("SAY&&SAY.text"));pg.screenshot(path='t60.png');print(errs[:4]);b.close()
