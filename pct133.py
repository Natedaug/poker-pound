"""pct133 (round 37, step 1 of atomizing the games): each game's street script is DATA.
streets(g) returns the streets after the deal; advance() walks it. No st/dr/cv/pa/ir branching in advance(), and advStud() is gone
(its body is the stud street runner). Behaviour is meant to be identical; t112_logic / t92_handeval / t95_game / botsim guard it."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def cut(start,endmark,must):
    global t
    a=t.index(start);assert t.count(start)==1,start
    b=t.index(endmark,a)+len(endmark);seg=t[a:b]
    assert all(m in seg for m in must) and len(seg)<2400,('segment check',start,len(seg))
    return a,b
NEW='''/* round 37: street scripts are data. A street is {n:name, add:board cards, hook:after-deal step} or {n, run:custom runner}. */
const DEALSTR=['Flop','Turn','River'],STUDSTR=['4th street','5th street','6th street','7th street (down)'];
function streets(g){
 if(g.st)return STUDSTR.map(n=>({n,run:studStreet}));
 if(g.dr)return[{n:'Draw round',run:drawStreet}];
 return DEALSTR.map((n,k)=>({n,add:k?1:(g.cv?2:3),hook:k===0&&(g.pa||g.ir)?startDisc:0}))}
function nextToAct(){cur=dealer;do{cur=(cur+1)%P.length}while(!canAct(P[cur])&&P.some(canAct))}
function resume(){const g=G;setTimeout(()=>{if(g===G)loop()},(live().filter(canAct).length<2?1300:520)*SPD)}
function drawStreet(s){nextToAct();log(s.n,false);hv(s.n);render();startDraw()}
function studStreet(s){
 P.forEach(p=>{if(!p.fold){const c=deck.pop();if(phase<4)c.u=1;p.hand.push(c)}});
 let f=-1,fk=null;for(let k=1;k<=P.length;k++){const i=(dealer+k)%P.length,p=P[i];if(p.fold||p.empty)continue;const key=showKey(p);
  if(f<0||(G_().rz?cmpKey(key,fk)<0:cmpKey(key,fk)>0)){f=i;fk=key}}
 cur=f<0?dealer:f;log(s.n+' dealt',false);hv(s.n);render();resume()}
function advance(){
 P.forEach(p=>{p.bet=0;p.acted=false;p.chk=false});curBet=0;minRaise=BB;step++;RC=0;DAGG=-1;
 const s=streets(G_())[phase];if(!s)return showdown();
 phase++;if(s.run)return s.run(s);
 for(let i=s.add;i--;)board.push(deck.pop());
 nextToAct();log(s.n+' dealt',false);hv(s.n+': '+board.map(ct).join(' '));render();
 if(s.hook){s.hook();return}
 resume()}
'''
a,b=cut('function advance(){','*SPD)}\n',['advStud()','startDisc()','startDraw()'])
t=t[:a]+NEW+t[b:]
a,b=cut('function advStud(){','*SPD)}\n',['5th street','showKey'])
t=t[:a]+t[b:]
open(F,'w',encoding='utf-8').write(t);print('pct133 ok')
