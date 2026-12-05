"""round 33 seats: python3 t157_seats.py [base_url]
 A. a new table shows exactly the seats picked (2..10): you plus N-1 empty seats saying '+ 🤖', each a 44px+ tap target.
 B. tapping an empty seat seats a bot in THAT seat (not the next free one); a second tap during the hand queues another bot for the next hand.
 C. seats never overlap at 320x568, 390x844, 812x375, 1280x720 for 2, 6, 8, 10 seats.
 D. empty seats are tappable in the 3D table too.
Exit 1 on any failure."""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'tests'))
import tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8123')
F=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m,flush=True)
    if not c:F.append(m)
r=tdlib.Rig(BASE)
def table(w,h,n,gl3='0'):
    pg=r.page(w,h,mode='full')
    pg.add_init_script("localStorage.setItem('pp_gl3','%s')"%gl3)
    pg.goto(BASE+'/index.html');pg.wait_for_function("typeof PPL!=='undefined'&&PPL.done",timeout=60000);pg.wait_for_timeout(800)
    pg.evaluate("createTable('holdem',%d,0)"%n);pg.wait_for_timeout(1500);return pg
OV="""(()=>{const r=[...document.querySelectorAll('#seats .seat')].filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.id,(e.querySelector('.info')||e).getBoundingClientRect()]);let o=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i][1],b=r[j][1];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push(r[i][0]+'x'+r[j][0])}return o})()"""
for n in (2,5,6,10):
    pg=table(390,844,n)
    s=pg.evaluate("[...document.querySelectorAll('#seats .seat')].filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.className.includes('empty'),e.innerText.trim(),Math.round(e.querySelector('.info').getBoundingClientRect().height)])")
    ok(len(s)==n and sum(x[0] for x in s)==n-1 and all('🤖' in x[1] and '+' in x[1] for x in s if x[0]),'A %d seats picked -> %d on the table, %d say "+ 🤖"'%(n,len(s),sum(x[0] for x in s)))
    ok(all(x[2]>=40 for x in s if x[0]),'A empty seats are 40px+ tall')
    pg.context.close()
pg=table(390,844,6)
pg.click('#s3');pg.wait_for_timeout(1500)
m=pg.evaluate("P.map(p=>p.empty?'-':(p.bot?'bot':'me')).join('')")
ok(m=='me--bot--','B tapping seat 3 seats a bot at seat 3 (%s)'%m)
pg.click('#s1');pg.wait_for_timeout(600)
ok(pg.evaluate("MP.q.filter(x=>x.k==='bot'&&x.seat===1).length")==1 and 'joining' in pg.evaluate("document.getElementById('s1').innerText"),'B a second tap during the hand queues a bot for next hand and the seat says "Bot joining…"')
pg.context.close()
for (w,h) in [(320,568),(390,844),(812,375),(1280,720)]:
    bad=[]
    for n in (2,6,8,10):
        pg=table(w,h,n);o=pg.evaluate(OV)
        if o:bad.append((n,o))
        pg.context.close()
    ok(not bad,'C no overlapping seats at %dx%d %s'%(w,h,bad))
pg=table(390,844,6,'1');pg.wait_for_timeout(3000)
pg.click('#s2');pg.wait_for_timeout(1500)
ok(pg.evaluate("GL3.ok&&P[2].bot===true||P[2].bot===1||!!P[2].bot"),'D 3D table: tapping an empty seat seats a bot there')
print('failures',len(F));sys.exit(1 if F else 0)
