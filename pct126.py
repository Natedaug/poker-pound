"""pct126 (round 31, townlist). Runs after pct125, before the late split. Every anchor must occur exactly once unless counted.
 1. The Town list (towns you can visit) lives in the one menu, under the Campaign card: every town is listed; locked ones are grayed with what unlocks them; any unlocked town has a Go button that starts you there (unlocked = visited OR the campaign gate is cleared).
 2. The 'Town' button (#d1town) goes; its job is the Poker Town row. The old Campaign row in the list goes (the Campaign card is on the same menu).
 3. Left-handed layout: a fresh key (pp_left2) so everybody starts Off; old saved 'on' values are ignored once.
Menu order/looks are CSS in td/menu.css."""
import os,re
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
sub("townlist:'town'","townlist:'all'")
m=re.search(r"tl\.innerHTML='';\{const T=CAMP\.length.*?r\.append\(b\);tl\.append\(r\)\}",t,re.S)
assert m and t.count(m.group(0))==1
t=t.replace(m.group(0),"tl.innerHTML='';")
sub("const ok=T.ok(),d=document.createElement('div');","const ok=T.ok()||(T.id!=='shack'&&typeof GATES!=='undefined'&&!!GATES[T.id]&&zLegit(T.id)),d=document.createElement('div');")
sub("\n drawTowns();apply();\n","\n drawTowns();apply();\n {const _dc=drawCamp;drawCamp=function(){const r=_dc.apply(this,arguments);try{drawTowns()}catch(e){}return r}}{const m=$('more');if(m){m.open=true;m.addEventListener('toggle',()=>{if(!m.open)m.open=true})}}   /* r31b: More options stays open */PPL.ready(()=>{const _ot=openTown;openTown=function(){try{PPL.warmW&&PPL.warmW()}catch(e){}return _ot.apply(this,arguments)}})   /* r32: the offline Town prefetch starts at the first Town visit, not at startup */   /* r31: the list is on the main menu now, so it redraws with the Campaign card (a cleared stage unlocks the next town) */\n")
n=len(re.findall(r"pp_left(?=['\"])",t));assert n>=3,n
t=re.sub(r"pp_left(?=['\"])","pp_left2",t)
open(F,'w',encoding='utf-8').write(t)
print('pct126 ok; pp_left refs',n)
