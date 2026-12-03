"""td_popups: audit of everything that appears over the table while hands are played (Poker only and Full mode).
python3 tests/td_popups.py [base_url] [hands=8]  -> prints every distinct visible overlay (id/class, size, position, count of samples) and the toasts that were held."""
import sys,os,time,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8461')
HANDS=int(next((a for a in sys.argv[1:] if a.isdigit()),8))
BASEIDS={'app','table','seats','bets','pot','board','banner','msg','ctl','sl','pre','next','showb','drawb','menu','conn','helper','camp','sub','tpanel','chat'}
JS=r"""(()=>{const out=[];const ok=e=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return false;const r=e.getBoundingClientRect();return r.width>20&&r.height>14};
document.querySelectorAll('body *').forEach(e=>{if(e.closest('#seats')||e.closest('#board')||e.closest('#ctl')||e.closest('#menu')||e.closest('#msg')||e.closest('#pot')||e.closest('header')||e.closest('#pre'))return;
 const cs=getComputedStyle(e);if(!(cs.position==='fixed'||cs.position==='absolute'))return;if(!ok(e))return;if(e.closest('#tpanel')&&getComputedStyle(document.getElementById('tpanel')).display==='none')return;
 const id=e.id||'';if(['app','table','bets','banner','tlamp'].includes(id))return;if(e.parentElement&&e.parentElement.id==='bets'&&!e.classList.contains('bt')&&!/talk|tltell|emo/.test(e.className))return;
 const r=e.getBoundingClientRect();out.push((id?'#'+id:'')+'.'+String(e.className).replace(/\s+/g,'.').slice(0,40)+' <'+e.tagName.toLowerCase()+'> '+Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.x)+','+Math.round(r.y)+' "'+(e.textContent||'').trim().slice(0,40)+'"')});return out})()"""
r=tdlib.Rig(BASE)
for mode in('poker','full'):
    pg=r.page(390,844,mode=mode)
    try:
        r.table(pg,6)
        seen={};t0=time.time();h0=pg.evaluate("PROG.hands")
        pg.evaluate("SPD=.08")
        while time.time()-t0<150 and pg.evaluate("PROG.hands")-h0<HANDS:
            pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&!c.disabled&&c.click()}})()""")
            for k in pg.evaluate(JS):seen[k]=seen.get(k,0)+1
            pg.wait_for_timeout(120)
        print('=== %s: %d hands, overlays seen over the table:'%(mode,pg.evaluate("PROG.hands")-h0))
        for k,v in sorted(seen.items(),key=lambda x:-x[1]):print('  %3d  %s'%(v,k))
        print('  held toasts (waiting for the menu):',pg.evaluate("sessionStorage.getItem('pp_holdq')"))
        print('  page errors:',pg.errs[:3])
    finally:
        pg.ctx.close()
r.close()
