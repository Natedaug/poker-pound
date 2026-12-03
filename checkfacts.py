import json,re,sys
F=json.load(open('/home/claude/work/lab-src/data/facts.json'));bad=[]
q=open('/home/claude/work/lab-src/t3/game/quest.js').read()
if int(re.search(r'JET_AT = (\d+)',q).group(1))!=F['jetLaps']:bad.append('jetLaps')
c=open('/home/claude/work/lab-src/t3/game/minigolf/courses.js').read()
pars=[int(x) for x in re.findall(r'par:\s*(\d+)',c)]
if sum(pars)!=F['golfPar'] or len(pars)!=F['golfHoles']:bad.append(('golf',sum(pars),len(pars)))
sh=open('/home/claude/work/lab-src/t3/game/shuffle/engine.js').read()
if int(re.search(r'PUCKS = (\d+)',sh).group(1))!=F['shufflePucks']:bad.append('pucks')
if int(re.search(r'FRAMES = (\d+)',sh).group(1))!=F['shuffleFrames']:bad.append('frames')
d=open('/home/claude/work/lab-src/t3/game/discover.js').read()
print('facts mismatch:',bad) if bad else print('FACTS_OK');sys.exit(1 if bad else 0)
