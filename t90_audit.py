"""Mobile UI audit for Poker Pound (adapted from the senior-frontend check_ui idea).
EXIT CODE: 0 = no findings, 1 = findings, 2 = could not run. Network-only console errors are WARN.
usage: python3 t90_audit.py [base_url] [out_dir]   (default http://localhost:8123, /tmp/audit)
Checks per viewport (320, 375, 430): console/page errors, horizontal overflow, unlabeled controls, tap targets under 44px,
images without alt, keyboard focus visibility. Targets: game menu, poker table, wardrobe panel, 3D fair scene with carnival overlay + prize counter."""
import sys, json, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123'; OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/audit'; os.makedirs(OUT, exist_ok=True)
PROBE = """() => {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const sel = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/)[0] : '')) + ' "' + (e.textContent || '').trim().slice(0, 20) + '"';
  const btn = [...document.querySelectorAll('button,a[href],[role=button],input,select,textarea,[onclick]')].filter(vis);
  const unl = btn.filter((e) => !(e.textContent || '').trim() && !e.getAttribute('aria-label') && !e.title && !(e.labels && e.labels.length) && !e.querySelector('img[alt]') && !e.value).map(sel);
  const small = btn.filter((e) => { const r = e.getBoundingClientRect(); return (r.width < 44 || r.height < 44) && e.tagName !== 'INPUT' && !(e.closest('.nobtn')); }).map((e) => sel(e) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
  const noalt = [...document.images].filter((i) => vis(i) && !i.hasAttribute('alt')).map((i) => (i.src || '').slice(-30));
  const over = document.documentElement.scrollWidth - innerWidth;
  return { over, unl, small, noalt };
}"""

CONTRAST = """() => {
  const P=s=>{let k=s.match(/color\\(srgb ([\\d.]+) ([\\d.]+) ([\\d.]+)(?: \\/ ([\\d.]+))?\\)/);if(k)return{r:k[1]*255,g:k[2]*255,b:k[3]*255,a:k[4]==null?1:+k[4]};const m=s.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;const a=m[1].split(/[,\\s\\/]+/).map(x=>parseFloat(x));return{r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}};
  const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
  const grad=e=>{while(e&&e.nodeType===1){const s=getComputedStyle(e);if(s.backgroundImage&&s.backgroundImage!=='none')return true;e=e.parentElement}return false};
  const bgOf=e=>{const layers=[];while(e&&e.nodeType===1){const c=P(getComputedStyle(e).backgroundColor);if(c&&c.a>0){layers.push(c);if(c.a>=1)break}e=e.parentElement}let b={r:10,g:31,b:26};layers.reverse().forEach(c=>{b={r:b.r*(1-c.a)+c.r*c.a,g:b.g*(1-c.a)+c.g*c.a,b:b.b*(1-c.a)+c.b*c.a}});return b};
  const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const t=n.textContent.trim();if(!t)continue;const e=n.parentElement;if(!e||e.closest('iframe,canvas,script,style,#twn,#ctl,#table,#coach,#phx,#phxcap,#phxn,#pphb,.nocontrast'))continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')continue;
    const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const top=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));if(!top||!(e===top||e.contains(top)||top.contains(e)))continue;
    if(grad(e))continue;let fg=P(cs.color);if(!fg)continue;const bg=bgOf(e);let op=1,x=e;while(x&&x.nodeType===1){op*=parseFloat(getComputedStyle(x).opacity);x=x.parentElement}
    const a=fg.a*op;fg={r:fg.r*a+bg.r*(1-a),g:fg.g*a+bg.g*(1-a),b:fg.b*a+bg.b*(1-a)};const l1=L(fg),l2=L(bg),ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
    const big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&parseInt(cs.fontWeight)>=700);if(ratio<(big?3:4.5))out.push(t.slice(0,24)+' '+ratio.toFixed(2)+' '+Math.round(parseFloat(cs.fontSize))+'px')}
  return [...new Set(out)];
}"""
OVL = """() => {
  const R = (e, dx, dy) => { if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || !r.width) return null; return [r.left + dx, r.top + dy, r.right + dx, r.bottom + dy]; };
  const f = document.querySelector('#twn iframe'), fr = f ? f.getBoundingClientRect() : { left: 0, top: 0 }, d = f && f.contentDocument, G = (i) => R(document.getElementById(i), 0, 0), L = (i) => d && R(d.getElementById(i), fr.left, fr.top);
  const pairs = [['pphb', G('pphb'), 'lab #rb (Grab bike)', L('rb')], ['pphb', G('pphb'), 'lab #jb (Hop)', L('jb')], ['twhint', G('twhint'), 'twchip', G('twchip')], ['twhint', G('twhint'), 'twban', G('twban')], ['pphb', G('pphb'), 'lab #eb', L('eb')]];
  return pairs.filter(([a, ra, b, rb]) => ra && rb && ra[0] < rb[2] && ra[2] > rb[0] && ra[1] < rb[3] && ra[3] > rb[1]).map(([a, , b]) => a + ' overlaps ' + b);
}"""
def focus_check(pg):
    r = []
    for i in range(6):
        pg.keyboard.press('Tab')
        r.append(pg.evaluate("() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); return { el: (e.id || e.tagName) , ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== 'none' }; }"))
    return [x for x in r if x and not x['ring']]
def run():
    rep = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for w in (320, 375, 430):
            ctx = b.new_context(viewport={'width': w, 'height': 760}, device_scale_factor=1, is_mobile=True, has_touch=True)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:140])); pg.on('console', lambda m: errs.append('CONSOLE ' + m.text[:140]) if m.type == 'error' else None)
            steps = {}
            def snap(name, extra=None):
                d = pg.evaluate(PROBE); d['contrast'] = [] if name.startswith(('fair3d','carn_')) else pg.evaluate(CONTRAST); d['focus_no_ring'] = focus_check(pg) if name == 'menu' else []; steps[name] = d; pg.screenshot(path=f'{OUT}/{name}_{w}.png')
            pg.add_init_script("try{localStorage.setItem('pp_pps','off');localStorage.setItem('pp3d_tix','85');if(localStorage.getItem('pp_style')===null)localStorage.setItem('pp_style','full')}catch(e){}")
            pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500); pg.evaluate("(()=>{const w=document.getElementById('welcome');if(w)w.style.display='none'})()"); pg.wait_for_timeout(800); snap('menu')
            try:
                pg.evaluate("document.getElementById('heroplay').click()"); pg.wait_for_timeout(5000); snap('table')
                pg.evaluate("typeof leaveTable==='function'&&leaveTable()"); pg.wait_for_timeout(800)
            except Exception as e: steps['table'] = {'error': str(e)[:100]}
            for nm, js in (('settings', "document.getElementById('tpanel').style.display='block'"), ('leaderboard', "document.getElementById('blb').click()"), ('profile', "openProfile()")):
                try:
                    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(1500); pg.evaluate("(()=>{const w=document.getElementById('welcome');if(w)w.style.display='none'})()"); pg.evaluate(js); pg.wait_for_timeout(900); snap(nm)
                except Exception as e: steps[nm] = {'error': str(e)[:100]}
            try:
                pg.evaluate("document.getElementById('shoppanel')&&(document.getElementById('shoppanel').style.display='flex');cxTab='tee';drawShop()"); pg.wait_for_timeout(1200); snap('wardrobe')
            except Exception as e: steps['wardrobe'] = {'error': str(e)[:100]}
            try:
                pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2000); pg.evaluate("(()=>{const w=document.getElementById('welcome');if(w)w.style.display='none'})()"); pg.evaluate('openTown()'); pg.wait_for_timeout(9000)
                snap('town'); steps['town']['overlaps'] = pg.evaluate(OVL)
            except Exception as e: steps['town'] = {'error': str(e)[:100]}
            pg.goto(BASE + '/lab3d/town3.html?s=fair&n=0&embed=1&wx=clear'); pg.wait_for_timeout(6500); snap('fair3d')
            for gid in ('whack', 'prizes'):
                pg.evaluate(f"window.__T3.carn.open('{gid}')"); pg.wait_for_timeout(900); snap('carn_' + gid); pg.evaluate("document.getElementById('cvx').click()")
            rep[w] = {'steps': steps, 'errors': sorted(set(errs))[:10]}
            ctx.close()
        b.close()
    # report
    lines = ['# Poker Pound mobile UI audit', '']; bad = 0; broke = 0
    for w, r in rep.items():
        lines.append(f'## {w}px'); 
        for e in r['errors']:
            if 'net::ERR_' in e: lines.append('- WARN (network, ignored) ' + e)
            else: lines.append('- ERROR ' + e); bad += 1
        for n, d in r['steps'].items():
            if 'error' in d: lines.append(f'- {n}: could not run ({d["error"]})'); broke += 1; continue
            if d['over'] > 1: lines.append(f'- {n}: horizontal overflow {d["over"]}px'); bad += 1
            if d['unl']: lines.append(f'- {n}: unlabeled controls: ' + ', '.join(d['unl'][:6])); bad += len(d['unl'])
            if d['small']: lines.append(f'- {n}: {len(d["small"])} tap targets under 44px, e.g. ' + '; '.join(d['small'][:5])); bad += len(d['small'])
            if d.get('overlaps'): lines.append(f'- {n}: overlapping controls: ' + '; '.join(d['overlaps'])); bad += len(d['overlaps'])
            if d.get('contrast'): lines.append(f'- {n}: {len(d["contrast"])} text contrast fails (<4.5:1), e.g. ' + '; '.join(d['contrast'][:5])); bad += len(d['contrast'])
            if d['noalt']: lines.append(f'- {n}: images without alt: ' + ', '.join(d['noalt'][:4])); bad += 1
            if d['focus_no_ring']: lines.append(f'- {n}: focus has no visible ring on ' + ', '.join(str(x["el"]) for x in d['focus_no_ring'])); bad += 1
        lines.append('')
    lines.append(f'TOTAL findings: {bad}' + ('  PASS' if not bad and not broke else '  FAIL')); open(f'{OUT}/report.md', 'w').write('\n'.join(lines)); json.dump(rep, open(f'{OUT}/report.json', 'w'), indent=1); print('\n'.join(lines)); return 2 if broke and not bad else (1 if bad else 0)
sys.exit(run())
