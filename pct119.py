import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
# r24 flashfix: the World card is menu content; do not rebuild it while a table or town covers the menu (PPMENU is defined in ct92.js)
t=open(F,encoding='utf-8').read()
o="function drawWorld(){const b=$('worldbody');if(!b)return;b.innerHTML='';"
n=t.count(o);assert n==1,n
t=t.replace(o,"function drawWorld(){const b=$('worldbody');if(!b)return;if(window.PPMENU&&!PPMENU.up()){PPMENU.later(drawWorld);return}b.innerHTML='';")
# r24 flashfix: the message log has a fixed height (1 to 4 lines used to grow/shrink it, moving the table, board and your cards on every action)
css='<style>@media(min-height:721px){#msg{height:68px;min-height:68px;max-height:68px;overflow:hidden}}@media(max-height:720px){#msg{height:30px;min-height:30px;max-height:30px;overflow:hidden}}#pre{margin-bottom:max(0px,calc(var(--ctlh,158px) - 44px))}#next{margin-bottom:max(0px,calc(var(--ctlh,158px) - 53px))}@media(min-height:721px){#banner{min-height:46px}}</style>'
assert t.count('</head>')==1
t=t.replace('</head>',css+'</head>')
open(F,'w',encoding='utf-8').write(t);print('pct119 ok')
