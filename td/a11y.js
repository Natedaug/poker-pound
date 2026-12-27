/* ---------- v125: accessibility (pct127). Speaks the table to screen readers, names the settings buttons, marks headings and keeps keyboard focus where people expect it. No game state is touched. ---------- */
(()=>{
 const q=(s,r)=>[...(r||document).querySelectorAll(s)];
 let key=false;addEventListener('keydown',()=>{key=true},true);addEventListener('pointerdown',()=>{key=false},true);

 /* 1. what happens at the table, in words. Only what this player can already see: never a hidden card. */
 const box=document.createElement('div');box.id='srlog';box.className='sro';box.setAttribute('role','log');box.setAttribute('aria-live','polite');box.setAttribute('aria-label','Table events');document.body.append(box);
 const words=t=>t.replace(/(10|[2-9JQKA])([♠♥♦♣])/g,(m,r,s)=>cardN({r:r==='10'?10:RK.indexOf(r),s:SU.indexOf(s)})).replace(/ · /g,', ').replace(/[^\x20-\x7e’éÀ-ÿ…]+/g,' ').replace(/\s+/g,' ').trim();
 const cards=h=>h.map(cardN).join(', ');
 let A=null,buf=[],tm=0;
 const say=t=>{t=words(t);if(!t)return;buf.push(/[.!?…]$/.test(t)?t:t+'.');if(!tm)tm=setTimeout(()=>{tm=0;const d=document.createElement('div');d.textContent=buf.join(' ');buf=[];box.append(d);while(box.children.length>12)box.firstChild.remove()},180)};
 const fresh=(a,b)=>{for(let k=Math.min(a.length,b.length);k>0;k--)if(a.slice(-k).join('\n')===b.slice(0,k).join('\n'))return b.slice(k);return b};
 function tell(){
  if(!MP||!P.length){A=null;return}
  const me=P[ME];
  if(!A)A={g:-1,m:[],b:0,h:'',u:{},w:-1,t:-1};
  if(A.g!==G){A.g=G;A.b=0;A.h='';A.u={};A.t=-1}
  fresh(A.m,msgs).forEach(t=>{if(!/^(Flop|Turn|River) dealt$|\bwins?\b|^Split pot|^Scoop/.test(t)||/tournament/.test(t))say(t)});A.m=msgs.slice();
  if(me&&!SPEC&&!me.empty&&me.hand.length){const k=me.hand.map(ct).join(' ');
   if(k!==A.h){const add=A.h&&k.indexOf(A.h+' ')===0;say((add?'You get ':'Your cards: ')+cards(add?me.hand.slice(A.h.split(' ').length):me.hand));A.h=k}}
  if(G_().st)P.forEach((p,i)=>{if(i===ME&&!SPEC||p.fold)return;const u=p.hand.filter(c=>c.u);if(u.length>(A.u[i]||0))say(p.n+' shows '+cards(u.slice(A.u[i]||0)));A.u[i]=u.length});
  if(board.length>A.b)say((A.b?({4:'Turn',5:'River'})[board.length]||'Board':board.length===3?'Flop':'Board')+': '+cards(board.slice(A.b)));A.b=board.length;
  if(over&&WIN&&A.w!==G){A.w=G;P.forEach((p,i)=>{if(p.show&&!p.fold&&!p.empty&&(i!==ME||SPEC))say(p.n+' shows '+cards(p.hand))});
   WIN.w.forEach(x=>say((x.i===ME&&!SPEC?'You win ':(P[x.i]||{n:'?'}).n+' wins ')+x.a+' chips'+(x.s?'. '+x.s:'')))}
  if(!over&&cur===ME&&me&&canAct(me)&&!SPEC&&!MP.disc){if(A.t!==step){A.t=step;say('Your turn. '+$('call').textContent+($('raise').disabled?'':', '+$('raise').textContent)+', or fold. Pot '+potOf()+'. You have '+me.chips+' chips');
    /* keyboard players: the buttons were hidden while others acted, so bring focus back to them */
    const f=document.activeElement;if(key&&(!f||f===document.body||f.closest('#pre')))$('ctl').focus({preventScroll:true})}}}
 {const _r=render;render=function(){const r=_r.apply(this,arguments);try{tell()}catch(e){}return r}}
 {const c=$('ctl');c.tabIndex=-1;c.setAttribute('role','group');c.setAttribute('aria-label','Your move')}

 /* 2. names: "Sound On", not just "On". The name points at the row label and the button's own text, so it stays right when the text changes. */
 let n=0;const idOf=e=>e.id||(e.id='a11y'+(++n));
 function rows(){q('#tpanel .srow').forEach(r=>{const l=r.querySelector(':scope>span'),b=l&&q('button',r);if(!b||b.length!==1||b[0].hasAttribute('aria-label')||b[0].hasAttribute('aria-labelledby'))return;b[0].setAttribute('aria-labelledby',idOf(l)+' '+idOf(b[0]))});
  q('#tpanel div.sgh').forEach(e=>head(e,3))}
 {const _d=drawSettings;drawSettings=function(){_d.apply(this,arguments);rows()}}
 /* the raise slider could be focused but not moved from the keyboard */
 {const s=$('sl'),_u=upd;upd=function(){_u.apply(this,arguments);s.setAttribute('aria-valuemin',s.min);s.setAttribute('aria-valuemax',s.max);s.setAttribute('aria-valuenow',s.value);s.setAttribute('aria-valuetext',$('raise').textContent);s.setAttribute('aria-disabled',!!s.disabled)};
  s.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10,Home:-1e9,End:1e9}[e.key];if(!d||s.disabled)return;e.preventDefault();e.stopPropagation();armBtn=null;s.value=Math.max(s.min,Math.min(s.max,s.value+d*s.step));upd()})}

 /* 4. headings, and one screen at a time: the table waiting behind the menu is not reachable */
 const head=(e,l)=>{if(e.getAttribute('role')==='heading'||e.closest('button,summary'))return;e.setAttribute('role','heading');e.setAttribute('aria-level',l)};
 function heads(){head($('sub'),1);q('#menu .logo').forEach(e=>head(e,1));
  if($('menu').style.display!=='none')q('#menu .sec,#menu .cc-h>b,#hero b,#d1frb,#progcard .pc-l>b,#menu .trow.learn b,#nextup .nh,#menu b.h').forEach(e=>head(e,2));
  q('.pbox>.ph>span,#tpanel>.ph>span').forEach(e=>head(e,2))}
 window.ppHeads=heads;
 const behind=()=>{const m=$('menu').style.display!=='none';['#app>header','#sub','#table','#msg'].forEach(s=>{const e=document.querySelector(s);if(e&&e.inert!==m)e.inert=m})};
 $('app').setAttribute('role','main');{const h=document.querySelector('#app>header');h.setAttribute('role','group');h.setAttribute('aria-label','Table tools')}new MutationObserver(behind).observe($('menu'),{attributes:true,attributeFilter:['style']});behind();heads();

 /* 5. Settings: focus goes in, stays in, and returns to the gear */
 {const p=$('tpanel');let was=false;
  new MutationObserver(()=>{const on=p.style.display==='flex';if(on===was)return;was=on;const f=document.activeElement;
   if(on)$('tclose').focus({preventScroll:true});else if(!f||f===document.body||p.contains(f)){const g=$(MP?'tbtn':'mset');g&&g.focus({preventScroll:true})}}).observe(p,{attributes:true,attributeFilter:['style']});
  p.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const l=q('button,a[href],input,select',p).filter(x=>!x.disabled&&x.offsetParent);if(!l.length)return;const a=l[0],z=l[l.length-1],f=document.activeElement;
   if(e.shiftKey&&f===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&f===z){e.preventDefault();a.focus()}})}
})();
