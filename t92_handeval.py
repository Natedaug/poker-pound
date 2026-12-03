"""Cross-check Poker Pound's hand evaluation and showdown payouts against `pokersolver` (dev-only, never shipped).
usage: python3 t92_handeval.py [base_url] [n_hands]      (defaults: http://localhost:8123, 20000)
pokersolver is found via $POKERSOLVER_JS, then ./node_modules/pokersolver/pokersolver.js (npm i pokersolver), else shallow-cloned from GitHub into a temp dir.
Part 1: random Hold'em boards (incl. wheel boards, low-card decks for kickers and ties, monotone boards, broadway boards): category and pairwise ordering (win/lose/tie) vs pokersolver.
Part 2: the real showdown() with random stacks, folds and side pots: every seat's payout vs an independent reference using pokersolver (split pots, odd chip to the first winner in seat order).
Exit code 0 = no mismatches."""
import sys, os, json, subprocess, tempfile
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123'
N = int(sys.argv[2]) if len(sys.argv) > 2 else 20000
def find_ps():
    for c in (os.environ.get('POKERSOLVER_JS'), os.path.join(HERE, 'node_modules/pokersolver/pokersolver.js')):
        if c and os.path.exists(c): return open(c).read()
    d = tempfile.mkdtemp(prefix='pokersolver_')
    subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/goldfire/pokersolver', d], check=True)
    return open(os.path.join(d, 'pokersolver.js')).read()
SRC = find_ps()
EV = """(n)=>{
 const RK='23456789TJQKA',SU='shdc',str=c=>RK[c.r-2]+SU[c.s],names=['High Card','Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush'];
 const out={tests:0,bad:[],cats:{}},deck=[];for(let s=0;s<4;s++)for(let r=2;r<=14;r++)deck.push({r,s});
 const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const uniq=a=>{const seen=new Set();return a.filter(c=>{const k=c.r*4+c.s;if(seen.has(k))return false;seen.add(k);return true})};
 MP={game:'holdem'};
 for(let t=0;t<n;t++){
  let d=shuf(deck),board=d.slice(0,5),np=2+(t%4),hands=[],m=t%5,rest;
  if(m===1){const b=uniq([14,2,3,4,5].map(r=>({r,s:Math.random()*4|0})));rest=shuf(deck.filter(c=>!b.some(x=>x.r===c.r&&x.s===c.s)));board=b}
  else if(m===2){rest=shuf(deck.filter(c=>c.r<=7||c.r===14));board=rest.splice(0,5)}
  else if(m===3){const su=Math.random()*4|0,sm=d.filter(c=>c.s===su);board=sm.slice(0,3).concat(d.filter(c=>c.s!==su).slice(0,2));rest=d.filter(c=>!board.includes(c))}
  else if(m===4){const b=uniq([14,13,12,11,10].map(r=>({r,s:Math.random()*4|0})));rest=shuf(deck.filter(c=>!b.some(x=>x.r===c.r&&x.s===c.s)));board=b}
  else rest=d.slice(5);
  if(board.length<5){board=d.slice(0,5);rest=d.slice(5)}
  for(let p=0;p<np;p++)hands.push(rest.slice(p*2,p*2+2));
  const sc=hands.map(h=>hiLo(h,board).hi),ps=hands.map(h=>Hand.solve(h.concat(board).map(str)));
  for(let p=0;p<np;p++){const c=cat(sc[p]),nm=ps[p].name;out.cats[nm]=(out.cats[nm]||0)+1;if(names[c]!==nm&&!(c===8&&nm==='Royal Flush'))out.bad.push({kind:'cat',cards:hands[p].concat(board).map(str).join(' '),game:names[c],ps:nm})}
  for(let a=0;a<np;a++)for(let b=a+1;b<np;b++){const w=Hand.winners([ps[a],ps[b]]),r=w.length===2?0:(w[0]===ps[a]?1:-1);out.tests++;if(Math.sign(sc[a]-sc[b])!==r)out.bad.push({kind:'cmp',a:ps[a].descr,b:ps[b].descr})}
 }
 out.bad=out.bad.slice(0,10);return out}"""
SD = """(n)=>{
 const RK='23456789TJQKA',SU='shdc',str=c=>RK[c.r-2]+SU[c.s];render=()=>{};after=()=>{};botReact=()=>{};
 const deck=[];for(let s=0;s<4;s++)for(let r=2;r<=14;r++)deck.push({r,s});MP={game:'holdem',isHost:false};const bad=[];let splits=0,sides=0;
 for(let t=0;t<n;t++){
  const d=(t%2?deck:deck.filter(c=>c.r<=6||c.r===14)).slice();for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
  const np=2+(t%5);board=d.slice(0,5);P=[];
  for(let i=0;i<np;i++)P.push({n:'p'+i,hand:d.slice(5+i*2,7+i*2),tot:[50,100,100,170,333,20][Math.random()*6|0]+(Math.random()*3|0),chips:0,fold:Math.random()<.2&&i>1,all:false,empty:false,out:false,show:false,bet:0,uid:null,bot:true});
  if(P.every(p=>p.fold))P[0].fold=false;
  const pot=P.reduce((s,p)=>s+p.tot,0);showdown();
  if(P.reduce((s,p)=>s+p.chips,0)!==pot)bad.push({k:'chips not conserved'});
  const L=P.map((p,i)=>i).filter(i=>!P[i].fold),ps=P.map(p=>Hand.solve(p.hand.concat(board).map(str))),lv=[...new Set(P.map(p=>p.tot))].sort((a,b)=>a-b),ref=P.map(()=>0);let prev=0;
  lv.forEach(l=>{const amt=P.reduce((s,p)=>s+Math.min(p.tot,l)-Math.min(p.tot,prev),0);let el=L.filter(i=>P[i].tot>=l);if(!el.length)el=L;const w=Hand.winners(el.map(i=>ps[i])),wi=el.filter(i=>w.includes(ps[i]));if(wi.length>1)splits++;const sh=Math.floor(amt/wi.length);wi.forEach((i,k)=>ref[i]+=sh+(k===0?amt-sh*wi.length:0));prev=l});
  if(lv.length>1)sides++;
  P.forEach((p,i)=>{if(p.chips!==ref[i])bad.push({k:'payout',seat:i,got:p.chips,ref:ref[i],board:board.map(str).join(' ')})});
 }
 return{bad:bad.slice(0,8),nbad:bad.length,splits,sides}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500)
    pg.evaluate("(src)=>{const module={exports:{}};(new Function('module','exports',src))(module,module.exports)}", SRC)
    a = pg.evaluate(EV, N); s = pg.evaluate(SD, max(1000, N // 4)); b.close()
print('ordering/category:', a['tests'], 'pairwise comparisons,', len(a['bad']), 'mismatches; hand mix', a['cats'])
print('showdown payouts: splits', s['splits'], 'side-pot hands', s['sides'], 'mismatches', s['nbad'])
for x in a['bad'] + s['bad']: print('  MISMATCH', json.dumps(x))
if errs: print('page errors', errs[:3])
ok = not a['bad'] and not s['nbad']; print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
