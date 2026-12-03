"""pct124 (round 29, tableexit). Runs after pct123 and before the late split (pct112); every anchor must occur exactly once. Script-relative paths only.
 1. LEAVE: #tbback (top-left of every table, 44 px, one tap, no confirm); exitTable leaves at once (cash-out raced, never blocks); Escape / browser Back leave through the overlay manager (the table is its bottom layer); Settings 'Leave table' row = #leave without the confirm.
 2. SETTINGS: rows are MOVED into one grouped sheet (TABLE, TABLE HELPERS, SOUND, DISPLAY, HELP, ACCOUNT & DATA, ADVANCED); same ids, handlers and storage keys. Scrim tap, swipe-down on the header and X close it.
 3. HAND STRENGTH: own reserved row (.hs) under the hero info; default ON (engine opt()). Status and last action are pills (.pl chk/bet/fold/all/out).
 4. Limit games (stud, draw, ...) get a short dock (#app.limg) so the table is not followed by an empty band.
"""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
# ---- 1. header: leave button
sub('<div class="hl"><button id="tbtn">','<div class="hl"><button id="tbback" aria-label="Leave table" title="Leave table"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M9 1.5 3.5 7 9 12.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><i>Leave</i></button><button id="tbtn">')
# exitTable: immediate feedback, cash-out never blocks the exit for more than 1.5 s
sub("async function exitTable(){\n if(TW.fromTown){","async function exitTable(){\n if(window.__lv)return;window.__lv=1;setTimeout(()=>{window.__lv=0},4000);document.body.classList.add('pp-leaving');\n if(MP&&!MP.isHost){try{toHost({t:'leave'})}catch(e){}}\n const RR=p=>Promise.race([p,new Promise(r=>setTimeout(r,1500))]);\n if(TW.fromTown){")
sub("await rpc('award',{amount:MP.tour.buy,reason:'refund'})","await RR(rpc('award',{amount:MP.tour.buy,reason:'refund'}))")
sub("else await rpc('cash_out',{stack:me.chips})","else await RR(rpc('cash_out',{stack:me.chips}))")
sub(" if(MP&&!MP.isHost)toHost({t:'leave'});setTimeout(()=>location.reload(),150)}"," setTimeout(()=>location.reload(),150)}")
# Escape and the browser Back button leave the table (the table is the bottom layer of the overlay manager)
sub("const REG=[\n  ['au'","const REG=[\n  ['tbl','#table',e=>{try{return !!MP&&!(typeof TW!=='undefined'&&TW.open)}catch(x){return false}},()=>{try{exitTable()}catch(x){}}],\n  ['au'")
# settings: 'Leave table' (no confirm)
sub("$('leave').onclick=()=>{if(!exitArm){exitArm=1;$('leave').textContent='Tap again to exit';setTimeout(()=>{exitArm=0;if($('leave').textContent.startsWith('Tap'))$('leave').textContent='Exit table'},3000);return}\n exitTable()};","$('leave').onclick=()=>exitTable();")
sub("$('leave').textContent='Exit table';exitArm=0}}","$('leave').textContent='Leave table'}}")
# ---- 3. seats: hand-strength row + pills
sub("<div class=\"mst\"></div><div class=\"st\"></div>';","<div class=\"mst\"></div><div class=\"st\"></div><div class=\"hs\"></div>';")
sub("d._mst=d.children[2];d._st=d.children[3];","d._mst=d.children[2];d._st=d.children[3];d._hs=d.children[4];")
sub("function say(pos,t){sfx(t==='Fold'?'fold':t==='Check'?'check':'chip');const s=$('s'+pos);if(!s||!s._st)return;s._st.dataset.a=t;",
    "const cueKind=t=>t==='Fold'?'fold':t==='All-in'?'all':/^(Bet|Raise)/.test(t)?'bet':'chk';\nfunction say(pos,t){sfx(t==='Fold'?'fold':t==='Check'?'check':'chip');const s=$('s'+pos);if(!s||!s._st)return;s._st.dataset.a=t;s._st.dataset.k=cueKind(t);")
i=t.index(" let st=p.out?'Sitting out':p.fold?'Folded':p.all?'All-in':p.chk?'Check':'';");j=t.index("s._pv={g:G,bet:p.bet,fold:p.fold,chk:p.chk}}",i)+len("s._pv={g:G,bet:p.bet,fold:p.fold,chk:p.chk}}")
new=""" let st=p.out?'Sitting out':p.fold?'Folded':p.all?'All-in':p.chk?'Check':'',sk=p.out?'out':p.fold?'fold':p.all?'all':'chk';
 {const pv=s._pv;let t='';
  if(pv&&pv.g===G){
   if(p.fold&&!pv.fold)t='Fold';else if(p.chk&&!pv.chk)t='Check';
   else if(p.bet>pv.bet){const mo=Math.max.apply(null,[0].concat(P.filter((q,j)=>j!==i).map(q=>q.bet)));t=p.all?'All-in':p.bet<=mo?'Call':mo===0?'Bet '+p.bet:'Raise '+p.bet}
   if(t){say(pos,t);if(i===ME&&!SPEC)trackStyle(t);s._la={g:G,ph:phase,t}}}
  /* last action stays on the seat for the rest of the street, as a pill */
  if(!st&&s._la&&s._la.g===G&&s._la.ph===phase&&!p.fold&&!p.out){st=s._la.t;sk=cueKind(st)}}
 /* hand strength: own reserved row under the hero info (default ON; Settings > Hand strength) */
 let hs='';
 if(i===ME&&!SPEC&&!p.fold&&TDL.opt('str')&&p.hand&&p.hand.length){try{const g=G_();
  if(stud){if(p.hand.length>=3){if(s._hk!==key){s._hk=key;s._hv=studEval(p.hand)}const h=s._hv;hs=(g.rz?(h.rn||'')+' low':HN[cat(h.hi)])+(g.lo&&isFinite(h.lo)?' · Low '+lowName(h.lo):'')}}
  else if(board.length>=3||g.dr||(!g.om&&p.hand.length===2)){const hk=key+'|'+board.map(c=>c.r*4+c.s).join(',');if(s._hk!==hk){s._hk=hk;s._hv=hiLo(p.hand,board)}const h=s._hv;hs=HN[cat(h.hi)]+(g.lo&&isFinite(h.lo)?' · Low '+lowName(h.lo):'')}}catch(e){hs=''}}
 hs=hs.replace(/^an? /,'');
 const hh2=hs?'<span class="pl">'+hs+'</span>':'';if(s._hsv!==hh2){s._hsv=hh2;s._hs.innerHTML=hh2}
 const sh2=st?'<span class="pl '+sk+'">'+st+'</span>':'&nbsp;';if(s._stv!==sh2){s._stv=sh2;s._st.innerHTML=sh2}
 s._pv={g:G,bet:p.bet,fold:p.fold,chk:p.chk}}"""
t=t[:i]+new+t[j:]
sub("document.body.classList.toggle('ux-sheet',now.some(id=>id!=='phx'));","document.body.classList.toggle('ux-sheet',now.some(id=>id!=='phx'&&id!=='tbl'));")
sub("(G_().st&&phase===0&&!RC?'Complete to ':","(G_().st&&phase===0&&!RC?'Complete ':")
# ---- 4. limit games: short dock
sub("const tc=(N>=5?'dn ':'')","{const ap=$('app');const lg=!!g.lim;if(ap&&ap._lg!==lg){ap._lg=lg;ap.classList.toggle('limg',lg)}}\n const tc=(N>=5?'dn ':'')")
# ---- 2. settings sheet
ORG=r"""
/* r29: Settings = one grouped sheet. Rows are MOVED into groups (never rebuilt), so every id, handler and storage key keeps working; runs on each open. */
const SETG=[['tbl','TABLE'],['th','TABLE HELPERS',1],['snd','SOUND'],['dsp','DISPLAY'],['hlp','HELP'],['acc','ACCOUNT & DATA'],['adv','ADVANCED',1]];
const SETM={tbl:['tinfo','leave','sitb','gl3b','thstr','invite'],th:['thodds','thread','thtalk','thepic','thpips','hlp','tipt','tltg'],snd:['snd','hap'],dsp:['tstyle','fxb','lefty','bigt','suits','spd'],hlp:['rbtn','tutb','tourb','tipreset','ccset','cclvs'],acc:['pfstyle','pfaf','pfam','s98r1','s98pr','inst','instnote'],adv:['botaib','epicb','perfb','gest','lfb','pgb','ppsb','duob','labb','stint','hostbtns','addclone','roster','verline','selftestlink']};
const SETKV={gl3b:1,lfb:1,pgb:1,ppsb:1,duob:1,fxb:1},SETACT={addclone:1,leave:1,invite:1,labb:1,tourb:1,tutb:1,tipreset:1,rbtn:1,inst:1},SETMP={leave:1,tinfo:1,sitb:1,invite:1,hostbtns:1,addclone:1,roster:1};
function setKV(b){if(b._g||!b._s)return;const t=(b.textContent||'').replace(/^[^A-Za-z0-9]+/,''),m=t.match(/^([^:]+):\s*(.+)$/);if(!m)return;let l=m[1].trim(),v=m[2].trim();if(b.id==='gl3b'){l='Table style';v=/^On/i.test(v)?'3D':'Flat'}else if(b.id==='ppsb')l='Pip & Pop chat level';b._g=1;b._s.textContent=l;b.textContent=v;b.classList.toggle('on',v==='On'||v==='3D');b._g=0}
function setNode(id){const e=$(id);if(!e)return null;const r=e.closest('.srow');if(r){if(id==='suits')r.classList.add('wrap');return r}
 if(SETKV[id]){if(!e._r){const r2=document.createElement('div');r2.className='srow';const s=document.createElement('span');r2.append(s);e.before(r2);r2.append(e);e.classList.add('tg');e._r=r2;e._s=s;setKV(e);new MutationObserver(()=>setKV(e)).observe(e,{childList:true,characterData:true,subtree:true})}return e._r}
 if(SETACT[id]&&e.tagName==='BUTTON'){if(!e._a){e._a=1;e.classList.add('srow','sact');if(id==='leave')e.classList.add('danger');else e.textContent=e.textContent.replace(/^[^A-Za-z0-9]+/,'')}return e}
 if(id==='verline'||id==='selftestlink'){e.removeAttribute('style');if(id==='selftestlink')e.classList.add('srow','sact');return e}
 return e}
function orgSet(){const P=$('tpanel');if(!P)return;let B=$('tpbody');
 if(!B){B=document.createElement('div');B.id='tpbody';SETG.forEach(g=>{const s=document.createElement('section');s.className='sg'+(g[2]?' fold':'');s.id='sg_'+g[0];const h=document.createElement(g[2]?'button':'div');h.className='sgh';h.textContent=g[1];
   if(g[2]){h.type='button';h.setAttribute('aria-expanded','false');h.onclick=()=>{const o=s.classList.toggle('open');h.setAttribute('aria-expanded',o?'true':'false')}}
   const b=document.createElement('div');b.className='sgb';s.append(h,b);B.append(s)});P.append(B)}
 P.classList.toggle('nomp',!MP);const done=new Set();
 for(const g of SETG){const gb=$('sg_'+g[0]).lastChild;let k=0;
  for(const id of SETM[g[0]]){const n=setNode(id);if(!n||done.has(n))continue;done.add(n);if(SETMP[id])n.classList.add('mponly');if(id==='tltg')n.style.display=/On/.test(n.textContent)?'none':'';
   if(gb.children[k]!==n)gb.insertBefore(n,gb.children[k]||null);k++}}
 const adv=$('sg_adv').lastChild;[...P.children].forEach(c=>{if(c.classList.contains('ph')||c===B||c.classList.contains('sh')||c.id==='tsec'||c.id==='s98row'||done.has(c))return;adv.append(c)});
 SETG.forEach(g=>{const s=$('sg_'+g[0]);s.hidden=![...s.lastChild.children].some(c=>c.style.display!=='none'&&!(!MP&&c.classList.contains('mponly')))})}
{const _d=drawSettings;drawSettings=function(){_d.apply(this,arguments);try{orgSet()}catch(e){}}}
$('tbback').onclick=()=>exitTable();
/* scrim tap and swipe-down on the header close the sheet (X and Escape already do) */
addEventListener('click',e=>{const p=$('tpanel');if(!p||p.style.display!=='flex'||p.contains(e.target)||e.target.closest('#tbtn,#mset,#tbback'))return;e.preventDefault();e.stopPropagation();$('tclose').click()},true);
{const h=$('tpanel').querySelector('.ph');let y0=null;h.addEventListener('pointerdown',e=>{if(e.target.closest('#tclose'))return;y0=e.clientY;try{h.setPointerCapture(e.pointerId)}catch(x){}});h.addEventListener('pointermove',e=>{if(y0!==null&&e.clientY-y0>48){y0=null;$('tclose').click()}});['pointerup','pointercancel'].forEach(n=>h.addEventListener(n,()=>{y0=null}))}
"""
sub("[$('tbtn'),$('mset')].forEach(g=>{g.classList.add('gear');",ORG+"[$('tbtn'),$('mset')].forEach(g=>{g.classList.add('gear');")
open(F,'w',encoding='utf-8').write(t)
print('pct124 ok')
