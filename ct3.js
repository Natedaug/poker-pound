/* ---------- inside the Shack: poker table, foosball, a rock band; Shack is world-mode only ---------- */
const SHN=[['Nate','🧢','nate','Plays foosball like it owes him money.',.5,.6],['Ben','🍆','ben','Bartends the Shack and never loses a hand he cares about.',.45,.4],['Matty Williams','🥁','matty','Drums for the Shack band. Does not own a quiet setting.',.55,.85],['Todd','🃏','todd','Quiet, patient, and always one card ahead.',.7,.3],['Jake','🎸','jake','Plays guitar on the back wall every night and never plays the same song twice.',.6,.8],['Loyd','🎩','loyd','Old regular. Has seen every hand twice.',.65,.35],['Chris','😎','chris','Sits where the music is loudest and bets like it.',.55,.7],['Pete','🏓','pete','Undefeated at foosball. Cannot play poker to save his life: calls everything, folds nothing smart.',.05,.25]];
ROSTER.push(...SHN.map(q=>[q[0],q[1],q[2]]));
SHN.forEach(q=>{STY[q[2]]={t:q[4],a:q[5],b:.2,f:.8,c:.03,k:.12,z:1.3,x:10,d:700,desc:q[3]};TALKN[q[0]]={w:['Nice one.','Boom.','Turn it up.'],l:['Hm.','Next hand.','Whatever.'],b:['Feel that bass?','Full volume.','Hold tight.']};TW_RES.push(q[0]);TW_LOC[q[0]]='🐊 The Shack';TW_BIO[q[0]]=q[3];CT_SAY[q[0]]=['Pull up a chair.','The band never repeats a song.','Foosball is in the corner.']});
const SHACK_ONLY=['Catfish Carl','Bayou Belle','Deacon Dupree','Old Man River'].concat(SHN.map(q=>q[0]));
/* ---- world mode only: keep the Shack out of the classic menu ---- */
{const _wf=worldFill;worldFill=function(b,menu){const keep=TOWNS.slice();if(menu){for(let i=TOWNS.length-1;i>=0;i--)if(TOWNS[i].id==='shack')TOWNS.splice(i,1)}try{_wf(b,menu)}finally{TOWNS.length=0;TOWNS.push(...keep)}}}
/* ---- the rock band ---- */
const RKB={on:0,ctx:null,out:null,timer:0,step:0,next:0,bpm:132,song:null,bar:0,name:'',mute:0};
function rkbInit(){if(RKB.out)return true;const c=au();if(!c)return false;RKB.ctx=c;
 const o=c.createGain();o.gain.value=0;const comp=c.createDynamicsCompressor();o.connect(comp);comp.connect(c.destination);
 const ws=c.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cv[i]=((3+55)*x*.35*(Math.PI/180)*57)/(Math.PI+55*Math.abs(x))}ws.curve=cv;
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;const gb=c.createGain();gb.gain.value=.5;gb.connect(ws);ws.connect(lp);const go=c.createGain();go.gain.value=.55;lp.connect(go);go.connect(o);
 const db=c.createGain();db.gain.value=1;db.connect(o);
 const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 RKB.out=o;RKB.gb=gb;RKB.db=db;RKB.nb=nb;return true}
function rkbNoise(t,dur,type,f,v){const c=RKB.ctx,s=c.createBufferSource();s.buffer=RKB.nb;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(RKB.db);s.start(t,Math.random());s.stop(t+dur+.02)}
function rkbTone(f0,f1,t,dur,v,type){const c=RKB.ctx,o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.6);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(RKB.db);o.start(t);o.stop(t+dur+.03)}
const rkbKick=(t,v)=>rkbTone(140,45,t,.22,v||.9),rkbSnare=(t,v)=>{rkbNoise(t,.16,'bandpass',1900,(v||.6)*.8);rkbTone(220,140,t,.12,(v||.6)*.5,'triangle')},rkbHat=(t,o,v)=>rkbNoise(t,o?.2:.05,'highpass',8000,(v||.25)*(o?.8:1)),rkbCrash=t=>rkbNoise(t,1.1,'highpass',4800,.45),rkbTom=(t,f)=>rkbTone(f*1.4,f,t,.2,.7);
function rkbChord(t,m,dur,v){const c=RKB.ctx;[0,7,12].forEach((iv,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=mtof(m+iv);o.detune.value=(i-1)*9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(RKB.gb);o.start(t);o.stop(t+dur+.03)})}
function rkbLead(t,m,dur,v,bend){const c=RKB.ctx,o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(mtof(m-(bend?1:0)),t);if(bend)o.frequency.exponentialRampToValueAtTime(mtof(m),t+.08);l.frequency.value=5.5;lg.gain.value=6;l.connect(lg);lg.connect(o.detune);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(RKB.gb);o.start(t);l.start(t);o.stop(t+dur+.03);l.stop(t+dur+.03)}
const RKB_PROG=[[0,5,7,5],[0,0,5,7],[0,3,5,7],[0,7,9,5],[0,5,0,7],[0,3,8,7],[0,10,8,7],[0,5,3,7]],RKB_PENT=[0,3,5,7,10],RKB_ROOTS=[40,45,43,38,41,47],
 RKB_ADJ=['Swamp','Gator','Mudslide','Thunder','Bayou','Rusty','Midnight','Porch','Moonshine','Cypress'],RKB_NOUN=['Boogie','Stomp','Thunder','Blues','Burner','Breakdown','Anthem','Rumble','Revival','Shuffle'];
const rkbPick=a=>a[Math.random()*a.length|0];
function rkbNewSong(){const s={root:rkbPick(RKB_ROOTS),prog:rkbPick(RKB_PROG),bpm:104+(Math.random()*64|0),drum:rkbPick(['rock','rock','punk','half']),gtr:rkbPick(['chug','open','riff','chug']),kv:rkbPick([0,1,2])};
 RKB.song=s;RKB.bpm=s.bpm;RKB.bar=0;RKB.step=0;RKB.name=rkbPick(RKB_ADJ)+' '+rkbPick(RKB_NOUN);rkbChip()}
function rkbChip(){let e=$('rkchip');if(!e){e=document.createElement('div');e.id='rkchip';e.style.cssText='position:absolute;top:calc(58px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:#1b1408ee;border:1.5px solid #e8135f;color:#ffd0e0;border-radius:999px;padding:5px 12px;font-size:12px;font-weight:800;z-index:3;pointer-events:none;white-space:nowrap';$('twn').append(e)}
 e.style.display=TW.sc==='shackin'?'block':'none';e.textContent=RKB.on&&!RKB.mute?'🎸 '+RKB.name+' · '+RKB.bpm+' bpm':'🔇 Band is resting'}
function rkbTick(){const c=RKB.ctx;if(!c||!RKB.on)return;if(RKB.next<c.currentTime-1)RKB.next=c.currentTime+.05;const s=RKB.song,sd=60/s.bpm/4;
 while(RKB.next<c.currentTime+.5){const t=RKB.next,i=RKB.step%16,bar=RKB.bar,ch=s.root+s.prog[bar%4],fill=bar%4===3&&i>=12,solo=bar>=8&&bar%4<2;
  if(!RKB.mute&&SND){
   if(i===0&&bar%4===0)rkbCrash(t);
   const kk={rock:[0,6,8,10],punk:[0,2,6,8,10,14],half:[0,7,10]}[s.drum],sn={rock:[4,12],punk:[4,12],half:[8]}[s.drum];
   if(!fill){if(kk.indexOf(i)>=0)rkbKick(t,.9);if(sn.indexOf(i)>=0)rkbSnare(t,.7)}else{rkbSnare(t,.4+(i-12)*.12);if(i===12)rkbKick(t,.9);if(i>=14)rkbTom(t,i===14?170:120)}
   if(s.drum==='punk'?i%2===0:i%2===0)rkbHat(t,i%8===6,i%4===0?.3:.2);
   if(s.gtr==='chug'){if(i%2===0||i===3)rkbChord(t,ch,i===0||i===8?.32:.1,i%4===0?.2:.13)}
   else if(s.gtr==='open'){if(i===0||i===8||i===12&&bar%2)rkbChord(t,ch,sd*7,.2)}
   else{if(i%2===0&&(i%4===0||Math.random()<.6))rkbChord(t,ch+(Math.random()<.3?12:0)+(Math.random()<.4?RKB_PENT[Math.random()*5|0]-ch%12*0:0),.14,.17)}
   if(solo&&[0,3,6,8,10,12].indexOf(i)>=0)rkbLead(t,s.root+36+rkbPick(RKB_PENT),sd*(i===12?3:2),.1,Math.random()<.35)}
  RKB.next+=sd;RKB.step++;if(RKB.step%16===0){RKB.bar++;if(RKB.bar>=16)rkbNewSong()}}}
function rkbStart(){if(RKB.on||!MU.on||!SND||!TW.open)return;try{if(!rkbInit())return}catch(e){return}const c=RKB.ctx;RKB.on=1;RKB.mute=0;if(!RKB.song)rkbNewSong();RKB.next=c.currentTime+.1;clearInterval(RKB.timer);RKB.timer=setInterval(rkbTick,100);
 try{RKB.out.gain.cancelScheduledValues(c.currentTime);RKB.out.gain.setValueAtTime(RKB.out.gain.value,c.currentTime);RKB.out.gain.linearRampToValueAtTime(.8,c.currentTime+.8)}catch(e){}rkbChip();rkbTick()}
function rkbStop(){if(!RKB.on)return;RKB.on=0;clearInterval(RKB.timer);const c=RKB.ctx;try{RKB.out.gain.cancelScheduledValues(c.currentTime);RKB.out.gain.setValueAtTime(RKB.out.gain.value,c.currentTime);RKB.out.gain.linearRampToValueAtTime(0,c.currentTime+.4)}catch(e){}rkbChip()}
{const _ms=musStart,_mp=musStop,_ht=hideTown;musStart=function(){if(TW.sc==='shackin'){rkbStart();return}return _ms()};musStop=function(){rkbStop();return _mp()};hideTown=function(){rkbStop();return _ht()}}
/* ---- the interior ---- */
const SIW=16,SIH=12;
CT.shackin={n:'Inside the Shack',W:SIW,H:SIH,dn:'shack',up:'shack',page:-1,lamps:[[4.6,3.4,'255,190,90','#ffcf70'],[11.6,3.4,'255,190,90','#ffcf70'],[8,9.4,'255,190,90','#ffcf70'],[3.4,7.4,'255,120,160','#ff8fb5'],[13.2,7.4,'120,200,255','#9fd8ff']],trees:[]};
function siTile(c,x,y){const px=x*TT,py=y*TT,h=hkHash(x,y),r=(h%997)/997;
 if(x<0||x>=SIW||y<0||y>=SIH){c.fillStyle='#120c08';c.fillRect(px,py,TT,TT);return}
 if(y<2){c.fillStyle=(x&1)?'#6a4c30':'#62462c';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(20,10,0,.35)';c.fillRect(px+(x&1?0:TT-1),py,1,TT);if(y===1){c.fillStyle='#3a2a18';c.fillRect(px,py+TT-3,TT,3)}return}
 c.fillStyle=(y&1)?'#8a6a44':'#80623e';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(30,15,0,.3)';c.fillRect(px,py+TT-1,TT,1);if(r<.3)c.fillRect(px+(h%13),py+2,1,TT-4);
 if(x>=4&&x<12&&y>=3&&y<9){c.fillStyle='rgba(122,42,42,.8)';c.fillRect(px,py,TT,TT);if(x===4||x===11||y===3||y===8){c.fillStyle='#e8c070';c.fillRect(px+(x===4?1:x===11?TT-3:0),py+(y===3?1:y===8?TT-3:0),x===4||x===11?2:TT,y===3||y===8?2:TT)}}}
function siTable(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+w/2,y+h-2,w/2+2,8,0,0,7);c.fill();
 [[x+10,y-3],[x+w-18,y-3],[x+10,y+h-6],[x+w-18,y+h-6]].forEach(q=>{c.fillStyle='#4a3320';c.fillRect(q[0],q[1],9,9)});
 c.fillStyle='#4a2a14';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);c.fill();c.fillStyle='#1c6b45';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2-5,h/2-5,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(x+w/2,y+h/2,w/2-12,h/2-11,0,0,7);c.stroke();
 [['#e8135f',-14,2],['#ffd24a',-8,6],['#fff',16,-2],['#2f6fe0',22,4]].forEach(q=>{c.fillStyle=q[0];c.fillRect(x+w/2+q[1],y+h/2+q[2],5,3)});c.fillStyle='#fff';c.fillRect(x+w/2-3,y+h/2-8,6,8);c.fillRect(x+w/2+4,y+h/2-6,6,8);c.fillStyle='#c0392b';c.fillRect(x+w/2-1,y+h/2-6,2,2);
 const g=.6+.4*Math.sin(t*4);twText(c,'DEAL ME IN',x+w/2,y+h/2+16,4.4,'rgba(255,235,160,'+g+')');twText(c,'🃏',x+w/2,y+h/2-14,11);twText(c,p.n,x+w/2,y+h+7,5,'#fff','#000a')}
function siFoos(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+2,y+h-2,w,5);c.fillStyle='#6b3a1e';c.fillRect(x,y,w,h);c.fillStyle='#2f7a3a';c.fillRect(x+4,y+4,w-8,h-8);c.strokeStyle='#fff6';c.lineWidth=1;c.strokeRect(x+5,y+5,w-10,h-10);c.beginPath();c.moveTo(x+w/2,y+5);c.lineTo(x+w/2,y+h-5);c.stroke();
 [.18,.4,.62,.82].forEach((q,i)=>{const rx=x+w*q,sh=Math.sin(t*(1.6+i*.3)+i)*5;c.fillStyle='#c8c8d0';c.fillRect(rx-.7,y-3,1.4,h+6);[0,1].forEach(k=>{c.fillStyle=i<2?'#2f6fe0':'#e0452f';c.fillRect(rx-2,y+8+k*(h-24)+sh,4,5)});c.fillStyle='#222';c.fillRect(rx-1.5,y-5,3,3)});
 c.fillStyle='#fff';c.beginPath();c.arc(x+w/2+Math.sin(t*2)*10,y+h/2+Math.cos(t*3)*3,2,0,7);c.fill();
 const g=.6+.4*Math.sin(t*4);twText(c,'⚽ FOOSBALL',x+w/2,y-6,4.6,'rgba(255,235,160,'+g+')','#000a');twText(c,p.n,x+w/2,y+h+7,5,'#fff','#000a')}
const rkbPh=t=>RKB.on&&!RKB.mute?(t*(RKB.bpm||120)/60)%1:.5,rkbHit=t=>RKB.on&&!RKB.mute?Math.max(0,1-rkbPh(t)*4):0;
function siNotes(c,x,y,t,col){if(!(RKB.on&&!RKB.mute))return;for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;c.save();c.globalAlpha=1-q;twText(c,i&1?'♪':'♫',x+Math.sin(q*6+i)*8+i*5-5,y-q*28,8,col||'#ffd0e0');c.restore()}}
function siDrums(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT,hit=rkbHit(t);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+w/2,y+h-3,w/2,6,0,0,7);c.fill();
 c.fillStyle='#8a1f2a';c.beginPath();c.arc(x+w/2,y+h-18,15+hit*1.5,0,7);c.fill();c.fillStyle='#e8e0cf';c.beginPath();c.arc(x+w/2,y+h-18,10,0,7);c.fill();c.fillStyle='#d6b44a';c.beginPath();c.arc(x+w/2,y+h-18,3,0,7);c.fill();
 [[x+9,y+16],[x+w-9,y+16]].forEach((q,i)=>{c.fillStyle='#2a2a38';c.beginPath();c.arc(q[0],q[1]+9,8,0,7);c.fill();c.fillStyle='#e8e0cf';c.beginPath();c.arc(q[0],q[1]+8,6,0,7);c.fill()});
 c.fillStyle='#2a2a38';c.beginPath();c.arc(x+w/2-2,y+h-5,6,0,7);c.fill();c.fillStyle='#e8e0cf';c.beginPath();c.arc(x+w/2-2,y+h-6,4.5,0,7);c.fill();
 [[x+2,y+3,-1],[x+w-2,y+3,1]].forEach(q=>{c.strokeStyle='#9a8a5a';c.lineWidth=1;c.beginPath();c.moveTo(q[0],q[1]+26);c.lineTo(q[0],q[1]+4);c.stroke();c.fillStyle='#ffd24a';c.beginPath();c.ellipse(q[0],q[1]+4+hit*-1,10,2.4,q[2]*.2,0,7);c.fill()});
 siNotes(c,x+w/2,y,t,'#ffe08a');twText(c,'🥁',x+w/2,y-2,10);twText(c,p.n,x+w/2,y+h+7,5,'#fff','#000a')}
function siRig(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT,hit=rkbHit(t);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+3,y+h-2,w,5);
 [[x+3,y+14],[x+w-23,y+14]].forEach((q,i)=>{c.fillStyle='#1a1a22';c.fillRect(q[0],q[1],20,h-18);c.fillStyle='#2a2a38';c.fillRect(q[0]+2,q[1]+2,16,h-22);c.fillStyle='#14141a';c.beginPath();c.arc(q[0]+10,q[1]+13,6+hit*1.4,0,7);c.fill();c.beginPath();c.arc(q[0]+10,q[1]+h-30,6+hit*1.4,0,7);c.fill();c.fillStyle='#d6b44a';c.fillRect(q[0]+3,q[1]+3,2,2);c.fillRect(q[0]+8,q[1]+3,2,2);c.fillRect(q[0]+13,q[1]+3,2,2)});
 c.fillStyle='#4a3320';c.fillRect(x+w/2-1,y+h-22,2,16);c.fillRect(x+w/2-6,y+h-8,12,2);const g=.4+.4*hit;c.save();c.globalAlpha=.25+g*.4;c.fillStyle='#e8135f';c.beginPath();c.arc(x+w/2,y+h-26,12+hit*3,0,7);c.fill();c.restore();twText(c,'🎸',x+w/2,y+h-26,15);
 siNotes(c,x+w/2,y+4,t,'#ffd0e0');twText(c,p.n,x+w/2,y+h+7,5,'#fff','#000a')}
function siSign(c,p,night,t){const x=p.x*TT,y=p.y*TT;c.fillStyle='#3a2a18';c.fillRect(x,y,32,14);c.fillStyle='#14100a';c.fillRect(x+3,y+2,26,12);c.fillStyle='#ffe9b0';c.fillRect(x+3,y+12,26,1.5);twText(c,'🌿 OUT',x+16,y+6.8,5,'#ffe9b0')}
function siS(){const poi=[
 {id:'pokertable',n:'Poker Table',e:'🃏',x:5.6,y:4.4,w:4.8,h:3,dx:8,dy:8.1,a:'Press to start a game',draw:siTable,btn:'🃏 Deal me in'},
 {id:'foos',n:'Foosball Table (Pete)',e:'⚽',x:1.4,y:8.2,w:3.8,h:2.2,dx:3.3,dy:11,a:'A game of table football',draw:siFoos,btn:'⚽ Play foosball'},
 {id:'drums',n:'Drum Kit',e:'🥁',x:.9,y:3.2,w:3.2,h:2.3,dx:2.5,dy:6.6,a:'Hit the drums',draw:siDrums,btn:'🥁 Hit the drums'},
 {id:'rig',n:'Guitar Rig',e:'🎸',x:12,y:3.2,w:3,h:2.3,dx:13.5,dy:6.6,a:'Plug in',draw:siRig,btn:'🎸 Plug in the guitar'},
 {id:'exit_in',n:'Outside',e:'🚪',x:7,y:10.6,w:2,h:1,dx:8,dy:10.7,ns:1,a:'Out to the swamp',draw:siSign,btn:'🚪 Step out to the swamp'}];
 const sol=[{x:0,y:0,w:SIW,h:2},{x:5.8,y:4.8,w:4.4,h:2.6},{x:1.5,y:8.5,w:3.6,h:1.9},{x:1,y:3.5,w:3,h:1.9},{x:12.1,y:3.5,w:2.8,h:1.9}];
 const sp=(x,y,e,s)=>ctProp(x,y,e,s);
 const props=[sp(13.8,10.4,'🧊',15),sp(12.4,10.6,'🛢️',12),sp(14.9,8.4,'🗄️',13),sp(5.2,9.6,'🪑',11),sp(10.4,9.2,'🪑',11),
  {y:1.6,f:(c,night,t)=>{const g=Math.floor(t*2)%2;c.fillStyle='#14100a';c.fillRect(7.2*TT,.6*TT,3.6*TT,TT);c.fillStyle=g?'#ff4f9a':'#38e8ff';twText(c,'🍺 SHACK BAR',9*TT,1.1*TT,5.4,g?'#ff4f9a':'#38e8ff');c.fillStyle='#ffe9b0';for(let i=0;i<14;i++){c.fillRect((.6+i*1.06)*TT,1.75*TT+Math.sin(i)*2,2,2)}}},
  {y:1.9,f:c=>{twText(c,'🦌',5.4*TT,1.0*TT,13);twText(c,'🎸',12.4*TT,1.1*TT,12);twText(c,'🪟',3.2*TT,1.1*TT,13);twText(c,'🪟',14.4*TT,1.1*TT,13)}}];
 return{w:SIW,h:SIH,poi,sol,trees:[],props,way:[[8,9.4],[8,3.4],[11.6,9.4],[5.4,9.4]],path:()=>false,mx:8,my:6}}
function siNpcs(){const mk=(n,x,y,idle,item,sit)=>{const r=ROSTER.find(q=>q[0]===n);return{n:r[0],e:r[1],sk:r[2],x,y,home:{x,y,idle,item,rad:0,sit:sit||0},r:.28,tx:null,ty:null,wait:Math.random()*3,stuck:0}};
 return[mk('Todd',6.2,8.1,.05,'🃏',1),mk('Loyd',9.8,8.1,.05,'🃏',1),mk('Pete',5.6,10.8,.2,'⚽'),mk('Nate',9.6,10.4,.3,'🥃'),mk('Matty Williams',2.5,6.1,.2,null),mk('Jake',13.5,6.1,.2,null),mk('Ben',11.5,3.6,.4,'🍆'),mk('Chris',12.5,9,.4,'🥃')]}
{const _s=ctS,_n=ctNpcs,_sp=ctSpawn,_t=ctTile,_a=ctAct;
 ctS=function(n){return n==='shackin'?siS():_s(n)};ctNpcs=function(n){return n==='shackin'?siNpcs():_n(n)};
 ctSpawn=function(n,f){if(n==='shackin'){TW.px=8;TW.py=9.3;return}_sp(n,f);if(n==='shack'&&f==='shackin'){TW.px=7;TW.py=9.7}};
 ctTile=function(c,x,y){return TW.sc==='shackin'?siTile(c,x,y):_t(c,x,y)};
 ctAct=async function(id){const sc=TW.sc;
  if(sc==='shack'&&id==='shack')return twFade(()=>twScene('shackin','shack'));
  if(sc==='shackin'){if(id==='exit_in')return twFade(()=>twScene('shack','shackin'));if(id==='pokertable')return shackPanel();if(id==='foos')return foosOpen();
   if(id==='drums'||id==='rig')return twPanel(id==='drums'?'🥁 Drum kit':'🎸 Guitar rig',b=>{twNote(b,RKB.on&&!RKB.mute?'Now playing: '+RKB.name:'The band is resting','Matty and Jake never play the same song twice.','New song',()=>{RKB.mute=0;if(!RKB.on)rkbStart();rkbNewSong();$('twpanel').style.display='none';toast('🎸 '+RKB.name+' · '+RKB.bpm+' bpm')});
     twNote(b,'Volume',RKB.mute?'The band is on a break.':'Turn the band down for a moment.',RKB.mute?'Bring them back':'Give them a break',()=>{RKB.mute=!RKB.mute;rkbChip();$('twpanel').style.display='none'})});
   return}
  return _a(id)}}
{const _ts5=twScene;twScene=function(n,f){const was=TW.sc;if(n==='shackin')_banSeen.shack=1;_ts5(n,f);if(n==='shackin'){musStop();rkbStart();rkbChip()}else if(was==='shackin'){rkbStop();if(MU.on&&TW.open)musStart();rkbChip()}else{const e=$('rkchip');if(e)e.style.display='none'}}}
{const _tm=twMap;twMap=function(){const s=TW.sc;if(s==='shackin')TW.sc='shack';try{_tm()}finally{TW.sc=s}}}
Object.assign(GD_ADJ,{shack:['rd5','rd6','shackin'],shackin:['shack']});Object.assign(GD_EXIT,{shack:{rd5:'exit_a',rd6:'exit_b',shackin:'shack'},shackin:{shack:'exit_in'}});Object.assign(GD_NAME,{shackin:'inside the Shack'});
{const sh=TOWNS.find(t=>t.id==='shack');if(sh){sh.news=['Step inside: a poker table, a foosball table and a live rock band','Five matches against Catfish Carl, Bayou Belle, Deacon Dupree and Old Man River','A back room at Titan and Sovereign stakes'];sh.tag='Secret: the best players anywhere (world mode only)'}}
/* ===== band v2: song library + setlist UI ===== */
const RKB_NOTE=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const RKB_LIB=[
 {n:'Gator Boogie',root:40,prog:[0,0,5,7],bpm:128,drum:'rock',gtr:'chug',solo:1},
 {n:'Moonshine Mile',root:45,prog:[0,3,5,7],bpm:112,drum:'shuffle',gtr:'open',solo:1},
 {n:'Swamp Thunder',root:38,prog:[0,5,7,5],bpm:150,drum:'punk',gtr:'chug',solo:0},
 {n:'Porch Light Blues',root:43,prog:[0,0,5,0],bpm:84,drum:'ballad',gtr:'arp',solo:1},
 {n:'Bayou Burner',root:40,prog:[0,10,8,7],bpm:138,drum:'rock',gtr:'riff',solo:1},
 {n:'Cypress Gallop',root:41,prog:[0,3,8,10],bpm:160,drum:'metal',gtr:'gallop',solo:1},
 {n:'Last Call Lullaby',root:45,prog:[0,8,3,10],bpm:72,drum:'ballad',gtr:'arp',solo:0},
 {n:'Midnight Disco Gator',root:40,prog:[0,5,0,7],bpm:118,drum:'disco',gtr:'chug',solo:0},
 {n:'Trailer Anthem',root:43,prog:[0,7,9,5],bpm:126,drum:'rock',gtr:'open',solo:1},
 {n:'Mudslide',root:38,prog:[0,3,5,3],bpm:100,drum:'half',gtr:'chug',solo:0},
 {n:'Catfish Shuffle',root:45,prog:[0,0,5,7],bpm:116,drum:'shuffle',gtr:'riff',solo:1},
 {n:'Fireworks Over The Fen',root:40,prog:[0,5,7,0],bpm:144,drum:'punk',gtr:'riff',solo:1},
 {n:'Rusty Truck Rock',root:41,prog:[0,7,10,5],bpm:132,drum:'rock',gtr:'chug',solo:0},
 {n:'Slow Burn Sunrise',root:47,prog:[0,5,3,7],bpm:90,drum:'half',gtr:'arp',solo:1},
 {n:'Matty’s Mayhem',root:40,prog:[0,0,7,7],bpm:172,drum:'punk',gtr:'gallop',solo:0},
 {n:'Jake’s Swampgrass Jam',root:43,prog:[0,5,7,5],bpm:120,drum:'shuffle',gtr:'arp',solo:1},
 {n:'Hush Puppy Stomp',root:45,prog:[0,5,0,5],bpm:108,drum:'half',gtr:'riff',solo:0},
 {n:'Neon Gator Nights',root:38,prog:[0,8,10,7],bpm:124,drum:'disco',gtr:'riff',solo:1}];
const RKB_ICON={rock:'🤘',punk:'⚡',half:'🐢',shuffle:'🎷',disco:'🪩',ballad:'🌙',metal:'🔥'};
RKB.mode='shuffle';RKB.vol=.8;RKB.idx=-1;
const RKB_DR={rock:{k:[0,6,8,10],s:[4,12],h:'8'},punk:{k:[0,2,6,8,10,14],s:[4,12],h:'8'},half:{k:[0,7,10],s:[8],h:'8'},shuffle:{k:[0,8,10],s:[4,12],h:'sw'},disco:{k:[0,4,8,12],s:[4,12],h:'oh'},ballad:{k:[0,10],s:[8],h:'4'},metal:{k:[0,2,4,6,8,10,12,14],s:[4,12],h:'4'}};
function rkbBass(t,m,dur,v){const c=RKB.ctx,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=mtof(m);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(RKB.db);o.start(t);o.stop(t+dur+.03)}
function rkbPluck(t,m,dur,v){const c=RKB.ctx,o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=mtof(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(RKB.gb);o.start(t);o.stop(t+dur+.03)}
function rkbPlay(i){const L=RKB_LIB[i];RKB.song=Object.assign({},L);RKB.idx=i;RKB.bpm=L.bpm;RKB.bar=0;RKB.step=0;RKB.name=L.n;RKB.mute=0;if(!RKB.on)rkbStart();if(RKB.ctx)RKB.next=RKB.ctx.currentTime+.08;rkbChip()}
function rkbJam(){const s={root:rkbPick(RKB_ROOTS),prog:rkbPick(RKB_PROG),bpm:104+(Math.random()*64|0),drum:rkbPick(['rock','punk','half','shuffle','disco']),gtr:rkbPick(['chug','open','riff','arp','gallop']),solo:1};RKB.song=s;RKB.idx=-1;RKB.bpm=s.bpm;RKB.bar=0;RKB.step=0;RKB.name='Random Jam: '+rkbPick(RKB_ADJ)+' '+rkbPick(RKB_NOUN);RKB.mute=0;if(RKB.ctx)RKB.next=RKB.ctx.currentTime+.08;rkbChip()}
function rkbNext(dir){if(RKB.mode==='shuffle'&&!dir){let i;do{i=Math.random()*RKB_LIB.length|0}while(i===RKB.idx);return rkbPlay(i)}const n=RKB_LIB.length;rkbPlay(((RKB.idx<0?0:RKB.idx)+(dir||1)+n)%n)}
rkbNewSong=function(){if(RKB.mode==='loop'&&RKB.idx>=0)return rkbPlay(RKB.idx);if(Math.random()<.15)return rkbJam();rkbNext(0)};
rkbChip=function(){let e=$('rkchip');if(!e){e=document.createElement('div');e.id='rkchip';e.style.cssText='position:absolute;left:50%;transform:translateX(-50%);background:#1b1408ee;border:1.5px solid #e8135f;color:#ffd0e0;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;z-index:3;cursor:pointer;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis';e.onclick=()=>bandPanel();$('twn').append(e)}
 e.style.display=TW.sc==='shackin'?'block':'none';e.textContent=RKB.on&&!RKB.mute?'🎸 '+RKB.name+' · '+RKB.bpm+' bpm · tap for setlist':'🔇 Band on break · tap for setlist'};
rkbTick=function(){const c=RKB.ctx;if(!c||!RKB.on)return;if(RKB.next<c.currentTime-1)RKB.next=c.currentTime+.05;const s=RKB.song,sd=60/RKB.bpm/4,D=RKB_DR[s.drum]||RKB_DR.rock;
 while(RKB.next<c.currentTime+.5){const t=RKB.next,i=RKB.step%16,bar=RKB.bar,ch=s.root+s.prog[bar%4],fill=bar%4===3&&i>=12&&s.drum!=='ballad',solo=s.solo&&bar>=8&&bar%4<2,sw=s.drum==='shuffle'&&i%4===3?sd*.34:0;
  if(!RKB.mute&&SND){
   if(i===0&&bar%4===0)rkbCrash(t);
   if(!fill){if(D.k.indexOf(i)>=0)rkbKick(t,.9);if(D.s.indexOf(i)>=0)rkbSnare(t,.7)}else{rkbSnare(t,.4+(i-12)*.12);if(i===12)rkbKick(t,.9);if(i>=14)rkbTom(t,i===14?170:120)}
   if(D.h==='8'?i%2===0:D.h==='sw'?(i%4===0||i%4===3):D.h==='oh'?i%4===2:i%4===0)rkbHat(t+sw,D.h==='oh'||(D.h==='8'&&i%8===6),i%4===0?.3:.2);
   if(s.gtr==='chug'){if(i%2===0||i===3)rkbChord(t,ch,i===0||i===8?.32:.1,i%4===0?.2:.13)}
   else if(s.gtr==='open'){if(i===0||i===8||i===12&&bar%2)rkbChord(t,ch,sd*7,.2)}
   else if(s.gtr==='arp'){if(i%2===0)rkbPluck(t,ch+12+[0,7,12,7][(i>>1)%4],sd*3.5,.12)}
   else if(s.gtr==='gallop'){if(i%4!==1)rkbChord(t,ch,.09,i%4===0?.2:.13)}
   else{if(i%2===0&&(i%4===0||Math.random()<.6))rkbChord(t,ch+(Math.random()<.3?12:0),.14,.17)}
   if(s.gtr!=='arp'?i%4===0:i%8===0)rkbBass(t,ch-12,sd*(s.drum==='ballad'?7:2.4),s.drum==='ballad'?.3:.4);
   if(solo&&[0,3,6,8,10,12].indexOf(i)>=0)rkbLead(t,s.root+36+rkbPick(RKB_PENT),sd*(i===12?3:2),.1,Math.random()<.35)}
  RKB.next+=sd;RKB.step++;if(RKB.step%16===0){RKB.bar++;if(RKB.bar>=16)rkbNewSong()}}};
{const _rs=rkbStart;rkbStart=function(){const was=RKB.on;_rs();if(!was&&RKB.on&&RKB.out){try{RKB.out.gain.linearRampToValueAtTime(RKB.vol,RKB.ctx.currentTime+.9)}catch(e){}}}}
function bandPanel(){twPanel('🎸 The Band',b=>{const on=RKB.on&&!RKB.mute,s=RKB.song,shown=RKB.name;
 const mkBtn=(txt,fn,on_,flex)=>{const x=document.createElement('button');x.textContent=txt;x.className=on_?'':'alt';x.style.cssText='flex:'+(flex||1)+';padding:10px 6px;font-size:14px;min-width:0';x.onclick=fn;return x};
 const card=document.createElement('div');card.className='twnote';card.innerHTML='<div style="font-size:10.5px;letter-spacing:.08em;opacity:.65">'+(on?'NOW PLAYING':'BAND ON BREAK')+'</div><div style="font-size:19px;font-weight:800;margin:2px 0">'+(s?(RKB_ICON[s.drum]||'🎸')+' ':'')+(RKB.name||'Pick a song')+'</div><div style="font-size:12px;opacity:.8">'+(s?'Key of '+RKB_NOTE[s.root%12]+' · '+RKB.bpm+' bpm · '+s.drum+' drums · '+s.gtr+' guitar'+(s.solo?' · solos':''):'The band is waiting for you')+'</div><div style="height:7px;background:#ffffff22;border-radius:4px;margin-top:9px;overflow:hidden"><div id="rkprog" style="height:100%;width:'+Math.round((RKB.bar+(RKB.step%16)/16)/16*100)+'%;background:linear-gradient(90deg,#e8135f,#ffb347)"></div></div>';b.append(card);
 const r1=document.createElement('div');r1.style.cssText='display:flex;gap:6px;margin:8px 0';r1.append(mkBtn('⏮',()=>{rkbNext(-1);bandPanel()},0),mkBtn(on?'⏸ Break':'▶ Play',()=>{if(RKB.on&&!RKB.mute)RKB.mute=1;else{RKB.mute=0;if(!RKB.on)rkbStart();if(!RKB.song)rkbNewSong()}rkbChip();bandPanel()},1,2.2),mkBtn('⏭',()=>{rkbNext(RKB.mode==='shuffle'?0:1);bandPanel()},0));b.append(r1);
 const r2=document.createElement('div');r2.style.cssText='display:flex;gap:6px;margin-bottom:8px';r2.append(mkBtn(RKB.mode==='shuffle'?'🔀 Shuffle':'🔁 Loop song',()=>{RKB.mode=RKB.mode==='shuffle'?'loop':'shuffle';bandPanel()},1,1.4),mkBtn('🎲 Random jam',()=>{rkbJam();if(!RKB.on)rkbStart();bandPanel()},0,1.4));b.append(r2);
 const r3=document.createElement('div');r3.style.cssText='display:flex;gap:6px;align-items:center;margin-bottom:10px;font-size:12px';
 const tp=(d)=>()=>{if(!RKB.song)return;RKB.bpm=Math.max(60,Math.min(200,RKB.bpm+d));RKB.song.bpm=RKB.bpm;bandPanel()};
 const vol=document.createElement('input');vol.type='range';vol.min=15;vol.max=100;vol.value=Math.round(RKB.vol*100);vol.style.cssText='flex:1.4;min-width:0';vol.oninput=()=>{RKB.vol=vol.value/100;try{if(RKB.out&&RKB.on)RKB.out.gain.setTargetAtTime(RKB.vol,RKB.ctx.currentTime,.05)}catch(e){}};
 r3.append(mkBtn('−',tp(-6),0,.5),(()=>{const l=document.createElement('span');l.textContent='Tempo';l.style.cssText='opacity:.75';return l})(),mkBtn('+',tp(6),0,.5),(()=>{const l=document.createElement('span');l.textContent='🔊';l.style.marginLeft='6px';return l})(),vol);b.append(r3);
 const lh=document.createElement('div');lh.className='twnote';lh.innerHTML='<b>Setlist · '+RKB_LIB.length+' songs</b>';b.append(lh);
 RKB_LIB.forEach((L,i)=>{const x=document.createElement('button');const cur=RKB.idx===i;x.className=cur?'':'alt';x.style.cssText='display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;text-align:left;margin:4px 0;padding:10px 12px;font-size:13.5px'+(cur?';box-shadow:0 0 0 2px #e8135f':'');x.innerHTML='<span>'+(cur&&on?'🔊':RKB_ICON[L.drum]||'🎸')+' '+L.n+'</span><span style="opacity:.65;font-size:11px;white-space:nowrap">'+RKB_NOTE[L.root%12]+' · '+L.bpm+'</span>';x.onclick=()=>{rkbPlay(i);bandPanel()};b.append(x)});
 clearInterval(RKB.pi);RKB.pi=setInterval(()=>{if($('twpanel').style.display==='none'||$('twpt').textContent!=='🎸 The Band'){clearInterval(RKB.pi);return}if(RKB.name!==shown){const sc=$('twpbody').scrollTop;bandPanel();$('twpbody').scrollTop=sc;return}const e=$('rkprog');if(e)e.style.width=Math.round((RKB.bar+(RKB.step%16)/16)/16*100)+'%'},500)})}
/* ===== Shack interior v2: stage corner (top-left), open bar corner (bottom-right) ===== */
CT.shackin.lamps=[[3.6,3.6,'255,120,160','#ff8fb5'],[6.2,3.6,'120,200,255','#9fd8ff'],[11,3.2,'255,190,90','#ffcf70'],[12.6,8.4,'255,190,90','#ffcf70'],[3.4,8.6,'255,190,90','#ffcf70'],[8,8.2,'255,190,90','#ffcf70']];
function siTile(c,x,y){const px=x*TT,py=y*TT,h=hkHash(x,y),r=(h%997)/997;
 if(x<0||x>=SIW||y<0||y>=SIH){c.fillStyle='#120c08';c.fillRect(px,py,TT,TT);return}
 if(y<2){c.fillStyle=(x&1)?'#6a4c30':'#62462c';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(20,10,0,.35)';c.fillRect(px+(x&1?0:TT-1),py,1,TT);if(y===1){c.fillStyle='#3a2a18';c.fillRect(px,py+TT-3,TT,3)}return}
 c.fillStyle=(y&1)?'#8a6a44':'#80623e';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(30,15,0,.3)';c.fillRect(px,py+TT-1,TT,1);if(r<.3)c.fillRect(px+(h%13),py+2,1,TT-4);
 if(x<7&&y>=2&&y<6){c.fillStyle=(x&1)?'#4a3a5a':'#443454';c.fillRect(px,py,TT,TT);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(px,py,TT,2);if(y===5){c.fillStyle='#e8135f';c.fillRect(px,py+TT-3,TT,3);c.fillStyle='rgba(255,140,190,.45)';c.fillRect(px,py+TT-5,TT,2)}}
 else if(x>=8&&x<14&&y>=2&&y<7){c.fillStyle='rgba(122,42,42,.78)';c.fillRect(px,py,TT,TT);if(x===8||x===13||y===2||y===6){c.fillStyle='#e8c070';c.fillRect(px+(x===8?1:x===13?TT-3:0),py+(y===2?1:y===6?TT-3:0),x===8||x===13?2:TT,y===2||y===6?2:TT)}}
 else if(x>=9&&y>=8){c.fillStyle=((x+y)&1)?'rgba(30,24,20,.55)':'rgba(70,60,50,.4)';c.fillRect(px,py,TT,TT)}}
function siBar(c,p,night,t){const x=p.x*TT,y=p.y*TT,w=p.w*TT,h=p.h*TT;c.fillStyle='rgba(0,0,0,.32)';c.fillRect(x+2,y+h-2,w,6);
 c.fillStyle='#3a2414';c.fillRect(x,y,w,h);c.fillStyle='#7a4e2a';c.fillRect(x,y,w,6);c.fillStyle='#a8703c';c.fillRect(x,y,w,2);c.fillStyle='#2a180c';for(let i=0;i<w/16;i++)c.fillRect(x+i*16+4,y+10,1,h-12);
 for(let i=0;i<4;i++){const sx=x+12+i*(w-24)/3.2,sy=y+h+8;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(sx,sy+6,7,3,0,0,7);c.fill();c.fillStyle='#7a2a2a';c.fillRect(sx-5,sy-2,10,5);c.fillStyle='#4a3320';c.fillRect(sx-1,sy+3,2,6)}
 c.fillStyle='#14100a';c.fillRect(x-4,y-30,w+8,22);const bt=['#38e8ff','#ff4f9a','#ffd24a','#7ee07a','#ff8a3a','#cfa8ff'];for(let i=0;i<10;i++){c.fillStyle=bt[i%6];c.fillRect(x+4+i*(w-12)/10,y-26,4,13);c.fillStyle='#fff6';c.fillRect(x+5+i*(w-12)/10,y-26,1,13)}c.fillStyle='#5a3a20';c.fillRect(x-4,y-9,w+8,3);
 const g=Math.floor(t*2)%2;twText(c,'🍺 OPEN BAR',x+w/2,y-40,6,g?'#ff4f9a':'#38e8ff','#000a');twText(c,'🍺',x+w*.3,y+h/2+1,9);twText(c,'🥃',x+w*.62,y+h/2+1,9)}
function siStage(c,t){const x=0,y=2*TT,w=7*TT,h=4*TT,g=.5+.5*Math.sin(t*3);c.save();c.globalAlpha=.16+(RKB.on&&!RKB.mute?.14*g:0);const cols=['#ff4f9a','#38e8ff','#ffd24a'];for(let i=0;i<3;i++){c.fillStyle=cols[i];c.beginPath();c.moveTo((1.2+i*2.4)*TT,0);c.lineTo((.3+i*2.4)*TT,y+h*.7);c.lineTo((2.2+i*2.4)*TT,y+h*.7);c.fill()}c.restore();
 c.fillStyle='#14100a';c.fillRect(.2*TT,1.0*TT,6.6*TT,.5*TT);twText(c,'LIVE MUSIC · TONIGHT',3.5*TT,1.25*TT,5.8,RKB.on&&!RKB.mute?'#ffd0e0':'#8a7a6a','#000a')}
function siS(){const poi=[
 {id:'pokertable',n:'Poker Table',e:'🃏',x:8.6,y:3.0,w:4.8,h:3,dx:11,dy:7.4,a:'Play cards with the Shack crew',draw:siTable,btn:'🃏 Sit down and play'},
 {id:'foos',n:'Foosball Table (Pete)',e:'⚽',x:1.3,y:8.1,w:3.8,h:2.2,dx:3.2,dy:10.9,a:'A game of table football',draw:siFoos,btn:'⚽ Play foosball'},
 {id:'drums',n:'Drum Kit',e:'🥁',x:1.0,y:2.9,w:3.2,h:2.3,dx:2.6,dy:6.3,a:'The band',draw:siDrums,btn:'🥁 Band setlist'},
 {id:'rig',n:'Guitar Rig',e:'🎸',x:4.0,y:2.9,w:3,h:2.3,dx:5.5,dy:6.3,a:'The band',draw:siRig,btn:'🎸 Band setlist'},
 {id:'bar',n:'Open Bar',e:'🍺',x:10.2,y:8.7,w:4.9,h:1.6,dx:12.6,dy:8.0,a:'Grab a drink',draw:siBar,btn:'🍺 Belly up to the bar'},
 {id:'exit_in',n:'Outside',e:'🚪',x:7,y:10.6,w:2,h:1,dx:8,dy:10.7,ns:1,a:'Out to the swamp',draw:siSign,btn:'🚪 Step out to the swamp'}];
 const sol=[{x:0,y:0,w:SIW,h:2},{x:8.9,y:3.4,w:4.2,h:2.4},{x:1.4,y:8.4,w:3.6,h:1.9},{x:1.1,y:3.2,w:3,h:1.9},{x:4.1,y:3.2,w:2.8,h:1.9},{x:10.2,y:8.8,w:4.9,h:1.4}];
 const sp=(x,y,e,s)=>ctProp(x,y,e,s);
 const props=[{y:1.8,f:(c,night,t)=>siStage(c,t)},sp(7.5,10.8,'🧊',14),sp(15.2,6.9,'🛢️',12),sp(7.2,7.5,'🪑',11),sp(14.9,2.6,'🗄️',13),
  {y:1.9,f:c=>{twText(c,'🦌',10.6*TT,1.0*TT,13);twText(c,'🪟',8.4*TT,1.1*TT,13);twText(c,'🪟',13.8*TT,1.1*TT,13);twText(c,'🎯',15.2*TT,1.1*TT,12)}}];
 return{w:SIW,h:SIH,poi,sol,trees:[],props,way:[[8,9.4],[8,6.5],[12.5,7.4],[5.5,6.4],[3.2,10.1]],path:()=>false,mx:8,my:6}}
function siNpcs(){const mk=(n,x,y,idle,item,sit)=>{const r=ROSTER.find(q=>q[0]===n);return{n:r[0],e:r[1],sk:r[2],x,y,home:{x,y,idle,item,rad:0,sit:sit||0},r:.28,tx:null,ty:null,wait:Math.random()*3,stuck:0}};
 return[mk('Todd',9.8,6.7,.05,'🃏',1),mk('Loyd',12.4,6.7,.05,'🃏',1),mk('Pete',3.2,10.8,.2,'⚽'),mk('Matty Williams',2.6,6.0,.2,'🥁'),mk('Jake',5.5,6.0,.2,'🎸'),mk('Ben',12.6,11.3,.4,'🍆'),mk('Chris',11.2,7.8,.4,'🥃'),mk('Nate',6.6,8.9,.5,'⚽')]}
/* ===== Shack poker: pick a game, stakes and who sits down ===== */
const SHP={game:'holdem',stk:0,picks:['Todd','Loyd','Pete'],on:0};
const SHP_GAMES=['holdem','omaha','shortdeck','pineapple','draw','stud','lhold','razz'];
{const _pb=pickBot;pickBot=function(){if(SHP.on||(MP&&MP.shk)){const u=P.map(p=>p.n),q=((MP&&MP.shq)||SHP.q||[]),pool=q.filter(n=>u.indexOf(n)<0).concat(SHN.map(z=>z[0]).filter(n=>u.indexOf(n)<0&&q.indexOf(n)<0)),n=pool[0]||SHN[Math.random()*SHN.length|0][0],r=ROSTER.find(x=>x[0]===n);return mk(r[0],null,true,r)}return _pb()}}
async function shkTable(game,stk,picks){const st=STAKES[stk];if(lvl()<st.lvl){toast('🔒 '+st.n+' stakes unlock at level '+st.lvl);return}
 TW.fromTown=1;SHP.on=1;SHP.q=picks.slice();hideTown();$('tour').checked=false;$('err').textContent='';
 try{await createTable(game,picks.length+1,stk)}finally{SHP.on=0}
 if(!MP){TW.fromTown=0;const e=$('err').textContent;if(e)toast(e);openTown()}else{MP.shk=1;MP.shq=picks.slice();picks.forEach(()=>MP.q.push({k:'bot'}));$('tbtown').style.display='inline-block';townHint()}}
function shackPoker(){twPanel('🃏 Shack poker',b=>{
 const sec=(t)=>{const d=document.createElement('div');d.className='twnote';d.innerHTML='<b>'+t+'</b>';b.append(d);const w=document.createElement('div');w.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px';b.append(w);return w};
 const chip=(w,txt,on,fn,dis)=>{const x=document.createElement('button');x.textContent=txt;x.className=on?'':'alt';x.style.cssText='padding:8px 11px;font-size:13px'+(dis?';opacity:.45':'')+(on?';box-shadow:0 0 0 2px #e8135f':'');x.onclick=fn;w.append(x)};
 const intro=document.createElement('div');intro.className='twnote';intro.innerHTML='<b>The Shack card game</b><p style="margin:3px 0 0">Real poker against the Shack regulars. Pick your game, stakes and who you want across the felt.</p>';b.append(intro);
 let w=sec('Game');SHP_GAMES.forEach(g=>chip(w,GAMES[g].n.replace('Pot-Limit ','PL '),SHP.game===g,()=>{SHP.game=g;shackPoker()}));
 w=sec('Stakes');STAKES.forEach((s,i)=>{const lock=lvl()<s.lvl;chip(w,(lock?'🔒 ':'')+s.n+' '+s.sb+'/'+s.bb,SHP.stk===i,()=>{if(lock){toast('Unlocks at level '+s.lvl);return}SHP.stk=i;shackPoker()},lock)});
 w=sec('Who sits down ('+SHP.picks.length+' of 6 opponents)');SHN.forEach(q=>{const on=SHP.picks.indexOf(q[0])>=0;chip(w,q[1]+' '+q[0],on,()=>{if(on){if(SHP.picks.length>1)SHP.picks=SHP.picks.filter(n=>n!==q[0])}else if(SHP.picks.length<6)SHP.picks.push(q[0]);else toast('Six seats at most');shackPoker()})});
 const r=document.createElement('div');r.style.cssText='display:flex;gap:6px;margin-bottom:8px';
 const sh=document.createElement('button');sh.className='alt';sh.textContent='🎲 Surprise me';sh.style.flex='1';sh.onclick=()=>{SHP.picks=SHN.map(q=>q[0]).sort(()=>Math.random()-.5).slice(0,2+(Math.random()*3|0));shackPoker()};
 const go=document.createElement('button');go.textContent='🃏 Deal!';go.style.cssText='flex:2;font-size:16px;padding:12px';go.onclick=()=>{$('twpanel').style.display='none';shkTable(SHP.game,SHP.stk,SHP.picks)};r.append(sh,go);b.append(r);
 const n=document.createElement('div');n.className='twnote';n.innerHTML='<b>Tip</b><p style="margin:3px 0 0">Pete is hopeless at cards. Todd and Loyd are patient. Chris and Jake bet like they play: loud.</p>';b.append(n);
 twNote(b,'🚪 Back room','The real Shack matches against the legends.','Open',()=>shackPanel())})}
/* ===== Shack bar ===== */
function shackBar(){twPanel('🍺 Open bar',b=>{twNote(b,'Ben behind the bar','“Everything is free. Nothing is strong. Take a seat.”');
 [['🥤','Root beer','“Cold and honest.”'],['🍵','Sweet tea','“Sugar. Mostly sugar.”'],['🐊','Gator Ale','“Do not ask what is in it.”'],['🥃','Moonshine (virtual)','“Smells like regret. Tastes like a rumor.”'],['🍋','Swamp lemonade','“Tart enough to wake a gator.”']].forEach(d=>twNote(b,d[0]+' '+d[1],d[2],'Order',()=>{ctDaily('shackbar',10,g=>{$('twpanel').style.display='none';toast(d[0]+' '+d[1]+g);TW.bub={who:{x:TW.px,y:TW.py},text:d[2],until:TW.clock+3.5}})}))})}
{const _a3=ctAct;ctAct=async function(id){if(TW.sc==='shackin'){if(id==='pokertable')return shackPoker();if(id==='bar')return shackBar();if(id==='drums'||id==='rig')return bandPanel()}return _a3(id)}}
