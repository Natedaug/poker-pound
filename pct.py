import sys,re;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
M='/* ---------- stud, limit betting and H.O.R.S.E. ---------- */'
assert t.count(M)==1 and t.index(M)>t.index('const PAGE_TIER=')
t=t.replace(M,open('/home/claude/work/ct.js').read()+'\n'+M)
n=t.count("TW.sc==='rd1'||TW.sc==='rd2'");print('rdpairs',n);t=t.replace("TW.sc==='rd1'||TW.sc==='rd2'","isRd()")
def R(old,new,c=1):
    global t
    assert t.count(old)==c,(t.count(old),old[:90]);t=t.replace(old,new)
R("$('twlv').textContent=TW.sc==='rd1'?'🛣️ Pine Rd':'🛣️ Gilded Hwy'","$('twlv').textContent=RS[TW.sc].hud")
R("return rdTile(c,x,y);","return rdTile(c,x,y);if(CT[TW.sc])return ctTile(c,x,y);")
R("(isRd())?(TW.rdL||[]):[]","isRd()?(TW.rdL||[]):CT[TW.sc]?CT[TW.sc].lamps:[]")
R("if(TW.sc==='bay')return bayAct(id);","if(CT[TW.sc])return ctAct(id);if(TW.sc==='bay')return bayAct(id);")
R("if(isRd())roadTalk(n);","if(isRd())roadTalk(n);ctTalk(n);")
R("['Drifter Moss','Madame Zola','Trucker Hank'].indexOf(n.n)","['Drifter Moss','Madame Zola','Trucker Hank','Barker Bix','Valet Vance'].indexOf(n.n)")
# scene
R("/^rd[12]$/.test(name)","/^rd[1-4]$/.test(name)",2)
R("name==='sov'?sovS():TWN;","name==='sov'?sovS():CT[name]?ctS(name):TWN;")
R(" else if(name==='sov'){TW.npcs=sovNpcs();"," else if(CT[name]){TW.npcs=ctNpcs(name);ctSpawn(name,from)}\n else if(name==='sov'){TW.npcs=sovNpcs();")
# return-to-town memory
R("TW.sc==='bay'||TW.sc==='sov'?TW.sc+'|'","/^(bay|sov|port|fair)$/.test(TW.sc)?TW.sc+'|'")
R("/^(bay|sov)\\|/.test(bk)","/^(bay|sov|port|fair)\\|/.test(bk)")
R("(q[0]==='sov'?25.8:23.4)","(q[0]==='bay'?23.4:25.8)")
# roads
R("rd2:{k:2,n:'Gilded Highway',tt:['🌴','🌵'],g:['#2c4c5c','#c39b66'],p:['#4c4b5f','#c9a850'],flat:[14,30,42],hi:'sov',lo:'bay'}};",
 "rd2:{k:2,n:'Coast Highway',tt:['🌴','🌵'],g:['#2c4c5c','#c39b66'],p:['#4c4b5f','#c9a850'],flat:[14,30,42],hi:'port',lo:'bay',dash:1,tuft:1,hud:'🛣️ Coast Hwy'},\n rd3:{k:3,n:'Lantern Lane',tt:['🌳','🌲'],g:['#2b2850','#46386a'],p:['#5a4a78','#b0845a'],flat:[14,30,42],hi:'fair',lo:'port',dash:1,flow:1,hud:'🛣️ Lantern Ln'},\n rd4:{k:4,n:'Gilded Highway',tt:['🌴','🌳'],g:['#4c4420','#2e5a3e'],p:['#a88a3a','#d9c06a'],flat:[14,30,42],hi:'sov',lo:'fair',dash:1,tuft:1,hud:'🛣️ Gilded Hwy'}};")
R("flat:[24,40],hi:'town',lo:'bay'}","flat:[24,40],hi:'town',lo:'bay',flow:1,hud:'🛣️ Pine Rd'}")
R("const K=k===2?RS.rd2:RS.rd1;","const K=Object.values(RS).find(q=>q.k===k)||RS.rd1;")
R("if(K.k===2&&d<.45&&(y&1))","if(K.dash&&d<.45&&(y&1))")
R("if(K.k===1&&j<.7)","if(K.flow&&j<.7)")
R("else if(K.k===2&&j>.45)","else if(K.tuft&&j>.45)")
R(":[[9,9,7,8],[1,26,6,9],[9,38,7,9]];",":[[9,9,7,8],[1,26,6,9],[9,38,7,9]];")
R("poi.push(rdEnd('rdtop','Sovereign City ↑','#b08a20',A,2.4,'Sovereign City'),","poi.push(rdEnd('rdtop','Port Meridian ↑','#1f8aa8',A,2.4,'Port Meridian'),")
R("'SOV 1 mi','#b08a20')","'PORT 1 mi','#1f8aa8')")
R(" else{poi.push(rdEnd('rdtop','Port Meridian"," else if(name==='rd2'){poi.push(rdEnd('rdtop','Port Meridian")
R("q[1]<30?'#ffe08a':'#ff8fc0']))}\n (RD_FINDS[name]","q[1]<30?'#ffe08a':'#ff8fc0']))}\n else ctRoad(name,K,poi,sol,props,lamps,A,B,k);\n (RD_FINDS[name]")
R("function rdS(name,from){","RD_FINDS.rd3=[['ticket','🎟️','A torn carnival ticket',3.4,48,15],['balloon','🎈','A runaway balloon, tied to a rock',12.4,26,25],['candy','🍭','A lollipop, still sealed',3.2,10,15]];\nRD_FINDS.rd4=[['gchip','🪙','A gold chip with a crown on it',12.4,50,25],['gem','💎','A glass diamond. Almost convincing',3.4,22,15],['flute','🥂','A champagne flute, miraculously unbroken',12.5,8,15]];\nfunction rdS(name,from){")
R(" else out.push(mk('Madame Zola',12.6,15.2,.3,'✨',0),mk('Trucker Hank',5.6,30.6,.4,'☕',0.6));",
 " else if(name==='rd2')out.push(mk('Madame Zola',12.6,15.2,.3,'✨',0),mk('Trucker Hank',5.6,30.6,.4,'☕',0.6));\n else if(name==='rd3')out.push(mk('Barker Bix',12.6,15.3,.3,'📣',0));\n else out.push(mk('Valet Vance',12.4,15.1,.2,'🧤',0));")
R("if(R.walked.rd1&&R.walked.rd2)grant('wayfarer')","if(R.walked.rd1&&R.walked.rd2&&R.walked.rd3&&R.walked.rd4)grant('wayfarer')")
R("async function rdAct(id){const R=PROG.road,k=TW.sc;","async function rdAct(id){const R=PROG.road,k=TW.sc;if((k==='rd3'||k==='rd4')&&['cart','booth','limo'].indexOf(id)>=0)return ctRdAct(id,k);")
R("twPanel(k==='rd1'?'🔥 Wayfarers’ Rest':'🌴 Gilded Oasis',b=>{twNote(b,k==='rd1'?'The fire is warm':'Cool water and shade',","twPanel(RP[k][0],b=>{twNote(b,RP[k][1],")
# campaign
R("const pgs=[[0],[1,2],[3,4]][tk];","const pgs=[[0],[1],[2],[3],[4]][tk];")
R("ok=key==='town'||(key==='bay'&&PROG.bay.visited)||(key==='sov'&&PROG.sov.visited);","ok=ctSeen(key);")
R("toast(key==='bay'?'Walk Old Pine Road south of Poker Town to reach Neon Bay':'Sovereign City opens in Act III, past Neon Bay')","toast(ctHow(key))")
# guide
R("if(TW.sc==='bay'&&h==='rd2'&&PROG.story.ch<7)return null;","")
R("if(!(PROG.hike.done>=1))return{sc:'hike',poi:'camp',desc:'Walk the scenic trail'};","{const n=PROG.camp||0;if(n<CAMP.length){const pgi=PAGES.findIndex(p=>n>=p.from&&n<=p.to),tk=TIER_KEY[PAGE_TIER[pgi]];if(!(tk==='sov'&&(S.ch||1)<7))return{sc:tk,poi:tk==='town'?'lodge':'cboard',desc:'Play campaign stage '+(n+1)+' in '+TIER_NAME[PAGE_TIER[pgi]]}}}\n if(!(PROG.hike.done>=1))return{sc:'hike',poi:'camp',desc:'Walk the scenic trail'};")
d.t=t;d.save()
