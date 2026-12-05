"""pct132 (round 36): 9-handed table polish from the mobile-poker research:
 1 stacks in big blinds (tap your own pill to switch; stored pp_bb) - narrower text on every seat
 2 short names on 8-9 handed tables (full name in the title)
 3 opponents' last-action chip moves above the seat (nameplate stays clear)
 4 folded seats dim harder; the seat to act gets a thick gold ring + gold name"""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
# 1 big-blind stacks
sub("function tween(el,to){const f=el._v==null?to:el._v;el._v=to;if(f===to){sTx(el,String(to));return}",
 "let PPBB=0;try{PPBB=localStorage.getItem('pp_bb')==='1'}catch(e){}\n"
 "function chTxt(v){return PPBB&&BB>0?(Math.round(v/BB*10)/10)+'bb':v}\n"
 "document.addEventListener('click',e=>{const i=e.target.closest&&e.target.closest('#seats .seat.m .info .ch');if(!i)return;e.stopImmediatePropagation();e.preventDefault();PPBB=!PPBB;try{localStorage.setItem('pp_bb',PPBB?'1':'0')}catch(x){}document.querySelectorAll('#seats .seat .ch').forEach(c=>{if(c._v!=null)sTx(c,String(chTxt(c._v)))})},true);\n"
 "function tween(el,to){const f=el._v==null?to:el._v;el._v=to;if(f===to){sTx(el,String(chTxt(to)));return}")
sub("sTx(el,String(Math.round(f+(to-f)*k)));if(k<1&&el._v===to)","sTx(el,String(chTxt(Math.round(f+(to-f)*k))));if(k<1&&el._v===to)")
# 2 short names
sub("'\">'+esc(p.em)+'</span>':'')+esc(p.n);if(s._n!==nm){s._n=nm;s._nm.innerHTML=nm}",
    "'\">'+esc(p.em)+'</span>':'')+esc(P.length>=8&&pos!==0&&p.n.length>7?p.n.slice(0,6)+'…':p.n);s.dataset.cr=P.length>=8&&pos!==0?1:0;if(s._n!==nm){s._n=nm;s._nm.innerHTML=nm;s.title=p.n}")
# 3 + 4 css
sub(".ic{width:1em;height:1em;flex:none;",
 "html body #app #table .seat:not(.m) .st{order:-1}html body #app #table .seat[data-cr=\"1\"] .nm .em{display:none}"
 "html body #app #table .seat.fold{opacity:.34;filter:saturate(.35)}"
 "html body #app #table .seat.turn .info{box-shadow:0 0 0 3px var(--gold),0 0 18px #e3b23c99!important}"
 "html body #app #table .seat.turn .info .nm{color:var(--gold)}"
 ".ic{width:1em;height:1em;flex:none;")

# 5 chopped pots: say so (flag on WIN, banner naming every winner + share, toast, gold tag)
sub("sc:sco?P.indexOf([...HW][0]):-1};","sc:sco?P.indexOf([...HW][0]):-1,sp:(HW.size>1||LW.size>1)?1:0};")
sub("b._k=k;b.innerHTML=WIN.w.slice(0,1).map(","b._k=k;b.innerHTML=WIN.sp?'<div class=\"sc sp\">🤝 SPLIT</div><div class=\"w\">'+WIN.w[0].a+' each</div>':WIN.w.slice(0,1).map(")
sub("shownWin=G;sfx(","shownWin=G;if(WIN.sp)toast('🤝 Split pot: '+WIN.w.map(x=>x.i===ME?'You':(P[x.i]||{n:'?'}).n).join(' & ')+' chop it');sfx(")
sub(".ic{width:1em;height:1em;flex:none;",".sc.sp{background:var(--gold);color:#1a1405;letter-spacing:.06em;padding:1px 8px}.ic{width:1em;height:1em;flex:none;")
open(F,'w',encoding='utf-8').write(t);print('pct132 ok')
