"""DOM churn per action at a table (Poker only, flat). python3 m_churn.py BASE label [full]"""
import sys,json,time
from playwright.sync_api import sync_playwright
BASE=sys.argv[1];LAB=sys.argv[2];STYLE='full' if 'full' in sys.argv else 'poker'
INIT="""localStorage.setItem('pp_style','%s');localStorage.setItem('pp_seen',JSON.stringify({welcome:1,tour:1}));
window.__noop={};window.__w={};
const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
Object.defineProperty(Node.prototype,'textContent',{configurable:true,get:d.get,set:function(v){try{if(this.nodeType===1){const k=(this.id||this.className||this.tagName)+(this.tagName==='SMALL'||this.tagName==='BUTTON'?'@'+(this.parentElement?(this.parentElement.id||this.parentElement.className):'')+':'+d.get.call(this).slice(0,18):'');window.__w[k]=(window.__w[k]||0)+1;if(d.get.call(this)===String(v)){window.__noop[k]=(window.__noop[k]||0)+1}}}catch(e){}return d.set.call(this,v)}});
const ih=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,get:ih.get,set:function(v){try{const k='html:'+(this.id||this.className||this.tagName);window.__w[k]=(window.__w[k]||0)+1;if(ih.get.call(this)===String(v)){window.__noop[k]=(window.__noop[k]||0)+1}}catch(e){}return ih.set.call(this,v)}});
"""%STYLE
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True)
    c.route('**cdn.jsdelivr.net**',lambda r:r.fulfill(body='window.supabase=undefined',content_type='text/javascript'));c.route('**fonts.g**',lambda r:r.abort())
    pg=c.new_page();pg.add_init_script(INIT)
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=90000);pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('pfquick')?document.getElementById('pfquick').click():document.getElementById('heroplay').click()");pg.wait_for_timeout(3500)
    pg.evaluate("window.__m=0;window.__mt={};new MutationObserver(l=>{for(const r of l){window.__m++;let n=r.target;n=n.nodeType===1?n:n.parentElement;const k=n?(n.id||n.className||n.tagName):'?';window.__mt[k]=(window.__mt[k]||0)+1}}).observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});window.__noop={};window.__w={};window.__acts=0")
    t0=time.time()
    while time.time()-t0<40:
        pg.evaluate("(()=>{if(MP&&!over&&cur===ME&&canAct(P[ME])){const c=document.getElementById('call');if(c){__acts++;c.click()}}else if(over){const n=document.getElementById('next');if(n&&getComputedStyle(n).display!=='none')n.click()}})()")
        pg.wait_for_timeout(250)
    r=pg.evaluate("({m:__m,acts:__acts,mt:Object.entries(__mt).sort((a,b)=>b[1]-a[1]).slice(0,12),noop:Object.entries(__noop).sort((a,b)=>b[1]-a[1]).slice(0,12),writes:Object.entries(__w).sort((a,b)=>b[1]-a[1]).slice(0,8),hands:PROG.hands})")
    print(LAB,STYLE,'mutations',r['m'],'my actions',r['acts'],'per action',round(r['m']/max(1,r['acts']),1),'hands',r['hands'])
    print(' top targets',r['mt']);print(' no-op writes (same value)',r['noop']);print(' writes',r['writes'])
