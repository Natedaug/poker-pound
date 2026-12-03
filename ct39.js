/* ---------- v39: Collection, made clear and fun ---------- */
const CXI={felt:'🟩',back:'🂠',chip:'🪙',frame:'🖼️',rail:'🪵',btn:'⚪',title:'🏷️'};
const CXS={felt:'Felt',back:'Backs',chip:'Chips',frame:'Frames',rail:'Rails',btn:'Dealer',title:'Titles'};
const CXW={felt:'Your table',back:'Your cards',chip:'Your chips',frame:'Your avatar ring',rail:'Your table rail',btn:'Your dealer button',title:'Your title'};
let cxFil='all';
const cxShort=(it,r)=>{if(r.price)return'$'+r.price.toLocaleString('en-US');let t=r.txt||'';t=t.replace(/^Achievement: /,'').split(' · ')[0];return t};
const cxFrac=r=>r.max?Math.max(0,Math.min(1,(r.cur||0)/r.max)):0;
function cxNext(){let best=null,bf=-1;CX.forEach(it=>{if(cxHas(it)||it.how==='f'||it.how[0]==='p')return;const r=cxRule(it);if(!r.max)return;const f=cxFrac(r);if(f<1&&f>bf){bf=f;best=it}});
 if(!best)best=CX.find(it=>!cxHas(it)&&it.how!=='f'&&it.how[0]!=='p');return best}
function drawShop(){
 const root=$('shoplist');root.innerHTML='';const hd=document.querySelector('#shoppanel .ph span');if(hd)hd.textContent='🎨 Collection';
 $('shopbank').textContent='';$('shopbank').style.display='none';
 const bank=ACC?(+ACC.bankroll||0):0,cnt=cxCount(),pct=Math.round(cnt[0]/cnt[1]*100);
 const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 /* intro */
 const hero=el('div','cxhero','<div class="cxh1"><b>Make your table yours</b><span class="cxbk">'+(ACC?'💰 '+money(bank):'<i>Sign in to buy</i>')+'</span></div><small>Felts, card backs, chips and frames show up in real games, and other players see your chips, frame and title. Tap anything to try it on, even locked ones.</small><div class="cxbar" role="progressbar" aria-valuenow="'+cnt[0]+'" aria-valuemax="'+cnt[1]+'"><i style="width:'+pct+'%"></i></div><div class="cxbl"><span>'+cnt[0]+' of '+cnt[1]+' collected</span><span>'+pct+'%</span></div>');
 root.append(hero);
 /* sticky stage: live preview and the selected item */
 const eq=cxSel&&cxSel.k===cxTab?cxSel:null,stage=el('div','cxstage');stage.append(cxPreview(eq));
 const cur=cxEqOf(cxTab),sid=(cxSel&&cxSel.k===cxTab)?cxSel.id:cur,it=cxGet(cxTab,sid),rule=cxRule(it),has=cxHas(it),eqd=cur===it.id,rar=CXR[it.r];
 const det=el('div','cxdet');
 let how,bar='';
 if(rule.price)how=has?'You own this':'Buy it for $'+rule.price.toLocaleString('en-US');
 else if(has)how=it.how==='f'?'Free to everyone':cxEarned(it)?'✦ Earned · '+cxShort(it,rule):'Open to everyone · earn it for a ✦ ('+rule.txt+')';
 else{how='🔒 '+rule.txt;if(rule.max)bar='<div class="cxbar sm"><i style="width:'+Math.round(cxFrac(rule)*100)+'%"></i></div><small>'+Math.min(rule.cur||0,rule.max).toLocaleString('en-US')+' / '+rule.max.toLocaleString('en-US')+'</small>'}
 det.innerHTML='<div><span class="cxrar" style="color:'+rar[1]+'">● '+rar[0]+' · '+CXW[it.k]+'</span><b style="display:block">'+esc(it.n)+'</b><small>'+esc(how)+'</small>'+bar+'<small id="cxerr" style="color:#ff9a9a"></small>'+(!eqd&&!eq?'':(!eqd?'<small class="cxpvl">👀 Previewing above. Not equipped yet.</small>':''))+'</div>';
 const bt=document.createElement('button');
 if(eqd){bt.textContent='✓ Equipped';bt.disabled=true}else if(has){bt.textContent='Equip';bt.className='go';bt.onclick=()=>cxEquip(it)}else if(rule.price){bt.textContent='Buy $'+rule.price.toLocaleString('en-US');bt.className='go';bt.onclick=()=>cxBuy(it,rule.price);if(ACC&&bank<rule.price){bt.disabled=true;bt.textContent='Need $'+rule.price.toLocaleString('en-US')}}else{bt.textContent='🔒 Locked';bt.disabled=true}
 det.append(bt);stage.append(det);root.append(stage);
 /* categories */
 const tabs=el('div','cxtabs');tabs.setAttribute('role','tablist');
 CXK.forEach(k=>{const all=CX.filter(x=>x.k===k[0]),have=all.filter(cxEarned).length,b=el('button',cxTab===k[0]?'on':'','<span class="ti">'+CXI[k[0]]+'</span><b>'+CXS[k[0]]+'</b><small>'+have+'/'+all.length+'</small>');b.setAttribute('role','tab');b.setAttribute('aria-selected',cxTab===k[0]?'true':'false');b.onclick=()=>{cxTab=k[0];cxSel=null;drawShop()};tabs.append(b)});root.append(tabs);
 /* filter */
 const items=CX.filter(x=>x.k===cxTab),mine=items.filter(cxEarned).length,fl=el('div','cxfil');
 [['all','All '+items.length],['mine','✦ Earned '+mine],['earn','To earn '+(items.length-mine)]].forEach(f=>{const b=el('button',cxFil===f[0]?'on':'',f[1]);b.onclick=()=>{cxFil=f[0];drawShop()};fl.append(b)});root.append(fl);
 /* grid */
 const g=el('div','cxg');let shown=0;
 items.forEach(x=>{const has=cxHas(x),r=cxRule(x);if(cxFil==='mine'&&!cxEarned(x))return;if(cxFil==='earn'&&cxEarned(x))return;shown++;
  const isOn=cur===x.id,isSel=cxSel&&cxSel.k===x.k&&cxSel.id===x.id,b=el('button','cxi'+(isOn?' on':'')+(isSel?' sel':'')+(!has&&!r.price?' lk':''));
  b.style.setProperty('--rc',CXR[x.r][1]);b.setAttribute('aria-label',x.n+', '+CXR[x.r][0]+', '+(isOn?'equipped':has?'owned':r.price?'costs $'+r.price:'locked: '+r.txt));
  const sw=cxSw(x);if(x.k==='title'&&x.r!=='common')sw.style.color=CXR[x.r][1];b.append(sw);
  if(x.k!=='title')b.append(el('b','nm',esc(x.n)));
  let st;if(isOn)st='<em class="s on">✓ Equipped</em>';else if(has)st=(CX_OPEN&&cxEarned(x)&&x.how!=='f')?'<em class="s own">✦ Earned</em>':'<em class="s own">Open</em>';else if(r.price)st='<em class="s pr'+(ACC&&bank>=r.price?' ok':'')+'">$'+r.price.toLocaleString('en-US')+'</em>';else st='<em class="s lkd">🔒 '+esc(cxShort(x,r))+'</em>';
  b.append(el('span','st',st));
  if(!has&&!r.price&&r.max)b.append(el('span','cxbar xs','<i style="width:'+Math.round(cxFrac(r)*100)+'%"></i>'));
  b.onclick=()=>{cxSel={k:x.k,id:x.id};drawShop();const s=document.querySelector('#shoplist .cxstage');if(s&&s.getBoundingClientRect().top<0)s.scrollIntoView({block:'start'})};g.append(b)});
 if(!shown)g.append(el('div','cxempty',cxFil==='mine'?'Nothing earned here yet. Everything is open to wear, and earning it adds a ✦.':'You have everything in this set. Legend.'));
 root.append(g);
 /* the next thing worth chasing */
 const nx=cxNext();if(nx){const r=cxRule(nx),n=el('button','cxnext','<span class="ti">🎯</span><div><b>Closest unlock</b><small>'+esc(nx.n)+' · '+esc(cxShort(nx,r))+(r.max?' ('+Math.min(r.cur||0,r.max).toLocaleString('en-US')+'/'+r.max.toLocaleString('en-US')+')':'')+'</small></div><span class="ar">›</span>');n.onclick=()=>{cxTab=nx.k;cxSel={k:nx.k,id:nx.id};cxFil='all';drawShop();root.scrollTop=0;const pb=document.querySelector('#shoppanel .pbox');if(pb)pb.scrollTop=0};root.append(n)}
}
{const _e=cxEquip;cxEquip=function(it){_e.apply(this,arguments);try{toast('✨ '+it.n+' equipped')}catch(e){}}}
{const st=document.createElement('style');st.textContent=`
#shoplist .cxtop{display:none}
.cxhero{background:linear-gradient(135deg,#1b3d2f,#14281f);border:1px solid #ffffff1f;border-radius:16px;padding:12px 14px;margin-bottom:10px;text-align:left}
.cxh1{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.cxh1 b{font-size:17px;color:var(--gold)}.cxbk{font-size:13px;font-weight:700;white-space:nowrap}.cxbk i{font-style:normal;opacity:.85;font-weight:600}
.cxhero>small{display:block;font-size:12.5px;line-height:1.4;opacity:.9;margin:4px 0 9px}
.cxbar{height:8px;border-radius:99px;background:#0007;overflow:hidden}.cxbar i{display:block;height:100%;background:linear-gradient(90deg,#e3b23c,#ffd96b);border-radius:99px}.cxbar.sm{height:6px;margin:6px 0 2px}.cxbar.xs{height:4px;width:76%;margin-top:3px}
.cxbl{display:flex;justify-content:space-between;font-size:11.5px;opacity:.9;margin-top:4px}
.cxstage{position:sticky;top:-1px;z-index:3;background:var(--bg,#0c1f19);padding:4px 0 6px;margin:0 -2px;box-shadow:0 8px 12px -8px #000c}
.cxstage .cxpv{padding:8px;gap:5px}.cxstage .cxtbl{height:84px;max-width:250px}
.cxstage .cxdet{margin:6px 0 0;border:1px solid #ffffff1a;align-items:center}.cxstage .cxdet button{min-width:104px;font-weight:800}.cxstage .cxdet button.go{background:var(--gold);color:#111}.cxstage .cxdet button:disabled{opacity:1;background:#26443a;color:#d9efe3}
.cxpvl{color:#9fe6b8;margin-top:3px}
.cxtabs{display:grid!important;grid-template-columns:repeat(4,1fr);gap:6px;overflow:visible!important;padding:10px 0 4px!important}
.cxtabs button{border-radius:12px!important;padding:7px 2px!important;display:flex;flex-direction:column;align-items:center;gap:0;min-height:56px;font-size:12px;line-height:1.2}.cxtabs button .ti{font-size:18px}.cxtabs button b{font-size:12px}.cxtabs button small{font-size:10.5px;opacity:.8}
.cxtabs button.on small{opacity:.9}
.cxfil{display:flex;gap:6px;padding:6px 0 8px}.cxfil button{flex:0 0 auto;padding:8px 13px;border-radius:99px;font-size:12.5px;background:#0005;color:var(--cream);min-height:36px}.cxfil button.on{background:#ffffff26;color:#fff;font-weight:800;outline:1px solid #fff6}
.cxg{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))!important;gap:8px!important}
.cxi{min-height:112px!important;padding:9px 4px 7px!important;border-top:3px solid var(--rc,#fff3)!important;border-radius:12px!important;justify-content:flex-start}
.cxi.on{outline-color:var(--gold)!important;background:#2a2a14}.cxi.sel{outline-color:#fff!important;background:#ffffff18}
.cxi.lk .sw{filter:grayscale(.5) brightness(.85)}
.cxi .ck,.cxi .lkm{display:none}
.cxi .nm{font-size:11.5px;color:var(--cream);white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere;line-height:1.15}.cxi b{white-space:normal!important;overflow:visible!important;text-overflow:clip!important}
.cxi .st{display:block;width:100%;text-align:center;margin-top:auto}.cxi .s{font-style:normal;font-size:10.5px;font-weight:800;line-height:1.2;display:block}
.cxi .s.on{color:var(--gold)}.cxi .s.own{color:#8fe3a8}.cxi .s.pr{color:#c9d3d0}.cxi .s.pr.ok{color:#7ff0a0}.cxi .s.lkd{font-weight:600;opacity:.9;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:10px}
.cxempty{grid-column:1/-1;text-align:center;padding:22px 10px;opacity:.85;font-size:13.5px}
.cxnext{display:flex;gap:10px;align-items:center;width:100%;text-align:left;margin:12px 0 4px;padding:12px 14px;border-radius:14px;background:#2a2210;border:1px solid #e3b23c66;color:var(--cream);min-height:54px}.cxnext .ti{font-size:22px}.cxnext div{flex:1;min-width:0}.cxnext b{display:block;font-size:13.5px;color:var(--gold)}.cxnext small{font-size:12px;opacity:.92;display:block}.cxnext .ar{font-size:22px;opacity:.7}
@media(max-height:700px){.cxstage .cxtbl{height:64px}.cxstage .cxpv .cxme{display:none}}
`;document.head.append(st)}
