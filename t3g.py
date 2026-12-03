from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]));pg.on('console',lambda m:m.type=='error' and logs.append(m.text[:200]))
    msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.add_init_script("localStorage.setItem('pp3d_chipexp','1');localStorage.setItem('pp_guide','off')");pg.goto('http://localhost:8123/lab3d/town3.html?n=0&embed=1');pg.wait_for_timeout(6000)
    pg.evaluate("window.addEventListener('message',e=>rec(JSON.stringify(e.data)));window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
    r=pg.evaluate("""async()=>{const T=window.__T3,q=T.quest;const sl=ms=>new Promise(r=>setTimeout(r,ms));
      const out={n:q.chips.length,air:q.chips.filter(c=>c.air).length};
      // grab a bike, hop for the air chip
      const b=T.bikes.bikes.find(b=>b.rest);T.P.x=b.x;T.P.z=b.z;await sl(300);document.getElementById('rb').click();await sl(300);out.ride=T.P.ride;
      const ac=q.chips.find(c=>c.air);T.P.x=ac.x;T.P.z=ac.z;T.P.tx=null;document.getElementById('hb').click();
      for(let i=0;i<14;i++){await sl(60);if(!ac.on)break}
      out.airTaken=!ac.on;out.hopVisible=document.getElementById('hb').classList.contains('on');
      for(const c of q.chips.filter(c=>!c.air)){T.P.x=c.x;T.P.z=c.z;await sl(200)}
      await sl(800);out.lap=q.townsCleared();out.cleared=q.cleared();out.hud=document.getElementById('qc').textContent;return out}""")
    print(r);print(msgs[-2:]);print(logs[:5]);b.close()
