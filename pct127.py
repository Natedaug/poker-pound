"""pct127 (round 33, accessibility). Runs after pct126 and before the late split (pct112). Every anchor must occur exactly once.
 1. td/a11y.js: a hidden live log says cards, bets, the board, results and 'Your turn' to screen readers.
 2. Names: the three new-table pickers, settings buttons, card color choices, Go buttons, cards; arrow keys on the raise slider.
 3. The table's guest 'Sign in' chip is a real button.
 4. Headings, aria-current on the tab bar, and the table behind the menu is inert.
 5. Settings takes keyboard focus, keeps it and gives it back."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
sub("({pun:'Username',nick:'Nickname'})","({pun:'Username',nick:'Nickname',gsel:'Game',ssel:'Number of seats',stsel:'Stakes'})")
sub("""title="'+THEMES[k][0]+'">'""","""title="'+THEMES[k][0]+'" aria-label="Card colors: '+THEMES[k][0]+'" aria-pressed="'+(k===SUITS)+'">'""")
sub("b.textContent='Go';b.onclick=()=>{openTown()","b.textContent='Go';b.setAttribute('aria-label','Go to '+T.n);b.onclick=()=>{openTown()")
sub("function cardH(c,anim,delay){return '<div class=\"card s'","const cardN=c=>(({11:'jack',12:'queen',13:'king',14:'ace'})[c.r]||c.r)+' of '+['spades','hearts','diamonds','clubs'][c.s];\nfunction cardH(c,anim,delay){return '<div role=\"img\" aria-label=\"'+cardN(c)+'\" class=\"card s'")
sub("""'<span class="hb"><small>GUEST</small>Sign in</span>'""","""'<button type="button" class="hb"><small>GUEST</small>Sign in</button>'""")
sub("forEach(b=>b.classList.toggle('on',b.dataset.t===act))}","forEach(b=>{const o=b.dataset.t===act;b.classList.toggle('on',o);if(o)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}")
sub(" label();let lt=0;new MutationObserver(()=>{if(lt)return;lt=setTimeout(()=>{lt=0;label()},900)})"," label();let lt=0;new MutationObserver(()=>{if(lt)return;lt=setTimeout(()=>{lt=0;label();window.ppHeads&&ppHeads()},900)})")
sub("html.pp-boot #app{visibility:hidden}</style>","html.pp-boot #app{visibility:hidden}.sro{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>")
i=t.rindex('</script></body></html>')
t=t[:i]+'\n'+open(os.path.join(R,'td','a11y.js'),encoding='utf-8').read()+t[i:]
open(F,'w',encoding='utf-8').write(t)
print('pct127 ok')
