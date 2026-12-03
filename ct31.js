/* ===== v31: clean modern base + a style per town (the Shack keeps its dusty western easter-egg look) ===== */
let TSON=true;try{TSON=localStorage.getItem('pp_ts')!=='0'}catch(e){}
PREFK.push('pp_ts');
const THM={modern:null,
 western:{bg:'#21140b',gold:'#d9822b',cream:'#f4e3c1',red:'#a8321f',disp:'Rye',felt:['#56602d','#262c11'],rail:['#5b3a1e',''],tt:0},
 harbor:{bg:'#0a1d29',gold:'#ff7a59',cream:'#eaf6f8',red:'#d9483a',disp:'Outfit',felt:['#157a8c','#08303c'],rail:['#d8d2c2','']},
 carnival:{bg:'#2a0f1f',gold:'#ffcc33',cream:'#fff4e0',red:'#ff3d6e',disp:'Fredoka',felt:['#a3254f','#4a0e26'],rail:['#ffcc33','']},
 neon:{bg:'#07041a',gold:'#27e6ff',cream:'#eaf6ff',red:'#ff2e9a',disp:'Orbitron',felt:['#1a1040','#07041a'],rail:['#27e6ff','0 0 16px #27e6ffcc'],tt:1},
 sov:{bg:'#0b0b0e',gold:'#d9b24c',cream:'#f3ecd8',red:'#9c1c3a',disp:'Cormorant Garamond',felt:['#5e0f2c','#240510'],rail:['#d9b24c',''],tt:1}};
const THF={western:'Rye',harbor:'Outfit:wght@600;700',carnival:'Fredoka:wght@500;700',neon:'Orbitron:wght@600;800',sov:'Cormorant+Garamond:wght@600;700'};
const thFor=sc=>/^(shack|shackin)$/.test(sc||'')?'western':/^(port|hall_port)$/.test(sc||'')?'harbor':/^(fair|hall_fair)$/.test(sc||'')?'carnival':/^(bay|hall_bay)$/.test(sc||'')?'neon':/^(sov|hall_sov)$/.test(sc||'')?'sov':'modern';
let thCur='modern';
function setTheme(n){if(!TSON)n='modern';if(!THM[n])n='modern';thCur=n;const t=THM[n],r=document.documentElement,s=r.style;
 ['--bg','--gold','--cream','--red','--disp'].forEach(k=>s.removeProperty(k));
 if(t){s.setProperty('--bg',t.bg);s.setProperty('--gold',t.gold);s.setProperty('--cream',t.cream);s.setProperty('--red',t.red);s.setProperty('--disp',"'"+t.disp+"'");
  if(THF[n]&&!document.getElementById('thf-'+n)){const l=document.createElement('link');l.id='thf-'+n;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+THF[n]+'&display=swap';document.head.append(l)}}
 if(n==='modern')r.removeAttribute('data-th');else r.setAttribute('data-th',n);
 r.setAttribute('data-tt',t&&t.tt?'1':'0');
 try{applyCosmetics()}catch(e){}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t?t.bg:'#0A1F1A'}
{const _a=applyCosmetics;applyCosmetics=function(){_a.apply(this,arguments);try{const t=THM[thCur];if(!t)return;const s=document.documentElement.style;
  if(cxEqOf('felt')==='green'){s.setProperty('--f1',t.felt[0]);s.setProperty('--f2',t.felt[1]);s.setProperty('--fp','linear-gradient(#0000,#0000)')}
  if(cxEqOf('rail')==='wood'){s.setProperty('--rail',t.rail[0]);s.setProperty('--railfx',t.rail[1]||'0 0 0 #0000')}}catch(e){}}}
const thApply=()=>setTheme(TW&&TW.open?thFor(TW.sc):thCur);
{const _s=twScene;twScene=function(){const r=_s.apply(this,arguments);try{setTheme(thFor(TW.sc))}catch(e){}return r}}
{const _o=openTown;openTown=function(){const r=_o.apply(this,arguments);try{if(TW.open)setTheme(thFor(TW.sc))}catch(e){}return r}}
{const _h=hideTown;hideTown=function(){const r=_h.apply(this,arguments);try{if(!TW.fromTown)setTheme('modern')}catch(e){}return r}}
/* settings switch */
{const row=document.querySelector('#hap')&&document.querySelector('#hap').closest('.srow');if(row){const r2=row.cloneNode(true);r2.firstElementChild.textContent='Town styles';const b=r2.querySelector('button');b.id='tstyle';row.after(r2);
  const dr=()=>{b.textContent=TSON?'On':'Off';b.classList.toggle('on',TSON)};dr();
  b.onclick=()=>{TSON=!TSON;try{localStorage.setItem('pp_ts',TSON?'1':'0')}catch(e){}dr();setTheme(TW&&TW.open?thFor(TW.sc):'modern')};
  const _d=drawSettings;drawSettings=function(){_d.apply(this,arguments);dr()}}}
/* styles */
{const st=document.createElement('style');st.textContent=`
.logo,.ph span,.sec,.twnote b,.trow b,.progcard b,.campcard .cc-h b,#crt,.cm-nm,#twlv,#hero b{font-family:var(--disp,Poppins),Poppins,system-ui,sans-serif}
[data-tt="1"] .logo,[data-tt="1"] .ph span,[data-tt="1"] .sec,[data-tt="1"] .twnote b,[data-tt="1"] .trow b,[data-tt="1"] #hero b{text-transform:uppercase;letter-spacing:.07em}
[data-th=western] button,[data-th=western] input,[data-th=western] select,[data-th=western] .twnote,[data-th=western] .trow,[data-th=western] .progcard,[data-th=western] .cxi,[data-th=western] .cxdet,[data-th=western] .cmcard{border-radius:4px}
[data-th=sov] button,[data-th=sov] input,[data-th=sov] select,[data-th=sov] .twnote,[data-th=sov] .trow,[data-th=sov] .progcard,[data-th=sov] .cxi,[data-th=sov] .cxdet,[data-th=sov] .cmcard{border-radius:4px}
[data-th=carnival] button{border-radius:18px}
[data-th=neon] #ctl button:not(:disabled),[data-th=neon] #twpanel button,[data-th=neon] .cmcard button,[data-th=neon] #hero button{box-shadow:0 0 10px color-mix(in srgb,var(--gold) 45%,transparent)}
[data-th=neon] .logo{text-shadow:0 0 12px color-mix(in srgb,var(--gold) 70%,transparent)}
[data-th=western] .logo,[data-th=western] .ph span{font-weight:400}
/* modern menu: one quiet card style, one primary action */
#menu .progcard:not(#wkrow),#menu .campcard,#menu .worldcard,#menu .trow:not(#wkrow):not(.townrow),#menu .hotdcard,#menu .clonecard{border:1px solid #ffffff1c!important;background:#ffffff0a!important;box-shadow:none!important;animation:none!important;border-radius:14px!important}
#menu .progcard b{color:var(--cream)!important}
#menu #btro{background:#ffffff16;color:var(--cream)}
#hero{background:linear-gradient(135deg,color-mix(in srgb,var(--gold) 26%,var(--bg)),color-mix(in srgb,var(--bg) 92%,#fff));border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;text-align:left}
#hero b{font-size:21px;font-weight:800}#hero small{opacity:.85;font-size:13.5px;line-height:1.45}
#hero button{background:var(--gold);color:#111;font-size:16px;padding:14px;border-radius:12px;min-height:48px}
`;document.head.append(st)}
/* hero: play now */
{const tr=document.querySelector('#menu .townrow');if(tr&&!$('hero')){const h=document.createElement('div');h.id='hero';h.innerHTML='<b>Play now</b><small>Six seats with friendly bots. Friends can join any time.</small><button id="heroplay">Play</button>';tr.before(h);
 $('heroplay').onclick=async()=>{if(MP)return;await createTable('holdem',6,0);if(MP&&MP.isHost){for(let i=0;i<3;i++)MP.q.push({k:'bot'});setTimeout(()=>{try{if(MP&&MP.idle&&over)newHand()}catch(e){}},300)}}}}
setTheme('modern');
