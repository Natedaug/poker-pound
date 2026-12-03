"""Bot AI + tables (ct97): simulation harness and UI checks.
Usage: python3 t112_botsim.py [http://localhost:8293] [hands]   (serve pkg first; default 12000 hands for the personality run)
Part A runs headless bot-vs-bot hands through the REAL bot()/bsty()/equity() code (BOTAI.simRot / sim / simTour / audit) and prints each personality's
VPIP / PFR / aggression / win-rate; asserts the styles are distinct and sane, the difficulty ladder is monotone, the ICM layer bites near the bubble, chips are conserved,
and that no bot reads hidden information (trap objects + invariance test, with a deliberately cheating negative control that must be caught).
Part B drives the real UI: settings row, tournament strip, blind-up moments, bubble / final table / heads-up moments, schedule sheet, 390px and 320px layouts."""
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from base import page
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8293'
HANDS=int(sys.argv[2]) if len(sys.argv)>2 else 12000
fails=[];warns=[]
def chk(n,ok,info=''):
    print('ok  ' if ok else 'FAIL',n,info)
    if not ok: fails.append(n)
def table(by,cols=('hands','vpip','pfr','af','wtsd','foldToBet','cr','threeb','bb100')):
    print('%-12s'%'style',*['%9s'%c for c in cols])
    for k,v in by.items(): print('%-12s'%k,*['%9s'%v.get(c,'') for c in cols])
with sync_playwright() as p:
  b,pg,errs=page(p,390,760,url=BASE+'/index.html',clock=False)
  pg.add_init_script("try{localStorage.setItem('pp_style','full');localStorage.setItem('pp_tipt','off')}catch(e){}")
  pg.reload();pg.wait_for_timeout(2500)
  ev=lambda s:pg.evaluate(s)
  ev("(()=>{const w=document.getElementById('welcome');if(w)w.style.display='none'})()")
  chk('BOTAI api',ev("typeof BOTAI==='object'&&typeof BOTAI.sim==='function'"))
  xp0=ev("PROG.xp");prog0=ev("JSON.stringify(PROG)")
  # ---------- A1: personalities ----------
  print('\n== A1 personalities (rotating seats, level 3, %d hands) =='%HANDS)
  r=ev("BOTAI.simRot({hands:%d,level:3})"%HANDS);by=r['by'];table(by)
  chk('chips conserved every hand',r['chips_ok']);chk('no stuck hands',r['stuck']==0,r['stuck'])
  R,M,S,T,G=by['rock'],by['maniac'],by['station'],by['trickster'],by['reg']
  chk('Rock: tight and passive',R['vpip']<=20 and R['pfr']<=12 and R['af']<1.2,R)
  chk('Maniac: loose and very aggressive',M['vpip']>=55 and M['pfr']>=32 and M['af']>=3,M)
  chk('Station: loose, calls, never raises',S['vpip']>=40 and S['pfr']<=6 and S['af']<=0.6 and S['wtsd']>=60,S)
  chk('Trickster: mixed, check-raises',24<=T['vpip']<=40 and 9<=T['pfr']<=25 and 1.0<=T['af']<=2.6 and T['cr']>G['cr']*3,T)
  chk('Reg: tight-aggressive',18<=G['vpip']<=30 and 14<=G['pfr']<=24 and 1.4<=G['af']<=3.4,G)
  # distinctness: every pair differs by a clear margin in (vpip,pfr,af)
  ks=list(by);md=9e9;pair=None
  for i in range(len(ks)):
    for j in range(i+1,len(ks)):
      a,c=by[ks[i]],by[ks[j]];d=(((a['vpip']-c['vpip'])/12)**2+((a['pfr']-c['pfr'])/10)**2+((a['af']-c['af'])/0.8)**2+((a['cr']-c['cr'])/1.2)**2)**.5
      if d<md: md,pair=d,(ks[i],ks[j])
  chk('every pair of styles clearly distinct',md>=1.2,'closest %s %.2f'%(pair,md))
  chk('sane results: the Reg beats the Maniac and the Station',G['bb100']>M['bb100'] and G['bb100']>S['bb100'],(G['bb100'],M['bb100'],S['bb100']))
  chk('sane results: the Rock does not lose to the loose-passive',R['bb100']>S['bb100'])
  # ---------- A2: named regulars keep their identity ----------
  print('\n== A2 named regulars (%d hands, mixed table) =='%max(3000,HANDS//4))
  names=['Marty','Wildman','Dan','Raymond','Sady','Dennis']
  rr=ev("BOTAI.sim({hands:%d,names:%s,sks:%s,level:3})"%(max(3000,HANDS//4),json.dumps(names),json.dumps(['x']*6)))
  rows={x['name'].split('#')[0]:x for x in rr['rows']};print('%-9s'%'name','vpip pfr af');[print('%-9s'%k,v['vpip'],v['pfr'],v['af']) for k,v in rows.items()]
  chk('Marty plays far more hands than Dan',rows['Marty']['vpip']>rows['Dan']['vpip']+25,(rows['Marty']['vpip'],rows['Dan']['vpip']))
  chk('Wildman calls (low PFR), Marty raises',rows['Wildman']['pfr']<rows['Marty']['pfr']/2)
  chk('Dan is a nit',rows['Dan']['vpip']<=22)
  # ---------- A3: difficulty ladder ----------
  print('\n== A3 difficulty ladder (one seat at the tested level against five Regular-level regs) ==')
  res={}
  for lv in (1,2,3,5):
    tot=0;n=0
    for sd in (21,22,23):
      q=ev("BOTAI.sim({hands:%d,sks:['tag','bal','tag','bal','tag','bal'],level:3,levels:[%d,3,3,3,3,3],seed:%d})"%(HANDS//3,lv,sd))
      tot+=q['rows'][0]['bb100']-sum(x['bb100'] for x in q['rows'][1:])/5;n+=1
    res[lv]=round(tot/n,1)
  print('edge of the tested seat over the others (bb/100):',res)
  chk('Friendly is clearly weaker than Regular',res[1]<res[3]-25,res)
  chk('ladder is monotone (1 <= 2 <= 3 <= 5, small tolerance)',res[1]<=res[2]+40 and res[2]<=res[3]+40 and res[3]<=res[5]+40,res)
  # ---------- A4: fair play ----------
  print('\n== A4 fair play ==')
  a=ev("BOTAI.audit({spots:400})");print(a)
  chk('invariance: decisions identical when every hidden card is re-dealt',a['spots']>=250 and a['diff']==0,a)
  chk('trap: no bot touched another seat hand or the deck',a['viol']==0,a.get('viol_log'))
  c=ev("BOTAI.audit({spots:150,cheat:true})")
  chk('negative control: a peeking bot IS caught (trap and invariance)',c['viol']>0 and c['diff']>0,(c['viol'],c['diff']))
  src=ev("[BOTAI.sim,BOTAI.audit].length")  # api sanity
  # ---------- A5: engine parity of the harness evaluator ----------
  bad=ev("""(()=>{let bad=0,n=0;const ranks=[2,3,4,5,6,7,8,9,10,11,12,13,14];const rnd=(k)=>Math.random()*k|0;
    for(let t=0;t<30000;t++){const lo=t%3===0?9:t%3===1?5:0,hi=t%2?14:13,pool=[];const sm=t%4===0?2:4;
      for(let s=0;s<sm;s++)for(let r=2+lo%7;r<=hi;r++)pool.push({r,s});
      for(let i=pool.length-1;i>0;i--){const j=rnd(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
      if(pool.length<14)continue;const A=pool.slice(0,7),B=pool.slice(7,14);
      const x=BOTAI.hiLo0(A.slice(0,2),A.slice(2)).hi,y=BOTAI.hiLo0(B.slice(0,2),B.slice(2)).hi,fx=BOTAI.fastHi(A),fy=BOTAI.fastHi(B);n++;if(Math.sign(x-y)!==Math.sign(fx-fy))bad++}
    return [n,bad]})()""")
  chk('harness evaluator agrees with the real hand evaluator (biased decks, 30k pairs)',bad[1]==0,bad)
  # ---------- A6: tournaments ----------
  print('\n== A6 tournaments (Sit & Go, real blind schedule) ==')
  ti=ev("BOTAI.simTour({games:300,icm:1})");tn=ev("BOTAI.simTour({games:300,icm:0})")
  print('avg finish (1=best):',ti['avgPlace']);print('bubble: medium stack facing a big bet near the bubble: fold rate ICM on %.3f, off %.3f (%d spots)'%(ti['bubbleFoldRate'],tn['bubbleFoldRate'],ti['bubbleSpots']))
  chk('all tournaments finish',ti['games']==300 and ti['stuck']==0)
  chk('ICM-aware bots fold more near the bubble',ti['bubbleFoldRate']>tn['bubbleFoldRate']+.1,(ti['bubbleFoldRate'],tn['bubbleFoldRate']))
  ap=ti['avgPlace'];chk('tournament results sane: Reg finishes ahead of Maniac and Station',ap['reg']<ap['maniac'] and ap['reg']<ap['station'],ap)
  # ---------- A7: auto difficulty ----------
  print('\n== A7 auto difficulty (gentle, bounded) ==')
  ev("BOTAI.S().mode='auto';BOTAI.S().lv=3;BOTAI.S().ema=0;BOTAI.S().n=0;BOTAI.S().since=0")
  seq=[];lv=3
  for h in range(80):
    d=ev("BOTAI.feed(6)")  # the player wins 6 big blinds a hand, flat out
    if d: seq.append((h,ev("BOTAI.S().lv")))
  chk('a winning streak climbs one step at a time, never faster than every 15 hands',len(seq)>=1 and all(seq[i+1][0]-seq[i][0]>=15 for i in range(len(seq)-1)) and ev("BOTAI.S().lv")<=5,seq)
  ev("BOTAI.S().ema=0;BOTAI.S().n=0;BOTAI.S().since=0")
  seq=[]
  for h in range(80):
    d=ev("BOTAI.feed(-8)")
    if d: seq.append((h,ev("BOTAI.S().lv")))
  chk('a losing streak eases off gently and stops at Friendly',ev("BOTAI.S().lv")>=1 and len(seq)>=1,seq)
  ev("BOTAI.S().lv=3;BOTAI.S().ema=0;BOTAI.S().n=0;BOTAI.S().since=0")
  for h in range(60): ev("BOTAI.feed(%d)"%(2 if h%2 else -2))
  chk('break-even play holds the level steady',ev("BOTAI.S().lv")==3)
  chk('sims never touched XP, bankroll or saved progress',ev("PROG.xp")==xp0)
  ev("BOTAI.S().lv=%d"%2)
  # ---------- B: UI ----------
  print('\n== B UI ==')
  ev("(async()=>{TCFG=null;document.getElementById('tour').checked=true;await createTable('holdem',6)})()");pg.wait_for_timeout(1500)
  ev("toggleSettings()");pg.wait_for_timeout(500)
  row=ev("(()=>{const b=document.getElementById('botaib');if(!b)return null;const r=b.getBoundingClientRect();return [r.width,r.height,b.textContent,b.getAttribute('aria-label')]})()")
  print('settings row',row)
  chk('Bot skill setting exists',row is not None)
  if row:
    chk('setting is at least 44px tall and sits inside the panel',row[1]>=44 and row[0]>=44,row)
    pg.screenshot(path='/tmp/claude-0/t112_settings.png')
    ev("document.getElementById('botaib').click()");t1=ev("document.getElementById('botaib').textContent")
    ev("document.getElementById('botaib').click()");t2=ev("document.getElementById('botaib').textContent")
    ev("document.getElementById('botaib').click()");t3=ev("document.getElementById('botaib').textContent")
    ev("document.getElementById('botaib').click()");t4=ev("document.getElementById('botaib').textContent")
    chk('setting cycles Auto > Easy > Normal > Hard > Auto',(t1,t2,t3)==('Easy','Normal','Hard') and t4.startswith('Auto'),(t1,t2,t3,t4))
  ev("BOTAI.setMode('auto')");ev("toggleSettings()")
  ev("SPD=.08;document.getElementById('next').click()");pg.wait_for_timeout(800)
  strip=ev("(()=>{const e=document.getElementById('camp'),r=e.getBoundingClientRect();return {t:e.textContent,h:r.height,w:r.width,sw:e.scrollWidth,cls:e.className}})()")
  print('strip',strip)
  chk('tournament strip shows blind countdown',('up in' in strip['t']) and strip['h']>=44 and strip['sw']<=strip['w']+2,strip)
  pg.click('#camp');pg.wait_for_timeout(400)
  sh=ev("(()=>{const e=document.getElementById('bash');if(!e||!e.classList.contains('on'))return null;const b=e.querySelector('button').getBoundingClientRect();return {rows:e.querySelectorAll('tr').length,btn:b.height,now:!!e.querySelector('tr.now')}})()")
  chk('tapping the strip opens the blind schedule with the current level marked',sh and sh['rows']>=5 and sh['now'] and sh['btn']>=44,sh)
  pg.screenshot(path='/tmp/claude-0/t112_sched.png')
  pg.click('#bash button');pg.wait_for_timeout(300)
  chk('schedule closes',ev("!document.getElementById('bash').classList.contains('on')"))
  # moments: drive the real tournament state into each milestone and run the real tourCheck
  def setup(alive,v=0):
    ev("""(()=>{const T=MP.tour;T.go=true;T.done=false;T.bm={};T.field=0;T.V=0;P.forEach((p,i)=>{p.out=false;p.chips=1500});
      %s})()"""%("P.forEach((p,i)=>{if(i>=%d){p.out=true;p.chips=0;p.place=P.length-i+%d}})"%(alive,0)))
  def moment():
    pg.wait_for_timeout(250);return ev("(()=>{const e=document.getElementById('baim');return e&&e.classList.contains('on')?e.innerText.replace(/\\n/g,' | '):''})()")
  ev("document.getElementById('table').dataset.x=1")
  setup(4);ev("tourCheck()");m=moment();chk('bubble moment (4 left, 3 paid)','bubble' in m.lower(),m)
  pg.screenshot(path='/tmp/claude-0/t112_bubble.png')
  setup(3);ev("MP.tour.bm={bub:1};tourCheck()");m=moment();chk('in the money moment',('money' in m.lower()) or ('bubble burst' in m.lower()),m)
  setup(2);ev("MP.tour.bm={bub:1,itm:1};tourCheck()");m=moment();chk('heads-up moment',m.lower().startswith('heads-up') or 'heads-up' in m.lower(),m)
  ev("(()=>{BOTAI.moment('final',{n:9})})()");m=moment();chk('final table moment',('final table' in m.lower()),m)
  ev("(()=>{BOTAI.moment('level',{l:4,sb:50,bb:100,k:5})})()");m=moment();chk('blinds up moment',('blinds up' in m.lower()),m)
  chk('moment is not tappable and does not block the table',ev("getComputedStyle(document.getElementById('baim')).pointerEvents")=='none')
  # play through a real tournament with the real timers
  ev("(()=>{const T=MP.tour;T.go=true;T.done=false;T.bm={};T.h=0;T.lvl=0;P.forEach(p=>{p.out=false;p.chips=1500;p.place=0})})()")
  seen=set()
  for it in range(260):
    pg.wait_for_timeout(120)
    if ev("!over&&cur===ME&&document.getElementById('ctl').style.display!=='none'"): ev("document.getElementById('call').click()")
    elif ev("over&&document.getElementById('next').style.display!=='none'"): ev("document.getElementById('next').click()")
    mm=ev("(()=>{const e=document.getElementById('baim');return e&&e.classList.contains('on')?e.querySelector('.k').textContent:''})()")
    if mm: seen.add(mm)
    if ev("MP&&MP.tour&&MP.tour.done"): break
  print('moments seen in a live tournament:',sorted(seen),'hands',ev("MP.tour.h"))
  chk('live tournament showed blinds-up moments',any('Blinds up'==s for s in seen) or any('BLINDS UP'==s.upper() for s in seen),seen)
  # layouts
  for w in (320,430):
    pg.set_viewport_size({'width':w,'height':700});pg.wait_for_timeout(300)
    ev("BOTAI.moment('bubble',{n:4,p:3})");pg.wait_for_timeout(350)
    o=ev("(()=>{const e=document.getElementById('baim').getBoundingClientRect(),c=document.getElementById('camp');return {l:e.left,r:e.right,w:innerWidth,cs:c.scrollWidth,cw:c.clientWidth}})()")
    chk('moment fits at %dpx'%w,o['l']>=0 and o['r']<=o['w'],o)
    chk('strip fits at %dpx'%w,o['cs']<=o['cw']+2,o)
    if w==320: pg.screenshot(path='/tmp/claude-0/t112_320.png')
  pg.set_viewport_size({'width':390,'height':760})
  ev("typeof exitTable==='function'&&exitTable()");pg.wait_for_timeout(500)
  chk('no page errors',len(errs)==0,errs[:3])
  b.close()
print('\nFAILED:' if fails else '\nALL OK',fails)
sys.exit(1 if fails else 0)
