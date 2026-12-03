"""Bikes: boost, drift, trick combo and Ribbon Run time trial (usage: python3 t105_bikes.py [base_url] [scene])"""
import sys,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'; SC=sys.argv[2] if len(sys.argv)>2 else 'town'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True).new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('ERR '+str(e)[:300]));pg.on('console',lambda m:m.type=='error' and logs.append(m.text[:200]))
    msgs=[];pg.expose_function('rec',lambda m:msgs.append(m))
    pg.goto(BASE+'/lab3d/town3.html?n=0&embed=1&s='+SC);pg.wait_for_timeout(6000)
    pg.evaluate("window.parent.postMessage=(d)=>rec(JSON.stringify(d))")
    r=pg.evaluate("""async()=>{const T=window.__T3,P=T.P,BF=T.bf,S=BF.S,sl=ms=>new Promise(r=>setTimeout(r,ms));const o={};
      o.fps=document.getElementById('fps').textContent;o.route=!!BF.route;o.gates=BF.route&&BF.route.K;o.pads=BF.route.pads.length;o.ramps=BF.route.ramps.length;o.rails=BF.route.rails.length;o.streams=BF.route.streams.length;
      const bk=T.bikes.bikes.find(b=>b.rest);P.x=bk.x;P.z=bk.z;await sl(300);document.getElementById('rb').click();await sl(300);o.ride=P.ride;
      // boost: hold button on a straight
      const g0=BF.route.poly,a0=Math.atan2(g0[1][0]-g0[0][0],g0[1][1]-g0[0][1]);P.x=g0[0][0];P.z=g0[0][1];P.face=a0;S.vh=a0;S.meter=1;BF.boost();await sl(700);o.boostSpeed=P.rs;o.boostT=S.boostT;o.wheelie=S.wheelie;BF.unboost();
      // drift: ride then steer hard
      const g=BF.route.poly;const G0x=g[0][0],G0z=g[0][1];P.x=g[0][0];P.z=g[0][1];P.rs=6;S.boostT=0;P.face=0;S.vh=0;
      BF.aimAt(P.x+6,P.z);for(let i=0;i<30;i++){await sl(60);P.rs=Math.max(P.rs,5.5)}BF.aimAt(P.x-Math.sin(P.face)*0+0,P.z+6);let dr=0;for(let i=0;i<60;i++){P.rs=Math.max(P.rs,5.5);await sl(60);if(S.drift){dr=1;break}}o.drift=dr;
      for(let i=0;i<40&&S.drift;i++){BF.aimAt(P.x+Math.sin(P.face)*5,P.z+Math.cos(P.face)*5);await sl(80)};o.charge=S.charge;BF.aimEnd();
      // trick combo
      P.rs=3;P.x=G0x;P.z=G0z;S.air=0;BF.hop();for(let i=0;i<100&&P.hy<.35;i++)await sl(100);o.hyAtTrick=P.hy;BF.hop();await sl(100);o.trick=S.tr.k;for(let i=0;i<400&&(S.tr.k||P.hy>0||S.air);i++)await sl(100);await sl(500);o.tricks=BF.ST.tricks;o.cmbPts=S.cmb.pts;o.cmbLabel=S.cmb.label;
      // time trial via teleports
      const G=BF.route.gates;P.x=G[0].x-1.4;P.z=G[0].z;P.rs=5;await sl(100);P.x=G[0].x;P.z=G[0].z;await sl(300);o.trialOn=S.tr_.on;
      for(let i=1;i<=G.length;i++){const g=G[i%G.length];for(let k=0;k<60&&S.tr_.on&&S.tr_.gi===i;k++){P.x=g.x;P.z=g.z;P.hy=0;await sl(100)}}
      await sl(300);o.trialDone=!S.tr_.on&&!!BF.ST.tb&&!!BF.ST.tb['"""+SC+"""'];o.best=BF.ST.tb&&BF.ST.tb['"""+SC+"""']&&BF.ST.tb['"""+SC+"""'].ms;o.medal=BF.ST.medals['"""+SC+"""'];return o}""")
    print(json.dumps(r));print([m for m in msgs if '"bike"' in m][-4:]);print(logs[:6]);b.close()
