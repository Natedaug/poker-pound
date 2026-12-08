"""pct134 (round 37, step 2): evaluators and the preflop deal are data.
 EVALS table {hold, omaha, stud, razz} picked by evalKind(g); hiLo/studEval are thin lookups. lowKey() is the one 8-or-better qualifier
 (was copy-pasted in hiLo and studEval). Courchevel's quirks are game data: pb = board cards dealt before the action, fl = flop size
 (replaces the cv flag)."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
def cut(start,endmark,must):
    global t
    assert t.count(start)==1,start
    a=t.index(start);b=t.index(endmark,a)+len(endmark);seg=t[a:b]
    assert all(m in seg for m in must) and len(seg)<1800,('segment',start,len(seg))
    return a,b
# evaluator table
NEW='''/* round 37: evaluators are a table. each takes (game, hole, board) and returns {hi, lo} (lo = best 8-or-better low, Infinity if none; razz also names its hand in rn). */
function lowKey(c){const r=c.map(x=>x.r===14?1:x.r);if(Math.max.apply(null,r)>8||new Set(r).size<5)return Infinity;r.sort((a,b)=>b-a);return r.reduce((s,v)=>s*15+v,0)}
const EVALS={
 hold:(g,h,bd)=>{let hi=0;combos(h.concat(bd),5).forEach(c=>{hi=Math.max(hi,score5(c))});return{hi,lo:Infinity}},
 omaha:(g,h,bd)=>{let hi=0,lo=Infinity;const B=combos(bd,3);combos(h,2).forEach(a=>B.forEach(b=>{const c=a.concat(b);hi=Math.max(hi,score5(c));if(g.lo)lo=Math.min(lo,lowKey(c))}));return{hi,lo}},
 stud:(g,h)=>{let hi=0,lo=Infinity;if(h.length<5)return{hi,lo};combos(h,5).forEach(c=>{hi=Math.max(hi,score5(c));if(g.lo)lo=Math.min(lo,lowKey(c))});return{hi,lo}},
 razz:(g,h)=>{if(h.length<5)return{hi:0,lo:Infinity};let best=Infinity,bc=null;combos(h,5).forEach(c=>{const k=razzKey(c);if(k<best){best=k;bc=c}});return{hi:5e15-best,lo:Infinity,rn:razzName(bc)}}};
const evalKind=g=>g.st?(g.rz?'razz':'stud'):g.om?'omaha':'hold';
function hiLo(hole,bd){const g=G_();return EVALS[evalKind(g)](g,hole,bd)}
'''
a,b=cut('function hiLo(hole,bd){','return{hi,lo}}\n',['studEval(hole)','g.om?combos'])
# hiLo has two 'return{hi,lo}' ; extend to the second
a=t.index('function hiLo(hole,bd){');b=t.index(' return{hi,lo}}\n',t.index('H.forEach(h=>B.forEach',a))+len(' return{hi,lo}}\n')
assert 'studEval(hole)' in t[a:b] and b-a<1100,b-a
t=t[:a]+NEW+t[b:]
a=t.index('function studEval(cards){');b=t.index(' return{hi,lo}}\n',a)+len(' return{hi,lo}}\n')
seg=t[a:b];assert 'razzName(bc)' in seg and b-a<900,b-a
t=t[:a]+'function studEval(cards){const g=G_();return EVALS[g.rz?\'razz\':\'stud\'](g,cards)}\n'+t[b:]
# preflop board + flop size as game data
sub("if(G_().cv)board.push(deck.pop());","for(let i=G_().pb||0;i--;)board.push(deck.pop());")
sub(",cv:1",",pb:1,fl:2")
open(F,'w',encoding='utf-8').write(t);print('pct134 ok')
