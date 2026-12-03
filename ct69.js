/* ---------- v79: Wardrobe. Outfits, hats/headbands and scarves/ties as three Collection tabs (data: lab-src/data/outfits.json, inlined here).
   The same look is drawn in the shop preview (SVG) and on your character in the 3D town (lab3d/t3/actors/outfits.js). ---------- */
{const FITS=/*FITS_JSON*/;
 const KS={fit:['Outfits','🧥','Your outfit'],tee:['T-shirts','👕','Your tee'],cardi:['Cardigans','🧶','Your cardigan'],head:['Hats','🎩','Your hat'],neck:['Scarves & ties','🧣','Your neckwear']};
 Object.keys(KS).forEach(k=>{CXK.push([k,KS[k][0]]);CXI[k]=KS[k][1];CXW[k]=KS[k][2];CXS[k]={fit:'Outfits',tee:'Tees',cardi:'Cardis',head:'Hats',neck:'Scarves'}[k];CXDEF[k]=k==='fit'?'plain':'none';
  if(k==='tee'||k==='cardi'){cxAdd(k,'none','None','common','f','#888','#ccc');CX[CX.length-1].fx={id:'none'}}
  (k==='tee'||k==='cardi'?FITS.fit.filter(i=>i.cat===k):FITS[k==='fit'?'fit':k].filter(i=>!i.cat)).forEach(it=>{cxAdd(k,it.id,it.n,it.r,it.how,it.c,it.c2);CX[CX.length-1].fx=it})});
 const find=(k,id)=>FITS[k].find(i=>i.id===id)||FITS[k][0];
 const FK={fit:1,tee:1,cardi:1},DEFK={fit:'plain',tee:'none',cardi:'none'};
 const look=sel=>{const o={head:cxEqOf('head'),neck:cxEqOf('neck')};let f=cxEqOf('fit');['cardi','tee'].forEach(k=>{const v=cxEqOf(k);if(v&&v!=='none')f=v});o.fit=f;
  if(sel&&FK[sel.k])o.fit=sel.id==='none'?(sel.k==='fit'?'plain':cxEqOf('fit')):sel.id;else if(sel&&KS[sel.k])o[sel.k]=sel.id;return o};
 const _fe=cxEquip;cxEquip=function(it){if(FK[it.k]){const eq=Object.assign({},PROG.shop.eq||{});Object.keys(FK).forEach(k=>{if(k!==it.k)eq[k]=DEFK[k]});PROG.shop.eq=eq}return _fe.apply(this,arguments)};
 /* SVG figure: 80x104 */
 const P={
  tophat:(c,d)=>`<rect x="20" y="9" width="40" height="3" rx="1.5" fill="${c}"/><rect x="27" y="-8" width="26" height="18" rx="2" fill="${c}"/><rect x="27" y="5" width="26" height="4" fill="${d}"/>`,
  fedora:(c,d)=>`<ellipse cx="40" cy="12" rx="23" ry="4" fill="${c}"/><path d="M27 11 Q28 -2 40 0 Q52 -2 53 11Z" fill="${c}"/><rect x="27" y="7" width="26" height="3.5" fill="${d}"/>`,
  widebrim:(c,d)=>`<ellipse cx="40" cy="12" rx="31" ry="4.5" fill="${c}"/><path d="M28 11 Q29 0 40 1 Q51 0 52 11Z" fill="${c}"/><rect x="28" y="7" width="24" height="3.5" fill="${d}"/>`,
  cowboy:(c,d)=>`<path d="M8 12 Q22 18 40 12 Q58 18 72 12 Q60 8 52 9 L52 2 Q40 -4 28 2 L28 9 Q20 8 8 12Z" fill="${c}"/><rect x="28" y="6" width="24" height="3" fill="${d}"/>`,
  bowler:(c,d)=>`<ellipse cx="40" cy="13" rx="20" ry="3.5" fill="${c}"/><path d="M26 12 Q26 -1 40 -1 Q54 -1 54 12Z" fill="${c}"/><rect x="26" y="8" width="28" height="3" fill="${d}"/>`,
  boater:(c,d)=>`<ellipse cx="40" cy="12" rx="26" ry="4" fill="${c}"/><rect x="27" y="1" width="26" height="11" rx="2" fill="${c}"/><rect x="27" y="7" width="26" height="3.5" fill="${d}"/>`,
  floppy:(c,d)=>`<path d="M9 15 Q24 9 40 12 Q56 9 71 15 Q56 19 40 15 Q24 19 9 15Z" fill="${c}"/><path d="M28 13 Q30 1 40 3 Q50 1 52 13Z" fill="${c}"/><rect x="28" y="9" width="24" height="3" fill="${d}"/>`,
  newsboy:(c,d)=>`<path d="M22 15 Q22 3 40 3 Q58 3 58 15Z" fill="${c}"/><path d="M40 14 L62 16 L58 19 L40 17Z" fill="${d}"/><circle cx="40" cy="3.5" r="2" fill="${d}"/>`,
  beanie:(c,d)=>`<path d="M22 17 Q22 -2 40 -2 Q58 -2 58 17Z" fill="${c}"/><rect x="21" y="12" width="38" height="7" rx="3" fill="${d}"/><circle cx="40" cy="-3" r="4" fill="${d}"/>`,
  captain:(c,d)=>`<path d="M21 14 Q22 1 40 1 Q58 1 59 14Z" fill="${c}"/><rect x="20" y="12" width="40" height="4" rx="2" fill="#1b1b22"/><circle cx="40" cy="8" r="3" fill="${d}"/>`,
  crown:(c,d)=>`<path d="M24 14 L24 2 L32 9 L40 -1 L48 9 L56 2 L56 14Z" fill="${c}"/><circle cx="40" cy="1" r="2" fill="${d}"/><circle cx="25" cy="3" r="1.6" fill="${d}"/><circle cx="55" cy="3" r="1.6" fill="${d}"/>`,
  headband:(c,d)=>`<rect x="22" y="15" width="36" height="6" fill="${c}"/><rect x="22" y="17.2" width="36" height="1.6" fill="${d}"/>`,
  bandana:(c,d)=>`<path d="M22 13 Q40 7 58 13 L58 21 Q40 15 22 21Z" fill="${c}"/><circle cx="32" cy="16" r="1.2" fill="${d}"/><circle cx="40" cy="15" r="1.2" fill="${d}"/><circle cx="48" cy="16" r="1.2" fill="${d}"/><path d="M58 15 L68 12 L66 20Z" fill="${c}"/>`};
 const N={
  neckerchief:(c,d)=>`<path d="M26 52 Q40 58 54 52 L40 68Z" fill="${c}"/><circle cx="40" cy="58" r="1.5" fill="${d}"/>`,
  scarf:(c,d)=>`<rect x="23" y="50" width="34" height="8" rx="4" fill="${c}"/><rect x="23" y="53" width="34" height="2" fill="${d}"/><rect x="46" y="54" width="8" height="22" rx="2" fill="${c}"/><rect x="46" y="60" width="8" height="2.2" fill="${d}"/><rect x="46" y="68" width="8" height="2.2" fill="${d}"/>`,
  bowtie:(c,d)=>`<path d="M40 56 L28 50 L28 62Z M40 56 L52 50 L52 62Z" fill="${c}"/><circle cx="40" cy="56" r="3" fill="${d}"/>`,
  stringtie:(c,d)=>`<path d="M40 52 L40 74" stroke="${c}" stroke-width="2"/><circle cx="40" cy="57" r="2.4" fill="${d}"/><path d="M38.5 74 L41.5 74 L40 79Z" fill="${d}"/>`,
  cravat:(c,d)=>`<path d="M30 52 Q40 56 50 52 L48 68 Q40 72 32 68Z" fill="${c}"/><circle cx="40" cy="62" r="1.8" fill="${d}"/>`,
  longsilk:(c,d)=>`<rect x="23" y="50" width="34" height="7" rx="3.5" fill="${c}"/><path d="M50 55 L60 56 L66 82 L58 82Z" fill="${c}"/><rect x="58" y="80" width="8" height="2.5" fill="${d}"/>`};
 const T={
  shirtfront:()=>'<rect x="33" y="52" width="14" height="30" fill="#f4efe6"/>',
  vest:(d)=>`<path d="M26 52 L40 70 L54 52 L56 88 L24 88Z" fill="${d}" opacity=".95"/><circle cx="40" cy="74" r="1.2" fill="#e8b53a"/><circle cx="40" cy="80" r="1.2" fill="#e8b53a"/>`,
  suspenders:(d)=>`<rect x="30" y="50" width="3" height="38" fill="${d}"/><rect x="47" y="50" width="3" height="38" fill="${d}"/>`,
  stripe:(d)=>`<rect x="22" y="66" width="36" height="6" fill="${d}"/>`,
  lapels:()=>'<path d="M33 52 L40 66 L36 82 L30 56Z M47 52 L40 66 L44 82 L50 56Z" fill="#08080c"/>',
  coattails:(d,c)=>`<path d="M26 86 L22 100 L36 96Z M54 86 L58 100 L44 96Z" fill="${c}"/>`,
  carnation:(d)=>`<circle cx="49" cy="64" r="3" fill="${d}"/>`,
  patches:()=>'<rect x="26" y="74" width="8" height="7" fill="#7a3b2e"/><rect x="47" y="82" width="7" height="6" fill="#47607a"/>',
  cardi:(d,c)=>`<rect x="34" y="50" width="12" height="42" fill="${d}"/><rect x="33" y="50" width="1.6" height="42" fill="${c}"/><rect x="45.4" y="50" width="1.6" height="42" fill="${c}"/>`+[58,66,74,82].map(y=>`<circle cx="36" cy="${y}" r="1.1" fill="#f4efe6"/>`).join(''),
  monocle:()=>'<circle cx="46" cy="36" r="5" fill="none" stroke="#e8b53a" stroke-width="1.3"/>'};
 function figSvg(lk){const f=find('fit',lk.fit),h=find('head',lk.head),n=find('neck',lk.neck),g=f.g||0,em=esc((ACC&&ACC.avatar)||'🙂'),col=f.c;
  const dirt=g>0?`<defs><linearGradient id="gd${lk.fit}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#281a08" stop-opacity="${.75*g}"/><stop offset=".6" stop-color="#281a08" stop-opacity="0"/></linearGradient></defs>`:'';
  const spat=g>0?[[30,70,5],[48,84,4],[35,92,6],[51,66,3],[27,60,3]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]*g}" fill="#3a2410" opacity=".3"/>`).join(''):'';
  return '<svg viewBox="0 -12 80 116" width="66" height="96" aria-hidden="true"><rect x="0" y="-12" width="80" height="116" rx="12" fill="#d8ccb0"/>'+dirt+(f.parts.includes('coattails')?T.coattails(f.c2,f.c):'')
   +`<rect x="22" y="46" width="36" height="46" rx="16" fill="${col}"/>`+(g>0?`<rect x="22" y="46" width="36" height="46" rx="16" fill="url(#gd${lk.fit})"/>`:'')+(f.pat&&FITS.pat[f.pat]?`<defs><pattern id="pt${lk.fit}" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="translate(22 46)"><svg viewBox="0 0 16 16" width="11" height="11">${FITS.pat[f.pat].replace(/\{c\}/g,f.pc||'#fff')}</svg></pattern></defs><rect x="22" y="46" width="36" height="46" rx="16" fill="url(#pt${lk.fit})"/>`:'')+spat+(f.print?`<svg x="26" y="52" width="28" height="20" viewBox="0 0 60 40">${f.print.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</svg>`:'')
   +f.parts.filter(p=>p!=='coattails'&&p!=='monocle').map(p=>T[p]?T[p](f.c2,f.c):'').join('')+(n.p!=='none'&&N[n.p]?N[n.p](n.c,n.c2):'')
   +`<circle cx="40" cy="34" r="18" fill="#f1cfa0"/>`+(g>=.4?'<circle cx="31" cy="39" r="4" fill="#3a2410" opacity=".28"/><circle cx="49" cy="40" r="3.5" fill="#3a2410" opacity=".25"/>':'')
   +`<text x="40" y="42" font-size="24" text-anchor="middle">${em}</text>`+(f.parts.includes('monocle')?T.monocle():'')+(h.p!=='none'&&P[h.p]?P[h.p](h.c,h.c2):'')
   +(g>=.7?'<circle cx="64" cy="16" r="1.4" fill="#111"/><circle cx="68" cy="24" r="1.2" fill="#111"/>':'')+'</svg>'}
 const _pv=cxPreview;cxPreview=function(sel){const d=_pv.apply(this,arguments);try{const m=d.querySelector('.cxme');if(m){const w=document.createElement('div');w.style.cssText='margin-left:auto;flex:none;line-height:0';w.innerHTML=figSvg(look(sel));m.append(w)}}catch(e){}return d};
 /* push to the 3D town: on load (url), on equip (message) */
 const push=()=>{try{const l=look(null);if(typeof TW3!=='undefined'&&TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({pp3d:1,t:'fit',fit:l.fit,head:l.head,neck:l.neck},'*')}catch(e){}};
 const _e=cxEquip;cxEquip=function(it){const r=_e.apply(this,arguments);push();return r};
 const _u=tw3Url;tw3Url=function(sc){const l=look(null);return _u.apply(this,arguments)+'&fit='+l.fit+'&head='+l.head+'&neck='+l.neck};
 setInterval(push,15000);
 /* the same look on your poker seat: a small hat/neckwear badge before your name */
 const HE={tophat:'🎩',fedora:'🎩',bowler:'🎩',widebrim:'🎩',cowboy:'🤠',floppy:'👒',boater:'👒',crown:'👑',newsboy:'🧢',beanie:'🧢',captain:'🧢',headband:'🎽',bandana:'🏴‍☠️'},NE={scarf:'🧣',neckerchief:'🧣',longsilk:'🧣',bowtie:'🎀',stringtie:'🤠',cravat:'🎀'};
 {const st=document.createElement('style');st.textContent='.seat.m .nm[data-look]::before{content:attr(data-look);margin-right:3px}';document.head.appendChild(st)}
 setInterval(()=>{try{const l=look(null),h=find('head',l.head),n=find('neck',l.neck),t=(HE[h.p]||'')+(NE[n.p]&&n.p!=='stringtie'?NE[n.p]:'');
   document.querySelectorAll('.seat.m .nm').forEach(e=>{if(t)e.dataset.look=t;else delete e.dataset.look})}catch(e){}},1500);
}
