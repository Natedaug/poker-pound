"""t121_spread: layout checks for the spread (r13) towns. For every scene: no page errors, spawn unblocked, every poi door and every chip reachable from the spawn,
and corridor widths from a grid scan of blocked(): a clearance field (distance to the nearest blocked cell) on a 0.5 grid, then a widest-path search (maximise the narrowest
point) from the spawn to each door/chip. The bottleneck is the narrowest corridor you MUST pass; cells within 3 units of the spawn or the target are ignored (doors sit against walls).
Usage: python3 t121_spread.py [base_url] [spread=1|0] ; soft threshold MIN_W (units) for the bottleneck, hard failures for errors/unreachable/blocked spawn."""
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8321'
SP = sys.argv[2] if len(sys.argv) > 2 else '1'
MIN_W = 3.5
JS = r"""(()=>{
 const T=__T3,D=T.D,bl=T.blocked,W=D.w,H=D.h,C=.5,GW=Math.ceil(W/C),GH=Math.ceil(H/C),N=GW*GH;
 const B=new Uint8Array(N);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)B[j*GW+i]=bl((i+.5)*C,(j+.5)*C)?1:0;
 // chamfer distance transform (cells) -> units
 const d=new Float32Array(N).fill(1e9);for(let k=0;k<N;k++)if(B[k])d[k]=0;
 const idx=(i,j)=>j*GW+i;
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let v=d[idx(i,j)];if(i>0)v=Math.min(v,d[idx(i-1,j)]+1);if(j>0)v=Math.min(v,d[idx(i,j-1)]+1);if(i>0&&j>0)v=Math.min(v,d[idx(i-1,j-1)]+1.414);if(i<GW-1&&j>0)v=Math.min(v,d[idx(i+1,j-1)]+1.414);d[idx(i,j)]=v}
 for(let j=GH-1;j>=0;j--)for(let i=GW-1;i>=0;i--){let v=d[idx(i,j)];if(i<GW-1)v=Math.min(v,d[idx(i+1,j)]+1);if(j<GH-1)v=Math.min(v,d[idx(i,j+1)]+1);if(i<GW-1&&j<GH-1)v=Math.min(v,d[idx(i+1,j+1)]+1.414);if(i>0&&j<GH-1)v=Math.min(v,d[idx(i-1,j+1)]+1.414);d[idx(i,j)]=v}
 const clr=(k)=>d[k]*C;                                   // clearance radius (units) of a cell centre (distance to the nearest blocked cell centre)
 const cell=(x,z)=>idx(Math.max(0,Math.min(GW-1,Math.floor(x/C))),Math.max(0,Math.min(GH-1,Math.floor(z/C))));
 const free=(k)=>!B[k];
 const nearestFree=(x,z)=>{let k=cell(x,z);if(free(k))return k;for(let r=1;r<14;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const i=Math.floor(x/C)+a,j=Math.floor(z/C)+b;if(i<0||j<0||i>=GW||j>=GH)continue;const kk=idx(i,j);if(free(kk))return kk}return -1};
 const s0=nearestFree(T.P.x,T.P.z);
 const sx=(s0%GW+.5)*C,sz=(Math.floor(s0/GW)+.5)*C;
 // widest path from spawn: best[k] = max over paths of min clearance (ignoring cells within 3 of spawn); targets handled by clamping within 3 of the target afterwards
 const best=new Float32Array(N).fill(-1),from=new Int32Array(N).fill(-1),heap=[];
 const push=(v,k)=>{heap.push([v,k]);let i=heap.length-1;while(i>0){const q=(i-1)>>1;if(heap[q][0]>=heap[i][0])break;[heap[q],heap[i]]=[heap[i],heap[q]];i=q}};
 const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let m=i;const a=2*i+1,b=a+1;if(a<heap.length&&heap[a][0]>heap[m][0])m=a;if(b<heap.length&&heap[b][0]>heap[m][0])m=b;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
 const eff=(k)=>{const x=(k%GW+.5)*C,z=(Math.floor(k/GW)+.5)*C;if(Math.hypot(x-sx,z-sz)<3)return 9;if(x<2.5||z<2.5||x>W-2.5||z>H-2.5)return 9;return clr(k)};   // the outer 2.5 units are the map edge, not a corridor
 best[s0]=9;push(9,s0);
 while(heap.length){const [v,k]=pop();if(v<best[k])continue;const i=k%GW,j=(k/GW)|0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;const nk=idx(ni,nj);if(!free(nk))continue;if(a&&b&&(B[idx(i+a,j)]||B[idx(i,j+b)]))continue;
   const nv=Math.min(v,eff(nk));if(nv>best[nk]){best[nk]=nv;from[nk]=k;push(nv,nk)}}}
 // bottleneck for a target: min over the path of eff, but ignore cells within 3 units of the target
 const tgt=(x,z,name)=>{const k=nearestFree(x,z);if(k<0||best[k]<0)return {name,reach:false};
   let m=9,at=null,c=k;const tx=(k%GW+.5)*C,tz=(Math.floor(k/GW)+.5)*C;
   while(c>=0){const x2=(c%GW+.5)*C,z2=(Math.floor(c/GW)+.5)*C;if(Math.hypot(x2-tx,z2-tz)>=3){const e=eff(c);if(e<m){m=e;at=[+x2.toFixed(1),+z2.toFixed(1)]}}c=from[c]}
   return {name,reach:true,w:+(m*2).toFixed(2),at}};
 const out=[];
 D.poi.filter(q=>!q.sp&&!q.local&&q.w>1).forEach(q=>out.push(tgt(q.dx!=null?q.dx:q.x+q.w/2,q.dy!=null?q.dy:q.y+q.h+.6,q.id)));
 D.poi.filter(q=>q.sp||q.local).forEach(q=>out.push(tgt(q.x+q.w/2,q.y+q.h+.5,'*'+q.id)));
 (T.quest.chips||[]).forEach((c,i)=>{if(c.x!=null)out.push(tgt(c.x,c.z,'chip'+i))});
 if(T.statue&&T.statue.x!=null)out.push(tgt(T.statue.x,T.statue.z+2,'statue'));
 // overall: share of free cells with clearance >= 1.75 (diameter 3.5)
 let nf=0,nw=0;for(let k=0;k<N;k++)if(free(k)&&best[k]>=0){nf++;if(clr(k)>=1.75)nw++}
 // corridor-width histogram of the cells that lie on a widest-path tree edge (what you actually ride): fraction of tree cells under 3.5
 return {w:W,h:H,spawnBlocked:bl(T.P.x,T.P.z),targets:out,wideShare:+(nw/Math.max(1,nf)).toFixed(2),landmarks:(D.landmarks||[]).length};
})()"""
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for sc in ['town', 'bay', 'port', 'fair', 'sov', 'shack']:
        pg = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True).new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.goto(f'{BASE}/lab3d/town3.html?s={sc}&n=0&embed=1&q=0&spread={SP}')
        pg.wait_for_timeout(7000)
        r = pg.evaluate(JS)
        un = [t['name'] for t in r['targets'] if not t['reach']]
        ws = sorted([t for t in r['targets'] if t['reach']], key=lambda t: t['w'])
        low = [t for t in ws if t['w'] < MIN_W]
        print(f"{sc}: {r['w']}x{r['h']} spawnBlocked={r['spawnBlocked']} targets={len(r['targets'])} unreachable={un} errors={errs[:2]} wideShare={r['wideShare']} landmarks={r['landmarks']}")
        print(f"   narrowest required corridor: {ws[0]['w'] if ws else None} at {ws[0]['at'] if ws else None} ({ws[0]['name'] if ws else ''}); under {MIN_W}: {[(t['name'], t['w']) for t in low][:6]}")
        if r['spawnBlocked'] or un or errs:
            bad += 1
        pg.close()
    b.close()
print('FAIL' if bad else 'OK (hard checks); corridor widths are soft warnings')
sys.exit(1 if bad else 0)
