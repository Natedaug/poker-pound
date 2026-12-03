from playwright.sync_api import sync_playwright
from base import page
HIDE="(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()"
with sync_playwright() as p:
  for (w,h,n) in [(360,640,9),(390,780,9),(360,640,10)]:
    b,pg,errs=page(p,w,h);pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE)
    pg.evaluate("sb=null;createTable('holdem',%d,0)"%n);pg.clock.run_for(800)
    pg.evaluate("for(let i=0;i<%d;i++){const e=document.querySelector('.seat.addable');if(e)e.click()}"%(n-1));pg.clock.run_for(1500)
    for k in range(14):
      pg.evaluate("(()=>{const c=$('call');if(c&&!c.disabled&&c.offsetParent)c.click()})()");pg.clock.run_for(2500)
    ov=pg.evaluate("""(()=>{const s=[...document.querySelectorAll('.seat')].filter(e=>!e.classList.contains('addable')&&e.offsetParent).map(e=>({n:e.innerText.split('\\n')[0],r:e.getBoundingClientRect()}));const o=[];for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++){const a=s[i].r,c=s[j].r,x=Math.min(a.right,c.right)-Math.max(a.left,c.left),y=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(x>4&&y>4)o.push([s[i].n,s[j].n,Math.round(x),Math.round(y)])}return [s.length,o]})()""")
    print(w,h,n,ov,errs);pg.screenshot(path='seat_%d_%d.png'%(w,n));b.close()
