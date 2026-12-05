"""pct127 (round 33, seats). Runs after pct126, before the late split.
The host's empty seats say '+ 🤖' (tap one to seat a bot there). Guests see 'Empty' as before. The seats themselves come back through td/table.css (the ghost-seat hide rule is gone)."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
a="'Bot joining…':'+ Bot';"
assert t.count(a)==1,('anchor',t.count(a))
t=t.replace(a,"'Bot joining…':'+ 🤖';")
open(F,'w',encoding='utf-8').write(t);print('pct127 ok')
