"""mdlib (round 28 `menudesk`): seeded returning profile, a fake Supabase with real latency, frame-by-frame load recording (CDP screencast + DOM sampler + layout-shift observer), MENU geometry detector.
The returning player is a SIGNED-IN account (the creator's recording): the app stores nothing about it locally except the Supabase session key, so the fake client returns a session at once and the
profile row after PROFILE_MS (the real network round trip). Local guest data (pp_prog Lv 3, 3 hands) is seeded as well, exactly as in the recording, so the old wrong 'Guest / Lv 3' state is reproducible."""
import os,json,time,base64
from playwright.sync_api import sync_playwright
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
REF='rfpvkhroononklfdcjnk'
PROFILE={'id':'u1','username':'Natedaug','avatar':'\U0001F9AB','color':'#E3B23C','bankroll':33185,'table_stack':0,'streak':2,'hands_played':12,'hands_won':5,'total_net':120,'biggest_pot':900,'best_rank':3,
         'progress':{'xp':1471,'hands':12,'wins':5,'camp':0,'streak':0}}
GUEST_PROG={'xp':690,'hands':3,'wins':1,'camp':0}
def fake_sb(profile=None,profile_ms=3500,session_ms=60):
    """profile=None -> signed-out client. Any table query is a chainable no-op returning no rows; .single() on profiles waits profile_ms (the real network round trip)."""
    sess="{user:{id:'u1',is_anonymous:false}}" if profile else 'null'
    return ("""(()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const chain=(tb)=>{const p=new Proxy(function(){},{get(_,k){if(k==='then')return undefined;if(k==='single')return async()=>{await sl(%d);return {data:%s,error:null}};return ()=>p},apply(){return p}});return p};
 const ret=(d)=>new Proxy({},{get(_,k){if(k==='then')return(f)=>f({data:d,error:null});return ()=>ret(d)}});
 window.supabase={createClient:()=>({auth:{getSession:async()=>{await sl(%d);return {data:{session:%s}}},onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>{},signInAnonymously:async()=>({error:null})},
 from:(tb)=>{const p=new Proxy(function(){},{get(_,k){if(k==='then')return(f)=>f({data:[],error:null});if(k==='single')return async()=>{await sl(%d);return {data:%s,error:null}};return ()=>p},apply(){return p}});return p},
 rpc:async()=>({data:null,error:null}),channel:()=>{const o={on(){return o},presenceState(){return {}},track(){},subscribe(cb){if(cb)setTimeout(()=>cb('SUBSCRIBED'),350);return o},send(){},unsubscribe(){}};return o},removeChannel(){}})}})()"""%(profile_ms,json.dumps(profile),session_ms,sess,profile_ms,json.dumps(profile)))
def seed_js(returning=True,guest_prog=True,style='full',token=True):
    s="try{localStorage.setItem('pp_style','%s');localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1,chosen:1}));localStorage.setItem('pp_guide','off');"%style
    if guest_prog:s+="localStorage.setItem('pp_prog',%s);"%json.dumps(json.dumps(GUEST_PROG))
    if returning and token:s+="localStorage.setItem('sb-%s-auth-token',%s);"%(REF,json.dumps(json.dumps({'access_token':'x','refresh_token':'y','expires_at':9999999999,'user':{'id':'u1'}})))
    return s+"}catch(e){}"
SAMPLER=r"""(()=>{window.__cls=0;window.__ev=[];window.__t0=performance.now();
try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput){window.__cls+=e.value;window.__ev.push(['ls',Math.round(e.startTime),+e.value.toFixed(4),(e.sources||[]).map(x=>{const n=x.node;return n?((n.id?'#'+n.id:'')+(n.className&&typeof n.className==='string'?'.'+n.className.split(' ')[0]:'')||n.nodeName):'?'}).join(',')])}}).observe({type:'layout-shift',buffered:true})}catch(e){}
const txt=s=>{const e=document.querySelector(s);return e?(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,60):null};
const vis=s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>1&&r.height>1&&cs.display!=='none'&&cs.visibility!=='hidden'};
window.__S=[];const tick=()=>{try{const m=document.getElementById('menu');const a=document.getElementById('acct');
 const mb=document.querySelector('#menu .mbox');window.__S.push({hc:document.documentElement.className,geo:mb?[...mb.children].filter(c=>c.getBoundingClientRect().height>0).map(c=>(c.id||c.className||c.tagName).toString().slice(0,14)+':'+Math.round(c.getBoundingClientRect().top)+'/'+Math.round(c.getBoundingClientRect().height)).join(' '):'',bc:document.body?document.body.className:'',t:Math.round(performance.now()),menu:m?getComputedStyle(m).display:null,acct:a?(a.textContent||'').replace(/\s+/g,' ').trim().slice(0,60):null,acctH:a?Math.round(a.getBoundingClientRect().height):0,
  nick:vis('#namerow'),prog:txt('#pclv'),hero:(()=>{const e=document.querySelector('#hero b');return e&&getComputedStyle(e).visibility!=='hidden'?(e.textContent||'').trim():null})(),btn:txt('#heroplay'),guest:/Guest|Quick start/.test(a?a.textContent:'')||vis('#namerow')})}catch(e){}};
const loop=()=>{tick();setTimeout(loop,50)};loop();})()"""
class Rig:
    def __init__(self,base):
        self.base=base;self.p=sync_playwright().start();self.b=self.p.chromium.launch(args=ARGS)
    def close(self):
        try:self.b.close();self.p.stop()
        except Exception:pass
    def page(self,vw,vh,sb=None,seed=None,dpr=2,sampler=True,cpu=1,touch=None):
        touch=vw<800 if touch is None else touch
        c=self.b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=1 if vw>=1000 else dpr,has_touch=touch,is_mobile=touch,service_workers='block')
        c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body=sb or 'window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort());c.route('**unpkg.com**',lambda r:r.abort())
        pg=c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]))
        pg.add_init_script(seed if seed is not None else seed_js())
        if sampler:pg.add_init_script(SAMPLER)
        pg.ctx=c
        if cpu>1:
            cd=c.new_cdp_session(pg);cd.send('Emulation.setCPUThrottlingRate',{'rate':cpu})
        return pg
    def film_action(self,pg,action,ms=3000,out='/tmp/md/film_act'):
        """screencast while `action()` runs (already-loaded page)"""
        os.makedirs(out,exist_ok=True)
        for f in os.listdir(out):
            if f.endswith('.jpg'):os.remove(os.path.join(out,f))
        cd=pg.ctx.new_cdp_session(pg);frames=[];t0=[None]
        def on(ev):
            md=ev['metadata'];ts=md['timestamp']
            if t0[0] is None:t0[0]=ts
            p=os.path.join(out,'f%05d.jpg'%len(frames));open(p,'wb').write(base64.b64decode(ev['data']));frames.append((int((ts-t0[0])*1000),p))
            try:cd.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
            except Exception:pass
        cd.on('Page.screencastFrame',on)
        cd.send('Page.startScreencast',{'format':'jpeg','quality':70,'everyNthFrame':1})
        pg.wait_for_timeout(200);action();pg.wait_for_timeout(ms)
        cd.send('Page.stopScreencast');return frames
    def film(self,pg,url,ms=9000,every=100,out='/tmp/md/film',keep=None):
        """navigate and capture compositor frames (CDP screencast) -> list of (t_ms, path)"""
        os.makedirs(out,exist_ok=True)
        for f in os.listdir(out):
            if f.endswith('.jpg'):os.remove(os.path.join(out,f))
        cd=pg.ctx.new_cdp_session(pg);frames=[];t0=[None]
        def on(ev):
            md=ev['metadata'];ts=md['timestamp']
            if t0[0] is None:t0[0]=ts
            p=os.path.join(out,'f%05d.jpg'%len(frames));open(p,'wb').write(base64.b64decode(ev['data']));frames.append((int((ts-t0[0])*1000),p))
            try:cd.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
            except Exception:pass
        cd.on('Page.screencastFrame',on)
        cd.send('Page.startScreencast',{'format':'jpeg','quality':60,'everyNthFrame':1})
        pg.goto(url,wait_until='commit');pg.wait_for_timeout(ms)
        cd.send('Page.stopScreencast');return frames
def strip(frames,path,cols=8,cell_w=200,step_ms=500,labels=True):
    """one frame per step_ms; grid sheet"""
    from PIL import Image,ImageDraw
    pick=[];nxt=0
    for t,p in frames:
        if t>=nxt:pick.append((t,p));nxt=t+step_ms
    if frames and pick[-1][1]!=frames[-1][1]:pick.append(frames[-1])
    ims=[]
    for t,p in pick:
        im=Image.open(p).convert('RGB');s=cell_w/im.width;im=im.resize((cell_w,max(1,int(im.height*s))));ims.append((t,im))
    if not ims:return
    ch=max(i.height for _,i in ims);rows=(len(ims)+cols-1)//cols;pad=4;lh=14
    sh=Image.new('RGB',(cols*(cell_w+pad)+pad,rows*(ch+lh+pad)+pad),(14,18,22));d=ImageDraw.Draw(sh)
    for k,(t,im) in enumerate(ims):
        x=pad+(k%cols)*(cell_w+pad);y=pad+(k//cols)*(ch+lh+pad)
        d.text((x,y),'%d ms'%t,fill=(240,230,150));sh.paste(im,(x,y+lh))
    sh.save(path)

def menu_matrix(rig,base,vps,out,tabs=('play','town','weekly','coll','prof'),shots=True,log=print):
    """MENU + main tabs geometry at every viewport (signed-in returning profile, settled). returns (cells, sheet) with cells = {key: [issues]}"""
    import tdlib
    cells={};sheet=[];smalls={}
    for vw,vh in vps:
        pg=rig.page(vw,vh,sb=fake_sb(PROFILE,300),seed=seed_js(returning=True,style='full'),sampler=False)
        try:
            pg.goto(base+'/index.html')
            pg.wait_for_function("getComputedStyle(document.getElementById('menu')).display==='flex'&&!document.documentElement.classList.contains('pp-pend')&&!!ACC&&PPL.done&&!document.documentElement.classList.contains('pp-hold')",timeout=90000)
            pg.add_style_tag(content='#toast{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important}');pg.wait_for_timeout(1200)
            for t in tabs:
                pg.evaluate("t=>{menuTab('play');menuTab(t)}",t);pg.wait_for_timeout(500)
                m=pg.evaluate(tdlib.MENU_GEOM)
                if not m['act']:
                    pg.evaluate("(()=>{const mb=document.querySelector('#menu .mbox');mb.scrollTop=mb.scrollHeight})()");pg.wait_for_timeout(150)
                    m['bottom']=pg.evaluate(tdlib.MENU_GEOM)['kids']
                    pg.evaluate("document.querySelector('#menu .mbox').scrollTop=0");pg.wait_for_timeout(100)
                for s in m['small']:smalls[s]=smalls.get(s,0)+1
                key='%dx%d %s'%(vw,vh,t);cells[key]=tdlib.menu_issues(m,t)
                if shots:
                    p=os.path.join(out,'menu_%dx%d_%s.png'%(vw,vh,t));pg.screenshot(path=p);sheet.append((key,p))
                log(('FAIL ' if cells[key] else 'ok   ')+'menu '+key+' '+'; '.join(cells[key][:3])[:200])
            if pg.errs:cells['%dx%d errors'%(vw,vh)]=['PAGE ERRORS '+str(pg.errs[:2])]
        finally:
            pg.ctx.close()
    cells['_small_buttons_info']=[]
    return cells,sheet,smalls
