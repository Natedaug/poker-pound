/* ---------- v54: the 3D town inside the game ---------- */
const TW3={on:0,fr:null,sc:null,ready:0,want:(()=>{try{return localStorage.getItem('pp_3d')!=='0'}catch(e){return true}})(),gl:null};
const TW3_SC={town:1,bay:1,sov:1,shack:1,shackin:1};
function tw3Gl(){if(TW3.gl!==null)return TW3.gl;try{const c=document.createElement('canvas');TW3.gl=!!(c.getContext('webgl')||c.getContext('experimental-webgl'))&&!/pp_nogl/.test(location.hash)}catch(e){TW3.gl=false}return TW3.gl}
function tw3Url(sc){const em=(ACC&&ACC.avatar)||'🙂';return 'lab3d/town.html?s='+sc+'&embed=1&season=auto&wx=auto&n=auto&em='+encodeURIComponent(em)}
function tw3Hide(){const n=$('twn');if(n)n.classList.remove('tw3on');TW3.on=0;if(TW3.fr){TW3.fr.style.display='none';try{TW3.fr.contentWindow.postMessage({t:'pause'},'*')}catch(e){}}}
function tw3Show(){if(!TW.open||!TW3.want||!TW3_SC[TW.sc]||!tw3Gl()){tw3Hide();return}
 const n=$('twn');if(!TW3.fr){const f=document.createElement('iframe');f.id='tw3';f.setAttribute('title','3D town');f.setAttribute('allow','autoplay');f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;z-index:1;background:#0c1914;opacity:0;transition:opacity .35s';n.insertBefore(f,$('twtop'));TW3.fr=f}
 const f=TW3.fr;f.style.display='block';n.classList.add('tw3on');TW3.on=1;
 if(TW3.sc!==TW.sc){TW3.sc=TW.sc;TW3.ready=0;f.style.opacity=0;f.src=tw3Url(TW.sc)}else{try{f.contentWindow.postMessage({t:'resume'},'*')}catch(e){}f.style.opacity=1}
 const h=$('twhint');if(h)h.textContent='Tap to walk · walk up to a door to go in'}
{const st=document.createElement('style');st.textContent='#twn.tw3on #twzoom{display:none!important}#twn.tw3on #twcv{visibility:hidden}#twhint{z-index:2}#tw3b{pointer-events:auto}';document.head.appendChild(st)}
addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
 if(d.t==='ready'){TW3.ready=1;if(TW3.fr)TW3.fr.style.opacity=1}
 else if(d.t==='npc'){window.tw3Talk&&tw3Talk(d.n)}
 else if(d.t==='goscene'&&TW3.fr){TW3.sc=d.sc;try{if(TW3_SC[d.sc]&&TW.sc!==d.sc)TW.sc=d.sc}catch(x){}TW3.ready=0;TW3.fr.style.opacity=0;TW3.fr.src=tw3Url(d.sc)}
 else if(d.t==='nogl'){TW3.want=false;tw3Hide();toast('3D is not available on this device, using 2D')}
 else if(d.t==='act'&&TW.open&&TW3.on){TW.near=null;twAct(d.id)}});
{const tf=twFrame;twFrame=function(ts){if(TW3.on){if(TW.open)TW.raf=requestAnimationFrame(twFrame);return}return tf(ts)}}
{const o=openTown;openTown=function(){o.apply(this,arguments);tw3Show()}}
{const h=hideTown;hideTown=function(){h.apply(this,arguments);if(TW3.fr&&TW3.on){try{TW3.fr.contentWindow.postMessage({t:'pause'},'*')}catch(e){}}tw3Hide()}}
{const o=twScene;twScene=function(){const r=o.apply(this,arguments);tw3Show();return r}}
$('twenter').onclick=function(){openTown()};
{const b=document.createElement('button');b.id='tw3b';b.textContent='🧊';b.title='Switch 3D / 2D';b.setAttribute('aria-label','Switch between 3D and 2D town');const top=$('twtop');const g=$('twgear');top.insertBefore(b,g);
 b.onclick=()=>{TW3.want=!TW3.want;try{localStorage.setItem('pp_3d',TW3.want?'1':'0')}catch(e){}if(TW3.want&&tw3Gl()){tw3Show()}else{tw3Hide();if(TW.open&&!TW.raf)TW.raf=requestAnimationFrame(twFrame)}toast(TW3.want?'3D town on':'2D town on')};}
/* menu and world map mapped onto the town */
const TW3_MENU={bshop:'shop',blb:'hall',learnb:'school',hdb:'hotd',ccplay:'lodge'};
function tw3Can(){return TW3.want&&tw3Gl()&&!MP}
function tw3Wait(f,ms){return new Promise(res=>{const t0=Date.now(),iv=setInterval(()=>{if(f()||Date.now()-t0>ms){clearInterval(iv);res(f())}},100)})}
async function tw3Visit(id){try{if(!TW.open)openTown();if(!TW.open)return;if(TW.sc!=='town')twScene('town');if(!TW3.on)return;await tw3Wait(()=>TW3.ready&&TW3.sc==='town',7000);if(!TW3.ready)return;
  const got=new Promise(r=>{TW3.arr=r;setTimeout(r,2600)});TW3.fr.contentWindow.postMessage({t:'goto',id},'*');await got;TW3.arr=null}catch(e){}}
Object.keys(TW3_MENU).forEach(bid=>{const b=$(bid);if(!b)return;b.addEventListener('click',e=>{if(TW3.via||TW.open||!tw3Can())return;e.stopImmediatePropagation();e.preventDefault();tw3Visit(TW3_MENU[bid]).then(()=>{TW3.via=1;try{b.click()}finally{TW3.via=0}})},true)});
addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;if(d.t==='arrived'&&TW3.arr)TW3.arr()});
{const o=twAct;twAct=async function(id){if(id==='worldmap')return twMap();return o.apply(this,arguments)}}
