"""Accessibility gate (pp-v125): real hands by keyboard, names, headings, Sign in button, Settings focus. usage: t157_a11y.py BASE_URL [AXE_JS]"""
import sys,re,os
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123';AXE=sys.argv[2] if len(sys.argv)>2 else None
F=[]
def ck(n,ok,x=''):
    print(('ok   ' if ok else 'FAIL ')+n,x if not ok else '')
    if not ok:F.append(n)
with sync_playwright() as p:
    b=getattr(p,os.environ.get('BROWSER','chromium')).launch();c=b.new_context(viewport={'width':390,'height':844});g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto(BASE+'/index.html');g.wait_for_function("window.PPL&&PPL.all",timeout=30000);g.wait_for_timeout(4000)
    def axe(tag):
        if not AXE:return
        g.evaluate(open(AXE).read());r=g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes.length+' '+v.nodes.slice(0,3).map(n=>n.target.join(' ')).join(' | ')))")
        print('axe',tag,*r,sep='\n   ')
    nm=lambda i:g.evaluate("i=>document.getElementById(i).getAttribute('aria-label')",i)
    ck('picker names',[nm(i) for i in('gsel','ssel','stsel')]==['Game','Number of seats','Stakes'],[nm(i) for i in('gsel','ssel','stsel')])
    H=g.evaluate("[...document.querySelectorAll('[role=heading]')].filter(e=>e.offsetParent&&!e.closest('[inert]')).map(e=>e.getAttribute('aria-level')+' '+e.textContent.trim().slice(0,40))");print('   headings',H)
    ck('menu headings',len([h for h in H if h[0]=='1'])==1 and len(H)>=5,H)
    ck('current tab',g.evaluate("[...document.querySelectorAll('#tabbar [aria-current=page]')].map(e=>e.dataset.t).join()")=='play')
    ck('table inert behind menu',g.evaluate("document.querySelector('#app>header').inert"))
    axe('menu')
    # settings focus, opened by keyboard
    g.focus('#mset');g.keyboard.press('Enter');g.wait_for_timeout(300)
    act="document.activeElement.id"
    ck('focus enters Settings',g.evaluate(act)=='tclose',g.evaluate(act))
    g.keyboard.press('Shift+Tab');g.wait_for_timeout(50);ck('focus stays in Settings',g.evaluate("!!document.activeElement.closest('#tpanel')"))
    ck('settings names',g.evaluate("(()=>{const n=b=>b.hasAttribute('aria-labelledby')?b.getAttribute('aria-labelledby').split(' ').map(i=>document.getElementById(i).textContent).join(' '):(b.getAttribute('aria-label')||b.textContent);return [...document.querySelectorAll('#tpanel .srow button,#tpanel button.srow')].filter(b=>b.offsetParent).map(n).filter(x=>/^(On|Off|Open|Normal|Flat)?$/.test(x.trim()))})()")==[])
    ck('card color names',g.evaluate("new Set([...document.querySelectorAll('#suits button')].map(b=>b.getAttribute('aria-label'))).size")==4)
    axe('settings')
    g.keyboard.press('Escape');g.wait_for_timeout(400);ck('focus returns to gear',g.evaluate(act)=='mset',g.evaluate(act))
    # a real table, by keyboard
    for s in('#heroplay','#pfquick'):
        try:g.focus(s,timeout=2000);g.keyboard.press('Enter');break
        except Exception:pass
    g.evaluate("window.__h=[];new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>__h.push(n.textContent)))).observe(document.getElementById('srlog'),{childList:true})")
    g.wait_for_function("MP&&P.length&&P[ME].hand.length",timeout=20000);g.evaluate("SPD=.1");g.wait_for_timeout(500)
    ck('Sign in is a button',g.evaluate("document.querySelector('.ht .hb').tagName")=='BUTTON')
    ck('header live at table',not g.evaluate("document.querySelector('#app>header').inert"))
    turns=0;axed=0
    for _ in range(700):
        s=g.evaluate("({over,my:!over&&cur===ME&&getComputedStyle(document.getElementById('ctl')).display!=='none',nx:getComputedStyle(document.getElementById('next')).display!=='none',f:document.activeElement.id,G})")
        if s['G']>=4:break
        if s['my']:
            if turns==0:g.screenshot(path='/tmp/table.png')
            g.wait_for_timeout(300)
            if turns>0 and turns<4:ck('focus back on the buttons',g.evaluate("!!document.activeElement.closest('#ctl')"),s['f'])
            if turns==1:
                v=g.evaluate("+$('sl').value");g.focus('#sl');g.keyboard.press('ArrowRight');ck('slider moves by key',g.evaluate("+$('sl').value")>v or g.evaluate("$('sl').disabled"));axe('table')
            g.focus('#call');g.keyboard.press('Enter');turns+=1
        elif s['nx']:g.focus('#next');g.keyboard.press('Enter')
        g.wait_for_timeout(120)
    L=g.evaluate("__h");T=' '.join(L);print('   heard:',*L,sep='\n     ')
    ck('says your turn','Your turn. ' in T);ck('says cards',' of ' in T and 'our cards' in T);ck('says board','Flop: ' in T);ck('says result',bool(re.search(r'wins? \d+ chips',T)))
    ck('no symbols spoken',not re.search('[♠♥♦♣]',T))
    g.evaluate("document.querySelector('.ht .hb').focus()");g.keyboard.press('Enter');g.wait_for_timeout(300);ck('Sign in opens by keyboard',g.evaluate("getComputedStyle(document.getElementById('au')).display")!='none')
    ck('no page errors',not er,er[:3]);b.close()
print('FAILS:',F);sys.exit(1 if F else 0)
