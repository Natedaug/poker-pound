/* ===== v30: the Collection — earn felts, card backs, chips, frames, rails, dealer buttons and titles ===== */
/* Art: all original, generated in SVG/CSS (motifs inspired by classic geometric pattern sets such as Hero Patterns and Kenney's CC0 card art; nothing copied). */
const cxp=()=>{if(!PROG.cx||typeof PROG.cx!=='object')PROG.cx={wk:0,wkb:99,wkw:0,arc:0,known:[]};if(!Array.isArray(PROG.cx.known))PROG.cx.known=[];return PROG.cx};
const CXK=[['felt','Table felt'],['back','Card backs'],['chip','Chips'],['frame','Frames'],['rail','Rails'],['btn','Dealer button'],['title','Titles']];
const CXDEF={felt:'green',back:'red',chip:'classic',frame:'none',rail:'wood',btn:'classic',title:'rookie'};
const CXR={common:['Common','#9fb0b3'],rare:['Rare','#4aa3ff'],epic:['Epic','#b06bff'],legendary:['Legendary','#ffb02e']};
const CX=[];const cxAdd=(k,id,n,r,how,a,b,pat,pc)=>CX.push({k,id,n,r,how,a,b,pat,pc});
/* felts: id, name, rarity, how, base, shade, pattern, pattern colour */
[['green','Classic green','common','f','#1b5c4c','#0e3329'],['blue','Midnight blue','common','p1500','#1d4f8f','#0c2748'],['crimson','Crimson','common','p1500','#8f1d2c','#4a0d16'],['slate','Slate','common','p1000','#4a5565','#232a35'],['purple','Purple haze','rare','p2500','#5b2d8f','#2a1347'],['gold','Gold rush','rare','p5000','#9a7a1c','#4d3b0a'],
 ['shack','The Shack','common','v:10','#4f5a2c','#222b12','dots','#00000022'],['pine','Old Pine Road','rare','a:home1','#2f5a34','#142b19','lattice','#ffffff14'],['harbor','Port Meridian','rare','l:8','#14586b','#07252e','waves','#ffffff22'],['carni','Carnival Row','rare','a:page2','#8a1d3a','#3d0a1a','stripes','#ffffff14'],['frost','Frostbite','rare','a:hotd3','#2d6a8a','#102a3a','snow','#ffffff30'],['sunset','Sunset','rare','x:wk:1','#d9603b','#4a1d4a','rays','#ffffff12'],
 ['bayneon','Neon Bay','epic','a:bay','#1a1040','#07041a','grid','#27e6ff33'],['velvet','Sovereign velvet','epic','a:sov','#6b1030','#2a0512','diamond','#e3b23c33'],['aurora','Aurora','epic','a:daily7','#0f6b5b','#2b1556','waves','#b6ffe022'],['starry','Starfield','epic','xb:10','#10204a','#050a1f','stars','#ffe9a055'],['laurel','Champion gold','legendary','x:wkw:1','#a17c1a','#3d2d05','deco','#fff1b455']].forEach(a=>cxAdd('felt',a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7]));
/* card backs */
[['red','Classic red','common','f','#C8202D','#8a111b','stripes'],['blue','Ocean blue','common','p800','#1b5fb8','#0f3a73','stripes'],['green','Forest','common','p800','#1b7a35','#0e4a20','stripes'],['violet','Violet','common','p1500','#7b4bb3','#43246d','stripes'],['black','Black & gold','rare','p2000','#111111','#E3B23C','stripes'],
 ['stars','Lucky stars','common','a:first_win','#14306b','#ffd85a','stars'],['dots','Polka','common','p600','#d8456b','#fff0f4','dots'],['plaid','Plaid','common','h:100','#8a1d1d','#e8d9b0','plaid'],['check','Checker','common','v:25','#151515','#e9e9e9','check'],
 ['diamond','Diamond cut','rare','p2000','#1b3a6b','#8fc7ff','diamond'],['argyle','Argyle','rare','p1800','#2a6b4a','#e9d9a0','argyle'],['hexa','Honeycomb','rare','a:flush','#3b2a6b','#a9f0ff','hexa'],['waves','Seigaiha','rare','l:8','#0f5a7a','#bfeaff','waves'],['rays','Sunburst','rare','a:hiker','#d98a1c','#fff3c0','rays'],
 ['deco','Art deco','epic','a:act2','#0e0e0e','#d9b24c','deco'],['circuit','Circuit','epic','x:arc:25','#06283a','#34f5c5','circuit'],['tiles','Mosaic','epic','a:quads','#5a1d6b','#ffd1ff','tiles'],['royal','Royal court','legendary','a:champ3','#4a0d1e','#ffd36b','deco']].forEach(a=>cxAdd('back',a[0],a[1],a[2],a[3],a[4],a[5],a[6]));
/* chips (seen by everyone at the table) */
[['classic','Classic','common','f'],['ocean','Ocean','common','p1200'],['candy','Candy','common','a:emote'],['glow','Neon glow','rare','p2500'],['gilded','Gilded','rare','p3000'],['ghost','Ghost','rare','x:arc:10'],['ember','Ember','rare','a:itm'],['emerald','Emerald','epic','a:champ'],['obsidian','Obsidian','epic','l:15'],['prism','Prism','legendary','x:wkw:1']].forEach(a=>cxAdd('chip',a[0],a[1],a[2],a[3]));
/* avatar frames (seen by everyone): id, name, rarity, how, ring, outer ring */
SHOP.frame.length=0;
[['none','No frame','common','f','transparent'],['gold','Gold ring','common','p1000','#E3B23C'],['mint','Mint','common','p800','#7ff0c8'],['rose','Rose','common','p800','#ff8fb5'],['sky','Sky','common','h:50','#6ec6ff'],['neon','Neon green','rare','p2000','#39ff88'],['ice','Ice','rare','p2500','#7fdcff'],['flame','Flame','rare','p3000','#ff6a1a'],['pine','Pine','rare','a:home1','#3e8e41','#c9a66b'],['lava','Lava','rare','a:hiker','#ff3b1a','#ffb01a'],['royal','Royal','epic','a:act2','#8a5cff','#e3b23c'],['bay','Neon Bay','epic','a:bay','#00e5ff','#ff2e9a'],['void','Void','epic','l:20','#222222','#9b5cff'],['crown','Crown','legendary','a:champ3','#ffd36b','#fff6c9'],['laurel','Laurel','legendary','x:wkw:1','#ffd36b','#34c26b']].forEach(a=>{cxAdd('frame',a[0],a[1],a[2],a[3],a[4],a[5]);SHOP.frame.push([a[0],a[1],a[3][0]==='p'?+a[3].slice(1):0,a[4],a[5]])});
/* table rails (your view) */
[['wood','Walnut','common','f','#3a2a1c'],['oak','Oak','common','h:30','#8a6a3b'],['mahog','Mahogany','common','p1000','#5a1f14'],['ebony','Ebony','common','p1500','#15110e'],['chrome','Chrome','rare','p3000','#aab4bd'],['marble','Marble','rare','a:sov','#e9e6df'],['gold','Gold trim','epic','a:big_pot','#c9a227','0 0 10px #c9a22788'],['neon','Neon tube','epic','a:bay','#00e5ff','0 0 16px #00e5ffcc']].forEach(a=>cxAdd('rail',a[0],a[1],a[2],a[3],a[4],a[5]));
/* dealer buttons (seen by everyone) */
[['classic','Classic D','common','f','D'],['gold','Gold','common','p1500','D'],['ace','Ace','common','a:learner','♠'],['dice','Dice','common','h:200','⚄'],['star','Star','rare','a:streak3','★'],['skull','Skull','rare','v:50','☠'],['fire','Fire','rare','a:itm','🔥'],['crown','Crown','epic','a:champ','♛']].forEach(a=>cxAdd('btn',a[0],a[1],a[2],a[3],a[4]));
/* titles */
[['rookie','Rookie','common','f'],['student','Student','common','a:learner'],['regular','Regular','common','a:hands100'],['hothand','Hot Hand','common','a:streak3'],['bluffer','Bluffer','common','a:bluffer'],['comeback','Comeback Kid','rare','a:comeback'],['allin','All-In Hero','rare','a:allin_win'],['slayer','Boss Slayer','rare','a:boss1'],['sharp','Sharp Eye','rare','a:hotd3'],['loyal','Dedicated','rare','a:daily7'],['friendly','Everyone’s Friend','rare','m:12'],['grinder','Grinder','rare','h:1000'],['arcader','Arcade Ace','rare','x:arc:25'],['showman','Showdown Regular','rare','x:wk:3'],['tracker','Trail Blazer','rare','a:hiker'],['finalist','Finalist','epic','xb:10'],['shark','Shark','epic','v:200'],['quads','Quad Squad','epic','a:quads'],['highroll','High Roller','epic','a:act2'],['traveler','World Traveller','epic','a:page3'],['lord','Lord of the Manor','epic','a:home4'],['baron','Millionaire','epic','b:1000000'],['podium','On the Podium','epic','xb:3'],['champion','Champion','legendary','a:champ'],['sovereign','Sovereign Champion','legendary','a:champ3'],['showking','Showdown Winner','legendary','x:wkw:1'],['pilgrim','Pilgrim','legendary','g:6']].forEach(a=>cxAdd('title',a[0],a[1],a[2],a[3]));
const cxGet=(k,id)=>CX.find(x=>x.k===k&&x.id===id);
/* rules: how an item is earned */
function cxRule(it){const h=it.how,c=cxp();if(h==='f')return{ok:true,txt:'Free'};if(h[0]==='p')return{price:+h.slice(1),ok:(PROG.shop.own||[]).indexOf(it.k+':'+it.id)>=0,txt:'$'+(+h.slice(1)).toLocaleString('en-GB')};
 const q=h.split(':'),n=+q[q.length-1];let ok=false,cur=0,txt='';
 if(q[0]==='a'){const a=ACH.find(x=>x[0]===q[1]);ok=PROG.ach.indexOf(q[1])>=0;txt='Achievement: '+(a?a[2]+' · '+a[3]:q[1])}
 else if(q[0]==='l'){cur=lvl();ok=cur>=n;txt='Reach level '+n}
 else if(q[0]==='h'){cur=PROG.hands||0;ok=cur>=n;txt='Play '+n.toLocaleString('en-GB')+' hands'}
 else if(q[0]==='v'){cur=PROG.wins||0;ok=cur>=n;txt='Win '+n.toLocaleString('en-GB')+' hands'}
 else if(q[0]==='x'){cur=c[q[1]]||0;ok=cur>=n;txt=q[1]==='wk'?'Finish '+n+' Weekly Showdown'+(n>1?'s':''):q[1]==='wkw'?'Win a Weekly Showdown':'Win '+n+' mini-games'}
 else if(q[0]==='xb'){ok=(c.wkb||99)<=n;txt='Finish top '+n+' in a Weekly Showdown'}
 else if(q[0]==='g'){cur=Object.keys(PROG.pilg||{}).length;ok=cur>=n;txt='Visit all '+n+' Naite shrines (Naite Pilgrimage)'}
 else if(q[0]==='m'){cur=Object.keys(PROG.met||{}).filter(k=>PROG.met[k]>0).length;ok=cur>=n;txt='Meet '+n+' different bots'}
 else if(q[0]==='b'){cur=ACC?(+ACC.bankroll||0)+(+ACC.table_stack||0):0;ok=cur>=n;txt='Hold $'+n.toLocaleString('en-GB')+' in total'}
 return{ok,txt,cur,max:cur!==0||q[0]==='l'||q[0]==='h'||q[0]==='v'||q[0]==='m'?n:0}}
const CX_OPEN=true;   /* creator call: every cosmetic is open in the Collection; flip to false to gate by unlock rules again */
const cxEarned=it=>cxRule(it).ok||(it.how==='f');
const cxHas=it=>CX_OPEN||cxEarned(it);
const cxEqOf=k=>{const e=(PROG.shop&&PROG.shop.eq)||{},id=e[k]||CXDEF[k],it=cxGet(k,id);return it&&cxHas(it)?id:CXDEF[k]}; 
function cxStr(){return [cxEqOf('chip'),cxEqOf('title'),cxEqOf('btn')].join('.')}
/* art */
const cxUrl=(w,h,body)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>')+'")';
const CXP={
 stars:(b)=>[18,18,'<path d="M9 3l1.6 3.6 3.9.4-2.9 2.6.8 3.8L9 11.4 5.6 13.4l.8-3.8L3.5 7l3.9-.4z" fill="'+b+'"/>'],
 dots:(b)=>[12,12,'<circle cx="6" cy="6" r="2.2" fill="'+b+'"/>'],
 plaid:(b)=>[16,16,'<rect y="3" width="16" height="3" fill="'+b+'" opacity=".55"/><rect x="3" width="3" height="16" fill="'+b+'" opacity=".55"/><rect y="10" width="16" height="1" fill="'+b+'"/><rect x="10" width="1" height="16" fill="'+b+'"/>'],
 check:(b)=>[16,16,'<rect width="8" height="8" fill="'+b+'"/><rect x="8" y="8" width="8" height="8" fill="'+b+'"/>'],
 diamond:(b)=>[16,16,'<path d="M8 1L15 8 8 15 1 8z" fill="none" stroke="'+b+'" stroke-width="1.3"/>'],
 argyle:(b)=>[20,20,'<path d="M10 0L20 10 10 20 0 10z" fill="'+b+'" opacity=".45"/><path d="M0 0L20 20M20 0L0 20" stroke="'+b+'" stroke-width=".8"/>'],
 hexa:(b)=>[14,24,'<path d="M7 0v6l7 4v8l-7 4-7-4v-8l7-4M7 6L0 10M7 24v0" fill="none" stroke="'+b+'" stroke-width="1.1"/>'],
 waves:(b)=>[20,10,'<path d="M0 10a10 10 0 0 1 20 0M3 10a7 7 0 0 1 14 0M6 10a4 4 0 0 1 8 0" fill="none" stroke="'+b+'" stroke-width="1"/>'],
 rays:(b)=>[20,20,'<path d="M10 10L10 0M10 10L20 10M10 10L10 20M10 10L0 10M10 10L17 3M10 10L17 17M10 10L3 17M10 10L3 3" stroke="'+b+'" stroke-width="1"/>'],
 deco:(b)=>[20,12,'<path d="M0 12A10 10 0 0 1 20 12M3 12A7 7 0 0 1 17 12M6 12A4 4 0 0 1 14 12M10 12V4" fill="none" stroke="'+b+'" stroke-width="1"/>'],
 circuit:(b)=>[20,20,'<path d="M0 5H8V12H20M10 20V15H15M5 0V3" fill="none" stroke="'+b+'" stroke-width="1"/><circle cx="8" cy="12" r="1.6" fill="'+b+'"/><circle cx="15" cy="15" r="1.6" fill="'+b+'"/>'],
 tiles:(b)=>[16,16,'<path d="M1 15V1H15V12H4V4H12V9H7" fill="none" stroke="'+b+'" stroke-width="1.2"/>'],
 grid:(b)=>[28,28,'<path d="M0 .5H28M.5 0V28" stroke="'+b+'" stroke-width="1"/>'],
 lattice:(b)=>[18,18,'<path d="M0 0L18 18M18 0L0 18" stroke="'+b+'" stroke-width="1"/>'],
 snow:(b)=>[22,22,'<circle cx="4" cy="5" r="1.4" fill="'+b+'"/><circle cx="15" cy="12" r="1" fill="'+b+'"/><circle cx="9" cy="19" r="1.7" fill="'+b+'"/>'],
 stripes:(b)=>[16,16,'<path d="M0 8H16" stroke="'+b+'" stroke-width="8"/>']};
const cxLayer=(pat,col,scale)=>{const f=CXP[pat];if(!f)return null;const a=f(col),s=scale||1;return cxUrl(a[0],a[1],a[2])+' 0 0/'+Math.round(a[0]*s)+'px '+Math.round(a[1]*s)+'px'};
const cxBack=it=>{if(!it)it=cxGet('back','red');if(it.pat==='stripes')return 'repeating-linear-gradient(45deg,'+it.a+','+it.a+' 4px,'+it.b+' 4px,'+it.b+' 8px)';return cxLayer(it.pat,it.b,.7)+','+it.a};
const cxFeltLayer=it=>it&&it.pat?cxLayer(it.pat,it.pc,1.3):'linear-gradient(#0000,#0000)';
function applyCosmetics(){const e=Object.assign({},CXDEF),r=document.documentElement.style;Object.keys(CXDEF).forEach(k=>{e[k]=cxEqOf(k)});
 const f=cxGet('felt',e.felt),b=cxGet('back',e.back),rl=cxGet('rail',e.rail);
 r.setProperty('--f1',f.a);r.setProperty('--f2',f.b);r.setProperty('--fp',cxFeltLayer(f));r.setProperty('--bk',cxBack(b));r.setProperty('--b1',b.a);r.setProperty('--b2',b.b);
 r.setProperty('--rail',rl.a);r.setProperty('--railfx',rl.b||'0 0 0 #0000')}
{const st=document.createElement('style');st.id='cxcss';st.textContent=`
#table{background:var(--fp,linear-gradient(#0000,#0000)),radial-gradient(ellipse at 50% 45%,var(--f1,#1b5c4c),var(--f2,#0e3329) 72%)!important;border-color:var(--rail,#3a2a1c)!important;box-shadow:inset 0 0 40px #000a,0 6px 20px #000a,var(--railfx,0 0 0 #0000)!important}
.card.back{background:var(--bk,repeating-linear-gradient(45deg,var(--b1,#C8202D),var(--b1,#C8202D) 4px,var(--b2,#8a111b) 4px,var(--b2,#8a111b) 8px))!important}
.seat[data-cs=ocean] .col i{filter:hue-rotate(170deg)}
.seat[data-cs=candy] .col i{filter:hue-rotate(300deg) saturate(1.5);background-image:linear-gradient(90deg,#fff8 0 25%,#0000 25% 50%,#fff8 50% 75%,#0000 75%)!important}
.seat[data-cs=glow] .col i{filter:saturate(1.8) brightness(1.15);box-shadow:0 0 4px 1px #fff9}
.seat[data-cs=gilded] .col i{filter:sepia(.9) saturate(2.6) brightness(1.15);box-shadow:0 0 3px #ffd36b}
.seat[data-cs=ghost] .col i{opacity:.55;box-shadow:0 0 5px #fffc}
.seat[data-cs=ember] .col i{filter:hue-rotate(-25deg) saturate(2.2);box-shadow:0 0 5px #ff6a1a}
.seat[data-cs=emerald] .col i{filter:hue-rotate(80deg) saturate(1.6) brightness(1.1);box-shadow:0 0 3px #3ddc84}
.seat[data-cs=obsidian] .col i{filter:grayscale(1) brightness(.45) contrast(1.5);box-shadow:0 0 0 1px #e3b23c}
.seat[data-cs=prism] .col i{animation:cxhue 3s linear infinite;box-shadow:0 0 5px #fff9}
@keyframes cxhue{to{filter:hue-rotate(360deg) saturate(2)}}
@media(prefers-reduced-motion:reduce){.seat[data-cs=prism] .col i{animation:none}}
.seat[data-bt] .info u,.cxbt{font-size:0}.seat[data-bt] .info u::after,.cxbt::after{font-size:10px;line-height:1}
.seat[data-bt=gold] .info u,.cxbt[data-b=gold]{background:linear-gradient(#ffe38a,#c9961a);box-shadow:0 0 6px #ffcf4a}
.seat[data-bt=gold] .info u::after,.cxbt[data-b=gold]::after{content:'D'}
.seat[data-bt=ace] .info u::after,.cxbt[data-b=ace]::after{content:'♠'}
.seat[data-bt=dice] .info u::after,.cxbt[data-b=dice]::after{content:'⚄';font-size:12px}
.seat[data-bt=star] .info u,.cxbt[data-b=star]{background:#ffd36b}.seat[data-bt=star] .info u::after,.cxbt[data-b=star]::after{content:'★'}
.seat[data-bt=skull] .info u,.cxbt[data-b=skull]{background:#222;color:#fff}.seat[data-bt=skull] .info u::after,.cxbt[data-b=skull]::after{content:'☠'}
.seat[data-bt=fire] .info u,.cxbt[data-b=fire]{background:#ff6a1a}.seat[data-bt=fire] .info u::after,.cxbt[data-b=fire]::after{content:'🔥';font-size:9px}
.seat[data-bt=crown] .info u,.cxbt[data-b=crown]{background:#ffd36b;box-shadow:0 0 7px #ffd36b}.seat[data-bt=crown] .info u::after,.cxbt[data-b=crown]::after{content:'♛';font-size:11px}
.cxbt{display:inline-flex;width:20px;height:20px;border-radius:50%;background:var(--gold);color:#111;align-items:center;justify-content:center}.cxbt[data-b=classic]{font-size:11px;font-weight:800}
/* collection panel */
.cxtop{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;margin-bottom:6px}.cxtop b{font-size:15px}
.cxpv{border-radius:14px;padding:12px;background:#0006;display:flex;flex-direction:column;align-items:center;gap:8px}
.cxtbl{width:100%;max-width:290px;height:104px;border-radius:60px/46px;border:6px solid var(--rail);background:var(--fp),radial-gradient(ellipse at 50% 45%,var(--f1),var(--f2) 72%);box-shadow:inset 0 0 22px #000a,var(--railfx);position:relative;display:flex;align-items:center;justify-content:center;gap:12px}
.cxcd{display:flex}.cxcd i{width:26px;height:37px;border-radius:4px;border:2px solid var(--cream);display:block;margin-left:-8px;box-shadow:0 2px 4px #0008}.cxcd i:first-child{margin-left:0;transform:rotate(-6deg)}.cxcd i:last-child{transform:rotate(6deg)}
.cxch{display:flex;gap:2px;align-items:flex-end}.cxch .col{display:flex;flex-direction:column-reverse}.cxch .col i{display:block;width:12px;height:4px;margin-top:-1px;border-radius:2px}
.cxme{display:flex;align-items:center;gap:9px}.cxav{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:21px}.cxme small{opacity:.85;font-size:13px}
.cxdet{margin:8px 0;padding:10px 12px;border-radius:12px;background:#0007;display:flex;gap:10px;align-items:center;text-align:left}.cxdet>div{flex:1;min-width:0}.cxdet b{font-size:15px}.cxdet small{display:block;opacity:.85;line-height:1.4;font-size:12.5px}.cxdet button{padding:11px 14px;font-size:14px;white-space:nowrap}.cxdet button:disabled{opacity:1;background:#2c5a3d;color:#e9ffe9}
.cxrar{font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.cxtabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;-webkit-overflow-scrolling:touch}.cxtabs button{flex:0 0 auto;padding:9px 12px;font-size:13px;border-radius:99px;background:#0006;color:var(--cream)}.cxtabs button.on{background:var(--gold);color:#111;font-weight:800}
.cxg{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:7px}
.cxi{background:#0006;color:var(--cream);border-radius:11px;padding:8px 3px 6px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;outline:2px solid transparent;min-height:84px;position:relative}.cxi.on{outline-color:var(--gold)}.cxi.sel{outline-color:#fff}.cxi.lk{opacity:.9}.cxi.lk .sw{filter:grayscale(.6) brightness(.8)}
.cxi .sw{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;overflow:hidden;border:1px solid #fff3}.cxi .cxch .col i{width:16px;height:5px}.cxi .sw.cd{border-radius:5px;width:32px;height:44px;border:2px solid var(--cream)}
.cxi b{font-size:11px;line-height:1.15;text-align:center}.cxi .ck{position:absolute;top:3px;right:5px;font-size:10px}.cxi .lkm{position:absolute;top:2px;left:5px;font-size:11px}
.cxt{display:block;font-size:11px;opacity:.8;margin-top:1px}
`;document.head.append(st)}
/* seats carry the owner's chip style and dealer button */
{const _u=updSeat;updSeat=function(p,i,pos){_u.apply(this,arguments);try{const s=$('s'+pos);if(!s)return;const z=(p&&p.cx||'').split('.'),cs=z[0]&&z[0]!=='classic'?z[0]:'',bt=z[2]&&z[2]!=='classic'?z[2]:'';if((s.dataset.cs||'')!==cs){if(cs)s.dataset.cs=cs;else delete s.dataset.cs}if((s.dataset.bt||'')!==bt){if(bt)s.dataset.bt=bt;else delete s.dataset.bt}}catch(e){}}}
/* swatches and preview */
const cxSw=(it,pe)=>{const d=document.createElement('div');d.className='sw';
 if(it.k==='felt'){d.style.background=cxFeltLayer(it)+',radial-gradient(circle,'+it.a+','+it.b+')'}
 else if(it.k==='back'){d.className='sw cd';d.style.background=cxBack(it)}
 else if(it.k==='chip'){d.style.background='#0000';d.style.border='0';d.innerHTML='<div class="cxch" style="gap:2px"><div class="col">'+['#F5EBD0','#C8202D','#2f8f6f','#7b4bb3'].map(c=>'<i style="background:'+c+'"></i>').join('')+'</div></div>';d.firstChild.dataset.cs=it.id;d.firstChild.className='cxch seat';d.firstChild.style.cssText='background:none;width:auto;position:static;transform:none;padding:0;border:0;box-shadow:none'}
 else if(it.k==='frame'){d.style.cssText='background:#2b4d7a;width:34px;height:34px;margin:5px;'+(it.id==='none'?'':'box-shadow:0 0 0 2px '+it.a+(it.b?',0 0 0 4px '+it.b:'')+',0 0 8px '+(it.b||it.a));d.textContent='🙂'}
 else if(it.k==='rail'){d.style.cssText='background:#0e3329;border:6px solid '+it.a+';box-shadow:'+(it.b||'none')}
 else if(it.k==='btn'){d.style.background='transparent';d.style.border='0';d.innerHTML='<span class="cxbt" data-b="'+it.id+'">'+(it.id==='classic'?'D':'')+'</span>'}
 else{d.style.cssText='width:auto;height:auto;border-radius:6px;padding:5px 6px;font-size:11px;background:#fff1;font-weight:700;text-align:center;line-height:1.2';d.textContent=it.n}
 return d};
function cxPreview(sel){const e={};Object.keys(CXDEF).forEach(k=>{e[k]=cxEqOf(k)});if(sel)e[sel.k]=sel.id;
 const f=cxGet('felt',e.felt),b=cxGet('back',e.back),rl=cxGet('rail',e.rail),fr=cxGet('frame',e.frame),ch=cxGet('chip',e.chip),bt=cxGet('btn',e.btn),ti=cxGet('title',e.title);
 const d=document.createElement('div');d.className='cxpv';
 d.innerHTML='<div class="cxtbl" style="--f1:'+f.a+';--f2:'+f.b+';--fp:'+cxFeltLayer(f).replace(/"/g,'&quot;')+';--rail:'+rl.a+';--railfx:'+(rl.b||'0 0 0 #0000')+'"><div class="cxcd"><i style="background:'+cxBack(b).replace(/"/g,'&quot;')+'"></i><i style="background:'+cxBack(b).replace(/"/g,'&quot;')+'"></i></div><div class="cxch seat" data-cs="'+ch.id+'" style="position:static;background:none;border:0;box-shadow:none;padding:0;width:auto;transform:none"><div class="col">'+['#F5EBD0','#C8202D','#2f8f6f','#7b4bb3','#E3B23C'].map(c=>'<i style="background:'+c+'"></i>').join('')+'</div><div class="col">'+['#F5EBD0','#C8202D','#2f8f6f'].map(c=>'<i style="background:'+c+'"></i>').join('')+'</div></div><span class="cxbt" data-b="'+bt.id+'" style="position:absolute;right:16px;top:8px">'+(bt.id==='classic'?'D':'')+'</span></div>'
  +'<div class="cxme"><div class="cxav" style="background:'+((ACC&&ACC.color)||'#2b4d7a')+';'+(fr.id==='none'?'':'box-shadow:0 0 0 2px '+fr.a+(fr.b?',0 0 0 4px '+fr.b:'')+',0 0 8px '+(fr.b||fr.a))+'">'+esc((ACC&&ACC.avatar)||'🙂')+'</div><div><b>'+esc((ACC&&ACC.username)||'You')+'</b><small style="display:block">'+esc(ti.n)+'</small></div></div>';
 return d}
let cxTab='felt',cxSel=null,cxBusy=0;
function cxCount(){let h=0;CX.forEach(it=>{if(cxEarned(it))h++});return [h,CX.length]}
function drawShop(){const root=$('shoplist');root.innerHTML='';const hd=document.querySelector('#shoppanel .ph span');if(hd)hd.textContent='Collection';
 $('shopbank').textContent='';$('shopbank').style.display='none';const c=cxCount(),top=document.createElement('div');top.className='cxtop';top.innerHTML='<b>'+(CX_OPEN?'Everything is open · ✦ '+c[0]+' / '+c[1]+' earned':c[0]+' / '+c[1]+' unlocked')+'</b><span>'+(ACC?money(ACC.bankroll):'Sign in to buy')+'</span>';root.append(top);
 const eq=cxSel&&cxSel.k===cxTab?cxSel:null;root.append(cxPreview(eq));
 const det=document.createElement('div');det.className='cxdet';root.append(det);
 const tabs=document.createElement('div');tabs.className='cxtabs';CXK.forEach(k=>{const b=document.createElement('button');b.textContent=k[1];b.className=cxTab===k[0]?'on':'';b.onclick=()=>{cxTab=k[0];cxSel=null;drawShop()};tabs.append(b)});root.append(tabs);
 const g=document.createElement('div');g.className='cxg';root.append(g);
 const cur=cxEqOf(cxTab),R={common:0,rare:1,epic:2,legendary:3};
 CX.filter(it=>it.k===cxTab).forEach(it=>{const rule=cxRule(it),has=cxHas(it),b=document.createElement('button');b.className='cxi'+(cur===it.id?' on':'')+(cxSel&&cxSel.k===it.k&&cxSel.id===it.id?' sel':'')+(!has&&!rule.price?' lk':'');
  const swe=cxSw(it);if(it.k==='title'&&it.r!=='common')swe.style.color=CXR[it.r][1];b.append(swe);if(it.k!=='title'){const nm=document.createElement('b');nm.textContent=it.n;nm.style.color=it.r==='common'?'':CXR[it.r][1];b.append(nm)}
  if(cur===it.id){const k=document.createElement('span');k.className='ck';k.textContent='✓';b.append(k)}else if(!has){const k=document.createElement('span');k.className='lkm';k.textContent=rule.price?'$':'🔒';b.append(k)}else if(CX_OPEN&&it.how!=='f'&&cxEarned(it)){const k=document.createElement('span');k.className='lkm';k.textContent='✦';b.append(k)}
  b.onclick=()=>{cxSel={k:it.k,id:it.id};drawShop()};g.append(b)});
 /* details for the selected item (or the equipped one) */
 const it=cxGet(cxTab,(cxSel&&cxSel.k===cxTab)?cxSel.id:cur),rule=cxRule(it),has=cxHas(it),eqd=cur===it.id;
 const rar=CXR[it.r];let how=rule.price?(has?'Owned':'Buy for $'+rule.price.toLocaleString('en-GB')):has?(it.how==='f'?'Free':'Unlocked: '+rule.txt):rule.txt+(rule.max?' ('+Math.min(rule.cur,rule.max).toLocaleString('en-GB')+' / '+rule.max.toLocaleString('en-GB')+')':'');
 det.innerHTML='<div><span class="cxrar" style="color:'+rar[1]+'">'+rar[0]+'</span><b style="display:block">'+esc(it.n)+'</b><small>'+esc(how)+'</small><small id="cxerr" style="color:#ff9a9a"></small></div>';
 const bt=document.createElement('button');if(eqd){bt.textContent='Equipped';bt.disabled=true}else if(has){bt.textContent='Equip';bt.onclick=()=>cxEquip(it)}else if(rule.price){bt.textContent='Buy $'+rule.price.toLocaleString('en-GB');bt.onclick=()=>cxBuy(it,rule.price)}else{bt.textContent='🔒';bt.disabled=true}
 det.append(bt)}
function cxEquip(it){PROG.shop.eq=Object.assign({},PROG.shop.eq||{},{[it.k]:it.id});cxSel=null;applyCosmetics();saveProg(true);drawShop();try{drawAcct()}catch(e){}}
async function cxBuy(it,price){if(cxBusy)return;if(!ACC){$('cxerr').textContent='Sign in to buy.';return}cxBusy=1;
 try{ACC.bankroll=+await rpc('spend',{amount:price,item:it.k+':'+it.id});PROG.shop.own.push(it.k+':'+it.id);toast('🎨 '+it.n+' is yours');cxEquip(it)}catch(x){const m=$('cxerr');if(m)m.textContent=/insufficient/i.test((x&&x.message)||'')?'Not enough $.':((x&&x.message)||'Could not buy')}cxBusy=0}
/* quiet "new unlock" toast */
let cxFirst=true;
function cxCheck(){try{if(!PROG||!PROG.ach)return;const c=cxp(),known=c.known,now=CX.filter(it=>it.how!=='f'&&it.how[0]!=='p'&&cxEarned(it));
 const fresh=now.filter(it=>known.indexOf(it.k+':'+it.id)<0);if(!fresh.length)return;fresh.forEach(it=>known.push(it.k+':'+it.id));
 if(cxFirst&&known.length===fresh.length&&fresh.length>2){cxFirst=false;return}cxFirst=false;
 toast(fresh.length===1?'🎨 New in your Collection: '+fresh[0].n+' ('+CXK.find(x=>x[0]===fresh[0].k)[1].toLowerCase()+')':'🎨 '+fresh.length+' new cosmetics unlocked')}catch(e){}}
{const _s=saveProg;saveProg=function(){const r=_s.apply(this,arguments);cxCheck();return r}}
/* counters: Showdown results and arcade wins */
{const _f=wkFinish;wkFinish=function(place,quit){const was=MP&&MP.tour&&MP.tour.fin;const r=_f.apply(this,arguments);try{if(!was&&MP&&MP.tour&&MP.tour.fin&&MP.tour.wk){const c=cxp();c.wk++;const p=Math.max(1,Math.min(place,WK.field));if(p<(c.wkb||99))c.wkb=p;if(p===1)c.wkw++;saveProg(true)}}catch(e){}return r}}
{const _z=zResult;zResult=function(id,b,stake,mult,msg){_z.apply(this,arguments);try{if(mult>1){const c=cxp();c.arc=(c.arc||0)+1;if(c.arc%5===0)saveProg(false)}}catch(e){}}}
/* load/apply */
{const _l=loadProg;loadProg=function(){const r=_l.apply(this,arguments);try{applyCosmetics();cxCheck()}catch(e){}return r}}
{const _d=drawAcct;drawAcct=function(){_d.apply(this,arguments);try{const nl=document.querySelector('#acct .nl');if(nl&&!nl.parentNode.querySelector('.cxt')){const t=document.createElement('span');t.className='cxt';t.textContent=cxGet('title',cxEqOf('title')).n;nl.parentNode.insertBefore(t,nl.nextSibling)}}catch(e){}}}
$('bshop').textContent='🎨 Collection';
try{applyCosmetics()}catch(e){}
