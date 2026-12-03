import os,re,json,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# ---- ct104 (round 14): Story Structure v2, the chapter engine. Loads + checks story/decisions.json (and the chapter fields of story/acts.json),
# ---- embeds the decisions in ct104.js, replaces the legacy nine-chapter Dennis-vs-Vega runner with it, and renames Vega to Wildman everywhere ----
DEC=json.load(open(os.path.join(R,'story','decisions.json'),encoding='utf-8'))
ACTS=json.load(open(os.path.join(R,'story','acts.json'),encoding='utf-8'))['acts']
errs=[]
if len(ACTS)!=5:errs.append('acts must be exactly five chapters')
FIN=[7,14,21,28,35]
for i,a in enumerate(ACTS):
    if a['id']!=i+1:errs.append('act ids must run 1..5')
    if a.get('finale')!=FIN[i]:errs.append('chapter %d finale must be stage %d'%(i+1,FIN[i]))
    if not 3<=len(a.get('brief',[]))<=4:errs.append('chapter %d briefing needs 3-4 lines'%(i+1))
    if not a.get('arrive'):errs.append('chapter %d needs an arrival scene'%(i+1))
    if not 2<=len(a.get('tasks',[]))<=3:errs.append('chapter %d needs 2-3 tasks'%(i+1))
    ids=[b['id'] for b in a['beats']]
    for t in a['tasks']:
        if t not in ids:errs.append('task %s has no beat'%t)
    if a['piece'] not in ('f_plaque','f_bay','f_port','f_fair','f_sov'):errs.append('chapter %d piece unknown'%(i+1))
D=DEC['decisions']
if [d['id'] for d in D]!=['c1','c2','c3','c4','c5']:errs.append('need decisions c1..c5')
if DEC['ending']['weights'].__len__()!=5:errs.append('ending.weights needs 5 entries')
if set(DEC['tempters'])!={'dennis','wildman'}:errs.append('tempters map needs dennis and wildman')
def merged(d,side,temp):
    bs=(d.get('bySide') or {}).get(side,{}) if side else {};bt=(d.get('byTempter') or {}).get(temp,{}) if temp else {}
    return {k:dict(d[k],**bs.get(k,{}),**bt.get(k,{})) for k in('share','short')}
for d in D:
    combos=[(None,None)] if d['id']=='c1' else [(s,t) for s,t in DEC['tempters'].items()]
    for s,t in combos:
        m=merged(d,s,t)
        for k in('share','short'):
            o=m[k]
            for f in('label','sub','piece','town','result'):
                if not o.get(f):errs.append('%s %s/%s %s missing %s'%(d['id'],s,t,k,f))
            if k=='share' and not o.get('give'):errs.append('%s share needs give'%d['id'])
            if k=='short' and not o.get('xp'):errs.append('%s short needs xp'%d['id'])
            if o.get('sol',0)*(1 if k=='share' else -1)<0:errs.append('%s %s sol sign'%(d['id'],k))
    if not d.get('scene') or not d.get('pip') or not d.get('pop'):errs.append(d['id']+' scene/pip/pop')
if len(DEC['invites']['lines'])<4:errs.append('need at least 4 invitation lines')
if errs:raise SystemExit('CHAPTER DATA ERRORS: '+'; '.join(errs))

t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    c=t.count(a)
    if c<1 or (n and c!=n):raise SystemExit('pct104: expected %d of %r, found %d'%(n,a[:70],c))
    t=t.replace(a,b)
# ---- the engine ----
M='</script>'   # the end of the one inline script: the chapter engine must run after storycore (ct78), pokerfirst (ct92) and every block that wraps the story functions
i0=t.rindex(M)
js=open(os.path.join(R,'ct104.js'),encoding='utf-8').read()
assert js.count('/*__CH_DATA__*/null')==1
js=js.replace('/*__CH_DATA__*/null',json.dumps(DEC,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
t=t[:i0]+js+'\n'+t[i0:]

# ---- the legacy nine-chapter story (STORY / STORY_END / STORY_TEASE) becomes five chapters driven by ST ----
i=t.index('const STORY=[');j=t.index('function storyInit(')
leg=[{'t':a['title'],'act':'Chapter %d'%a['id'],'goal':a['blurb']} for a in ACTS]
new=("const STORY="+json.dumps(leg,ensure_ascii=False)+".map((c,i)=>Object.assign(c,{id:i+1,xp:0,obj:()=>{try{return ST.legacyObjectives(i+1)}catch(e){return[]}}}));\n"
     "const STORY_END={dennis:[],wildman:[]},STORY_TEASE=[];\n")
t=t[:i]+new+t[j:]
i=t.index('function storyCheck(){');j=t.index('let _stt=0',i)
t=t[:i]+t[j:]   # the legacy nine-act cutscene runner (and its Dennis-or-Vega pick) is gone; ST.check() below replaces it
sub('function storyInit(','function storyCheck(){try{if(window.ST&&ST.check)ST.check()}catch(e){}}\nfunction storyInit(')
# the legacy NPC chatter that referenced Vega and the nine acts
i=t.index('function storySay(n){');j=t.index('return null}',i)+len('return null}')
SAY='''function storySay(n){const S=PROG.story;if(!S)return null;const r=a=>a[Math.random()*a.length|0],sd=S.side;
 if((isRd())&&n.n==='Wildman')return r(['Hey there, wildman! Is this still Poker Town? Wait. Which way is town?','I took a left at the big tree. Then another left. Then another.','Nice road. Tell me when we get to the poker.']);
 if(TW.sc==='sov'){if(n.n==='Dennis')return sd==='wildman'?r(['Even in gold, Wildman’s partner has a plain face. I like it.','Sovereign City suits you. Mind the pit boss.']):r(['Look around, protégé. Every one of them is nodding.','Gold is just a table that agrees with everyone.']);
  if(n.n==='Wildman')return sd==='dennis'?r(['Hey, wildman! Sovereign City! It is very shiny! I am still your friend, wildman!','You went with the fancy man? He is nice! He is just expensive, wildman!']):r(['Partner! Look at all the chairs, wildman! Somebody should sit in them!','Everybody up here is raising. I am just going to call and see what happens, wildman!'])}
 if(n.n==='Dennis'){if(sd==='dennis')return r(['My protégé! The regulars are practically nodding already.','Never raise the table, my friend. Nudge it.']);if(sd==='wildman')return r(['Wildman’s partner now. Hm. I still like you, you know.','Tell Wildman the whisper outlasts the call.']);if((S.chapter||1)>=2)return'I hear Wildman has taken an interest in you. How flattering. For him.'}
 if(n.n==='Wildman'){if(sd==='wildman')return r(['Partner! If we all call together, nobody goes broke alone, wildman!','Dennis makes a table nod. I make it hold hands, wildman!']);if(sd==='dennis')return r(['So you went with the whisperer, wildman! Bold! I am not mad! I am a little mad!','Enjoy the strings, wildman. They look comfy.']);if((S.chapter||1)>=2)return'Have you met Dennis yet, wildman? Be nice. Then be careful.'}
 if(n.n==='Sady'&&sd)return sd==='dennis'?'You really picked Dennis? Ugh. I’m still watching you.':'Wildman, huh? Fine. Better than Dennis.';
 return null}'''
t=t[:i]+SAY+t[j:]
i=t.index('function gdGoal(){');j=t.index("return{sc:'town',poi:'casino',desc:'Play a table, or pick a tournament'}}",i)+len("return{sc:'town',poi:'casino',desc:'Play a table, or pick a tournament'}}")
t=t[:i]+"function gdGoal(){try{return ST.goal()}catch(e){return null}}"+t[j:]
# the journey hints (nine legacy entries) are rebuilt from the chapters at runtime
i=t.index('const JH=[');j=t.index('];\n',i)+2
t=t[:i]+'const JH=[]'+t[j:]
# the Sovereign checkpoint needs chapter 5 (chapter 4 decided), not the old story act
sub('story:7,road:','story:5,road:')
t=t.replace("(PROG.story.ch||1)<7","(PROG.story.ch||1)<5").replace("(S.ch||1)<7","(S.ch||1)<5").replace("S.ch<7","S.ch<5")
t=t.replace("Finish Act II first.","Make your Carnival Row decision first.").replace("' and finish Act II'","' and make the Carnival Row decision'")
t=t.replace("ch>=7?'“Funny thing.","ch>=5?'“Funny thing.")
# legacy badge names
sub("'Choose between Dennis and Vega'","'Choose between Dennis and Wildman'")
sub("['act1','🏘️','Act I: Home turf','Finish Act I of the story']","['act1','🏘️','Chapter 1: The Blank Plaque','Make the first decision']")
sub("['act2','🌃','Act II: High roller','Finish Act II of the story']","['act2','🌃','Chapter 2: The Boardwalk','Make the second decision']")
sub("['act3','🏆','Act III: The Main Event','Finish Act III of the story']","['act3','🏆','Chapter 3: Short Shifts','Make the third decision']")

# ---- Vega is replaced by Wildman: remove the Vega bot/persona entries (Wildman already has his own), rename every appearance ----
sub("['Vega','💃','vega'],","")
sub(" vega:{t:.7,a:.9,b:.12,f:1.05,c:0,k:.05,z:1.3,x:10,d:800,desc:'Polished pro who spots weakness and punishes it'},\n","")
sub(" Vega:{w:['House always wins. Tonight, so do I.','Read you like a menu.','Thank you for playing.'],l:['Nicely done. I’ll remember that.','You earned that one.','Tip well on the way out.'],b:['I can tell.','Show me something real.','Pressure suits me.']},\n","")
sub("TW_RES.push('Captain Duke','Vega','Mimi');","TW_RES.push('Captain Duke','Mimi');")
sub("Vega:'The polished host of Neon Bay. A sharp pro who reads people for a living and punishes weakness without raising her voice.',","")
sub("const TW_BAY=['Captain Duke','Vega','Mimi'];","const TW_BAY=['Captain Duke','Wildman','Mimi'];")
sub("mk('Vega',3.5,9.3,.3,'🍸')","mk('Wildman',3.5,9.3,.3,'🍸')")
sub("mk('Vega',4.2,12.6,.3,'🍸')","mk('Wildman',4.2,12.6,.3,'🍸')")
sub("Vega says it was a rowboat.","Wildman says it was a rowboat, wildman.")
sub("Dennis vs Vega","Dennis vs Wildman")
sub("&&r[0]!=='Vega')","&&r[0]!=='Wildman')")
sub("if(n.n==='Vega')PROG.sov.tV=1","if(n.n==='Wildman')PROG.sov.tV=1",2)
sub("Vega:[1,2],","")
sub("(PROG.met||{}).Vega||0","(PROG.met||{}).Wildman||0")
sub("Vega, Captain Duke, Gary, Kurt, Brian, Marty","Wildman, Captain Duke, Gary, Kurt, Brian, Marty")
sub("Dennis and Vega both walked by","Dennis and Wildman both walked by")
sub("sd==='vega'?'Vega reads you like a menu. Don’t order the soup.':'Dennis whispers, Vega reads. Pick one, or the road picks for you.'","sd==='wildman'?'Wildman calls everything. Nobody has ever got him to fold. Don’t bet the soup.':'Dennis whispers, Wildman calls. Pick one, or the road picks for you.'")
sub("sd==='vega'?'Eyes up. The reader is watching you read.'","sd==='wildman'?'Eyes up. The caller is watching you call.'")
sub("sd==='vega'?'“A reader walks beside you. Do not let her read you before you read yourself.”'","sd==='wildman'?'“A caller walks beside you. Do not let him call you before you have called yourself.”'")
t=re.sub(r"sd==='vega'\?'“Miss Vega’s car has not moved in a week\. She walks everywhere\. I admire that\.”'","sd==='wildman'?'“Mr. Wildman’s car has not moved in a week. He walks everywhere, and waves at the geese. I admire that.”'",t)
sub("Vega has never lost a heads-up match in public. Dennis has never played her in public. Those facts are related.","Wildman has never lost a heads-up match in public, mostly because nobody has ever raised him. Dennis has never played him in public. Those facts are related.",0)
sub("At the Bay, a dealer admits Vega tips in hundred-dollar chips and asks one question:","At the Bay, a dealer admits Wildman tips in exact change and asks one question:",0)
sub("Vega\\u2019s the dock\\u2019s fear","Wildman\\u2019s the dock\\u2019s mascot")
i=t.index(" Vega:{g:{0:['Hello, darling.']");j=t.index("sp:null}\n};",i)
t=t[:i].rstrip('\n')+'\n'+"};"+t[j+len("sp:null}\n};"):]
t=t.replace("💃 Vega’s partner","👴 Wildman’s partner").replace("💃 You are now Vega’s partner","👴 You are now Wildman’s partner")
left=[m for m in re.finditer(r"\bVega\b|\bvega\b",t)]
if left:raise SystemExit('pct104: %d Vega mentions remain: '%len(left)+' | '.join(t[max(0,m.start()-50):m.end()+50].replace('\n',' ') for m in left[:6]))
open(F,'w',encoding='utf-8').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w',encoding='utf-8').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:800])
