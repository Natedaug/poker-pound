/* ---------- v99: Tempters and the Rival. Two factions offer a one-time deal in the towns; a Rival one rank above you remembers your hands. Content lives in story/factions.json and story/rival.json (inlined at build). Taking a deal is always allowed and never locks anything; the cost shows up in the world, not in numbers. ---------- */
(()=>{
const TMD=/*TMP_DATA*/{f:{encounters:[],factions:{},rules:{}},r:{}};
const F=TMD.f,R=TMD.r,RU=F.rules||{};
const TOWN={town:'Poker Town',port:'Port Meridian',fair:'Carnival Row',sov:'Sovereign City',bay:'River Bay',shack:'The Swamp'};
/* tiny stand-in for storycore's ST so this file works alone; the real window.ST (ct78) wins when present */
if(!window.ST){window.ST={get(){return ts()},add(f){const S=ts();if(S.frags.indexOf(f)<0)S.frags.push(f);saveProg()},sol(n){const S=ts();S.solidarity=(S.solidarity||0)+(+n||0);return S.solidarity},flag(k,v){const S=ts();S.flags=S.flags||{};if(v===undefined)return !!S.flags[k];S.flags[k]=v;return v}}}
function ts(){let S=PROG.story;if(!S||typeof S!=='object')S=PROG.story={};if(!S.act)S.act=1;if(!Array.isArray(S.frags))S.frags=[];if(!Array.isArray(S.deals))S.deals=[];if(typeof S.solidarity!=='number')S.solidarity=0;if(typeof S.pound!=='number')S.pound=0;if(!S.friends||typeof S.friends!=='object')S.friends={};if(!S.rival||typeof S.rival!=='object')S.rival={};if(!Array.isArray(S.gone))S.gone=[];if(!S.intensity)S.intensity='standard';if(!Array.isArray(S.rival.h))S.rival.h=[];if(typeof S.rival.n!=='number')S.rival.n=0;if(typeof S.rival.b!=='number')S.rival.b=0;return S}
const sol=()=>{try{return ts().solidarity||0}catch(e){return 0}};
const addSol=n=>{try{return window.ST.sol(n)}catch(e){}};
const decided=id=>ts().deals.some(d=>String(d.id||d).split(':')[0]===id);
const dealOf=id=>{const d=ts().deals.find(d=>String(d.id||d).split(':')[0]===id);return d?String(d.id||d).split(':')[1]:null};
const enc=id=>F.encounters.find(e=>e.id===id);
const fac=e=>F.factions[e.faction]||{};
/* ---- rival memory: [result W/L/F, kind u/s/a, pot bucket 0-3, hand name]; at most R.memory entries ---- */
const hist=()=>ts().rival.h;
function recHand(){try{const me=P[ME],w=WIN&&WIN.w&&WIN.w.find(x=>x.i===ME),top=WIN&&WIN.w&&WIN.w[0];if(!me||!top)return;
 const a=top.a||0,pb=a<200?0:a<600?1:a<2000?2:3,r=w?'W':me.fold?'F':'L',k=top.s==='Everyone else folded'?'u':(me.all?'a':'s');
 const nm=String((w||top).s||'').split(' · ')[0].slice(0,18);const h=hist();h.push([r,k,pb,k==='u'?'':nm]);while(h.length>(R.memory||12))h.shift();
 const rv=ts().rival;rv.b++;saveProg();
 if(rv.n>=1&&rv.b>=12&&ts().intensity!=='light'){rv.b=0;const l=pickBanter();if(l)setTimeout(()=>toast(l),1400)}}catch(e){}}
{const o=handDone;handDone=function(){const n=PROG.hands,r=o.apply(this,arguments);try{if(PROG.hands>n)recHand()}catch(e){}return r}}
function summ(){const h=hist().slice(-8),last=h[h.length-1]||[];const c=x=>h.filter(x).length;const sw=[...h].reverse().find(e=>e[1]!=='u'&&e[0]!=='F');
 return{n:h.length,folds:c(e=>e[0]==='F'),u:c(e=>e[0]==='W'&&e[1]==='u'),last,sw,
  hot:h.length>=3&&h.slice(-3).every(e=>e[0]==='W'),cold:h.length>=3&&h.slice(-3).every(e=>e[0]!=='W')}}
const PRED={foldy:s=>s.n>=5&&s.folds>=5,bluffer:s=>s.u>=2,lastFold:s=>s.last[0]==='F',lastBigFold:s=>s.last[0]==='F'&&s.last[2]>=2,
 lastShowLoss:s=>!!s.sw&&s.sw[0]==='L'&&s.last===s.sw,lastShowWin:s=>!!s.sw&&s.sw[0]==='W'&&s.last===s.sw,hot:s=>s.hot,cold:s=>s.cold,
 allinW:s=>s.last[1]==='a'&&s.last[0]==='W',allinL:s=>s.last[1]==='a'&&s.last[0]==='L',any:()=>true};
const tier=()=>{const f=ts().friends.rival||0;let t=0;(R.friendAt||[0,1,3,5]).forEach((n,i)=>{if(f>=n)t=i});return t};
function fill(t,s){const nm=e=>{const x=String(e||'').toLowerCase();return x||'a better hand'};
 return t.replace(/\{folds\}/g,s.folds).replace(/\{n\}/g,s.n).replace(/\{u\}/g,s.u).replace(/\{lost\}/g,nm(s.sw&&s.sw[3])).replace(/\{won\}/g,nm(s.sw&&s.sw[3]))}
function pickLine(list,seed){const s=summ(),t=tier();let m=list.filter(l=>l.when!=='any'&&PRED[l.when]&&PRED[l.when](s)&&(!l.tier||(t>=l.tier[0]&&t<=l.tier[1])));
 if(!m.length)m=list.filter(l=>l.when==='any'&&(!l.tier||(t>=l.tier[0]&&t<=l.tier[1])));if(!m.length)return null;return{l:m[seed%m.length],s}}
function pickBanter(){const s=summ(),m=(R.banter||[]).filter(l=>l.when!=='any'&&PRED[l.when]&&PRED[l.when](s));const l=m.length?m[ts().rival.n%m.length]:(R.banter||[]).find(x=>x.when==='any');return l?l.t:null}
function rungs(){const L=lvl(),rs=R.rungs||[];let i=0;rs.forEach((r,k)=>{if(L>=r.l)i=k});return{me:rs[i]||{n:'Newcomer'},up:rs[Math.min(rs.length-1,i+1)]||{n:'The top'}}}
function rivalScene(){const rv=ts().rival,sc=R.scenes||[];if(!sc.length)return null;if(!rv.sc||sc.indexOf(rv.sc)<0)rv.sc=sc[(rv.n*2)%sc.length];return rv.sc}
/* ---- who is in the scene ---- */
function actorsFor(sc){const a=[];F.encounters.forEach(e=>{if(e.scene===sc&&!decided(e.id))a.push({id:e.id,kind:e.faction,n:e.who.n,e:e.who.e})});
 if(PROG.hands>=(R.minHands||10)&&rivalScene()===sc)a.push({id:'rival',kind:'rival',n:R.who.n,e:R.who.e});return a}
function worldState(){const S=ts(),back=[];
 S.gone=S.gone.filter(g=>{const need=(RU.restoreAt||{})[g.why==='drift'?'gilded':'iron'];if(need!=null&&sol()>=need){back.push(g);return false}return true});
 const gil=S.deals.filter(d=>/^gh_.*:take$/.test(String(d.id||d))).length;
 const thin=sol()>=((RU.restoreAt||{}).gilded??99)?0:Math.min(.7,gil*(((RU.thin||{}).gilded)||.45));
 return{thin,gone:S.gone.map(g=>g.n),back:back.map(g=>g.n),backWhy:back}}
function sync(){try{const f=TW3&&TW3.fr;if(!f||!f.contentWindow||!TW3.sc)return;const w=worldState();
 f.contentWindow.postMessage({t:'tempt',k:'sync',actors:actorsFor(TW3.sc),thin:w.thin,gone:w.gone,back:w.back},'*');
 if(w.back.length){saveProg();setTimeout(()=>toast(w.backWhy[0].why==='drift'?'Pip: Look who is back in the square: '+w.back[0]+'!':'Pop: '+w.back[0]+' got let back through. Somebody vouched. Good.'),2200)}}catch(e){}}
const post=m=>{try{TW3.fr.contentWindow.postMessage(Object.assign({t:'tempt'},m),'*')}catch(e){}};
/* ---- UI ---- */
{const st=document.createElement('style');st.textContent=
 '#tmpov{position:fixed;inset:0;z-index:8800;display:none;align-items:flex-end;justify-content:center;background:#080610b8;-webkit-tap-highlight-color:transparent}'+
 '#tmpov .tpsh>*{flex:0 0 auto}#tmpov .tpsh{width:100%;max-width:430px;max-height:94vh;overflow-y:auto;-webkit-overflow-scrolling:touch;border-radius:22px 22px 0 0;background:linear-gradient(#2a1d44,#150e24);border-top:3px solid var(--tc,#e3b23c);color:#fff;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;box-shadow:0 -14px 40px #000a}'+
 '#tmpov .tphd{display:flex;gap:10px;align-items:center}#tmpov .tphd .tpem{font-size:40px;line-height:1}#tmpov .tphd .tptx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}#tmpov .tphd b{font-size:18px}#tmpov .tphd small{font-size:12.5px;opacity:.85}'+
 '#tmpov .tppill{display:inline-block;font-size:11.5px;font-weight:800;letter-spacing:.04em;padding:2px 8px;border-radius:99px;background:var(--tc,#e3b23c);color:#1a1200;align-self:flex-start}'+
 '#tmpov .tpx{flex:0 0 auto;width:44px;height:44px;border-radius:50%;border:1px solid #ffffff33;background:#ffffff14;color:#fff;font-size:20px}'+
 '#tmpov .tpspot{font-size:13px;font-style:italic;opacity:.8;line-height:1.4}#tmpov .tpq{font-size:15px;line-height:1.5;padding:2px 0}'+
 '#tmpov .tpbox{border-radius:14px;background:#ffffff10;border:1px solid #ffffff1f;padding:10px 12px;font-size:13.5px;line-height:1.45}#tmpov .tpbox b{display:block;font-size:12px;letter-spacing:.05em;text-transform:uppercase;opacity:.8;margin-bottom:3px}'+
 '#tmpov .tpbox ul{margin:0;padding-left:18px}#tmpov .tpas{display:flex;gap:8px;align-items:flex-start;font-size:14px;line-height:1.4}#tmpov .tpas i{font-style:normal;font-size:22px;flex:0 0 auto}#tmpov .tpas span{flex:1;padding:7px 10px;border-radius:12px;background:#ffffff14}'+
 '#tmpov .tpbt{position:sticky;bottom:-1px;z-index:2;background:linear-gradient(#150e2400,#150e24 14px);padding:14px 0 2px;display:flex;flex-direction:column;gap:8px;margin-top:2px}#tmpov .tpbt button{min-height:48px;border-radius:14px;font-weight:800;font-size:15.5px;border:1px solid #ffffff2e;background:#ffffff14;color:#fff;padding:8px 14px;cursor:pointer}'+
 '#tmpov .tpbt button.tptk{background:linear-gradient(#ffd25a,#e0a21a);color:#2a1a00;border:0}#tmpov .tpbt button.tpwk{background:linear-gradient(#58d68d,#2aa36a);color:#06261a;border:0}#tmpov .tpbt button.tprv{background:linear-gradient(#ff9bc0,#d04a7a);color:#2a0716;border:0}'+
 '#tmpov .tpfine{font-size:12px;opacity:.7;text-align:center;line-height:1.35}';
 document.head.appendChild(st)}
let ov=null,cur=null;
function ensure(){if(ov)return ov;ov=document.createElement('div');ov.id='tmpov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','A stranger wants a word');document.body.appendChild(ov);
 ov.addEventListener('click',e=>{if(e.target===ov)close()});addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.style.display==='flex')close()});return ov}
const el=(t,c,x)=>{const d=document.createElement(t);if(c)d.className=c;if(x!=null)d.textContent=x;return d};
const btn=(c,x,fn)=>{const b=el('button',c,x);b.type='button';b.onclick=fn;return b};
function sheet(color,build){const o=ensure();o.innerHTML='';const s=el('div','tpsh');s.style.setProperty('--tc',color);build(s);o.appendChild(s);o.style.display='flex';s.scrollTop=0;try{const f=s.querySelector('button.tpx');f&&f.focus({preventScroll:true})}catch(e){}}
function head(s,em,name,sub,pill){const h=el('div','tphd');h.appendChild(el('div','tpem',em));const t=el('div','tptx');t.appendChild(el('b',null,name));if(sub)t.appendChild(el('small',null,sub));if(pill)t.appendChild(el('span','tppill',pill));h.appendChild(t);const x=btn('tpx','✕',close);x.setAttribute('aria-label','Close, not now');h.appendChild(x);s.appendChild(h)}
function close(){if(ov)ov.style.display='none';const c=cur;cur=null;if(c&&c.after){const f=c.after;c.after=null;f()}}
function asides(s,pop,pip){if(pop){const a=el('div','tpas');a.appendChild(el('i',null,'🎲'));a.appendChild(el('span',null,'Pop: '+pop));s.appendChild(a)}if(pip){const a=el('div','tpas');a.appendChild(el('i',null,'🪙'));a.appendChild(el('span',null,'Pip: '+pip));s.appendChild(a)}}
function openEnc(id){const e=enc(id);if(!e)return;if(decided(id)){post({k:'done',id});return}cur={id};const f=fac(e),inten=ts().intensity;
 sheet(f.color,s=>{head(s,e.who.e,e.who.n,e.who.role,f.name+' · '+f.motto);s.appendChild(el('div','tpspot',e.spot));
  e.pitch.slice(0,inten==='light'?1:9).forEach(p=>s.appendChild(el('div','tpq','“'+p+'”')));if(inten==='deep'&&e.deep)s.appendChild(el('div','tpq','“'+e.deep+'”'));
  const o=el('div','tpbox');o.appendChild(el('b',null,'What they offer'));const u=el('ul');e.offer.forEach(x=>u.appendChild(el('li',null,x)));o.appendChild(u);s.appendChild(o);
  const tm=el('div','tpbox');tm.appendChild(el('b',null,'Their terms, in their words'));tm.appendChild(el('div',null,'“'+e.terms+'”'));s.appendChild(tm);
  asides(s,e.pop.waver,e.pip.react);
  const bt=el('div','tpbt');const take=btn('tptk','Take the deal',()=>{bt.innerHTML='';bt.appendChild(el('div','tpfine','Shake on it? You can keep playing exactly as before either way.'));bt.appendChild(btn('tptk','Yes, take it',()=>decide(e,'take')));bt.appendChild(btn('','Go back',()=>openEnc(id)))});
  bt.append(take,btn('tpwk','Walk away',()=>decide(e,'walk')),btn('','Not now',close));s.appendChild(bt);s.appendChild(el('div','tpfine','Not now keeps the offer open. Nothing here locks anything.'))})}
function pickVictim(excl){const S=ts(),gone=S.gone.map(g=>g.n),met=PROG.met||{};const pool=[...new Set([...(F.candidates||[]),...Object.keys(met)])].filter(n=>gone.indexOf(n)<0&&n!==excl);
 pool.sort((a,b)=>(met[b]||0)-(met[a]||0));return pool[0]||null}
function emojiOf(n){const r=(typeof ROSTER!=='undefined'?ROSTER:[]).find(x=>x[0]===n);return r?r[1]:'🙂'}
function giveCosmetic(r){try{if(!r)return;const k=r.kind+':'+r.id;PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];if(typeof cxGet==='function'&&!cxGet(r.kind,r.id))return;if(PROG.shop.own.indexOf(k)<0)PROG.shop.own.push(k)}catch(x){}}
function decide(e,how){const S=ts(),f=fac(e),take=how==='take';
 if(decided(e.id))return close();
 S.deals.push({id:e.id+':'+how,sc:e.scene,at:PROG.hands||0});
 try{window.ST.sol(take?(RU.solidarity||{}).take??-2:(RU.solidarity||{}).decline??1)}catch(x){}
 const xp=take?(RU.xp||{}).take??100:(RU.xp||{}).decline??25;addXp(xp);
 giveCosmetic(take?e.reward:{kind:'neck',id:'kerchief'});
 if(take)((e.flags||{}).take||[]).forEach(k=>{try{window.ST.flag(k,true)}catch(x){}});
 let victim=null;if(take){victim=pickVictim(null);if(victim)S.gone.push({n:victim,why:e.faction==='iron'?'turned':'drift',by:e.id})}
 saveProg();toast((take?'🤝 Deal taken':'🚶 You walked away')+' · +'+xp+' XP'+(take?' · '+e.reward.name+' added to your Wardrobe':' · a Pound Kerchief added to your Wardrobe'));
 cur={id:e.id,after:()=>{ /* the world answers once the sheet closes */
   post({k:'done',id:e.id,walk:1});
   if(take&&e.faction==='gilded'){const w=worldState();post({k:'thin',v:w.thin});if(victim)post({k:'sync',actors:actorsFor(TW3.sc),thin:w.thin,gone:w.gone,back:[]})}
   if(take&&e.faction==='iron'&&victim)setTimeout(()=>post({k:'away',n:victim,e:emojiOf(victim),from:e.id}),500);
   setTimeout(()=>toast((take?'Pop: ':'Pop: ')+(take?e.pop.after_take:e.pop.after_decline)),2600);
   setTimeout(()=>toast('Pip: '+(take?e.pip.after_take:e.pip.after_decline)),6200)}};
 sheet(f.color,s=>{head(s,e.who.e,e.who.n,e.who.role,f.name);s.appendChild(el('div','tpq','“'+(take?e.take:e.decline).replace(/^[“"]|[”"]$/g,'')+'”'));
  s.appendChild(el('div','tpfine',take?'The way is open either way. You can still play, and you can still change how you play.':'You can still change your mind later at another encounter. Nothing is locked.'));
  const bt=el('div','tpbt');bt.appendChild(btn(take?'tptk':'tpwk','Continue',close));s.appendChild(bt)})}
/* ---- the Rival ---- */
function openRival(){if(!R.who)return;const rv=ts().rival,first=rv.n===0,t=tier();cur={id:'rival'};const rk=rungs();
 const pick=first?{l:R.intro[0],s:summ()}:pickLine(R.lines||[],rv.n);const line=pick?fill(pick.l.t,pick.s):'...';
 sheet('#d04a7a',s=>{head(s,R.who.e,R.who.n,'Rival · '+rk.up.n+' (you: '+rk.me.n+')','Rival');s.appendChild(el('div','tpspot','Someone one chair above yours at every table is watching you.'));s.appendChild(el('div','tpq','“'+line+'”'));
  const bt=el('div','tpbt');(R.choices||[]).filter(c=>c.id!=='sit'||t>=1||rv.n>=2).forEach(c=>bt.appendChild(btn('tprv',c.label,()=>rivalPick(c))));bt.appendChild(btn('','Not now',close));s.appendChild(bt);s.appendChild(el('div','tpfine','Not now keeps him around. Nothing is locked.'))})}
function rivalPick(c){const S=ts(),rv=S.rival;rv.n++;if(rv.n>=3){try{window.ST.flag('rival_beaten',true);window.ST.check()}catch(e){}}S.friends.rival=(S.friends.rival||0)+(c.friend||0);if(c.id==='sit')addSol(1);addXp(c.xp||0);
 const sc=R.scenes||[],cs=TW3.sc;let nx=sc[(rv.n*2+3)%sc.length];if(nx===cs)nx=sc[(sc.indexOf(nx)+1)%sc.length];rv.sc=nx;saveProg();
 const mv=(R.moveOn||[''])[rv.n%((R.moveOn||['']).length)].replace('{town}',TOWN[nx]||nx);
 cur={id:'rival',after:()=>post({k:'done',id:'rival',walk:1})};
 sheet('#d04a7a',s=>{head(s,R.who.e,R.who.n,'Rival','Rival');s.appendChild(el('div','tpq',c.reply));s.appendChild(el('div','tpq','“'+mv+'”'));const bt=el('div','tpbt');bt.appendChild(btn('tprv','Continue',close));s.appendChild(bt)});
 toast('+'+(c.xp||0)+' XP')}
/* ---- wiring ---- */
addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
 if(d.t==='ready')setTimeout(sync,350);
 else if(d.t==='tempt'&&d.k==='meet'){if(d.id==='rival')openRival();else openEnc(d.id)}});
window.TMP80={rivalPick,sync,openEnc,openRival,decide:(id,h)=>decide(enc(id),h),actorsFor,worldState,state:ts,summ,tier,rungs,pickLine,recHand,fill,data:TMD};
})();
