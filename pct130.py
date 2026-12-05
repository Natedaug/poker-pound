"""pct130 (round 36): SVG icon set (one sprite, currentColor) replaces the emoji on the tab bar, the Town list, the Friends header and Random game.
Icons take their colour from the text colour, so a theme or token change recolours them everywhere and no icon carries its own palette."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
SYM={
 'menu':'<path d="M4 7h16M4 12h16M4 17h16"/>',
 'spade':'<path fill="currentColor" stroke="none" d="M12 2C9 6 4 9 4 13a4 4 0 0 0 7 2.600C10.900 18 10 19.600 8.500 21h7C14 19.600 13.100 18 13 15.600A4 4 0 0 0 20 13c0-4-5-7-8-11z"/>',
 'town':'<path d="M3 21V11l5-4 5 4v10M13 21V9l4-3 4 3v12M2 21h20M6 15h4M16 12h2M16 16h2"/>',
 'flag':'<path d="M5 21V3M5 4h13l-3 4 3 4H5"/>',
 'cards':'<rect x="3" y="7" width="12" height="14" rx="2"/><path d="M8 4h8.500A2.500 2.500 0 0 1 19 6.500V16"/>',
 'user':'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 'friends':'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0"/><circle cx="17" cy="9" r="2.500"/><path d="M17 14a5 5 0 0 1 5 5"/>',
 'dice':'<rect x="3.500" y="3.500" width="17" height="17" rx="3.500"/><circle cx="8.500" cy="8.500" r="1.200" fill="currentColor"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/><circle cx="15.500" cy="15.500" r="1.200" fill="currentColor"/>',
 'lock':'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 'bay':'<path d="M3 17c2.500 0 2.500-2 4.500-2s2 2 4.500 2 2.500-2 4.500-2 2 2 4.500 2M3 21c2.500 0 2.500-2 4.500-2s2 2 4.500 2 2.500-2 4.500-2 2 2 4.500 2M7 13V6l4 2v5M14 13V4"/>',
 'port':'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7 11h10M4 15c0 3.500 3.500 6 8 6s8-2.500 8-6"/>',
 'fair':'<path d="M3 21 12 4l9 17zM12 4v17M7 21c1-3 3-5 5-6 2 1 4 3 5 6"/>',
 'shack':'<path d="M3 12l9-7 9 7M6 10v11h12V10M9 21v-5h6v5M7 13l1 1M15 14l1-1"/>',
 'crown':'<path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 12H5z"/>',
 'home':'<path d="M3 11l9-8 9 8M5 9v12h14V9M10 21v-6h4v6M16 5V3h2v4"/>',
}
sprite='<svg id="ppsp" width="0" height="0" style="position:absolute" aria-hidden="true">'+''.join('<symbol id="i-%s" viewBox="0 0 24 24">%s</symbol>'%(k,v.replace('.600','.6').replace('.500','.5').replace('.900','.9').replace('.100','.1').replace('.200','.2')) for k,v in SYM.items())+'</svg>'
assert "'" not in sprite
defn=("/* icon set: one sprite, colour from currentColor (STYLE_GUIDE.md) */\n"
 "if(!document.getElementById('ppsp'))(document.body||document.documentElement).insertAdjacentHTML('afterbegin','"+sprite+"');\n"
 "window.ppIcon=(n,c)=>'<svg class=\"ic'+(c?' '+c:'')+'\" aria-hidden=\"true\"><use href=\"#i-'+n+'\"/></svg>';\n")
a="const T=[['play','☰','Menu'],['town','🏘','Town'],['weekly','🏁','Compete'],['coll','🎨','Collection'],['prof','👤','Profile']];"
sub(a,defn+"const T=[['play','menu','Menu'],['town','town','Town'],['weekly','flag','Compete'],['coll','cards','Collection'],['prof','user','Profile']];")
sub("b.innerHTML='<span>'+t[1]+'</span>'+t[2];","b.innerHTML='<span>'+ppIcon(t[1])+'</span>'+t[2];")
sub("d.innerHTML='<span class=\"e\">'+T.e+'</span>","d.innerHTML='<span class=\"e\">'+ppIcon(({sov:'crown'})[T.id]||T.id)+'</span>")
sub(".twl-r .e{font-size:26px;width:34px;text-align:center}",".twl-r .e{font-size:26px;width:34px;text-align:center;color:var(--gold)}.twl-r .e .ic{display:block;margin:auto}")
sub("b.textContent='👥 Friends and private tables';","b.innerHTML=ppIcon('friends')+' Friends and private tables';")
sub("const k=document.createElement('span');k.textContent='🔒';d.append(k)","const k=document.createElement('span');k.innerHTML=ppIcon('lock');k.style.opacity='.7';d.append(k)")
sub("rnd.textContent='🎲 Random game';","rnd.innerHTML=ppIcon('dice')+' Random game';")
sub("html:not(.pp-lean) .leanstub{display:none!important}","html:not(.pp-lean) .leanstub{display:none!important}.ic{width:1em;height:1em;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.14em}")
open(F,'w',encoding='utf-8').write(t);print('pct130 ok')
