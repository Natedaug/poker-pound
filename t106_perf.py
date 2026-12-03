"""Perf harness (swiftshader proxy: relative numbers matter, absolute ms do not).
usage: python3 t106_perf.py [base_url] [--scenes town,bay,...] [--throttle 4] [--leak N] [--json out.json] [--quick]
Prints a table for (1) the game page (bytes, DOM-ready, long tasks, heap) and (2) each 3D scene (time to ready, median frame ms,
draw calls, triangles, geometries/textures, heap, long tasks, bytes) and (3) a scene-hop leak check. Thresholds are SOFT warnings."""
import sys,json,time,statistics as S,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('base',nargs='?',default='http://localhost:8291');ap.add_argument('--scenes',default='town,bay,port,fair,sov,shack')
ap.add_argument('--throttle',type=float,default=4);ap.add_argument('--leak',type=int,default=2);ap.add_argument('--json');ap.add_argument('--quick',action='store_true')
ap.add_argument('--q',default='',help='force lab quality 1|2 (adds &q=)')
A=ap.parse_args();B=A.base.rstrip('/')
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']
TH={'game_kb':1600,'game_longtask_ms':900,'ready_s':25,'calls':900,'tris':900000,'heap_mb':220,'leak_geo':25,'leak_heap_mb':40}
warns=[]
def warn(k,v,lim,what):
    if v>lim: warns.append(f'WARN {what}: {v} > {lim}')
LT="""()=>{window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(e.duration)}).observe({type:'longtask',buffered:true})}catch(e){}}"""
def ctx(b,w=390,h=760):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
    c.route('**/supabase*.js',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'))
    c.route('**cdn.jsdelivr.net**',lambda r:r.abort());c.route('**unpkg.com**',lambda r:r.abort());c.route('**fonts.g**',lambda r:r.abort())
    return c
def newpage(b,thr):
    c=ctx(b);pg=c.new_page();cdp=c.new_cdp_session(pg)
    if thr>1:cdp.send('Emulation.setCPUThrottlingRate',{'rate':thr})
    pg.add_init_script("window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(e.duration)}).observe({type:'longtask',buffered:true})}catch(e){}")
    by={'n':0,'b':0};pg.on('response',lambda r:by.__setitem__('n',by['n']+1))
    def fin(r):
        try:
            s=r.headers.get('content-length')
            by['b']+=int(s) if s else 0
        except Exception:pass
    pg.on('response',fin)
    return c,pg,cdp,by
def heap(pg):return pg.evaluate("performance.memory?performance.memory.usedJSHeapSize/1048576:0")
FT="""async(n)=>{const ft=[];let last=performance.now();await new Promise(res=>{let k=0;const f=(now)=>{ft.push(now-last);last=now;if(++k<n)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
 ft.splice(0,8);ft.sort((a,b)=>a-b);return {med:ft[ft.length>>1],p95:ft[Math.floor(ft.length*.95)]}}"""
INFO="""()=>{const T=window.__T3;if(!T||!T.gfx)return null;const r=T.gfx.renderer,i=r.info;return {calls:i.render.calls,tris:i.render.triangles,geo:i.memory.geometries,tex:i.memory.textures,prog:i.programs?i.programs.length:0,q:T.state?T.state.quality:null}}"""
WARM="""async()=>{const ft=[];let last=performance.now();const t0=last;await new Promise(res=>{const f=(now)=>{ft.push(now-last);last=now;if(now-t0<5000)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
 return {worst:Math.max(...ft),hitch:ft.filter(x=>x>120).length,n:ft.length}}"""
out={'game':{},'scenes':{},'leak':{}}
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ---- 1. game page
    c,pg,cdp,by=newpage(b,A.throttle);t0=time.time()
    pg.goto(B+'/index.html',wait_until='domcontentloaded');dcl=time.time()-t0
    try:pg.wait_for_function("typeof PROG!=='undefined'&&document.readyState==='complete'",timeout=60000)
    except Exception as e:pass
    t_int=time.time()-t0;pg.wait_for_timeout(2500)
    g={'bytes_kb':round(by['b']/1024),'reqs':by['n'],'dcl_s':round(dcl,2),'interactive_s':round(t_int,2),'heap_mb':round(heap(pg),1)}
    lt=pg.evaluate("window.__lt");g['longtasks']=len(lt);g['longtask_ms']=round(sum(lt));g['longtask_max']=round(max(lt)) if lt else 0
    g['script_kb']=round(len(pg.content())/1024)
    out['game']=g;print('GAME PAGE (throttle x%g):'%A.throttle,g)
    warn('g',g['bytes_kb'],TH['game_kb'],'game bytes KB');warn('g',g['longtask_ms'],TH['game_longtask_ms'],'game long-task ms')
    c.close()
    # ---- 2. scenes
    hdr=f"{'scene':8}{'ready_s':>8}{'worst5s':>8}{'hitch':>6}{'med_ms':>8}{'p95_ms':>8}{'calls':>7}{'tris':>9}{'geo':>6}{'tex':>5}{'heap':>7}{'lt_n':>5}{'lt_ms':>7}{'KB':>7}  q"
    print(hdr)
    for sc in A.scenes.split(','):
        c,pg,cdp,by=newpage(b,A.throttle);t0=time.time()
        pg.goto(f'{B}/lab3d/town3.html?s={sc}&embed=1&rv=0&n=0'+(f'&q={A.q}' if A.q else ''),wait_until='domcontentloaded')
        try:pg.wait_for_function("window.__T3&&window.__T3.gfx",timeout=120000)
        except Exception as e:print(sc,'NOT READY');c.close();continue
        rd=time.time()-t0
        w=pg.evaluate(WARM);pg.wait_for_timeout(1500)
        f=pg.evaluate(FT,30 if A.quick else 60);i=pg.evaluate(INFO) or {};lt=pg.evaluate("window.__lt")
        r={'ready_s':round(rd,1),'warm_worst':round(w['worst']),'warm_hitch':w['hitch'],'med':round(f['med'],1),'p95':round(f['p95'],1),'calls':i.get('calls'),'tris':i.get('tris'),'geo':i.get('geo'),'tex':i.get('tex'),'heap':round(heap(pg)),'lt_n':len(lt),'lt_ms':round(sum(lt)),'kb':round(by['b']/1024),'q':i.get('q')}
        out['scenes'][sc]=r
        print(f"{sc:8}{r['ready_s']:>8}{r['warm_worst']:>8}{r['warm_hitch']:>6}{r['med']:>8}{r['p95']:>8}{r['calls']!s:>7}{r['tris']!s:>9}{r['geo']!s:>6}{r['tex']!s:>5}{r['heap']:>7}{r['lt_n']:>5}{r['lt_ms']:>7}{r['kb']:>7}  {r['q']}",flush=True)
        warn(sc,rd,TH['ready_s'],sc+' ready s');warn(sc,r['calls'] or 0,TH['calls'],sc+' draw calls');warn(sc,r['tris'] or 0,TH['tris'],sc+' triangles');warn(sc,r['heap'],TH['heap_mb'],sc+' heap MB')
        c.close()
    # ---- 3. leak check: hop between scenes inside ONE page (the lab's own goscene path reloads via the parent; here we use the game page iframe flow)
    if A.leak>0:
        c,pg,cdp,by=newpage(b,1);pg.goto(B+'/index.html');pg.wait_for_timeout(2500)
        try:
            pg.evaluate("try{SEEN.welcome=1;SEEN.tour=1}catch(e){}")
            seq=['town','bay','sov','shack']*A.leak
            res=[]
            for k,sc in enumerate(seq):
                pg.evaluate(f"(()=>{{try{{TW.sc='{sc}';}}catch(e){{}};openTown();tw3Show();}})()")
                pg.wait_for_timeout(9000 if k==0 else 6500)
                pg.evaluate("window.gc&&gc()");res.append((sc,round(heap(pg),1)))
            out['leak']={'heap_by_hop':res}
            print('LEAK (parent heap MB after each hop):',res)
            if len(res)>=5:
                d=res[-1][1]-res[3][1];warn('leak',d,TH['leak_heap_mb'],'parent heap growth over hops MB')
        except Exception as e:print('leak check failed',str(e)[:200])
        c.close()
        # in-lab: repeated interior enter/exit geometry counts
        c,pg,cdp,by=newpage(b,1);pg.goto(f'{B}/lab3d/town3.html?s=town&embed=1&rv=0&n=0');pg.wait_for_function("window.__T3&&window.__T3.gfx",timeout=120000);pg.wait_for_timeout(3000)
        ids=pg.evaluate("(()=>{const T=window.__T3;return T.D.poi.filter(p=>T.IN.has(p)).slice(0,4).map(p=>p.id)})()")
        def hop():
            for pid in ids:
                pg.evaluate("(id)=>{const T=window.__T3,p=T.D.poi.find(q=>q.id===id);T.IN.enter(p)}",pid);pg.wait_for_timeout(700)
                pg.evaluate("window.__T3.IN.exit()");pg.wait_for_timeout(500)
        hop();pg.evaluate("window.gc&&gc()");i1=pg.evaluate(INFO);h1=heap(pg)       # round 1 builds and caches each room
        for _ in range(A.leak):hop()
        pg.evaluate("window.gc&&gc()");i2=pg.evaluate(INFO);h2=heap(pg)
        out['leak']['lab_interiors']={'rooms':len(ids),'geo':[i1['geo'],i2['geo']],'tex':[i1['tex'],i2['tex']],'heap_mb':[round(h1,1),round(h2,1)]}
        print('LAB interiors x%d rooms, repeated enter/exit: geometries %d -> %d, textures %d -> %d, heap MB %.1f -> %.1f'%(len(ids),i1['geo'],i2['geo'],i1['tex'],i2['tex'],h1,h2))
        warn('leak',i2['geo']-i1['geo'],TH['leak_geo'],'lab geometry growth over repeated interior visits');warn('leak',round(h2-h1,1),TH['leak_heap_mb'],'lab heap growth MB')
        c.close()
    b.close()
print('\n'.join(warns) if warns else 'no soft warnings')
if A.json:json.dump(out,open(A.json,'w'),indent=1)
