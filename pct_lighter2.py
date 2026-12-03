"""pct_lighter2 (round 21, lighter2): guards so blocks that now arrive in late chunks (late.json) do not break blocks that stay in the first-load script.
Runs just BEFORE pct112 (the late split). Each patch asserts its anchor exists exactly once. Script-relative paths only."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:80])
    t=t.replace(a,b)
# menu tab bar lists the towns from TOWNS (a late block): wait for the late chunks, then draw
sub("function drawTowns(){tl.innerHTML='';","function drawTowns(){if(typeof TOWNS==='undefined'){if(window.PPL)PPL.ready(drawTowns);return}tl.innerHTML='';")
# the account block (core) calls townAuto() (a late block) when it loads: run it once the late chunks are in
sub('loadAcct();townAuto();','loadAcct();window.PPL?PPL.ready(()=>townAuto()):townAuto();')
# --- load-time wrappers of functions that now live in late chunks: run them once the late chunks are in (PPL_R) ---
import json,subprocess
sub("/* ---------- cards & hand evaluation ---------- */","/* ---------- cards & hand evaluation ---------- */\nconst PPL_R=f=>window.PPL?PPL.ready(f):f();",1)
def wrap_blocks(starts):
    """each start anchor must occur once and begin a {...} block statement: turn it into PPL_R(()=>{...});"""
    global t
    pos=[]
    for a in starts:
        assert t.count(a)==1,('wrap anchor count',t.count(a),a[:70]);pos.append(t.index(a))
    tmp=os.path.join(R,'pkg','_late_match.tmp');open(tmp,'w',encoding='utf-8').write(t)
    ends=json.loads(subprocess.run(['node',os.path.join(R,'late_match.js'),tmp]+[str(len(t[:x].encode('utf-16-le'))//2) for x in pos],capture_output=True,text=True,check=True).stdout);os.remove(tmp)
    t16=t.encode('utf-16-le');ends=[len(t16[:2*e].decode('utf-16-le')) if e>0 else e for e in ends]   # node counts UTF-16 units, python code points
    assert all(e>0 for e in ends),('block end not found',ends)
    for p0,e in sorted(zip(pos,ends),reverse=True):t=t[:p0]+'PPL_R(()=>'+t[p0:e]+');'+t[e:]
wrap_blocks([
 "{const _z=zResult;zResult=function(id,b,stake,mult,msg){_z.apply(this,arguments);try{if(mult>1){sfx('win')",
 "{const _z=zResult;zResult=function(id,b,stake,mult,msg){_z.apply(this,arguments);try{if(mult>1){const c=cxp()",
 "{const _t=twAct;twAct=async function(id){\n if(id==='tourney'&&!MP&&TW.sc&&!CT[TW.sc]",
 "{const _w=worldFill;worldFill=function(b,menu){if(!menu){twNote(b,'\U0001f3c1 Weekly Showdown'",
 "{const _s=twScene;twScene=function(){const r=_s.apply(this,arguments);try{setTheme(thFor(TW.sc))}",
 "{const _o=openTown;openTown=function(){const r=_o.apply(this,arguments);try{if(TW.open)setTheme(thFor(TW.sc))}",
 "{const _h=hideTown;hideTown=function(){const r=_h.apply(this,arguments);try{if(!TW.fromTown)setTheme('modern')}",
])
# the campaign board stands in the 2D Neon Bay and Sovereign towns: add it when those towns' tables are in
_a="BAY_POI.push({id:'cboard'";assert t.count(_a)==1
_i=t.index(_a);_e=t.index("draw:cbDraw});",t.index("SOV_POI.push({id:'cboard'",_i))+len("draw:cbDraw});")
t=t[:_i]+"PPL_R(()=>{"+t[_i:_e]+"});"+t[_e:]
# the campaign hero (core, drawn at startup) asks ctSeen (late): until the late chunks are in, only Poker Town counts as seen; redraw when they arrive
sub("ok=ctSeen(key);$('cctown')","ok=typeof ctSeen==='function'?ctSeen(key):key==='town';$('cctown')")
_a="PPL_R(()=>{BAY_POI.push({id:'cboard'";assert t.count(_a)==1
t=t.replace(_a,"PPL_R(()=>{try{drawCamp()}catch(e){}});\n"+_a)
# the Poppins stylesheet was linked twice: the preload that swaps itself to a stylesheet (non-blocking) AND a plain render-blocking <link rel=stylesheet>. Keep only the first; no-script users get the plain link.
sub('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;800&display=swap">','<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;800&display=swap"></noscript>')
# the story card's "Show me" buttons were 36 px tall (t90_audit tap-target floor is 44)
sub('#storycard .ob button{padding:8px 14px;min-height:36px;','#storycard .ob button{padding:8px 14px;min-height:44px;')
open(F,'w',encoding='utf-8').write(t);print('pct_lighter2: guards applied')
