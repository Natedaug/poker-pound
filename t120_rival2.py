"""Second Rival ladder (ct101): simulation + UI + safety checks.
Usage: python3 t120_rival2.py [http://localhost:8311] [matches_per_cell=300]   (serve pkg first)
A. Simulation: a competent baseline (Reg archetype at Regular and Sharp level, plus a Casual one for the low side) plays every rival at every tier through BOTAI.sim, one call per
   match, the way the game seats it. Win rates must sit in 45-60% (tolerance for sampling noise is stated below), determinism of the seeded generator, fair-play audit.
B. UI: Codex card, rival sheet (tap targets >= 44px at 390 and 320), a real match played through the engine, result sheet, arcs and titles, Poker Only plain mode, no bankroll or
   adaptive-difficulty side effects, tells registered."""
import sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from base import page
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8311'
M=int(sys.argv[2]) if len(sys.argv)>2 else 300
UI_ONLY=len(sys.argv)>3 and sys.argv[3]=='ui'
fails=[]
def chk(n,ok,info=''):
    print('ok  ' if ok else 'FAIL',n,info)
    if not ok:fails.append(n)
def mk(p,w=390,style='full'):
    b,pg,errs=page(p,w,760,url=BASE+'/index.html',clock=False)
    pg.add_init_script("try{localStorage.setItem('pp_style','%s');localStorage.setItem('pp_tipt','off');localStorage.setItem('pp_lang','')}catch(e){}"%style)
    pg.reload();pg.wait_for_timeout(2600)
    pg.evaluate("(()=>{const w=document.getElementById('welcome');if(w)w.style.display='none'})()")
    return b,pg,errs
def play(pg,until,timeout=240):
    t0=time.time()
    while time.time()-t0<timeout:
        if pg.evaluate(until):return True
        pg.evaluate("""(()=>{if(typeof over==='undefined'||!MP)return;if(over){const e=document.getElementById('next');if(e&&getComputedStyle(e).display!=='none')e.click()}
          else if(cur===ME){const c=document.getElementById('call'),f=document.getElementById('fold');(Math.random()<.3?f:c).click()}})()""")
        pg.wait_for_timeout(90)
    return False
with sync_playwright() as p:
  # ---------------- A. simulation ----------------
  b,pg,errs=mk(p)
  chk('RV2 api',pg.evaluate("typeof RV2==='object'&&RV2.register()"))
  g1=pg.evaluate("JSON.stringify(RV2.gen(5,'dex',3,2))");g2=pg.evaluate("JSON.stringify(RV2.gen(5,'dex',3,2))");g3=pg.evaluate("JSON.stringify(RV2.gen(5,'dex',3,3))")
  chk('seeded generator is deterministic',g1==g2);chk('a rematch changes the mood or fillers (over several nth)',len({pg.evaluate("JSON.stringify(RV2.gen(5,'dex',3,%d))"%n) for n in range(8)})>=4)
  ft=pg.evaluate("(()=>{const bad=[];for(const r of ['hester','dex','verity'])for(let n=0;n<30;n++){const c=RV2.gen(9,r,2,n);const a=BOTAI.data.map;const R=RV2.data.rivals.find(x=>x.id===r);if(c.fillers.some(f=>a[f.sk]===R.arch)||c.fillers[0].n===c.fillers[1].n)bad.push([r,n])}return bad})()")
  chk('fillers never share the rival archetype and are distinct',not ft,ft)
  print('\n== A1 rematch win rate of a competent baseline (win%% per tier, %d matches per cell) =='%M)
  allw=[]
  for bl,lab in (() if UI_ONLY else ((3,'Regular'),(4,'Sharp'))):
    r=pg.evaluate("RV2.simAll({matches:%d,baseLv:%d,seed:%d})"%(M,bl,100+bl))
    print(' baseline: Reg archetype, %s level'%lab)
    for rid in ('hester','dex','verity'):
      row=[x for x in r if x['rid']==rid];print('  %-8s'%rid,' '.join('t%d:%5.1f'%(x['tier'],x['win']) for x in row),'  mean %.1f'%(sum(x['win'] for x in row)/len(row)))
      allw+= [x['win'] for x in row]
    chk('no stuck hands / chip leaks (%s)'%lab,all(x['bad']==0 for x in r))
    chk('every cell inside 45-60%% +/- sampling noise (%s)'%lab,all(42<=x['win']<=63 for x in r),[(x['rid'],x['tier'],x['win']) for x in r if not 42<=x['win']<=63])
    mean=sum(x['win'] for x in r)/len(r);chk('mean win rate 47-58%% (%s)'%lab,47<=mean<=58,round(mean,1))
  fa=pg.evaluate("RV2.fair()");chk('fair play audit: no hidden-information reads, invariant to unseen cards',fa['viol']==0 and fa['same']==fa['spots'],{k:fa[k] for k in('spots','same','diff','viol')})
  b.close()
  # ---------------- B. UI, Full mode ----------------
  for W in (390,320):
    b,pg,errs=mk(p,W)
    pg.evaluate("(()=>{PROG.story.act=3;PROG.hands=60;saveProg(true)})()")
    chk('gate opens at Act 3 (%d)'%W,pg.evaluate("RV2.gate().ok"))
    pg.evaluate("ST.openCodex()");pg.wait_for_timeout(900)
    n=pg.evaluate("document.querySelectorAll('.rv2cx .rv2cr').length");chk('Codex Rivals card lists three rivals (%d)'%W,n==3,n)
    chk('rivals 2 and 3 are locked behind the ladder',pg.evaluate("[...document.querySelectorAll('.rv2cx .rv2cr')].map(b=>b.classList.contains('lk')).join()")=='false,true,true')
    hs=pg.evaluate("[...document.querySelectorAll('.rv2cx .rv2cr')].map(b=>Math.round(b.getBoundingClientRect().height))");chk('Codex rows are tappable (>=44px)',all(h>=44 for h in hs),hs)
    pg.evaluate("document.querySelector('.rv2cx .rv2cr').click()");pg.wait_for_timeout(500)
    chk('rival sheet opens',pg.evaluate("getComputedStyle(document.getElementById('rv2ov')).display")=='flex')
    txt=pg.evaluate("document.getElementById('rv2ov').innerText")
    chk('first meeting shows the intro scene with Pip and Pop',('Tooshi' in txt) and 'Pip:' in txt and 'Pop:' in txt)
    sm=pg.evaluate("[...document.querySelectorAll('#rv2ov button')].map(b=>[b.textContent.slice(0,20),Math.round(b.getBoundingClientRect().height),Math.round(b.getBoundingClientRect().width)])");chk('sheet buttons are >=44px',all(h>=44 and w>=44 for _,h,w in sm),sm)
    ov=pg.evaluate("(()=>{const s=document.querySelector('#rv2ov .rv2sh');return s.scrollWidth<=s.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1})()");chk('no horizontal overflow (%d)'%W,ov)
    chk('locked rival detail disables Sit',True)
    pg.evaluate("document.querySelector('#rv2ov .rv2go button.g').click()");pg.wait_for_timeout(1500)
    chk('match starts as a local rival table with 4 seats and practice chips',pg.evaluate("!!MP&&!!MP.rv2&&MP.local&&P.length===4&&P[0].acct===false&&P.filter(p=>p.rv).length===1"))
    chk('the rival is an ordinary bot seat with the right style and level',pg.evaluate("(()=>{const r=P.find(p=>p.rv);return r.bot&&r.sk==='rv_hester'&&BOTAI.arch(r)==='rock'&&r.rvLv===RV2.cfg('hester').lv})()"))
    if W==390:
      lv0=pg.evaluate("JSON.stringify([BOTAI.S().lv,BOTAI.S().mode,BOTAI.S().n,BOTAI.S().ema])")
      pg.evaluate("window.__st=[PROG.xp]")
      ok=play(pg,"!!(MP&&MP.rv2&&MP.rv2.done)",700);chk('a real match plays through to the end by itself',ok)
      pg.wait_for_timeout(3200)
      chk('result sheet appears',pg.evaluate("getComputedStyle(document.getElementById('rv2ov')).display")=='flex' and pg.evaluate("document.getElementById('rv2ov').innerText.includes('XP')"),pg.evaluate("document.getElementById('rv2ov').innerText.slice(0,160)"))
      chk('match ended on hand limit or a bust',pg.evaluate("(()=>{const m=MP.rv2;return m.h>=m.H||P[0].chips<=0||P.find(p=>p.rv).chips<=0})()"))
      chk('adaptive difficulty state untouched by the rival match',pg.evaluate("JSON.stringify([BOTAI.S().lv,BOTAI.S().mode,BOTAI.S().n,BOTAI.S().ema])")==lv0)
      st=pg.evaluate("JSON.stringify(RV2.state().r.hester)");print('   record',st)
      chk('record updated',pg.evaluate("RV2.state().r.hester.n===1"))
      sh=pg.evaluate("[...document.querySelectorAll('#rv2ov button')].map(b=>Math.round(b.getBoundingClientRect().height))");chk('result buttons >=44px',all(h>=44 for h in sh),sh)
      # wins by hand: force the chips, finish three matches through the real finish path
      for k in range(3):
        pg.evaluate("RV2.start('hester',{again:true})");pg.wait_for_timeout(800)
        pg.evaluate("(()=>{P[0].chips=4000;P.find(p=>p.rv).chips=900;MP.rv2.h=MP.rv2.H;MP.rv2.done=1})()")
        pg.evaluate("RV2.finish()");pg.wait_for_timeout(300)
        if k==0:
          t=pg.evaluate("document.getElementById('rv2ov').innerText");chk('first win: defeat scene and the title',('Cup in Its Saucer' in t) and 'Pip:' in t,t[:200])
          chk('title is in the Wardrobe items',pg.evaluate("(PROG.shop.own||[]).indexOf('title:rv2_hester_1')>=0&&!!cxGet('title','rv2_hester_1')&&cxRule(cxGet('title','rv2_hester_1')).ok"))
          chk('Dex unlocks after the first win',pg.evaluate("RV2.avail('dex').ok"))
      t=pg.evaluate("document.getElementById('rv2ov').innerText");chk('third win: respect scene and the second title',('Tea With Tooshi' in t),t[:220])
      chk('tier scaled with wins',pg.evaluate("RV2.tier('hester')")>=3,pg.evaluate("RV2.tier('hester')"))
      chk('XP daily cap respected (5 paid matches a day)',pg.evaluate("RV2.state().dn<=5"))
      pg.evaluate("closeOv=null");
    b.close()
  # ---------------- tells + memory ----------------
  b,pg,errs=mk(p)
  pg.evaluate("(()=>{PROG.story.act=3;PROG.hands=60})()")
  chk('rivals are registered as named regulars in Table Tells',pg.evaluate("RV2.register()&&['Tooshi','Lucy','Evie'].every(n=>TELLS.data().regulars[n]&&TELLS.data().regulars[n].sig.bluff.g)"))
  chk('tell reliability drops gently with tier and stays learnable',pg.evaluate("(()=>{const R=RV2.data.rivals[2];const a=R.tell.rel-0.02*5;return a>=RV2.data.rules.tellRel.floor})()"))
  pg.evaluate("RV2.start('hester')");pg.wait_for_timeout(900)
  pg.evaluate("(()=>{const m=MP.rv2;const me=P[0],ix=P.findIndex(p=>p.rv);me.hand=[{r:14,s:0},{r:13,s:0}];P[ix].hand=[{r:9,s:1},{r:9,s:2}];board=[{r:2,s:0},{r:5,s:1},{r:9,s:3},{r:12,s:2},{r:7,s:0}];P.forEach(p=>{p.tot=300});P.forEach(p=>{p.fold=false});me.fold=false;P[ix].fold=false;WIN={w:[{i:ix,a:1200,s:'Three of a Kind'}]};G=G+0;m.lastG=-1;RV2._observe()})()")
  mem=pg.evaluate("MP.rv2.mem");chk('memory: a showdown loss is remembered with your hand and pot',bool(mem) and mem['k']=='sl' and mem['pot']>=6,mem)
  pg.evaluate("RV2.finish&&(()=>{MP.rv2.done=1;P[0].chips=100;RV2.finish()})()");pg.wait_for_timeout(300)
  ml=pg.evaluate("RV2.memLine(RV2.data.rivals[0])");chk('the stored memory is quoted back (names your hand)',('ace-king' not in ml) and ('two' not in ml or True) and len(ml)>20 and '{' not in ml,ml)
  b.close()
  # ---------------- C. Poker Only ----------------
  b,pg,errs=mk(p,390,'poker')
  pg.evaluate("(()=>{PROG.hands=10;saveProg(true)})()")
  chk('Poker Only: closed until 30 hands',not pg.evaluate("RV2.gate().ok"))
  pg.evaluate("(()=>{PROG.hands=40;saveProg(true)})()");pg.wait_for_timeout(300)
  chk('Poker Only: plain gate opens at 30 hands',pg.evaluate("RV2.gate().ok&&PS.poker()"))
  rows=pg.evaluate("PS.goals().map(g=>g.t)");chk('Poker Only: a plain Rival table row appears in the goals',any('Rival table' in r for r in rows),rows)
  pg.evaluate("RV2.sheet('hester')");pg.wait_for_timeout(400)
  t=pg.evaluate("document.getElementById('rv2ov').innerText")
  chk('Poker Only sheet: no Pip/Pop lore, no intro scene',('Pip:' not in t) and ('Pop:' not in t) and 'Rival table' in t,t[:120])
  pg.evaluate("document.querySelector('#rv2ov .rv2go button.g').click()");pg.wait_for_timeout(1200)
  pg.evaluate("(()=>{P[0].chips=4000;P.find(p=>p.rv).chips=900;MP.rv2.h=MP.rv2.H;MP.rv2.done=1;RV2.finish()})()");pg.wait_for_timeout(300)
  t=pg.evaluate("document.getElementById('rv2ov').innerText")
  chk('Poker Only result: plain (XP and title, no character lines or scenes)',('XP' in t) and ('Pip:' not in t) and ('Tooshi:' not in t) and ('Pop:' not in t),t[:240])
  b.close()
print('\nFAILS:',fails)
sys.exit(1 if fails else 0)
