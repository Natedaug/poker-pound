import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1
t=t.replace(M,open('/home/claude/work/ct2.js').read()+'\n'+M)
def R(old,new,c=1):
    global t
    assert t.count(old)==c,(t.count(old),old[:90]);t=t.replace(old,new)
R("else{poi.push(rdPoiMk('limo'","else if(name==='rd4'){poi.push(rdPoiMk('limo'")
R("rdEm(4.2,29.6,'🍾',14,1));sol.push({x:1.5,y:29.4,w:3.4,h:1.4})}\n poi.push(rdPoiMk('cart'","rdEm(4.2,29.6,'🍾',14,1));sol.push({x:1.5,y:29.4,w:3.4,h:1.4})}\n else{props.push(rdEm(2.6,30,R.cart[1],18,1),rdEm(4.2,29.6,'🌾',12,1));sol.push({x:1.5,y:29.4,w:3.4,h:1.4})}\n poi.push(rdPoiMk('cart'")
R("name==='rd3'?'🎈':'🏛️'","({rd3:'🎈',rd4:'🏛️',rd5:'🪷',rd6:'🎣'})[name]")
R(" else out.push(mk('Valet Vance',12.4,15.1,.2,'🧤',0));"," else if(name==='rd4')out.push(mk('Valet Vance',12.4,15.1,.2,'🧤',0));\n else{const e=RD_EXTRA_NPC[name];out.push(mk(e[0],e[1],e[2],.3,e[3],0))}")
R("'Barker Bix','Valet Vance'].indexOf(n.n)","'Barker Bix','Valet Vance','Trapper Tess','Ferryman Remy'].indexOf(n.n)")
R("if((k==='rd3'||k==='rd4')&&['cart','booth','limo']","if(/^rd[3-6]$/.test(k)&&['cart','booth','limo']")
R("if(id==='exit_up'){if(sc==='fair'&&(PROG.story.ch||1)<7){toast('👑 Sovereign City is invitation only. Finish Act II first.');return}return twFade(()=>twScene(T.up,sc))}","if(id==='exit_up')return twFade(()=>twScene(T.up,sc))")
R("sov:'Take the Gilded Highway from Carnival Row. Sovereign City opens in Act III'}","sov:'Take the Gilded Highway from Carnival Row. Sovereign City opens in Act III',shack:'Take the Bayou Trail from Carnival Row once the Mixed Games are cleared'}")
R("/^(bay|sov|port|fair)$/.test(TW.sc)","/^(bay|sov|port|fair|shack)$/.test(TW.sc)")
R("/^(bay|sov|port|fair)\\|/.test(bk)","/^(bay|sov|port|fair|shack)\\|/.test(bk)")
d.t=t;d.save()
