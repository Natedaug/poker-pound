from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto('http://localhost:8123/lab3d/town3.html?s=town&embed=1');pg.wait_for_timeout(800)
    print(pg.evaluate("""async()=>{const E=await import('./t3/game/minigolf/engine.js'),C=await import('./t3/game/minigolf/courses.js');const res=[];
    for(const def of C.HOLES){ // brute-force search a shot that sinks within 3 strokes to prove each hole is beatable
      let best=null;for(let a=-60;a<=60&&!best;a+=1.5){for(const pw of [60,80,100,120,140,160,180,200]){const H=E.createHole(def);const ang=Math.atan2(def.cup[1]-def.tee[1],def.cup[0]-def.tee[0])+a*Math.PI/180;E.shoot(H,Math.cos(ang),Math.sin(ang),pw);for(let i=0;i<900&&H.moving;i++)E.step(H,1/60);if(H.sunk){best=[a,pw];break}}}
      res.push([def.name,best?best.join('/'):'NO 1-shot'])}
    return res}"""))
    b.close()
