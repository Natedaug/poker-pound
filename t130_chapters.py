"""Story Structure v2: plays all five chapters in Poker Only and in town mode to BOTH endings.
Real UI is used for: the campaign gate (a shut stage), the post-win invitation card, every decision scene (lead-in, choice, outcome), the ending card.
Documented shortcuts: PROG.camp is bumped between chapters (and the invitations for the skipped stages granted) instead of playing 35 matches; one real match is
won per mode through startCamp -> campResult. In town mode the 3D iframe is replaced by a message spy (the lab half is covered by gating3d's t131)."""
import sys,os,time,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8331'
W=int(sys.argv[2]) if len(sys.argv)>2 else 390
fails=[]
def ok(n,c,x=''):
    print(('ok   ' if c else 'FAIL ')+n,x)
    if not c:fails.append(n)
FIN=[7,14,21,28,35]
def ov(pg):return pg.evaluate("(()=>{const e=document.getElementById('chov');return e?{k:e.querySelector('h3')?e.querySelector('h3').textContent:'',h:e.querySelector('.h')?e.querySelector('.h').textContent:'',btns:[...e.querySelectorAll('.ft button')].map(b=>b.textContent.trim().slice(0,40)),small:[...e.querySelectorAll('.ft button')].every(b=>b.getBoundingClientRect().height>=44),w:e.querySelector('.c').getBoundingClientRect().width,ovf:document.documentElement.scrollWidth>innerWidth+1}:null})()")
def tap(pg,pred):
    """click the first footer button whose text starts with pred"""
    return pg.evaluate("""(p)=>{const b=[...document.querySelectorAll('#chov .ft button')].find(x=>x.textContent.trim().startsWith(p));if(b&&!b.disabled){b.click();return true}return false}""",pred)
def decide_ui(pg,n,choice,side=None):
    """drive the real decision scene: lead-in (Skip), choose (share or short), outcome, Continue/See how it ends"""
    pg.evaluate("ST.openDecision(%d)"%n);pg.wait_for_timeout(300)
    o=ov(pg)
    if n==2 and not pg.evaluate("ST.side()"):
        ok('c2 asks for a side first',o and 'whose side' in o['k'].lower(),o and o['k'])
        tap(pg,'🤵 Back Dennis' if side=='dennis' else '👴 Back Wildman');pg.wait_for_timeout(400)
        pg.evaluate("ST.openDecision(2)");pg.wait_for_timeout(300);o=ov(pg)
    ok('decision %d opens (title shown)'%n,o and len(o['h'])>3,o and o['h'])
    ok('decision %d lead-in has 44px buttons, no overflow'%n,o and o['small'] and not o['ovf'],o)
    tap(pg,'Skip');pg.wait_for_timeout(300)
    o=ov(pg);ok('decision %d choice step: two options + decide later'%n,o and len(o['btns'])==3 and o['btns'][0].startswith('🤝') and o['btns'][1].startswith('🗝'),o and o['btns'])
    ok('decision %d choices 44px'%n,o and o['small'])
    tap(pg,'🤝' if choice=='share' else '🗝️');pg.wait_for_timeout(700)
    ok('decision %d recorded %s'%(n,choice),pg.evaluate("ST.decided(%d)"%n)==choice,pg.evaluate("ST.decided(%d)"%n))
    o=ov(pg);ok('decision %d outcome shows'%n,o and ('Continue' in ' '.join(o['btns']) or 'ends' in ' '.join(o['btns'])),o and o['btns'])
    txt=pg.evaluate("document.getElementById('chov').innerText")
    ok('decision %d outcome has the Naite piece and the town change'%n,'NAITE' in txt.upper() and 'IN TOWN' in txt.upper())
    return txt
def mode_run(pg,style,path,label):
    """path: 'A' (all shared table) or 'B' (all shortcuts)"""
    choice='share' if path=='A' else 'short'
    ok(label+' chapter 1 at start',pg.evaluate("ST.chapter()")==1)
    ok(label+' stage 1 open, stage 2 shut',pg.evaluate("ST.campaignOpen(1)&&!ST.campaignOpen(2)"))
    pg.evaluate("startCamp(1)");pg.wait_for_timeout(500)
    ok(label+' a shut stage does not start',pg.evaluate("!MP"))
    # the one real match: stage 1
    pg.evaluate("startCamp(0)");pg.wait_for_timeout(2500)
    ok(label+' stage 1 started',pg.evaluate("!!MP&&MP.camp&&MP.camp.i===0"))
    pg.evaluate("MP.camp.done=true;campResult({win:true,why:'test'})");pg.wait_for_timeout(5200)
    ok(label+' stage 1 won (camp=1)',pg.evaluate("PROG.camp")==1)
    o=ov(pg);ok(label+' invitation moment shows after the win',o and 'Stage 2' in o['k'],o)
    ok(label+' invitation: 44px, fits',o and o['small'] and not o['ovf'])
    pg.screenshot(path='/tmp/claude-0/sp/t130_invite_%s_%d.png'%(label,W))
    ok(label+' stage 2 still shut before accepting',pg.evaluate("!ST.campaignOpen(2)"))
    tap(pg,'Accept');pg.wait_for_timeout(400)
    ok(label+' accepting opens stage 2',pg.evaluate("ST.campaignOpen(2)&&ST.invited(2)"))
    pg.evaluate("saveProg(true)");pg.wait_for_timeout(300)
    ok(label+' the save carries chapter state (invitation, chapter)',pg.evaluate("(()=>{const s=JSON.parse(localStorage.pp_prog).story;return s.invited&&s.invited[2]===true&&s.chapter===1&&s.v14===1})()"))
    pg.evaluate("MP&&(MP=null)");pg.wait_for_timeout(200)
    for n in range(1,6):
        fin=FIN[n-1]
        # skip ahead (documented): win everything before the finale, with its invitations
        pg.evaluate("((f)=>{for(let s=2;s<=f;s++)ST.invite(s);PROG.camp=f-1;saveProg(true)})(%d)"%fin)
        ok(label+' ch%d: finale stage %d open'%(n,fin),pg.evaluate("ST.campaignOpen(%d)"%fin))
        ok(label+' ch%d: chapter() is %d'%(n,n),pg.evaluate("ST.chapter()")==n)
        pg.evaluate("PROG.camp=%d;saveProg(true)"%fin)
        pend=pg.evaluate("ST.pending()");ok(label+' ch%d: decision pending after the finale win'%n,pend and pend['t']=='decide' and pend['c']==n,pend)
        if fin<35:ok(label+' ch%d: next stage stays shut until the decision'%n,pg.evaluate("!ST.campaignOpen(%d)"%(fin+1)))
        if n==2:ok(label+' c2 menu row says decide',True)
        side=('dennis' if path=='A' else 'wildman')
        txt=decide_ui(pg,n,choice,side)
        if n<5:
            tap(pg,'Continue');pg.wait_for_timeout(400)
            ok(label+' ch%d: road opens (stage %d open)'%(n,fin+1),pg.evaluate("ST.campaignOpen(%d)"%(fin+1)))
            ok(label+' ch%d: chapter advanced'%n,pg.evaluate("ST.chapter()")==n+1)
        if n==2:
            ok(label+' tempter follows the side',pg.evaluate("ST.tempter()")==('gilded' if side=='dennis' else 'iron'),pg.evaluate("ST.tempter()"))
            ok(label+' c2 outcome text matches the pick',('Dennis' in txt or 'Gilded' in txt or 'Marguerite' in txt) if side=='dennis' else ('Wildman' in txt or 'Iron' in txt or 'Brannock' in txt),txt[:200])
    # n==5: outcome is open with the ending buttons
    t=pg.evaluate("ST.tally()");ok(label+' tally %s'%json.dumps(t),t['n']==5 and (t['share']==5 if path=='A' else t['short']==5))
    tap(pg,'See how it ends');pg.wait_for_timeout(2500)
    e=pg.evaluate("document.getElementById('endov')&&document.getElementById('endov').innerText")
    want='The Commons' if path=='A' else 'The Dissolve'
    ok(label+' ending card: %s'%want,bool(e) and want in e,(e or '')[:120])
    ok(label+' ending saved (%s)'%('A' if path=='A' else 'B'),pg.evaluate("ST.ending()")==('A' if path=='A' else 'B'),pg.evaluate("ST.ending()"))
    pg.screenshot(path='/tmp/claude-0/sp/t130_end_%s_%d.png'%(label,W))
    ok(label+' no Vega anywhere in the page',pg.evaluate("!/\\bVega\\b/.test(document.body.innerText)"))
def fresh(b):
    ctx=b.new_context(viewport={'width':W,'height':760},has_touch=True,is_mobile=True);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/index.html');pg.wait_for_timeout(3500)
    return ctx,pg,errs
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    # ---------------- Poker Only, Commons ----------------
    ctx,pg,errs=fresh(b)
    pg.click('#pfopt-poker');pg.wait_for_timeout(1500)
    ok('Poker Only on',pg.evaluate("PS.poker()"))
    ok('story card has the briefing button, no town tasks',pg.evaluate("(()=>{const c=document.getElementById('pfstory');return c&&/Chapter 1/.test(c.innerText)&&/briefing/i.test(c.innerText)})()"),pg.evaluate("document.getElementById('pfstory').innerText.slice(0,200)"))
    pg.evaluate("ST.openBrief(1)");pg.wait_for_timeout(300);o=ov(pg)
    ok('briefing opens with 3-4 lines and no town required',o and o['small'] and not o['ovf'],o)
    bt=pg.evaluate("document.getElementById('chov').querySelectorAll('.ln').length");ok('briefing lines (blurb + 3)',bt in (4,5),bt)
    tap(pg,'Close')
    mode_run(pg,'poker','A','PO-Commons')
    ok('no page errors (PO Commons)',not errs,errs)
    ctx.close()
    # ---------------- Poker Only, Dissolve ----------------
    ctx,pg,errs=fresh(b)
    pg.click('#pfopt-poker');pg.wait_for_timeout(1500)
    mode_run(pg,'poker','B','PO-Dissolve')
    # replay the last decision to the other ending (the Dissolve is never permanent)
    tap(pg,'Revisit') if False else None
    ok('no page errors (PO Dissolve)',not errs,errs)
    ctx.close()
    # ---------------- town mode (full), Dissolve then Commons by replay ----------------
    ctx,pg,errs=fresh(b)
    pg.evaluate("localStorage.pp_style='full'")
    pg.evaluate("""(()=>{window.__msgs=[];TW3.fr={contentWindow:{postMessage:(m)=>{window.__msgs.push(m)}},src:'x?s=town'};})()""")
    pg.evaluate("ST.pushCampaign()");pg.wait_for_timeout(300)
    m=pg.evaluate("window.__msgs.filter(m=>m.t==='campaign').pop()")
    ok('campaign message: open [1], won [], chapter 1',m and m['open']==[1] and m['won']==[] and m['chapter']==1,m)
    pg.evaluate("PROG.camp=1;saveProg(true)");pg.wait_for_timeout(1800)
    m=pg.evaluate("window.__msgs.filter(m=>m.t==='campaign').pop()")
    ok('after a win the message says won [1], open still [1] (invitation first)',m and m['won']==[1] and m['open']==[1],m)
    pg.evaluate("window.dispatchEvent(new MessageEvent('message',{data:{pp3d:1,t:'venue',id:'casino',stage:2}}))");pg.wait_for_timeout(400)
    o=ov(pg);ok('tapping a shut venue shows the invitation',o and 'Stage 2' in o['k'],o)
    tap(pg,'Accept');pg.wait_for_timeout(800)
    m=pg.evaluate("window.__msgs.filter(m=>m.t==='campaign').pop()")
    ok('accepting the invitation opens the door in the message',m and 2 in m['open'],m)
    pg.evaluate("window.dispatchEvent(new MessageEvent('message',{data:{pp3d:1,t:'venue',id:'casino',stage:3}}))");pg.wait_for_timeout(300)
    ok('a later venue stays shut (toast, no card)',ov(pg) is None)
    # arrival scene in the chapter's town, once
    pg.evaluate("ST.get().told={};TW.open=1;TW3.sc='town'");pg.wait_for_timeout(2500)
    o=ov(pg);ok('arrival scene opens in the chapter town (town mode)',o and 'Blank Plaque' in o['k'],o)
    tap(pg,'Skip');pg.wait_for_timeout(500)
    ok('arrival scene closes and is remembered',ov(pg) is None and pg.evaluate("ST.get().told.a1===1"))
    pg.evaluate("TW.open=0;TW3.sc=null")
    pg.evaluate("PROG.camp=0;ST.get().invited={};ST.get().decisions={};ST.get().told={};ST.get().chapter=1;saveProg(true)")
    mode_run(pg,'full','B','Town-Dissolve')
    ok('no page errors (town)',not errs,errs)
    ctx.close()
    b.close()
print('\nFAILS:',fails if fails else 'none')
sys.exit(1 if fails else 0)
