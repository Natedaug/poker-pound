"""round 27 tabledesign: geometry + visual-regression matrix for the table screen.
python3 t151_tabledesign.py [base_url] [--quick] [--update] [--tag NAME] [--vp 390x844,1440x900] [--strict-pixels] [--no-menu]
 * VIEWPORT x STATE matrix: 11 viewports x (preflop, flop, turn, river, showdown, all-in, 2 seats, 9 seats, folded, long names, 6-digit stacks, big bet chips)
 * OVERLAP DETECTOR (tests/tdlib.py) on every cell: no intersections, nothing outside the viewport/table, no cut-off text, no page scroll, tap targets >= 44, nothing forbidden on the calm table
 * baselines: tests/baselines/<viewport>_<state>.png (pixel diff, informational unless --strict-pixels); --update rewrites them
 * contact sheets: contact_<tag>_main.png and contact_<tag>_edge.png in this folder
Exit code 1 when the detector finds any issue."""
import sys,os,json,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'tests'))
import tdlib
BASE=next((a for a in sys.argv[1:] if a.startswith('http')),'http://localhost:8461')
QUICK='--quick' in sys.argv;UPDATE='--update' in sys.argv;STRICTPX='--strict-pixels' in sys.argv
TAG=sys.argv[sys.argv.index('--tag')+1] if '--tag' in sys.argv else 'r27'
VPS=tdlib.VIEWPORTS
if '--vp' in sys.argv:VPS=[tuple(int(x) for x in v.split('x')) for v in sys.argv[sys.argv.index('--vp')+1].split(',')]
elif QUICK:VPS=[(320,568),(390,844),(1024,768),(1440,900),(812,375)]
OUT='/tmp/td/shots_'+TAG;os.makedirs(OUT,exist_ok=True)
BL=os.path.join(HERE,'tests','baselines');os.makedirs(BL,exist_ok=True)
MAIN=['preflop','flop','turn','river','showdown','allin']
EDGE=['seats2','seats9','seats9_showdown','folded','longnames','bigstacks','bigbets','allbets']
rig=tdlib.Rig(BASE);res={};shots={};pxd={}
t0=time.time()
def cell(vp,state,pg):
    m=rig.measure(pg);iss=tdlib.analyse(m)
    key='%dx%d_%s'%(vp[0],vp[1],state);res[key]={'issues':iss,'groups':{g['n']:[round(x,1) for x in g['r']] for g in m['G']},'table':m['tb'],'sheet':m['sheet']}
    p=os.path.join(OUT,key+'.png');pg.screenshot(path=p);shots[key]=p
    b=os.path.join(BL,key+'.png')
    if UPDATE or not os.path.exists(b):
        import shutil;shutil.copy(p,b)
    else:pxd[key]=tdlib.pixdiff(p,b)
    print(('FAIL ' if iss else 'ok   ')+key,len(iss),'; '.join(iss[:3])[:230],flush=True)
for vp in VPS:
    for seats,states in((6,MAIN+['folded','longnames','bigstacks','bigbets','allbets']),(2,['preflop']),(9,['preflop','showdown'])):
        pg=rig.page(vp[0],vp[1])
        try:
            rig.table(pg,seats)
            for st in states:
                try:
                    if st in('folded','longnames','bigstacks','bigbets','allbets'):
                        if st=='folded':rig.goto(pg,'flop')
                        rig.mutate(pg,st);name=st
                    else:
                        rig.goto(pg,st);name=st if seats==6 else ('seats%d'%seats if st=='preflop' else 'seats%d_%s'%(seats,st))
                    cell(vp,name,pg)
                except Exception as e:
                    k='%dx%d_%s'%(vp[0],vp[1],st);res[k]={'issues':['HARNESS ERROR '+str(e)[:160]]};print('FAIL',k,str(e)[:160],flush=True)
            if pg.errs:res.setdefault('%dx%d_errors'%vp,{'issues':['PAGE ERRORS '+str(pg.errs[:3])]})
        finally:
            pg.ctx.close()
# round 28 (menudesk): the same detector on the MENU and the main tabs (Menu, Town, Compete, Collection, Profile) at the same viewport matrix
rig.close()
if '--no-menu' not in sys.argv:
    import mdlib
    mrig=mdlib.Rig(BASE);mcells,msheet,msmall=mdlib.menu_matrix(mrig,BASE,VPS,OUT,log=lambda *a:print(*a,flush=True));mrig.close()
    for k,v in mcells.items():
        if not k.startswith('_'):res['menu '+k]={'issues':v}
    tdlib.contact_sheet(msheet,os.path.join(HERE,'contact_%s_menu.png'%TAG),5,cell_h=260)
json.dump(res,open('/tmp/td/results_%s.json'%TAG,'w'),indent=1)
# contact sheets
mi=[('%dx%d %s'%(vp[0],vp[1],s),shots.get('%dx%d_%s'%(vp[0],vp[1],s),'')) for vp in VPS for s in MAIN]
ei=[('%dx%d %s'%(vp[0],vp[1],s),shots.get('%dx%d_%s'%(vp[0],vp[1],s),'')) for vp in VPS for s in EDGE]
tdlib.contact_sheet(mi,os.path.join(HERE,'contact_%s_main.png'%TAG),len(MAIN),cell_h=260)
tdlib.contact_sheet(ei,os.path.join(HERE,'contact_%s_edge.png'%TAG),len(EDGE),cell_h=260)
bad={k:v for k,v in res.items() if v['issues']}
print('\n== cells %d, with issues %d, %.0fs'%(len(res),len(bad),time.time()-t0))
if pxd:
    ch={k:round(v*100,2) for k,v in pxd.items() if v>0.005}
    print('pixel diff vs baseline: %d cells changed >0.5%%'%len(ch),ch if len(ch)<20 else '')
    if STRICTPX and ch:sys.exit(1)
sys.exit(1 if bad else 0)
