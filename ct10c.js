/* ===== v10c: street events, weather, darts, arm wrestling, back alley ===== */
const ZCAP=(k,n)=>{const y=ctQ().y;if(!y[k]||y[k].d!==zDay())y[k]={d:zDay(),n:0};return y[k].n<n?(y[k].n++,true):false};
/* bar sit counts for the daily run */
{const _sb=sitBar;sitBar=function(){_sb();Z().bar++;saveProg(false);zCheck()}}
/* street events */
const ZEV=['hustler','charm','wallet','peddler','stranger'];
function zSlot(){return Math.floor(Date.now()/36e5)}
function zRollEvent(){const sc=TW.sc,z=Z();if(['town','bay','port','fair','sov','shack'].indexOf(sc)<0||TW_POI.some(p=>p.id.indexOf('ev:')===0))return;
 const key=sc+':'+zSlot();if(z.ev[key])return;z.ev[key]=1;const r=zRnd(key+zDay()),forced=zRun().ids.indexOf('ev')>=0&&!zRun().done.ev;
 if(!forced&&r()>.4)return;const w=zWeather(sc),night=twNight();let pool=['hustler','charm','wallet'];if(w!=='clear')pool.push('peddler','peddler');if(night)pool.push('stranger','stranger');
 const k=pool[Math.floor(r()*pool.length)],E={hustler:['🧢','Street hustler'],charm:['🎩','Travelling dealer'],wallet:['👛','Dropped wallet'],peddler:['☂️','Umbrella peddler'],stranger:['🕴️','Whispering stranger']}[k];
 const W=TW_WAY;if(!W||!W.length)return;const bad=p=>TW_POI.some(q=>Math.hypot(q.dx-p[0],q.dy-p[1])<1.7);let i=Math.floor(r()*W.length),s=null;for(let n=0;n<W.length;n++,i=(i+1)%W.length)if(!bad(W[i])){s=W[i];break}if(!s)return;
 TW_POI.push({id:'ev:'+k,n:E[1],e:E[0],x:s[0]-.5,y:s[1]-.8,w:1,h:1,dx:s[0],dy:s[1],ns:1,a:E[1],btn:E[0]+' Talk to the '+E[1].toLowerCase(),draw:(c,p,nt,t)=>{const X=p.x*TT+p.w*TT/2,Y=p.y*TT+p.h*TT/2;c.save();c.globalAlpha=.2+.15*Math.sin(t*4);c.fillStyle='#ff9bd0';c.beginPath();c.arc(X,Y+3,10,0,7);c.fill();c.restore();twText(c,E[0],X,Y+Math.sin(t*3)*1.5,12);twText(c,'❗',X+8,Y-9+Math.sin(t*5),7)}});
 toast(E[0]+' '+E[1]+' nearby!')}
function zEvDone(){for(let i=TW_POI.length-1;i>=0;i--)if(TW_POI[i].id.indexOf('ev:')===0)TW_POI.splice(i,1);TW.near=null;$('twgo').style.display='none';Z().evN++;saveProg(true);zCheck()}
function zEvent(k){const z=Z();
 if(k==='hustler')return twPanel('🧢 Street hustler',b=>{twNote(b,'“Heads or tails, friend?”','Bet 30 XP. Win and I pay 60 back. Lose and the 30 is mine.');
  const room=PROG.xp-lvlBase(lvl())>=30;[['🪙 Heads',0],['🌑 Tails',1]].forEach(o=>twNote(b,o[0],room?'Flip it.':'You need 30 XP past your current level to bet.',room?'Bet 30':null,()=>{const win=Math.random()<.5;if(win){addXp(60);toast('🪙 You win! +60 XP')}else{PROG.xp-=30;updName();drawHomeProg();toast('🌑 Lost 30 XP. The hustler grins.')}$('twpanel').style.display='none';zEvDone()}));
  twNote(b,'Walk away','No hard feelings.','Leave',()=>{$('twpanel').style.display='none';zEvDone()})});
 if(k==='charm'){BAR.perk={n:'Lucky charm',e:'🍀',mul:1.5,until:Date.now()+10*6e4};addXp(15);toast('🍀 The dealer slips you a lucky charm: +50% XP for 10 minutes. +15 XP');return zEvDone()}
 if(k==='wallet'){addXp(40);toast('👛 A fat wallet. You return it for a tip. +40 XP');return zEvDone()}
 if(k==='peddler'){BAR.perk={n:'Lucky umbrella',e:'☂️',mul:1.25,until:Date.now()+10*6e4};toast('☂️ A free umbrella and a good-luck rhyme: +25% XP for 10 minutes');return zEvDone()}
 if(k==='stranger'){const c=COLL.filter(x=>z.coll.indexOf(x.id)<0&&(x.sc==='town'||zLegit(x.sc)));const t=c.find(x=>x.sc===TW.sc)||c[0];toast(t?'🕴️ “Look for the '+t.e+' '+t.n+' in '+(ZTRAVEL.find(z=>z[0]===t.sc)||[0,0,t.sc])[2]+'.”':'🕴️ “You have found everything I know about.”');return zEvDone()}}
{const _a=twAct;twAct=async function(id){if(id.indexOf('ev:')===0)return zEvent(id.slice(3));return _a(id)}}
{const _ts=twScene;twScene=function(n,f){_ts(n,f);zRollEvent();zWx()}}
/* weather: rain or fog overlays that change by scene and time */
const zWeather=sc=>{const r=zRnd(sc+':'+Math.floor(Date.now()/108e5)+zDay())();return r<.2?'rain':r<.32?'fog':'clear'};
let zwx={raf:0,drops:[]};
function zWx(){let cv=$('zwx');if(!cv){cv=document.createElement('canvas');cv.id='zwx';cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;display:none';document.body.append(cv)}
 const w=['town','bay','port','fair','sov','shack'].indexOf(TW.sc)>=0?zWeather(TW.sc):'clear';cancelAnimationFrame(zwx.raf);zwx.raf=0;
 if(w==='clear'){cv.style.display='none';return}cv.style.display='block';if(zwx.sc!==TW.sc){zwx.sc=TW.sc;toast(w==='rain'?'🌧️ Rain in '+((ZTRAVEL.find(t=>t[0]===TW.sc)||[0,0,''])[2]):'🌫️ Fog rolls in')}
 const W=cv.width=Math.min(innerWidth,720),H=cv.height=Math.min(innerHeight,1280),c=cv.getContext('2d');zwx.drops=Array.from({length:70},()=>[Math.random()*W,Math.random()*H,6+Math.random()*8]);let last=0;
 const f=ts=>{zwx.raf=requestAnimationFrame(f);if(!TW.open||TW.hold||cv.style.display==='none'||ts-last<33)return;last=ts;c.clearRect(0,0,W,H);
  if(w==='rain'){c.fillStyle='rgba(20,40,70,.16)';c.fillRect(0,0,W,H);c.strokeStyle='rgba(190,215,255,.5)';c.lineWidth=1;c.beginPath();zwx.drops.forEach(d=>{c.moveTo(d[0],d[1]);c.lineTo(d[0]-2,d[1]+d[2]);d[1]+=d[2]*1.6;d[0]-=.6;if(d[1]>H){d[1]=-10;d[0]=Math.random()*W}});c.stroke()}
  else{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(210,220,230,.22)');g.addColorStop(1,'rgba(210,220,230,.08)');c.fillStyle=g;c.fillRect(0,0,W,H)}};zwx.raf=requestAnimationFrame(f)}
{const _h=hideTown;hideTown=function(){const cv=$('zwx');if(cv)cv.style.display='none';cancelAnimationFrame(zwx.raf);return _h.apply(this,arguments)}}
/* back alley (night only) */
{const _ts=twScene;twScene=function(n,f){_ts(n,f);ctQ().z&&(Z().alley=0);if(n==='town'&&!TW_POI.some(p=>p.id==='alley'))TW_POI.push({id:'alley',n:'Back Alley',e:'🌙',x:6.2,y:21.1,w:1.7,h:1.7,dx:7.05,dy:23.3,a:'Open after dark',btn:twNight()?'🌙 Knock on the back door':'🌙 The back door (after dark)',draw:(c,p,night,t)=>{const X=p.x*TT,Y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='#14101c';c.fillRect(X,Y,w,h);c.fillStyle=twNight()?'#2a1a3a':'#1d1826';c.fillRect(X+w*.25,Y+h*.25,w*.5,h*.75);if(twNight()){c.save();c.globalAlpha=.4+.3*Math.sin(t*3);c.fillStyle='#ff4fa0';c.fillRect(X+w*.2,Y+2,w*.6,3);c.restore()}twText(c,'🌙',X+w/2,Y+h*.18,9);twText(c,'BACK ALLEY',X+w/2,Y+h*.95,3.6,twNight()?'#ff9bd0':'#8a7aa0')}})}}
{const _a=twAct;twAct=async function(id){if(id!=='alley')return _a(id);if(!twNight()){toast('🔒 The back door only opens after dark.');return}
 let idx=0;STAKES.forEach((s,i)=>{if(lvl()>=s.lvl&&i<=3)idx=i});const st=STAKES[idx];
 twPanel('🌙 The Back Alley',b=>{twNote(b,'Hustlers’ table','Night only. Three seats, '+st.n+' stakes, the best your level allows. Every pot you win pays an extra 120 XP.');twNote(b,'🃏 Hold’em · '+st.sb+'/'+st.bb,'Buy-in '+st.buy.toLocaleString()+'. Tough crowd.','Sit down',async()=>{$('twpanel').style.display='none';Z().alley=1;TW.fromTown=1;hideTown();$('tour').checked=false;$('err').textContent='';await createTable('holdem',3,idx)})})}}
