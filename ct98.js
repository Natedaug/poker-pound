/* ---------- v104: Social (ct98). "Share a moment" cards rendered to an image with canvas (win, legendary hand, ending, Ribbon Run medal, season/chapter),
   shared with the Web Share API (files, then link) and falling back to Save image / Copy link. A friendly "Invite a friend" sheet for the existing
   ?join=CODE table link. Emote polish (fixed set, mute, receive-side rate limit, send cooldown shown). Settings rows for all three.
   Privacy: no tracking, no network calls, nothing leaves the device until the player taps Share, Save or Copy. Your name is NOT on a card unless you switch it on.
   No new backend: the friends / recent winners views already live in Leaderboards (Friends and Feed tabs) and are untouched.
   State: PROG.share = { recent:[{k,t,s,x,ts}] (max 8), name:0|1, off:0|1 }; localStorage pp_emomute. Test API: window.SHARE98. Rewards: none (pure presentation). ---------- */
(()=>{
 const LINK=()=>location.origin+location.pathname,W=1080,H=1350,GOLD='#f5c84b',CREAM='#fff4d6';
 const S=()=>{const p=PROG.share=Object.assign({recent:[],name:0,off:0},PROG.share||{});if(!Array.isArray(p.recent))p.recent=[];return p};
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(c,x,f)=>{const b=el('button','s98b '+(c||''),x);b.type='button';b.onclick=f;return b};
 const inTut=()=>{try{return !!(MP&&(MP.tut||MP.camp))}catch(e){return false}};
 let css=0;
 function style(){if(css)return;css=1;const s=document.createElement('style');s.textContent=`
#s98o{position:fixed;inset:0;z-index:99991;background:#000b;display:flex;align-items:flex-end;justify-content:center}
#s98o .s98s{width:100%;max-width:460px;max-height:94vh;overflow-y:auto;-webkit-overflow-scrolling:touch;border-radius:22px 22px 0 0;background:linear-gradient(#2a1d44,#150e24);border-top:3px solid var(--gold,#f5c84b);color:#fff;padding:12px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;box-shadow:0 -14px 40px #000a;text-align:left;animation:s98in .22s ease-out}
@keyframes s98in{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){#s98o .s98s{animation:none}}
#s98o .s98h{display:flex;align-items:center;gap:8px}#s98o .s98h b{flex:1;font-size:18px;color:var(--gold,#f5c84b)}
#s98o canvas{width:100%;max-width:300px;align-self:center;border-radius:14px;border:2px solid #f5c84b55;background:#0a0614}
#s98o p,#s98o small{margin:0;font-size:13px;line-height:1.45;color:#d9cfee}
#s98o .s98r{display:flex;gap:8px;flex-wrap:wrap}#s98o .s98r .s98b{flex:1 1 130px}
#s98o .s98b,#s98chip .s98b,.srow .s98b{min-height:44px;min-width:44px;padding:8px 14px;border-radius:12px;border:1px solid #f5c84b66;background:#2f2250;color:#fff;font-size:15px;font-weight:600;line-height:1.2;cursor:pointer;touch-action:manipulation}
.s98b.pri,#s98o .s98b.pri,#s98chip .s98b.pri{background:linear-gradient(#f5c84b,#d89a1f);color:#2a1a00;border-color:#f5c84b}
.s98b:disabled{opacity:.5}.s98b:focus-visible{outline:3px solid #fff;outline-offset:2px}.s98b:active{transform:translateY(1px)}
#s98o .s98x{flex:0 0 auto;font-size:20px;padding:0;min-height:44px}
#s98o .s98t{display:flex;align-items:center;gap:10px;min-height:44px;font-size:14px}#s98o .s98t input{width:24px;height:24px;accent-color:#f5c84b}
#s98o .s98m{display:flex;gap:10px;align-items:center;min-height:48px;padding:6px 10px;border-radius:12px;background:#ffffff10;border:1px solid #ffffff18;text-align:left;color:#fff;width:100%}
#s98o .s98m b{display:block;font-size:14px}#s98o .s98m small{display:block}
#s98o .s98code{font:800 44px/1 'Courier New',monospace;letter-spacing:.2em;text-align:center;color:#f5c84b;padding:10px 0;user-select:all}
#s98chip{position:fixed;z-index:99986;left:50%;top:calc(104px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:none;align-items:center;gap:2px;background:#150e24f2;border:1px solid #f5c84b;border-radius:26px;padding:3px 4px 3px 4px;box-shadow:0 6px 22px #000a;max-width:calc(100vw - 16px)}
#s98chip.on{display:flex}#s98chip .s98b{border-radius:22px;white-space:nowrap}#s98chip .s98b.s98x{background:none;border:0;font-size:18px;color:#d9cfee;padding:0;min-height:44px}
#epanel{max-width:calc(100vw - 16px)}#epanel button{min-width:44px;min-height:44px}#epanel button:disabled{opacity:.35}#epanel button.mu{font-size:20px}#epanel button.mu.on{opacity:.6}
.srow .s98b{min-width:84px}.srow .s98b.tg{min-width:64px}
`;document.head.appendChild(s)}

 /* ================= card rendering ================= */
 const KINDS={win:{kick:'Big win',ic:'chips'},legend:{kick:'Legendary hand',ic:'star'},ending:{kick:'The story',ic:'rays'},ribbon:{kick:'Ribbon Run',ic:'medal'},season:{kick:'Long Table',ic:'star'}};
 const MED=['','Bronze','Silver','Gold'],MEDC=['','#c98b56','#c9d1da','#f5c84b'];
 function wrap(c,t,x,y,mw,lh,max){const w=String(t).split(/\s+/);let l='',n=0;for(let i=0;i<w.length;i++){const q=l?l+' '+w[i]:w[i];if(c.measureText(q).width>mw&&l){c.fillText(l,x,y);y+=lh;l=w[i];if(++n>=max-1){l=w.slice(i).join(' ');break}}else l=q}
  if(l){let o=l;while(c.measureText(o).width>mw&&o.length>3)o=o.slice(0,-2);if(o!==l)o=o.replace(/\s*\S*$/,'')+'…';c.fillText(o,x,y);y+=lh}return y}
 function icon(c,k,cx,cy){c.save();c.translate(cx,cy);
  if(k==='chips'){const cols=['#c0392b','#1f6bb5','#1e8a4c'];for(let i=0;i<3;i++){const x=(i-1)*130,y=i===1?-30:20;c.fillStyle=cols[i];c.beginPath();c.ellipse(x,y,86,86,0,0,7);c.fill();c.lineWidth=10;c.strokeStyle='#fff';c.setLineDash([22,22]);c.beginPath();c.ellipse(x,y,66,66,0,0,7);c.stroke();c.setLineDash([]);c.lineWidth=5;c.strokeStyle='#0006';c.beginPath();c.ellipse(x,y,86,86,0,0,7);c.stroke()}}
  else if(k==='star'||k==='rays'){const R=k==='star'?120:130,n=k==='star'?10:16;c.fillStyle=GOLD;c.beginPath();for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2,r=i%2?R*(k==='star'?.48:.62):R;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.fillStyle='#2a1a00';c.font='700 96px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k==='star'?'♠':'♣',0,6)}
  else if(k==='medal'){const m=c.__m||3;c.fillStyle='#7a2e8a';c.beginPath();c.moveTo(-70,-150);c.lineTo(-10,-30);c.lineTo(-56,-30);c.lineTo(-110,-150);c.fill();c.fillStyle='#d04a7a';c.beginPath();c.moveTo(70,-150);c.lineTo(10,-30);c.lineTo(56,-30);c.lineTo(110,-150);c.fill();
   c.fillStyle=MEDC[m];c.beginPath();c.arc(0,40,100,0,7);c.fill();c.lineWidth=8;c.strokeStyle='#0005';c.stroke();c.fillStyle='#2a1a00';c.font='800 110px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(m),0,46)}
  c.restore()}
 function draw(m,cv,named){const c=cv.getContext('2d');cv.width=W;cv.height=H;const K=KINDS[m.k]||KINDS.win;
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1650');g.addColorStop(1,'#08040f');c.fillStyle=g;c.fillRect(0,0,W,H);
  g=c.createRadialGradient(W/2,H*.52,40,W/2,H*.52,W*.8);g.addColorStop(0,'#1f7a55aa');g.addColorStop(1,'#1f7a5500');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='#ffffff0d';c.font='700 180px Georgia,serif';c.textAlign='center';c.textBaseline='alphabetic';['♠','♥','♦','♣'].forEach((s,i)=>c.fillText(s,150+i*260,H-120-(i%2)*60));
  c.lineWidth=8;c.strokeStyle=GOLD;rr(c,34,34,W-68,H-68,44);c.stroke();c.lineWidth=2;c.strokeStyle='#f5c84b66';rr(c,54,54,W-108,H-108,34);c.stroke();
  c.fillStyle=GOLD;c.textAlign='center';c.font='800 62px Georgia,serif';c.fillText('♠ POKER POUND ♠',W/2,150);
  c.font='600 32px Georgia,serif';c.fillStyle='#d9cfee';c.fillText('nobody wins a long game alone',W/2,198);
  c.__m=m.x&&m.x.medal||3;icon(c,K.ic,W/2,430);
  c.fillStyle=GOLD;c.font='700 40px Georgia,serif';c.fillText(K.kick.toUpperCase(),W/2,640);
  c.fillStyle=CREAM;c.font='800 96px Georgia,serif';let y=wrap(c,m.t,W/2,760,W-200,108,3);
  c.fillStyle='#d9cfee';c.font='500 44px Georgia,serif';y=wrap(c,m.s||'',W/2,y+14,W-220,58,3);
  if(named){c.fillStyle=GOLD;c.font='700 46px Georgia,serif';c.fillText(String(named).slice(0,16),W/2,Math.min(y+60,1110))}
  c.fillStyle='#0008';rr(c,120,1150,W-240,100,50);c.fill();c.fillStyle=CREAM;c.font='700 38px Georgia,serif';
  let u=LINK().replace(/^https?:\/\//,'');while(c.measureText(u).width>W-330&&u.length>6)u=u.slice(0,-2);
  c.fillText(u,W/2,1213);return cv}
 function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
 const blobOf=cv=>new Promise(r=>{try{cv.toBlob(b=>r(b),'image/png')}catch(e){r(null)}});

 /* ================= moments ================= */
 let chipT=0,lastWin=0;
 function record(m){const s=S();m.ts=Date.now();s.recent=s.recent.filter(x=>!(x.k===m.k&&x.t===m.t&&Math.abs(x.ts-m.ts)<6e4));s.recent.unshift(m);if(s.recent.length>8)s.recent.length=8;try{saveProg()}catch(e){}}
 function offer(m){try{if(!m||!m.k||!m.t)return;record(m);if(S().off||inTut())return;
  if(m.k==='win'){if(Date.now()-lastWin<90000)return;lastWin=Date.now()}
  style();let c=document.getElementById('s98chip');if(!c){c=el('div');c.id='s98chip';c.setAttribute('role','group');document.body.appendChild(c)}
  c.textContent='';const b=btn('pri','📸 Share '+({win:'this win',legend:'this hand',ending:'this ending',ribbon:'this medal',season:'this season'}[m.k]||'this'),()=>{hideChip();open(m)});
  const x=btn('s98x','✕',hideChip);x.setAttribute('aria-label','Dismiss');c.append(b,x);c.classList.add('on');clearTimeout(chipT);chipT=setTimeout(hideChip,9000)}catch(e){}}
 function hideChip(){clearTimeout(chipT);const c=document.getElementById('s98chip');if(c)c.classList.remove('on')}

 /* ================= sheets ================= */
 let ov=null,pushed=false;
 function closeSheet(fromPop){if(!ov)return;ov.remove();ov=null;document.removeEventListener('keydown',esc,true);if(pushed&&!fromPop){pushed=false;try{history.back()}catch(e){}}pushed=false}
 const esc=e=>{if(e.key==='Escape'&&ov){e.stopPropagation();closeSheet()}};
 addEventListener('popstate',()=>{if(ov){pushed=false;closeSheet(true)}});
 function shell(title,emoji){style();hideChip();if(ov)closeSheet();const o=el('div');o.id='s98o';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',title);
  const s=el('div','s98s'),h=el('div','s98h');h.append(el('span','',emoji),el('b','',title));const x=btn('s98x','✕',()=>closeSheet());x.setAttribute('aria-label','Close');h.appendChild(x);s.appendChild(h);o.appendChild(s);
  o.addEventListener('click',e=>{if(e.target===o)closeSheet()});document.body.appendChild(o);ov=o;document.addEventListener('keydown',esc,true);try{history.pushState({pp98:1},'');pushed=true}catch(e){}
  setTimeout(()=>{try{x.focus()}catch(e){}},30);return s}
 const canFiles=f=>{try{return !!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){return false}};
 function copy(t,ok){const f=()=>{try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();toast(ok)}catch(e){toast('Could not copy. Select the link and copy it by hand.')}};
  try{navigator.clipboard.writeText(t).then(()=>toast(ok),f)}catch(e){f()}}
 function open(m){if(!m){const r=S().recent;if(!r.length)return empty();return pick()}
  const s=shell('Share a moment','📸'),cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',m.t+'. '+(m.s||''));s.appendChild(cv);
  let blob=null,file=null;const nm=()=>S().name&&typeof nick==='function'?nick():'';
  const render=async()=>{draw(m,cv,nm());blob=await blobOf(cv);try{file=blob?new File([blob],'poker-pound-moment.png',{type:'image/png'}):null}catch(e){file=null}share.disabled=save.disabled=!blob};
  const t=el('label','s98t'),cb=document.createElement('input');cb.type='checkbox';cb.checked=!!S().name;cb.onchange=()=>{S().name=cb.checked?1:0;try{saveProg()}catch(e){}render()};t.append(cb,el('span','','Put my name on the card'));s.appendChild(t);
  s.appendChild(el('p','','Nothing is sent anywhere until you tap a button below. The card has no personal details unless you switch the name on.'));
  const r=el('div','s98r');
  const text='I am playing Poker Pound: '+m.t+(m.s?' ('+m.s+')':'')+'. '+LINK();
  const share=btn('pri',navigator.share?'Share':'Share (copy link)',async()=>{
   if(navigator.share){const d={title:'Poker Pound',text:'I am playing Poker Pound: '+m.t+'.',url:LINK()};if(file&&canFiles(file))d.files=[file];
    try{await navigator.share(d)}catch(e){if(e&&e.name==='AbortError')return;copy(text,'Link copied')}}else copy(text,'Link copied')});
  const save=btn('','Save image',()=>{if(!blob)return;const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='poker-pound-moment.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Image saved')});
  share.disabled=save.disabled=true;
  r.append(share,save,btn('','Copy link',()=>copy(LINK(),'Link copied')));s.appendChild(r);
  const bk=btn('','Other moments',()=>{pick()});if(S().recent.length>1)s.appendChild(bk);render();return s}
 function empty(){const s=shell('Share a moment','📸');s.appendChild(el('p','','Nothing to share yet. Big wins, legendary hands, endings, Ribbon Run medals and finished seasons show up here, and a Share button appears when they happen.'));
  const r=el('div','s98r');r.appendChild(btn('pri','OK',()=>closeSheet()));s.appendChild(r)}
 function pick(){const s=shell('Pick a moment','📸'),L=S().recent;if(!L.length)return empty();
  L.forEach(m=>{const b=el('button','s98m');b.type='button';const d=el('div');d.append(el('b','',m.t),el('small','',(KINDS[m.k]||{}).kick+(m.s?' · '+m.s:'')));b.appendChild(d);b.onclick=()=>open(m);s.appendChild(b)})}

 /* ================= invite a friend ================= */
 function invite(){if(!MP||MP.local||MP.camp){toast('Open a private table first, then invite a friend.');return}
  const u=LINK()+'?join='+encodeURIComponent(MP.code),s=shell('Invite a friend','👋');
  s.appendChild(el('p','','Send this link. When they tap it, Poker Pound opens and asks to seat them at your table.'));
  const code=el('div','s98code',MP.code);code.setAttribute('aria-label','Table code '+String(MP.code).split('').join(' '));s.appendChild(code);
  let pw=!!MP.pw;const msg=()=>'Join my poker table on Poker Pound: '+u+(MP.pw&&pw?'  (password: '+MP.pw+')':'');
  if(MP.pw){const t=el('label','s98t'),cb=document.createElement('input');cb.type='checkbox';cb.checked=true;cb.onchange=()=>{pw=cb.checked};t.append(cb,el('span','','Include the table password in the message'));s.appendChild(t)}
  const r=el('div','s98r');
  r.appendChild(btn('pri',navigator.share?'Share invite':'Copy invite',async()=>{if(navigator.share){try{await navigator.share({title:'Poker Pound',text:'Join my poker table'+(MP.pw&&pw?' (password: '+MP.pw+')':''),url:u})}catch(e){if(!e||e.name!=='AbortError')copy(msg(),'Invite copied')}}else copy(msg(),'Invite copied')}));
  const sms=btn('','Text a friend',()=>{location.href='sms:?&body='+encodeURIComponent(msg())});r.appendChild(sms);
  r.append(btn('','Copy link',()=>copy(u,'Link copied')),btn('','Copy code',()=>copy(String(MP.code),'Code copied')));s.appendChild(r);
  s.appendChild(el('small','','Friends can also type the code under Live tables. Seats are limited, and you approve who sits down. Nothing is sent until you tap.'))}

 /* ================= emotes ================= */
 const muted=()=>{try{return localStorage.getItem('pp_emomute')==='1'}catch(e){return false}};
 const setMute=v=>{try{localStorage.setItem('pp_emomute',v?'1':'0')}catch(e){}paintMute()};
 function paintMute(){const b=document.querySelector('#epanel button.mu');if(b){b.classList.toggle('on',muted());b.textContent=muted()?'🔇':'🔊';b.setAttribute('aria-label',muted()?'Emotes from others are hidden. Tap to show them':'Emotes from others are shown. Tap to hide them');b.setAttribute('aria-pressed',muted()?'true':'false')}
  const t=document.getElementById('s98mute');if(t){t.textContent=muted()?'Hidden':'Shown';t.classList.toggle('on',!muted())}}
 function emotes(){try{const p=$('epanel');if(!p||p.querySelector('.mu'))return;const m=document.createElement('button');m.className='mu';m.type='button';p.appendChild(m);paintMute();
  if(typeof sendEmote==='function'){const _s=sendEmote;sendEmote=function(e){if(typeof EMOJIS!=='undefined'&&EMOJIS.indexOf(e)<0){if(e==='🔇'||e==='🔊')setMute(!muted());return}
    const before=lastEmo,r=_s.apply(this,arguments);try{if(lastEmo!==before){const bs=[...p.querySelectorAll('button:not(.mu)')];bs.forEach(b=>b.disabled=true);setTimeout(()=>bs.forEach(b=>b.disabled=false),1800)}}catch(x){}return r}}
  if(typeof showEmote==='function'){const _e=showEmote,seen={};showEmote=function(i,e){if(i!==ME){if(muted())return;const n=Date.now();if(seen[i]&&n-seen[i]<1200)return;seen[i]=n}return _e.apply(this,arguments)}}}catch(e){}}

 /* ================= settings rows ================= */
 function settings(){try{const sec=$('tsec');if(!sec||$('s98row'))return;style();
  const mk=(id,label,b)=>{const r=el('div','srow');r.id=id;r.append(el('span','',label),b);return r};
  const sh=btn('','Open',()=>{$('tpanel').style.display='none';open()});const pr=btn('tg','',()=>{S().off=S().off?0:1;try{saveProg()}catch(e){}paint()});pr.id='s98pr';
  const mu=btn('tg','',()=>setMute(!muted()));mu.id='s98mute';
  const wrapd=el('div');wrapd.id='s98row';const h=el('div','sh','SHARING');
  wrapd.append(h,mk('s98r1','Share a moment',sh),mk('s98r2','Offer to share big moments',pr),mk('s98r3','Emotes from other players',mu));
  sec.parentNode.insertBefore(wrapd,sec);
  const paint=()=>{pr.textContent=S().off?'Off':'On';pr.classList.toggle('on',!S().off);paintMute()};paint();
  const _d=drawSettings;drawSettings=function(){const r=_d.apply(this,arguments);try{paint()}catch(e){}return r}}catch(e){}}

 /* ================= moment sources (observe only) ================= */
 {const _h=handDone;handDone=function(){const g0=doneG,r=_h.apply(this,arguments);try{
   if(doneG!==g0&&WIN&&!SPEC&&!inTut()){const w=WIN.w.find(x=>x.i===ME);
    if(w){const legend=w.r>=7&&w.s&&/Four|Straight Flush/.test(w.s);
     if(legend)setTimeout(()=>offer({k:'legend',t:/Straight/.test(w.s)?'Straight Flush':'Four of a Kind',s:'Dealt at my table'}),2600);
     else if(w.a>=25*BB&&w.s!=='Everyone else folded')setTimeout(()=>offer({k:'win',t:'Won a big pot',s:(w.s&&w.s!=='Everyone else folded'?w.s+' · ':'')+'+'+w.a+' chips'}),2600)}}}catch(e){}return r}}
 try{if(window.ST&&ST.sub)ST.sub((k,x)=>{if(k==='ending'&&x&&(x.id==='A'||x.id==='B'))setTimeout(()=>offer({k:'ending',t:x.id==='A'?'The Commons':'The Dissolve',s:x.id==='A'?'A full pound and a long shared table':'The towns thinned out. The choice can be replayed'}),2500)})}catch(e){}
 addEventListener('message',e=>{try{const d=e.data;if(!d||!d.pp3d||d.k!=='trial')return;const m=Math.max(0,Math.min(3,d.medal|0));if(m>=1)offer({k:'ribbon',t:MED[m]+' Ribbon Run medal',s:'Bike trial in '+String(d.sc||'town').replace(/[^a-z0-9 _-]/gi,'').slice(0,12),x:{medal:m}})}catch(x){}});
 {let lt=null;const _sp=saveProg;saveProg=function(){const r=_sp.apply(this,arguments);try{const l=PROG.story&&PROG.story.lt;if(l){const cur=(l.ch||1)+':'+(l.total||0);if(lt===null)lt=cur;else if(cur!==lt){const nw=(l.ch||1)>+lt.split(':')[0];lt=cur;setTimeout(()=>offer(nw?{k:'season',t:'Chapter '+l.ch+' begins',s:'A new chapter at the Long Table'}:{k:'season',t:'Season '+l.total+' complete',s:'Chapter '+(l.ch||1)+' at the Long Table'}),3500)}}}catch(e){}return r}}

 /* ================= wire up ================= */
 function wire(){try{const i=$('invite');if(i)i.onclick=invite}catch(e){}emotes();settings()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
 setTimeout(wire,1500);
 window.SHARE98={offer,open:m=>open(m),invite,draw:(m,cv,n)=>draw(m,cv||document.createElement('canvas'),n),recent:()=>S().recent.slice(),close:()=>closeSheet(),mute:setMute,muted};
})();
