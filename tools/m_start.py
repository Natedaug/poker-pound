"""Poker-only startup cost: python3 m_start.py BASE label. 4x CPU. long tasks, CDP TaskDuration/ScriptDuration, WebGL contexts created, shader compiles."""
import sys,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1];LAB=sys.argv[2]
INIT="""localStorage.setItem('pp_style','poker');localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}));
window.__gl=0;window.__sh=0;const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){if(/webgl/.test(t))window.__gl++;return g.apply(this,arguments)};
for(const C of [WebGLRenderingContext,window.WebGL2RenderingContext]){if(C)C.prototype.compileShader=(f=>function(){window.__sh++;return f.apply(this,arguments)})(C.prototype.compileShader)}
window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(Math.round(e.duration)))).observe({type:'longtask',buffered:true})}catch(e){}"""
out=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for run in range(3):
        c=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2)
        c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort())
        pg=c.new_page();pg.add_init_script(INIT)
        cd=c.new_cdp_session(pg);cd.send('Performance.enable');cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
        pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done&&document.getElementById('pfquick')",timeout=90000);pg.wait_for_timeout(3000)
        m={x['name']:x['value'] for x in cd.send('Performance.getMetrics')['metrics']}
        r=pg.evaluate("({gl:window.__gl,sh:window.__sh,lt:window.__lt})")
        out.append({'task_s':round(m['TaskDuration'],2),'script_s':round(m['ScriptDuration'],2),'layout_s':round(m.get('LayoutDuration',0),2),'gl_contexts':r['gl'],'shader_compiles':r['sh'],'long_tasks_ms':r['lt'],'long_total_ms':sum(r['lt'])})
        c.close()
print(LAB,json.dumps(out))
import statistics as S
print(LAB,'median task_s',S.median(o['task_s'] for o in out),'median long_total_ms',S.median(o['long_total_ms'] for o in out),'gl',[o['gl_contexts'] for o in out],'shaders',[o['shader_compiles'] for o in out])
