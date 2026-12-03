import sys;sys.path.insert(0,'/home/claude/work')
from h import *
d=Doc();t=d.t
# 1. logo shine: repainted text-clip + drop-shadow every frame -> static
a="animation:lgshine 6s linear infinite;filter:drop-shadow(0 2px 10px #e3b23c44);padding:4px 0 2px}"
assert t.count(a)==1;t=t.replace(a,"padding:4px 0 2px}")
# 2. button sheen: animate transform, not left (layout)
a="width:60px;left:-80px;background:linear-gradient(100deg,transparent,#ffffff88,transparent);transform:skewX(-18deg);animation:btnsheen 4.5s ease-in-out infinite}"
assert t.count(a)==1
t=t.replace(a,"width:60px;left:0;background:linear-gradient(100deg,transparent,#ffffff88,transparent);transform:translateX(-80px) skewX(-18deg);will-change:transform;animation:btnsheen 4.5s ease-in-out infinite}")
a="@keyframes btnsheen{0%,60%{left:-80px}100%{left:120%}}"
assert t.count(a)==1
t=t.replace(a,"@keyframes btnsheen{0%,60%{transform:translateX(-80px) skewX(-18deg)}100%{transform:translateX(320px) skewX(-18deg)}}\n@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important}}")

# 3. 3D table renderer: idle while the menu/welcome overlay covers it (was drawing ~33fps behind the menu)
a="function render(now){requestAnimationFrame(render);if(!GL3.on||!GL3.ok||document.hidden||!T.offsetParent){fp=0;return}"
assert t.count(a)==1
t=t.replace(a,"const _mnu=document.getElementById('menu'),_wel=document.getElementById('welcome');\nfunction render(now){requestAnimationFrame(render);if(!GL3.on||!GL3.ok||document.hidden||!T.offsetParent||(_mnu&&_mnu.style.display==='flex')||(_wel&&_wel.style.display==='flex')||(typeof TW!=='undefined'&&TW.open)){fp=0;return}")

# 4. opt-in three.js town: localStorage pp_town3=1 (or ?t3=1) uses lab3d/town3.html for the main town
a="return 'lab3d/town.html?s='+sc+'&embed=1"
assert t.count(a)==1
t=t.replace(a,"return 'lab3d/town.html?s='+sc+'&embed=1")

# 5. Town tab stays in the menu (Poker Town row + towns list); the 3D town opens only from Enter / Go
a="drawTowns();apply();if(!inT)openTown();const tp=$('twpanel')"
assert t.count(a)==1;t=t.replace(a,"drawTowns();apply();const tp=$('twpanel')")
a="if(!TW.open)menuTab('town');else{const tp=$('twpanel')"
assert t.count(a)==1;t=t.replace(a,"if(!TW.open){menuTab('town');openTown()}else{const tp=$('twpanel')")
d.t=t;d.save()
