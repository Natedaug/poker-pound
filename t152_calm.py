"""round 27 tabledesign: the calm table. python3 t152_calm.py [base_url]
A. Friction: all-in / big call / big raise go straight through (no 'Tap again' step), no review-this-hand prompt or timer, no tips by default.
B. Calm by default (Poker only AND Full mode): nothing from the helper list is visible while hands are played; hand strength label absent; held toasts wait for the menu.
C. Table helpers in Settings: five+ rows default Off, each one turns its helper on (and off again), choice persists.
D. CLS over a 30 s hand <= 0.05 and no layout jump when the action bar appears/disappears.
E. Deal-once guarantee untouched: each hole-card node is created once per deal (flat table)."""
import sys,os,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'tests'))
import tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8461')
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
r=tdlib.Rig(BASE)
FORBID=r"""(()=>{const o=[];const vis=e=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return false;const b=e.getBoundingClientRect();return b.width>1&&b.height>1};
 ['#tlread','.tltell','#tlres','#drawodds','#cclive','#ccchip','#pphb','#phxn','#tbduo','#pps','#duo','.pipc','#epw','#epc','#epv','#s98chip','.talk','#coach','#toast.show','#helper','#pfst'].forEach(s=>document.querySelectorAll(s).forEach(e=>{if(vis(e)&&!e.closest('#menu'))o.push(s)}));
 if(document.querySelector('.act'))o.push('.act');return [...new Set(o)]})()"""
for mode in('poker','full'):
    tag='[%s] '%mode
    pg=r.page(390,844,mode=mode)
    try:
        r.table(pg,6)
        ok(tag+'A tips are off by default',pg.evaluate("TIPS_ON===false"))
        ok(tag+'A review prompt flag is off, no chip element, no helper toggles on',pg.evaluate("typeof REVIEW_PROMPT==='undefined'||REVIEW_PROMPT===false")and not pg.evaluate("!!document.getElementById('ccchip')&&getComputedStyle(document.getElementById('ccchip')).display!=='none'"))
        # A: raise all-in goes straight through
        r.goto(pg,'flop')
        pg.evaluate("(()=>{const sl=document.getElementById('sl');sl.value=sl.max;upd()})()")
        pg.evaluate("window.__bet=P[ME].bet+P[ME].chips");pg.evaluate("document.getElementById('raise').click()")
        pg.wait_for_timeout(300)
        ok(tag+'A all-in raise went straight through (no confirm text, chips committed)',pg.evaluate("!/Tap again/.test(document.getElementById('raise').textContent)&&P[ME].all===true"),pg.evaluate("[document.getElementById('raise').textContent,P[ME].all,P[ME].chips]"))
        pg.wait_for_timeout(2500)
        # B: calm while playing
        seen=set();h0=pg.evaluate("PROG.hands");pg.evaluate("SPD=.15")
        t0=time.time()
        while time.time()-t0<25 and pg.evaluate("PROG.hands")-h0<5:
            pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&!c.disabled&&c.click()}})()""")
            for s in pg.evaluate(FORBID):seen.add(s)
            pg.wait_for_timeout(120)
        ok(tag+'B nothing from the helper list was visible while hands were played',not seen,sorted(seen))
        # r29 (tableexit): hand strength is now ON by default, in its own row (.hs) under the hero info; the status row (.st) stays for check / fold / last action only
        ok(tag+'B hand strength label shows by default, in its own row and not in the status row',pg.evaluate("(()=>{const h=document.querySelector('#s0>.hs'),s=document.querySelector('#s0>.st');return !!h&&/Pair|High Card|Flush|Straight|Full House|Three|Four/i.test(h.textContent)&&!/Pair|High Card|Flush|Straight|Full House|Three|Four/i.test(s.textContent)})()"))
        ok(tag+'B no review chip created',not pg.evaluate("!!document.getElementById('ccchip')&&document.getElementById('ccchip').classList.contains('on')"))
        # toasts wait for the menu
        pg.evaluate("toast('t152 achievement test')");pg.wait_for_timeout(400)
        ok(tag+'B a toast fired at the table is held, not shown',not pg.evaluate("document.getElementById('toast').classList.contains('show')")and 't152 achievement test' in (pg.evaluate("sessionStorage.getItem('pp_holdq')") or ''))
        pg.evaluate("toast('Could not copy test')");pg.wait_for_timeout(400)
        ok(tag+'B a toast that answers a tap (Could not...) still shows',pg.evaluate("document.getElementById('toast').classList.contains('show')"))
        ok(tag+'no page errors',not pg.errs,pg.errs[:3])
    finally:pg.ctx.close()
# C settings rows + persistence
pg=r.page(390,844,mode='poker')
try:
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=60000);pg.wait_for_timeout(800)
    ids=['thodds','thread','thtalk','thepic','hlp','tipt']
    # r29 (tableexit): hand strength defaults ON (creator request); the other helpers stay Off. The rows now live in the grouped sheet (TABLE HELPERS folded, Hand strength in TABLE)
    ok('C Table helpers rows exist, all Off except hand strength (On by default)',pg.evaluate("(%s).every(i=>{const b=document.getElementById(i);return b&&/Off/.test(b.textContent)})"%ids)and pg.evaluate("/On/.test(document.getElementById('thstr').textContent)"))
    pg.evaluate("document.getElementById('thstr').click();document.getElementById('thodds').click()")
    ok('C hand strength switches off (stored 0) and draw odds on, both persist',pg.evaluate("!TDL.opt('str')&&TDL.opt('odds')&&JSON.parse(localStorage.pp_th).str===0&&JSON.parse(localStorage.pp_th).odds===1&&!document.body.classList.contains('th-str')"))
    pg.evaluate("document.getElementById('thstr').click()")
    ok('C and on again',pg.evaluate("TDL.opt('str')&&document.body.classList.contains('th-str')"))
finally:pg.ctx.close()
# with hand strength on: label returns
pg=r.page(390,844,mode='poker')
try:
    pg.add_init_script("localStorage.setItem('pp_th',JSON.stringify({str:1}))")
    r.table(pg,6);r.goto(pg,'flop')
    ok('C hand strength label shows when the helper is on',pg.evaluate("/Pair|High Card|Flush|Straight|Full House|Three|Four/i.test(document.querySelector('#s0>.hs').textContent)"),pg.evaluate("document.querySelector('#s0>.hs').textContent"))
finally:pg.ctx.close()
# D CLS + E deal once
pg=r.page(390,844,mode='poker')
try:
    pg.add_init_script("window.__cls=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput){window.__cls+=e.value;(window.__cl=window.__cl||[]).push([e.value.toFixed(3),Math.round(e.startTime),(e.sources||[]).map(x=>(x.node&&(x.node.id||x.node.className||x.node.nodeName))+' '+JSON.stringify(x.previousRect)+'>'+JSON.stringify(x.currentRect)).join(' | ')])}}).observe({type:'layout-shift',buffered:true})}catch(e){}")
    r.table(pg,6)
    pg.evaluate("SPD=.5;window.__n=0;window.__dup={};new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('card')&&n.closest('#s0')){const k=G+':'+[...n.parentNode.children].indexOf(n);window.__dup[k]=(window.__dup[k]||0)+1}}).observe(document.getElementById('s0'),{subtree:true,childList:true})")
    pg.evaluate('window.__cls=0;window.__cl=[]')  # measure the played stretch, not the rig's seat-count restart
    t0=time.time();h0=pg.evaluate("PROG.hands")
    while time.time()-t0<30:
        pg.evaluate("""(()=>{if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}else if(cur===ME){const c=document.getElementById('call');c&&!c.disabled&&c.click()}})()""");pg.wait_for_timeout(150)
    cls=pg.evaluate("window.__cls");print(pg.evaluate('JSON.stringify((window.__cl||[]).slice(0,12))'))
    dup={k:v for k,v in pg.evaluate("window.__dup").items() if v>1}
    ok('D CLS over a 30 s stretch of hands <= 0.05',cls<=0.05,'%.4f over %d hands'%(cls,pg.evaluate("PROG.hands")-h0))
    ok('E each hero hole-card node created once per deal',not dup,str(dup)[:120])
finally:pg.ctx.close()
r.close()
print('\nFAILS:',fails) if fails else print('\nALL PASSED')
sys.exit(1 if fails else 0)
