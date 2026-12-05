"""pct128 (round 34, townlazy). Runs after pct126, before the late split.
 1. The Town code (the whole world set) is not loaded until the player asks for it (Town tab, Go on a town, 'Load' on the menu stub).
    The menu keeps its Town list through lean stand-ins (TOWNS/GATES/zLegit, same wording and unlock rules as the real ones).
 2. Loading Town shows Pip & Pop: a comedy bit plus a useful tip, rotating, only if the load takes longer than a blink.
 3. Pip & Pop no longer jump out over the menu by themselves (help button, tables and Town keep their cameos).
 4. A small menu stub for what lives in the world set (Story, Next up, Arcade): one tap loads it."""
import os
R=os.path.dirname(os.path.abspath(__file__));F=os.path.join(R,'pkg','index.html')
t=open(F,encoding='utf-8').read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,('anchor count',t.count(a),a[:110])
    t=t.replace(a,b)
# --- 1. Go on a town: load first, remember the scene
sub("b.onclick=()=>{openTown();$('twpanel').style.display='none';if(T.fast!=='town')twFade(()=>twScene(T.fast))}",
    "b.onclick=()=>{if(window.PPL&&!PPL.all){ppTownDoor(T.fast);return}openTown();const tp=$('twpanel');if(tp)tp.style.display='none';if(T.fast!=='town')twFade(()=>twScene(T.fast))}")
# --- lean stand-ins for the menu's Town list
LEAN=r"""TOWNS:(()=>{const S=k=>k==='town'||(k==='bay'&&!!(PROG.bay&&PROG.bay.visited))||(k==='sov'&&!!(PROG.sov&&PROG.sov.visited))||!!(PROG.tq&&PROG.tq.a&&PROG.tq.a.v&&PROG.tq.a.v['v_'+k]);return[
  {id:'town',n:'Poker Town',e:'\u{1F3D8}️',need:()=>'Open from the start',ok:()=>true,tag:'Where everyone starts',fast:'town'},
  {id:'bay',n:'Neon Bay',e:'\u{1F303}',need:()=>'Walk the Old Pine Road south of town',ok:()=>S('bay'),tag:'A step up: high rollers',fast:'bay'},
  {id:'port',n:'Port Meridian',e:'⚓',need:()=>'Clear The Casino Circuit (stage 14), then the Coast Highway from Neon Bay',ok:()=>S('port'),tag:'World Tour: harbour town',fast:'port'},
  {id:'fair',n:'Carnival Row',e:'\u{1F3AA}',need:()=>'Clear The World Tour (stage 21), then Lantern Lane from Port Meridian',ok:()=>S('fair'),tag:'Mixed Games: the fairground',fast:'fair'},
  {id:'shack',n:'The Shack',e:'\u{1F3DA}️',need:()=>'Clear The Mixed Games (stage 28), then take the Bayou Trail from Carnival Row',ok:()=>S('shack'),tag:'Secret: the best players anywhere (world mode only)',fast:'shack'},
  {id:'sov',n:'Sovereign City',e:'\u{1F451}',need:()=>'Clear The Mixed Games (stage 28) and make the Carnival Row decision, then the Gilded Highway from Carnival Row',ok:()=>S('sov'),tag:'Stud & H.O.R.S.E.: the top of the ladder',fast:'sov'},
  {id:'home',n:'Your Home',e:'\u{1F3E1}',need:()=>'A plot on Old Pine Road, halfway to the Bay',ok:()=>!!(PROG.home&&PROG.home.s>0),tag:'Build it up as you rise',fast:null}]})(),
  GATES:{bay:{camp:7},port:{camp:14},fair:{camp:21},sov:{camp:28,story:5},shack:{camp:28}},zLegit:d=>{const g=window.GATES&&GATES[d];return g?(PROG.camp||0)>=g.camp&&(!g.story||((PROG.story&&PROG.story.ch)||1)>=g.story):true},
  """
sub("Object.assign(window,{TW:{open:0,","Object.assign(window,{"+LEAN+"TW:{open:0,")
# stand-in twScene/openTown pass the scene to the door
sub("twFade:f=>{try{f&&f()}catch(e){}},openTown:door,twScene:door,","twFade:f=>{try{f&&f()}catch(e){}},openTown:()=>door(),twScene:n=>door(n),")
sub("const door=()=>{try{window.ppTownDoor&&ppTownDoor()}catch(e){}}","const door=n=>{try{window.ppTownDoor&&ppTownDoor(typeof n==='string'?n:null)}catch(e){}}")
# --- 2. the door + loader
old=("window.ppTownDoor=()=>{PPL.goTown=1;setMode('full',1);try{toast('Poker + Town and story is on. Switch back any time in Settings.')}catch(x){}"
     "if(PPL.all){PPL.goTown=0;try{menuTab('town')}catch(x){}}};")
new=r"""const PW_BITS=[[['PIP','Loading Town! Tiny people with big opinions.'],['POP','Big, wrong opinions. Mostly about bluffing.']],
 [['PIP','The pigeons are unionising as we speak.'],['POP','They want better crumbs. It is a whole thing.']],
 [['PIP','Fun fact: Wildman has never folded a hand.'],['POP','Fun fact: Wildman has never won one either.']],
 [['PIP','Swept the casino floor. Found a chip!'],['POP','You dropped it. Last Tuesday. Give it back.']],
 [['PIP','Pop, did you pack the town?'],['POP','I packed the town. You packed snacks.']],
 [['PIP','Is the loading bar even real?'],['POP','It is emotional support. Keep walking.']]],
 PW_TIPS=['Tip: pocket pair? Raise before the flop instead of limping in.','Tip: acting last is a superpower. Play more hands in late position.','Tip: clear campaign stage 7 and the road to Neon Bay opens.','Tip: tap my little help button any time for help with where you are.','Tip: fold more than you think. Most winners do.','Tip: pot odds: pay 1 to win 4 and you only need to win 1 time in 5.','Tip: Town perks like the diner and the lounge are daily. Pop by each day.','Tip: Settings has a Table style switch for Flat or 3D.'];
function ppLoadUI(){const o=document.createElement('div');o.id='pplw';o.setAttribute('role','status');o.setAttribute('aria-live','polite');
 const bud='<svg class="pwb pw1" viewBox="0 0 64 74" aria-hidden="true"><ellipse cx="25" cy="68" rx="7" ry="3.4" fill="#3a2a1c"/><ellipse cx="39" cy="68" rx="7" ry="3.4" fill="#3a2a1c"/><circle cx="32" cy="38" r="27" fill="#d92b2b"/><circle cx="32" cy="38" r="27" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="9 9.4"/><circle cx="32" cy="38" r="18" fill="#fff4dd"/><circle cx="26" cy="35" r="3" fill="#2a1a10"/><circle cx="38" cy="35" r="3" fill="#2a1a10"/><path d="M25 44q7 6 14 0" fill="none" stroke="#2a1a10" stroke-width="2.4" stroke-linecap="round"/></svg>'
 +'<svg class="pwb pw2" viewBox="0 0 64 74" aria-hidden="true"><ellipse cx="25" cy="68" rx="7" ry="3.4" fill="#3a2a1c"/><ellipse cx="39" cy="68" rx="7" ry="3.4" fill="#3a2a1c"/><rect x="11" y="16" width="42" height="50" rx="9" fill="#fff4dd" stroke="#2a1a10" stroke-width="2.5"/><path d="M8 20h48v-5q0-9-24-9T8 15z" fill="#3b2a52"/><rect x="8" y="17" width="48" height="5" rx="2.5" fill="#e3b23c"/><circle cx="25" cy="38" r="3" fill="#2a1a10"/><circle cx="39" cy="38" r="3" fill="#2a1a10"/><path d="M20 49q6-6 12-2 6-4 12 2-6 4-12 0-6 4-12 0z" fill="#2a1a10"/></svg>';
 o.innerHTML='<div class="pw-in"><div class="pw-b">'+bud+'</div><div class="pw-h">Loading Town…</div><div class="pw-l"></div><div class="pw-t"></div><div class="pw-bar"><i></i></div></div>';
 document.body.appendChild(o);let k=(Math.random()*PW_BITS.length)|0,j=(Math.random()*PW_TIPS.length)|0,shown=0,iv=0;
 const L=o.querySelector('.pw-l'),T=o.querySelector('.pw-t');
 const step=()=>{const b=PW_BITS[k++%PW_BITS.length];L.innerHTML=b.map(x=>'<p><b>'+x[0]+'</b> '+x[1]+'</p>').join('');T.textContent=PW_TIPS[j++%PW_TIPS.length];L.classList.remove('in');void L.offsetWidth;L.classList.add('in')};
 const tm=setTimeout(()=>{shown=Date.now();step();o.classList.add('on');iv=setInterval(step,3200)},350);
 return{done(f){clearTimeout(tm);const go=()=>{clearInterval(iv);o.classList.remove('on');setTimeout(()=>o.remove(),220);f&&f()};if(!shown){clearInterval(iv);o.remove();f&&f();return}const w=Math.max(0,1100-(Date.now()-shown));setTimeout(go,w)}}}
window.ppWorld=(then,fail)=>{if(!window.PPL||PPL.all){then&&then();return}if(PPL.wl)return;PPL.wl=1;try{if(poker())setMode('full',1)}catch(x){}
 const ui=ppLoadUI();PPL.world().then(()=>{PPL.wl=0;ui.done(()=>{if(PPL.all){try{typeof apply==='function'&&apply()}catch(x){}try{then&&then()}catch(x){console.error(x)}}else{PPL.goSc=null;try{toast("Couldn't load Town. Check your connection and try again.")}catch(x){}fail&&fail()}})})};
window.ppTownDoor=sc=>{if(typeof sc==='string')PPL.goSc=sc;if(PPL.wl)return;ppWorld(()=>{const g=PPL.goSc;PPL.goSc=null;if(g){try{openTown()}catch(x){}try{const tp=$('twpanel');if(tp)tp.style.display='none'}catch(x){}if(g!=='town')try{twFade(()=>twScene(g))}catch(x){}}else{try{menuTab('town')}catch(x){}}})};
"""
sub(old,new)
sub("if(!b||!poker())return;e.stopImmediatePropagation()","if(!b||!(window.PPL&&!PPL.all))return;e.stopImmediatePropagation()")
# --- 3. Pip & Pop stay off the menu by themselves
sub("if(!PHX.seen[c+'_n']&&(c==='table'||c==='world'||!first))","if(!PHX.seen[c+'_n']&&(c==='table'||c==='world'))")
sub("function duoPlay(ctx,force){try{if(typeof MP!=='undefined'&&MP&&!TDL.opt('pips'))return;","function duoPlay(ctx,force){try{if(typeof MP!=='undefined'&&MP&&!TDL.opt('pips'))return;if(!force&&ctx!=='bit'&&(()=>{const m=$('menu');return !!m&&getComputedStyle(m).display!=='none'&&!(typeof MP!=='undefined'&&MP)&&!(typeof TW!=='undefined'&&TW.open)})())return;")
sub("setTimeout(()=>{try{const m=$('menu');if(m&&getComputedStyle(m).display!=='none'&&!TW.open&&!GT.on&&!MP)ppsGuide('menu')}catch(e){}},3500)}","}")
sub("drawShop=function(){const r=_d.apply(this,arguments);try{setTimeout(()=>ppsGuide('coll'),1200)}catch(e){}return r};","drawShop=function(){return _d.apply(this,arguments)};")
sub("let open=!PPLEAN()&&cp<T;","let open=cp<T;")
# --- 4. menu stub for the world-set cards
sub("window.ppWorld=(then,fail)","""/* shared UI builders (STYLE_GUIDE.md section 9): one element builder and one sheet, instead of a local el()/mk() in every block */
window.ppEl=(t,c,o,...k)=>{const e=document.createElement(t);if(c)e.className=c;if(o)for(const x in o){const v=o[x];if(x==='text')e.textContent=v;else if(x==='on')for(const n in v)e.addEventListener(n,v[n]);else if(x==='data')Object.assign(e.dataset,v);else if(x in e)e[x]=v;else e.setAttribute(x,v)}e.append(...k.flat().filter(v=>v!=null&&v!==false));return e};
window.ppSheet=(o)=>{const x=o||{},close=()=>{sc.classList.remove('on');setTimeout(()=>sc.remove(),230);document.removeEventListener('keydown',kd);x.onclose&&x.onclose()},kd=e=>{if(e.key==='Escape')close()},
 sh=ppEl('div','pp-sheet',{role:'dialog','aria-modal':'true','aria-label':x.title||''},ppEl('div','pp-sheet__hd',0,ppEl('h2','pp-h2',{text:x.title||''}),ppEl('button','pp-iconbtn',{type:'button','aria-label':'Close',text:'\\u2715',on:{click:close}})),x.body,
 x.actions&&ppEl('div','pp-sheet__ft',0,x.actions.map(a=>ppEl('button','pp-btn '+(a.cls||''),{type:'button',text:a.t,on:{click:()=>{a.fn&&a.fn();a.keep||close()}}})))),
 sc=ppEl('div','pp-scrim'+(x.center?' pp-scrim--center':''),{on:{click:e=>{e.target===sc&&close()}}},sh);document.body.append(sc);document.addEventListener('keydown',kd);requestAnimationFrame(()=>sc.classList.add('on'));return{el:sh,close}};
window.ppLeanRef=d=>{d=d||document.getElementById('leanmore');if(!d||!d._mk)return;let g=null;try{g=window.ppGoal&&ppGoal()}catch(x){}const o=d.querySelector('.lr.gl'),n=g?d._mk(g.ic,g.label,g.sub,()=>{try{g.fn()}catch(x){}}):null;if(n)n.classList.add('gl');if(o&&n)o.replaceWith(n);else if(o&&!n)o.remove();else if(n)d.querySelector('.nh').after(n)};
window.ppLeanStub=()=>{if(!(window.PPL&&!PPL.all)||document.getElementById('leanmore'))return;const c=document.getElementById('campcard');if(!c)return;const d=document.createElement('div');d.id='leanmore';d.className='leanstub';
 const mkrow=(ic,t,sb,fn)=>ppEl('button','lr',{type:'button',onclick:fn},ppEl('span',0,{text:ic}),ppEl('div',0,0,ppEl('b',0,{text:t}),ppEl('small',0,{text:sb})));
 const h=document.createElement('div');h.className='nh';h.textContent='Next up';d.append(h);
 d._mk=mkrow;ppLeanRef(d);
 d.append(mkrow('\\u{1F4D6}','Story, Arcade and daily puzzle','Tap to open. They load on demand to keep the menu quick.',()=>{ppWorld(()=>{try{const n=document.getElementById('nextup')||document.getElementById('mgames');n&&n.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}})}));
 c.after(d)};
PPL.pready(()=>{ppLeanStub();setTimeout(ppLeanStub,600);try{const _ds=drawStakes;drawStakes=function(){const r=_ds.apply(this,arguments);try{ppLeanRef()}catch(x){}return r}}catch(x){}});
window.ppWorld=(then,fail)""")
sub("#pplw{position:fixed;left:50%;top:42%;transform:translateX(-50%);z-index:99996;background:#1c1230f2;color:#f6e6b8;border:1px solid #e3b23c;border-radius:16px;padding:14px 22px;font-weight:800;font-size:15px;box-shadow:0 10px 30px #000a}",
 "#pplw{position:fixed;inset:0;z-index:99996;display:flex;align-items:center;justify-content:center;background:#07120ef0;opacity:0;pointer-events:none;transition:opacity .2s}#pplw.on{opacity:1;pointer-events:auto}#pplw .pw-in{width:min(86vw,360px);text-align:center;color:#f6e6b8}#pplw .pw-b{display:flex;justify-content:center;gap:10px;margin-bottom:6px}#pplw .pw-b .pwb{width:64px;height:74px;animation:pwhop 1.1s ease-in-out infinite}#pplw .pw-b .pw2{animation-delay:.25s}@keyframes pwhop{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}#pplw .pw-h{font-weight:900;font-size:18px;margin:4px 0 10px}#pplw .pw-l{min-height:74px;font-size:14.5px;line-height:1.4;opacity:0}#pplw .pw-l.in{opacity:1;transition:opacity .35s}#pplw .pw-l p{margin:0 0 6px}#pplw .pw-l b{color:#f4b942;font-size:11px;letter-spacing:.08em;margin-right:4px}#pplw .pw-t{margin:8px 0 14px;font-size:13px;color:#cfe9d8;min-height:34px}#pplw .pw-bar{height:5px;border-radius:5px;background:#ffffff1f;overflow:hidden}#pplw .pw-bar i{display:block;height:100%;width:40%;background:#e8135f;border-radius:5px;animation:pwbar 1.3s ease-in-out infinite}@keyframes pwbar{0%{margin-left:-40%}100%{margin-left:100%}}.leanstub{margin:10px 0;padding:12px 14px;border:1px solid #ffffff22;border-radius:14px;background:#ffffff0d}.leanstub .nh{font-weight:900;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#f4b942;margin:0 0 6px}.leanstub .lr{display:flex;align-items:center;gap:12px;width:100%;text-align:left;min-height:52px;padding:8px 10px;margin:0 0 6px;border:1px solid #ffffff1c;border-radius:12px;background:#ffffff0f;color:inherit;font:inherit}.leanstub .lr:last-child{margin-bottom:0}.leanstub .lr>span{font-size:22px}.leanstub .lr b{display:block;font-size:14.5px}.leanstub .lr small{display:block;opacity:.75;font-size:12px;margin-top:1px}html:not(.pp-lean) .leanstub{display:none!important}html body:not(.ps-poker) #menu .mbox>#leanmore{order:8}@media(min-width:900px){html body:not(.ps-poker) #menu .mbox>#leanmore{order:4;grid-column:1/-1;grid-row:auto}}")
open(F,'w',encoding='utf-8').write(t)
print('pct128 ok')
