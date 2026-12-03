/* ===== v32: bottom tab bar on the main menu (Play · Town · Weekly · Collection · Profile) ===== */
{const mb=document.querySelector('#menu .mbox'),menu=$('menu');
 /* Play holds the whole story: campaign, journey, arcade, daily puzzle, tables. Town holds the walkable world. */
 const MAP={logo:'all',acct:'all',namerow:'all',wmapbtn:'town',townlist:'town',wkrow:'weekly'};
 const tabOf=e=>{if(e.id==='tabbar')return 'all';if(MAP[e.id])return MAP[e.id];if(e.classList.contains('logo'))return 'all';if(e.classList.contains('townrow'))return 'town';if(e.classList.contains('extras'))return 'weekly';return 'play'};
 let cur='play';try{cur=sessionStorage.getItem('pp_tab')||'play'}catch(e){}if(['play','town','weekly'].indexOf(cur)<0)cur='play';
 /* order on Play: Play now, Campaign, Journey (story), Arcade, then the rest */
 const hero=$('hero');if(hero){let a=hero;['campcard','worldcard','arcrow'].forEach(id=>{const e=$(id);if(e){a.after(e);a=e}})}
 /* community shortcut for the Weekly tab */
 const ex=mb.querySelector('.extras');
 if(ex&&!$('bfeed')){const f=document.createElement('button');f.id='bfeed';f.textContent='📰 Community feed';ex.append(f);f.onclick=()=>{$('blb').click();setTimeout(()=>{lbTab='feed';drawLb()},60)}}
 const sh=$('bshop');if(sh)sh.style.display='none';
 /* the Town tab: towns you can travel to */
 const tl=document.createElement('div');tl.id='townlist';tl.className='twl';const wm=$('wmapbtn');(wm||$('arcrow')||mb.lastChild).before(tl);
 function drawTowns(){tl.innerHTML='';const h=document.createElement('div');h.className='sec';h.textContent='TOWNS';tl.append(h);
  TOWNS.forEach(T=>{const ok=T.ok(),d=document.createElement('div');d.className='twl-r'+(ok?'':' lk');d.innerHTML='<span class="e">'+T.e+'</span><div><b>'+esc(T.n)+'</b><small>'+esc(ok?T.tag:T.need())+'</small></div>';
   if(ok&&T.fast){const b=document.createElement('button');b.textContent='Go';b.onclick=()=>{openTown();$('twpanel').style.display='none';if(T.fast!=='town')twFade(()=>twScene(T.fast))};d.append(b)}else if(!ok){const k=document.createElement('span');k.textContent='🔒';d.append(k)}
   tl.append(d)})}
 /* the bar lives on the page (not inside the menu) so panels never cover it */
 const bar=document.createElement('nav');bar.id='tabbar';bar.setAttribute('aria-label','Main menu');
 const T=[['play','♠','Play'],['town','🏘','Town'],['weekly','🏁','Weekly'],['coll','🎨','Collection'],['prof','👤','Profile']];
 T.forEach(t=>{const b=document.createElement('button');b.dataset.t=t[0];b.innerHTML='<span>'+t[1]+'</span>'+t[2];b.onclick=()=>pick(t[0]);bar.append(b)});document.body.append(bar);
 const vis=id=>{const e=$(id);return !!e&&getComputedStyle(e).display!=='none'};
 const PANELS=['shoppanel','progpanel','lbpanel','hotdpanel','gpick'];
 function closePanels(){PANELS.forEach(id=>{const e=$(id);if(e&&getComputedStyle(e).display!=='none')e.style.display='none'});try{if($('cmsheet')&&vis('cmsheet'))cmClose()}catch(e){}}
 function apply(){if(window.__notabs){[...mb.children].forEach(e=>e.classList.remove('tbh'));sync();return}
  [...mb.children].forEach(e=>{const t=tabOf(e);e.classList.toggle('tbh',t!=='all'&&t!==cur)});sync()}
 function sync(){const on=vis('menu')&&!vis('welcome')&&!(typeof MP!=='undefined'&&MP)&&!window.__notabs;bar.style.display=on?'flex':'none';document.body.classList.toggle('tbon',on);
  const act=vis('shoppanel')?'coll':vis('progpanel')?'prof':vis('lbpanel')?'weekly':(typeof TW!=='undefined'&&TW.open)?'town':cur;[...bar.children].forEach(b=>b.classList.toggle('on',b.dataset.t===act))}
 function pick(t){closePanels();
  const inT=typeof TW!=='undefined'&&TW.open;
  if(t==='town'){cur='town';try{sessionStorage.setItem('pp_tab','town')}catch(e){}drawTowns();apply();if(!inT)openTown();const tp=$('twpanel');if(tp)tp.style.display='none';sync();return}
  if(inT&&t!=='coll'&&t!=='prof')hideTown();
  if(inT&&(t==='coll'||t==='prof'))hideTown();
  if(t==='coll'){drawShop();$('shoppanel').style.display='flex';sync();return}
  if(t==='prof'){const b=$('btro');if(b)b.click();sync();return}
  cur=t;try{sessionStorage.setItem('pp_tab',t)}catch(e){}if(t==='town')drawTowns();apply();mb.scrollTop=0}
 drawTowns();apply();
 new MutationObserver(()=>apply()).observe(mb,{childList:true});
 const mo=new MutationObserver(sync);['menu','welcome','shoppanel','progpanel','lbpanel'].forEach(id=>{const e=$(id);if(e)mo.observe(e,{attributes:true,attributeFilter:['style','class']})});
 setInterval(sync,1500);
 window.menuTab=pick;
 const st=document.createElement('style');st.textContent=`
.tbh{display:none!important}
#tabbar{position:fixed;left:0;right:0;bottom:0;z-index:20;display:none;background:color-mix(in srgb,var(--bg) 92%,#fff);border-top:1px solid #ffffff1c;padding:6px 6px calc(8px + env(safe-area-inset-bottom,0px))}
#tabbar button{flex:1;background:none;color:var(--cream);opacity:.7;font-size:11px;font-weight:700;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:52px;border-radius:12px}
#tabbar button span{font-size:21px;line-height:1}
#tabbar button.on{opacity:1;color:var(--gold)}#tabbar button[data-t=town]{color:#ff3d8b;opacity:.85}#tabbar button[data-t=town].on{opacity:1;color:#ff3d8b;background:#e8135f22}

body.tbon :is(#hpanel,#progpanel,#shoppanel,#lbpanel,#hotdpanel,#cmsheet,#gpick){bottom:calc(66px + env(safe-area-inset-bottom,0px))}
#menu{align-items:flex-start}#menu .mbox{padding-bottom:84px}
#menu #bfeed{width:100%}
#menu .extras{display:flex;flex-direction:column;gap:8px}
.twl{display:flex;flex-direction:column;gap:8px;text-align:left}
.twl-r{display:flex;gap:10px;align-items:center;background:#ffffff0a;border:1px solid #ffffff1c;border-radius:14px;padding:10px 12px}.twl-r.lk{opacity:.6}
.twl-r .e{font-size:26px;width:34px;text-align:center}.twl-r div{flex:1;min-width:0}.twl-r b{font-size:14px;display:block}.twl-r small{opacity:.8;font-size:12px;line-height:1.35;display:block}.twl-r button{padding:10px 16px;min-height:40px;background:var(--gold);color:#111}
`;document.head.append(st)}
/* the Poker Town card keeps its own colour call-out, while we try Town play out */
{const st=document.createElement('style');st.textContent=`#menu .trow.townrow{border:2px solid #e8135f!important;background:#2a0716!important;border-radius:12px!important;animation:twglow 2.8s ease-in-out infinite!important}#menu .townrow button{background:#e8135f!important;color:#fff!important}#menu .townrow b{color:#fff!important}#menu .newtag{background:#e8135f;color:#fff}@media(prefers-reduced-motion:reduce){#menu .trow.townrow{animation:none!important}}`;document.head.append(st)}
