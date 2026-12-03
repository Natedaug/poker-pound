from playwright.sync_api import sync_playwright
from base import page
HIDE="(()=>{let e=$('wnext');while(e&&e!==document.body){if(getComputedStyle(e).position==='fixed'){e.style.display='none';break}e=e.parentElement}})()"
with sync_playwright() as p:
  b,pg,errs=page(p,390,780);pg.evaluate("SEEN.welcome=1;TIPS_ON=false");pg.clock.run_for(900);pg.evaluate(HIDE)
  pg.evaluate("sb=null;createTable('holdem',4,0)");pg.clock.run_for(800)
  pg.evaluate("window.__out=[];MP.local=false;MP.started=true;MP.ch={send:m=>window.__out.push(m.payload)};P[1]=Object.assign(P[1]||{},{});P[1].empty=false;P[1].bot=false;P[1].uid='guest1';P[1].hand=P[1].hand&&P[1].hand.length?P[1].hand:[{r:12,s:0},{r:11,s:1}]")
  r=pg.evaluate("""(()=>{const s=snap();const leak=s.P.some(p=>(p.hand||[]).some(c=>c.r>0||c.s>0));sendHands35(true);const h=window.__out.filter(m=>m.t==='hand');return [leak,s.P.map(p=>(p.hand||[]).length),h.length,h[0]&&h[0].to,h[0]&&h[0].hand.length,JSON.stringify(P[1].hand)]})()""")
  print(r)
  # client side merge
  r2=pg.evaluate("""(()=>{MP.isHost=false;MP.uid='guest1';const d=snap();d.P[1].uid='guest1';const mine=[{r:5,s:2},{r:9,s:3}];onMsg({t:'hand',to:'guest1',from:'x',G:d.G,hand:mine});d.P[1].hand=[{r:0,s:0},{r:0,s:0}];let ok=false;const orig=MP;try{applyState(d);ok=JSON.stringify(P[1].hand)===JSON.stringify(mine)}catch(e){ok=String(e)}return [ok,JSON.stringify(P[1].hand)]})()""")
  print(r2,errs);b.close()
