"""round 25 film strip: python3 film.py [base] [gl=0|1] [outdir]. Plays real hands in the lean Poker-only page (390x780 dpr 2, CPU 4x, flat or 3D table) while a CDP screencast
records every painted frame; for each of the first hands it writes a contact sheet of the frames right after the deal (so a flash or a re-deal is visible by eye) and prints the
counts: hole-card nodes created for seat 0 per deal, GL3.deals, frames. LOOK at the PNGs."""
import sys,os,time,asyncio,base64,io
from playwright.async_api import async_playwright
from PIL import Image
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123'
GL=sys.argv[2] if len(sys.argv)>2 else '0'
STYLE=sys.argv[4] if len(sys.argv)>4 else 'poker'
OUT=sys.argv[3] if len(sys.argv)>3 else '/tmp/pl/film%s'%GL
os.makedirs(OUT,exist_ok=True)
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARGS)
        c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=1)
        pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('pp_style','%s');localStorage.setItem('pp_gl3','%s');localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}))}catch(e){}"%(STYLE,GL))
        await pg.goto(BASE+'/index.html');await pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&(%s||PPL.all)"%('true' if STYLE=='poker' else 'false'),timeout=90000);await pg.wait_for_timeout(3000)
        cdp=await c.new_cdp_session(pg);await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
        frames=[]
        async def onf(e):
            frames.append((time.time(),e['data']))
            try:await cdp.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
            except Exception:pass
        cdp.on('Page.screencastFrame',lambda e:asyncio.ensure_future(onf(e)))
        await pg.evaluate("(()=>{const q=document.getElementById('pfquick');if(q&&q.offsetParent)q.click();else document.getElementById('heroplay').click()})()");await pg.wait_for_timeout(2500)
        await pg.evaluate('SPD=.25')
        await pg.evaluate("""(()=>{window.__n=[];window.__g=[];const mo=new MutationObserver(l=>{for(const r of l)for(const n of r.addedNodes)if(n.nodeType===1&&n.classList.contains('card')){const s=n.closest('.seat');window.__n.push([G,s?s.id:(n.closest('#board')?'board':'?'),performance.now()])}});mo.observe(document.body,{subtree:true,childList:true})})()""")
        g0=await pg.evaluate("GL3.deals|0")
        await cdp.send('Page.startScreencast',{'format':'jpeg','quality':55,'everyNthFrame':1})
        t0=time.time();starts=[];lastG=await pg.evaluate("G")
        while time.time()-t0<80:
            st=await pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&c.click()}return G})()""")
            if st!=lastG:lastG=st;starts.append(time.time())
            await pg.wait_for_timeout(100)
            if len(starts)>=4 and time.time()-starts[-1]>4:break
        await cdp.send('Page.stopScreencast')
        n=await pg.evaluate("window.__n");g1=await pg.evaluate("GL3.deals|0")
        from collections import Counter
        c0=Counter(x[0] for x in n if x[1]=='s0')
        for k,st in enumerate(starts[:3]):
            fs=[f for f in frames if st-0.05<=f[0]<=st+3.2][:36]
            if not fs:continue
            ims=[Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB') for t,d in fs]
            w,h=ims[0].size;crop=(0,130,w,560);cols=6;tw,th=w//2,(560-130)//2;rows=(len(ims)+cols-1)//cols
            sheet=Image.new('RGB',(cols*tw,rows*th))
            for i,im in enumerate(ims):sheet.paste(im.crop(crop).resize((tw,th)),((i%cols)*tw,(i//cols)*th))
            sheet.save(OUT+'/hand%d.png'%k);print('hand',k,'frames',len(fs),'span %.2fs'%(fs[-1][0]-fs[0][0]))
        print('gl3=%s deals(G changes)=%d hole-card nodes seat0 created: %d (max per deal %d); GL3.deals delta %d; frames total %d; errs %s'%(GL,len(starts),sum(c0.values()),max(c0.values()) if c0 else 0,g1-g0,len(frames),errs[:2]))
        await b.close()
asyncio.run(main())
