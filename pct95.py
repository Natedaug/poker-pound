import os,re,subprocess
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
# 1) the 3D table loop asked for T.offsetParent on EVERY frame, before the cheap early-outs; that forces a synchronous layout 60x a second even while the menu covers the table.
#    Check the cheap flags first and cache the layout query for 120 ms.
a="function render(now){requestAnimationFrame(render);if(!GL3.on||!GL3.ok||document.hidden||!T.offsetParent||(_mnu&&_mnu.style.display==='flex')||(_wel&&_wel.style.display==='flex')||(typeof TW!=='undefined'&&TW.open)){fp=0;return}"
b="let _vt=-1e3,_vv=false;const _tvis=(n)=>{if(n-_vt>120){_vt=n;_vv=!!T.offsetParent}return _vv};\nfunction render(now){requestAnimationFrame(render);if(!GL3.on||!GL3.ok||document.hidden||(_mnu&&_mnu.style.display==='flex')||(_wel&&_wel.style.display==='flex')||(typeof TW!=='undefined'&&TW.open)||!_tvis(now)){fp=0;return}"
assert t.count(a)==1,'render gate not found'
t=t.replace(a,b)
M='/* ---------- v98: duck the 3D town\'s ambience while a game overlay covers it. The lab already handles {t:\'duck\', on}; the page now sends it. ---------- */'
assert t.count(M)==1
t=t.replace(M,open(os.path.join(R,'ct95.js'),encoding='utf-8').read()+'\n'+M)
open(F,'w',encoding='utf-8').write(t)
c=re.search(r'<script>(.*)</script>',t,re.S).group(1)
open(os.path.join(R,'chk.js'),'w',encoding='utf-8').write(c)
r=subprocess.run(['node','--check',os.path.join(R,'chk.js')],capture_output=True,text=True)
print('SYNTAX_OK' if r.returncode==0 else r.stderr[:600])
