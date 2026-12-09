"""pct135 (round 37, step 3): betting structure is one object. BETS {nl, pl, lim}: cap(p) = highest total bet allowed,
fixed = every raise is one fixed size, maxRaises = raises per round (fixed games). plCap/act/raise-button/'Capped' label all read it."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
sub("const plCap=p=>G_().lim?limTarget():G_().pl?curBet+potOf()+(curBet-p.bet):1e9;",
"""/* round 37: betting structures are data */
const BETS={nl:{cap:()=>1e9},pl:{cap:p=>curBet+potOf()+(curBet-p.bet)},lim:{cap:()=>limTarget(),fixed:1,maxRaises:4}};
const BET=()=>{const g=G_();return BETS[g.lim?'lim':g.pl?'pl':'nl']};
const betCapped=()=>{const B=BET();return !!B.fixed&&RC>=B.maxRaises};
const plCap=p=>BET().cap(p);""")
sub("const lm=G_().lim,target=t==='raise'&&!(lm&&RC>=4)?(lm?Math.min(limTarget(),p.bet+p.chips):Math.min(to,p.bet+p.chips,plCap(p))):curBet;",
    "const B=BET(),lm=B.fixed,target=t==='raise'&&!betCapped()?(lm?Math.min(B.cap(p),p.bet+p.chips):Math.min(to,p.bet+p.chips,B.cap(p))):curBet;")
sub("const can=me.chips>need&&!(g.lim&&RC>=4);","const can=me.chips>need&&!betCapped();")
sub("G_().lim&&RC>=4?'Capped'","betCapped()?'Capped'")
open(F,'w',encoding='utf-8').write(t);print('pct135 ok')
