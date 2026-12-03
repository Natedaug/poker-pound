/* ===== v33: the main story, playable from the menu (no need to open Poker Town) ===== */
{const st=document.createElement('style');st.textContent=`
#storycard{background:#ffffff0a;border:1px solid #ffffff1c;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:7px;text-align:left}
#storycard .sh{font-size:11px;letter-spacing:.08em;opacity:.75;text-transform:uppercase}
#storycard h3{margin:0;font-size:17px;font-family:var(--disp,Poppins),Poppins,system-ui,sans-serif}
#storycard p{margin:0;font-size:13.5px;line-height:1.45;opacity:.92}
#storycard .ob{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;min-height:34px}
#storycard .ob span{flex:1;min-width:0}#storycard .ob small{opacity:.75;font-weight:500}
#storycard .ob button{padding:8px 14px;min-height:36px;font-size:13px;background:var(--gold);color:#111}
#storycard .hint{font-size:12.5px;opacity:.75;line-height:1.4}
#storycard .go{padding:12px;font-size:15px;background:var(--gold);color:#111;min-height:46px}
body.tbon #twpanel{bottom:calc(66px + env(safe-area-inset-bottom,0px))}
`;document.head.append(st)}
try{const tp=$('twpanel');if(tp&&tp.parentNode!==document.body)document.body.append(tp)}catch(e){}
const stDay=()=>new Date().toISOString().slice(0,10);
function menuChat(name){const S=PROG.story;if(S){S.chat=S.chat||{};const first=S.chat[name]!==stDay();if(first){S.chat[name]=stDay();metBump(name,1);saveProg(false)}}
 const r=ROSTER.find(x=>x[0]===name),em=typeof stE==='function'?stE(name):(r?r[1]:'🙂'),T=(typeof TALKN!=='undefined'&&TALKN[name])||null,say=T?(T.w[Math.floor(Math.random()*T.w.length)]):'Good to see you again.';
 const bio=(typeof TW_BIO!=='undefined'&&TW_BIO[name])||'',lv=typeof trustLv==='function'?trustLv(PROG.met[name]||0):0,tl=['Stranger','Acquaintance','Familiar','Friend','Trusted'][Math.min(4,lv)]||'';
 cmShowCard('<div class="t">'+em+' '+esc(name)+'</div><div class="m">“'+esc(say)+'”</div><div class="m" style="opacity:.75;font-size:13px">'+esc(bio)+'</div><div class="m" style="font-size:12.5px;opacity:.7">Trust: '+esc(tl)+' · plays at tables and in town</div><div class="r"><button id="mcx">Close</button></div>');$('mcx').onclick=cmHide;
 try{drawStory()}catch(e){}}
function stActs(c,o){const A=[],t=o.t;let m;
 if((m=t.match(/^(?:Chat with|Meet|Know) ([A-Za-z]+)/))&&!o.d)A.push(['💬 Chat',()=>menuChat(m[1])]);
 if(/^Play \d+ hands|^Win \d+ hands/.test(t)&&!o.d)A.push(['Play',()=>$('heroplay').click()]);
 if(/trail|campaign stage|Reach (Neon Bay|Sovereign City)/i.test(t)&&!o.d)A.push(['Campaign',()=>{const e=$('campcard');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})}]);
 if(/^Cash in/.test(t)&&!o.d){const n=/Harbor tournament/.test(t)?'Bay Classic':/Bay Championship/.test(t)?'Bay Championship':/Sovereign Open/.test(t)?'Sovereign Open':/Main Event/.test(t)?'The Main Event':'';const ev=n&&evByName(n);if(ev)A.push(['Enter',()=>menuTour(ev)])}
 return A}
function drawStory(){const e=$('storycard');if(!e)return;if(window.PPMENU&&!PPMENU.up()){PPMENU.later(drawStory);return}e.innerHTML='';const S=PROG.story;
 const add=(tag,txt,cls)=>{const x=document.createElement(tag);if(cls)x.className=cls;x.textContent=txt;e.append(x);return x};
 if(!S||!S.intro){add('div','The story','sh');add('h3','Start with the regulars of Poker Town');add('p','Meet the locals, climb the ladder, and make it to the Main Event in Sovereign City. Everything counts, whether you play from the menu or walk the town.');
  const b=add('button','Begin the story','go');b.onclick=()=>{try{storyInit();storyCheck()}catch(x){}setTimeout(drawStory,400)};return}
 const c=STORY[S.ch-1];
 if(!c){add('div','The story','sh');add('h3','Acts I to III complete');add('p','Keep climbing the stakes, chase the Sovereign titles and build your home.');return}
 const ob=c.obj(),all=ob.every(o=>o.d);add('div',c.act+' · chapter '+S.ch+' of '+STORY.length,'sh');add('h3',c.t);add('p',c.goal);
 ob.forEach(o=>{const r=document.createElement('div');r.className='ob';const s=document.createElement('span');s.textContent=(o.d?'✅ ':'⬜ ')+o.t;if(o.p&&!o.d){const sm=document.createElement('small');sm.textContent=' · '+o.p;s.append(sm)}r.append(s);stActs(c,o).slice(0,1).forEach(a=>{const b=document.createElement('button');b.textContent=a[0];b.onclick=a[1];r.append(b)});e.append(r)});
 if(all){const b=add('button','📖 Chapter complete: continue','go');b.onclick=()=>{storyCheck();setTimeout(drawStory,500)}}
 else if(typeof JH!=='undefined'&&JH[S.ch-1])add('div','💡 '+JH[S.ch-1],'hint')}
{const mb=document.querySelector('#menu .mbox'),sc=document.createElement('div');sc.id='storycard';const h=$('hero');(h?h:mb.firstChild).after(sc);try{drawStory()}catch(e){}}
/* keep it fresh, and play chapter cutscenes from the menu too */
{const _s=saveProg;saveProg=function(){const r=_s.apply(this,arguments);try{drawStory()}catch(e){}return r}}
setInterval(()=>{try{if(typeof GT!=='undefined'&&GT.on)return;const m=$('menu');if(!m||getComputedStyle(m).display==='none'||TW.open||MP)return;drawStory();const S=PROG.story;if(S&&S.intro&&!TW.cut&&$('twpanel').style.display!=='flex'&&!document.querySelector('#welcome')?.offsetParent)storyCheck()}catch(e){}},2500);
