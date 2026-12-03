/* ---------- v55: your home is where you host ---------- */
(function(){
const _u=tw3Url;tw3Url=function(sc){let u=_u(sc);try{if(sc==='town')u+='&hs='+homeS()}catch(e){}return u};
const _hb=homeBuy;homeBuy=async function(st){await _hb(st);try{if(TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'home',s:homeS()},'*')}catch(e){}};
const _ta=twAct;twAct=async function(id){if(id==='homeplot')return homePanel();return _ta(id)};
const HH=[null,
 {g:['holdem','draw','pineapple'],st:0,seats:5,tour:0},
 {g:['shortdeck','omaha','lhold'],st:1,seats:7,tour:0},
 {g:['omaha5','courchevel','irish','omahahl','lomaha8','stud','razz'],st:2,seats:8,tour:1},
 {g:['bigo','stud8','dealers','horse'],st:3,seats:9,tour:1}];
const hhGames=s=>{const o=[];for(let i=1;i<=s;i++)HH[i].g.forEach(g=>o.push(g));return o};
const hhNext=s=>s>=4?'You can host everything at the manor.':'Upgrade to the '+HOME_ST[s+1].n+' to host: '+HH[s+1].g.map(g=>{const o=$('gsel').querySelector('option[value="'+g+'"]');return o?o.textContent.replace(/ \(.*\)$/,''):g}).join(', ')+(HH[s+1].tour&&!HH[s].tour?', tournaments':'')+' and '+STAKES[HH[s+1].st].n+' stakes'+(HH[s+1].st>HH[s].st?'':'')+'.';
window.hostHome=async function(game,stk,tour){const s=homeS();if(s<1){toast('Pitch a tent first');return}
 game=game||'holdem';stk=stk==null?0:stk;if(hhGames(s).indexOf(game)<0){toast('Your '+HOME_ST[s].n+' can\'t host that yet');return}
 TW.fromTown=1;hideTown();$('tour').checked=!!(tour&&HH[s].tour);$('priv').checked=true;$('pwin').value='';$('err').textContent='';
 try{$('gsel').value=game;$('stsel').value=String(Math.min(stk,HH[s].st))}catch(e){}
 const size=HH[s].seats;await createTable(game,size);$('priv').checked=false;$('tour').checked=false;
 if(!MP){TW.fromTown=0;const e=$('err').textContent;if(e)toast(e);openTown();return}
 MP.home=1;$('tbtown').style.display='inline-block';townHint();toast('🏡 Your table is open. Invite code '+MP.code+' (private: share it with friends)')};
const _hp=homePanel;homePanel=function(){_hp();try{const s=homeS();if(s<1)return;const b=$('twpbody'),d=document.createElement('div');d.className='twnote';
 d.innerHTML='<b>🃏 Host a game</b><p></p>';d.querySelector('p').textContent='Private table with a 4-letter invite code. Your '+HOME_ST[s].n+' seats '+HH[s].seats+'. '+hhNext(s);
 const gs=document.createElement('select'),ss=document.createElement('select'),row=document.createElement('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';
 hhGames(s).forEach(g=>{const o=document.createElement('option');o.value=g;const q=$('gsel').querySelector('option[value="'+g+'"]');o.textContent=q?q.textContent:g;gs.append(o)});
 STAKES.forEach((t,i)=>{if(i>HH[s].st)return;const o=document.createElement('option');const lk=lvl()<t.lvl;o.value=i;o.disabled=lk;o.textContent=(lk?'🔒 ':'')+t.n+' '+t.sb+'/'+t.bb+(lk?' (Lv '+t.lvl+')':'');ss.append(o)});ss.value='0';
 const lab=document.createElement('label');lab.style.cssText='display:flex;gap:6px;align-items:center;font-size:13px';const ck=document.createElement('input');ck.type='checkbox';lab.append(ck,'Sit & Go tournament');
 row.append(gs,ss);d.append(row);if(HH[s].tour)d.append(lab);
 const x=document.createElement('button');x.textContent='Host';x.onclick=()=>hostHome(gs.value,+ss.value,ck.checked);d.append(x);
 b.append(d);b.insertBefore(d,b.children[1]||null)}catch(e){console.error(e)}};
window.tw3Talk=function(name){try{const n=(TW.npcs||[]).find(x=>x.n===name);if(!n)return;const text=TW.sc==='hike'?hkLine(n):twLine(n);if(isRd())roadTalk(n);ctTalk(n);if(TW.sc==='sov'){if(n.n==='Dennis')PROG.sov.tD=1;if(n.n==='Vega')PROG.sov.tV=1}TW.chatT=TW.chatT||{};if(!(TW.clock-(TW.chatT[n.n]||-99)<20)){TW.chatT[n.n]=TW.clock;metBump(n.n,TW.sc==='hike'?2:1);saveProg(false)}
 if(TW3.fr&&TW3.fr.contentWindow)TW3.fr.contentWindow.postMessage({t:'say',n:n.n,text:text},'*')}catch(e){console.error(e)}};
})();
