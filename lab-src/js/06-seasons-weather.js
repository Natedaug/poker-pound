/* ---- seasons, weather, per-town themes ---- */
const SEAS=['spring','summer','autumn','winter'],WX=['clear','rain','storm','snow','fog','wind'];
const SI={spring:'🌸',summer:'☀️',autumn:'🍂',winter:'❄️'},WI={clear:'🌤️',rain:'🌧️',storm:'⛈️',snow:'🌨️',fog:'🌫️',wind:'💨'};
const SCN=['town','bay','sov','shack','shackin','bikepark'],SCT={bikepark:'Bike Park',town:'Poker Town',bay:'Neon Bay',sov:'Sovereign City',shack:'The Swamp Shack',shackin:'Inside the Shack'};
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const THEME={
 town:{fog:[.74,.84,.95],sun:[.5,.7,.4],sunC:[1.08,.98,.86],amb:[.66,.72,.92],fd:.016,fly:1,dw:0,tint:[1.0,1.03,1.08]},
 bay:{fog:[.34,.16,.5],sun:[.2,.8,.3],sunC:[.9,.5,1.2],amb:[.62,.5,.9],fd:.04,night:1,neon:1,dw:1,tint:[.9,.9,1.1]},
 sov:{fog:[.08,.17,.32],sun:[.3,.8,.3],sunC:[.5,.85,1.15],amb:[.4,.55,.82],fd:.03,night:1,neon:1,scifi:1,gold:1,dw:0,tint:[.92,1.04,1.2]},
 bikepark:{fog:[1,.72,.52],sun:[.5,.5,.4],sunC:[1.25,.86,.5],amb:[.72,.62,.72],fd:.014,fly:1,gold:1,dw:0,tint:[1.06,1.02,.95]},
 shack:{fog:[.3,.46,.38],sun:[.4,.8,.3],sunC:[1,.86,.55],amb:[.52,.64,.56],fd:.022,fly:1,swamp:1,dw:4,tint:[.92,1.03,.94]},
 shackin:{fog:[.09,.055,.05],sun:[.3,.9,.5],sunC:[.95,.65,.38],amb:[.62,.5,.4],fd:.012,interior:1,dust:1,desert:1,dw:0,tint:[1.02,.92,.82]}};let season=1,wx=0,wxAuto=0,autoT=0,flashT=-9,nextFl=3;
const AUTO={spring:[0,0,1,1,5],summer:[0,0,0,2,5],autumn:[0,1,4,5,5],winter:[0,3,3,4,5]};
function lookCalc(t){
 const T=THEME[SC]||THEME.town,sea=T.interior?'summer':SEAS[season];
 if(wxAuto&&t>autoT){const a=AUTO[sea];wx=a[Math.floor(Math.random()*a.length)];autoT=t+30+Math.random()*30;updHud()}
 const w=T.interior?'clear':WX[wx];let fog=T.fog,sunC=T.sunC,amb=T.amb,sun=T.sun,fd=T.fd,dk=1;
 if(sea==='autumn'){sunC=mix(sunC,[1,.62,.28],.25);fog=mix(fog,[.9,.7,.5],.2)}
 if(sea==='winter'){fog=mix(fog,[.8,.86,.95],.45);amb=mix(amb,[.6,.67,.8],.3);sunC=mix(sunC,[.85,.9,1],.3)}
 if(sea==='spring')fog=mix(fog,[.86,.92,.92],.15);
 if(w==='rain'){dk=.78;fog=mix(fog,[.45,.5,.58],.55);fd*=1.8}
 if(w==='storm'){dk=.55;fog=mix(fog,[.24,.27,.36],.7);fd*=2.4}
 if(w==='snow'){dk=.93;fog=mix(fog,[.82,.86,.92],.6);fd*=2}
 if(w==='fog'){dk=.9;fog=mix(fog,[.76,.78,.82],.7);fd*=3.5}
 if(night&&!T.interior){fog=mix(fog,[.08,.1,.22],T.neon?.55:.74);sunC=T.neon?T.sunC.map(v=>v*.6):[.4,.48,.82];amb=T.neon?T.amb.map(v=>v*.9):[.62,.68,.92];sun=[.2,.8,.3];dk=Math.min(dk,.9)}
 else if(!T.interior){sunC=sunC.map(v=>v*dk);amb=amb.map(v=>v*(.5+dk*.5))}
 let fl=0;if(w==='storm'){if(t>nextFl){flashT=t;nextFl=t+4+Math.random()*7}const q=t-flashT;if(q<.4)fl=(Math.sin(q*45)>-.2?1:.3)*(1-q/.4)}
 if(fl){fog=mix(fog,[.85,.9,1],fl*.6);amb=mix(amb,[.95,1,1.15],fl*.7);sunC=mix(sunC,[.95,1,1.15],fl*.6)}
 const grass={spring:[.2,.4,.24],summer:[.16,.32,.22],autumn:[.3,.28,.12],winter:[.82,.86,.92]}[sea],gtS={spring:[1,1.18,1.02],summer:[1,1,1],autumn:[1.2,.98,.72],winter:[1.15,1.18,1.3]}[sea];
 let g=T.desert?(sea==='winter'?[.85,.84,.82]:[.62,.5,.3]):grass,gt=T.desert?(sea==='winter'?[1.15,1.15,1.2]:[1,1,1]):gtS;
 if(T.interior){g=[.03,.02,.03];gt=[1.08,.98,.9]}else if(night){g=mul3(g,.42);gt=T.neon?[.8,.85,1.25]:[.66,.72,.98]}else if(T.swamp){g=[.1,.2,.14];gt=night?[.4,.5,.6]:[.9,1.02,.94]}else if(w==='rain'||w==='storm')gt=mul3(gt,.8);
 const wet=(w==='rain'||w==='storm')?.6:(T.neon?.5:.05);
 const snowC=sea==='winter'?1:(w==='snow'?.5:0);
 const tn=night?[.8,.86,1.08]:mul3(mul3(T.tint,dk),1),tx=sea==='winter'&&!night?[tn[0]*.97,tn[1],tn[2]*1.06]:tn;
 const roofT=(rc,p)=>{let c=rc;if(SC==='town')c=mix(c,[.95,.45,.6],.25);else if(SC==='bay')c=mix(c,[.18,.12,.34],.6);else if(SC==='sov')c=mix(c,[.6,.72,.86],.75);else c=mix(c,[.45,.3,.2],.5);return mul3(c,night?.62:(p?.92:.8)*dk)};
 const wallT=wc=>{let c=wc;if(SC==='sov')c=mix(c,[.98,.9,.7],.35);else if(SC==='shackin')c=mix(c,[.72,.56,.38],.35);return night?mul3(c,.74):mul3(c,dk)};
 const tc=(k,i)=>{let c;if(sea==='spring')c=(i%3===0&&k!==0)?[.95,.62,.76]:(k%2?[.3,.58,.32]:[.25,.5,.3]);else if(sea==='summer')c=k%2?[.17,.43,.26]:[.13,.36,.22];else if(sea==='autumn')c=[[.86,.4,.1],[.82,.58,.1],[.62,.2,.1]][(i+k)%3];else c=k%2?[.88,.92,.95]:[.7,.78,.82];if(T.desert)c=mix(c,[.45,.45,.22],.5);return night?mul3(c,.28):mul3(c,Math.max(.7,dk))};
 return{fog,fd,sun,sunC,amb,g,gt,wet,snow:snowC,tx,tc,roof:roofT,wall:wallT,fe:night?(T.neon?.6:.5):(T.neon?.15:0),rs:T.scifi?1:T.gold?.9:(T.neon?.5:.22),sea,w,T,fl,dk,
  wind:(w==='wind'?4:w==='storm'?3:w==='rain'?1.3:1)};
}
const fr=x=>x-Math.floor(x),rnd=(i,k)=>fr(Math.sin(i*12.9898+k*78.233)*43758.5453);
function palm(x,z,i,sw,L){bind(WHITE);const h=1.35,ln=.18*Math.sin(i*2.3+1),tx=x+Math.sin(ln)*h*-1;
 draw(CYL,M.chain(M.T(x,0,z),M.RZ(ln),M.S(.07,h,.07)),{c:[.5,.36,.2]});
 for(let k=0;k<7;k++){const a=k/7*6.283+i;draw(CONE,M.chain(M.T(tx,h,z),M.RY(a),M.RZ(-1.2+sw*(k%2?1:-1)*5),M.S(.1,.8,.24)),{c:night?[.05,.16,.1]:(L.sea==='autumn'?[.5,.5,.18]:L.sea==='winter'?[.5,.62,.5]:[.15,.5,.22]),s:.1})}}
function cactus(x,z,i,L){bind(WHITE);const c=night?[.08,.2,.12]:[.22,.5,.28],h=.55+rnd(i,4)*.3;draw(CYL,M.chain(M.T(x,0,z),M.S(.09,h,.09)),{c,s:.1});draw(CYL,M.chain(M.T(x+.08,h*.45,z),M.RZ(-1.57),M.S(.06,.12,.06)),{c});draw(CYL,M.chain(M.T(x+.17,h*.4,z),M.S(.06,.28,.06)),{c});draw(CYL,M.chain(M.T(x-.08,h*.55,z),M.RZ(1.57),M.S(.06,.12,.06)),{c});draw(CYL,M.chain(M.T(x-.17,h*.52,z),M.S(.06,.22,.06)),{c})}
function drawParts(t,L){
 const R=11,qn=quality===1?.5:1,w=L.w,sea=L.sea,wd=(w==='wind'?2.4:w==='storm'?2:w==='rain'?.5:.15),bb=(x,y,z,sw,sh,c,a,m)=>draw(BQ,M.chain(M.T(x,y-sh/2,z),M.RY(yaw),M.S(sw,sh,1)),{m:m||5,c,a});
 gl.depthMask(false);
 if(!night&&!L.T.interior&&(w==='clear'||w==='wind'||w==='fog')){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const gc=L.T.gold?[1,.85,.5]:L.T.dust?[1,.8,.5]:[1,.85,.7];for(let i=0;i<5;i++){const x=cx-8+i*4+Math.sin(t*.2+i)*1.2,a=.07+.035*Math.sin(t*.5+i*2);draw(BQ,M.chain(M.T(x,0,cz-5+i*.8),M.RY(yaw),M.RZ(.45),M.S(1.6,12,1)),{m:5,c:gc,a})}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
 if(!night&&(sea==='spring'||sea==='summer')&&(w==='clear'||w==='wind')&&!L.T.desert){for(let i=0;i<14;i++){const ph=t*(1.2+rnd(i,1)*.5)+i,x=cx+(rnd(i,2)-.5)*16+Math.sin(ph*.3)*2,z=cz+(rnd(i,4)-.5)*14+Math.cos(ph*.25)*2,y=.5+rnd(i,5)*.8+Math.sin(ph)*.12,fl=Math.abs(Math.sin(t*14+i*3));bb(x,y,z,.16*(.35+fl*.65),.1,[[1,.7,.2],[.4,.7,1],[1,.5,.8],[.9,.95,.5]][i%4],.95)}}
 if(w==='rain'||w==='storm'){const n=Math.round((w==='storm'?240:150)*qn);for(let i=0;i<n;i++){const y=7*(1-fr(t*1.55+rnd(i,3)));bb(cx+(rnd(i,1)-.5)*2*R+y*wd*.12,y,cz+(rnd(i,2)-.5)*2*R,.03,.5,[.78,.86,1],.5)}}
 if(w==='snow'||(sea==='winter'&&w!=='rain'&&w!=='storm'&&w!=='fog'&&Math.floor(t/1)>=0&&false)){const n=Math.round(190*qn);for(let i=0;i<n;i++){const y=6*(1-fr(t*.15+rnd(i,3)));bb(cx+(rnd(i,1)-.5)*2*R+Math.sin(t*.8+i)*.4+y*wd*.1,y,cz+(rnd(i,2)-.5)*2*R+Math.cos(t*.6+i*2)*.3,.07,.07,[1,1,1],.9)}}
 if(sea==='autumn'||sea==='spring'||w==='wind'){const n=Math.round((w==='wind'?70:34)*qn),au=sea==='autumn';for(let i=0;i<n;i++){const y=5*(1-fr(t*(w==='wind'?.3:.14)+rnd(i,3)));const ph=t*1.3+i;bb(cx+(rnd(i,1)-.5)*2*R+Math.sin(ph)*.5+(5-y)*wd*.25*(w==='wind'?1.5:.5),y,cz+(rnd(i,2)-.5)*2*R+Math.cos(ph*.8)*.4,.1,.06+.03*Math.abs(Math.sin(ph*2)),au||w==='wind'&&sea!=='spring'?[[.9,.4,.1],[.85,.6,.12],[.65,.22,.1]][i%3]:[1,.72,.82],.85)}}
 if(L.T.fly&&(night||L.T.fly)&&w!=='rain'&&w!=='storm'&&w!=='snow'&&sea!=='winter'||(sea==='summer'&&night&&w==='clear')){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const n=Math.round(30*qn);for(let i=0;i<n;i++){const x=cx+(rnd(i,1)-.5)*18+Math.sin(t*.5+i)*.6,y=.3+rnd(i,2)*1.4+Math.sin(t*.9+i*3)*.2,z=cz+(rnd(i,5)-.5)*18+Math.cos(t*.4+i)*.6,a=Math.max(0,.5+.5*Math.sin(t*2+i*5));bb(x,y,z,.3,.3,[.85,1,.4],a*.28);bb(x,y,z,.08,.08,[1,1,.7],a)}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
 if(L.T.gold&&!night&&w!=='rain'&&w!=='storm'&&w!=='snow'){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);const n=Math.round(60*qn);for(let i=0;i<n;i++){const y=2.5*fr(t*.07+rnd(i,3));bb(cx+(rnd(i,1)-.5)*2*R+Math.sin(t*.4+i)*.5,y,cz+(rnd(i,2)-.5)*2*R,.06,.06,[1,.85,.4],.75*Math.sin(Math.PI*y/2.5))}gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
 if(L.T.dust&&w!=='rain'&&w!=='storm'&&w!=='snow'){const n=Math.round((w==='wind'?60:36)*qn);for(let i=0;i<n;i++){const x=cx-R+fr(t*(.05+wd*.1)*1+rnd(i,1))*2*R,y=.1+rnd(i,2)*1.1+Math.sin(t+i)*.1,z=cz+(rnd(i,5)-.5)*2*R;bb(x,y,z,.22,.14,[.82,.66,.45],.22+(w==='wind'?.15:0))}}
 gl.depthMask(true)}
function updHud(){const s=document.getElementById('sb'),w=document.getElementById('wb'),tb=document.getElementById('tb');if(s)s.textContent=SI[SEAS[season]]+' '+SEAS[season][0].toUpperCase()+SEAS[season].slice(1);if(w)w.textContent=WI[WX[wx]]+' '+WX[wx]+(wxAuto?' · auto':'');if(tb)tb.textContent='📍 '+SCT[SC];document.title=SCT[SC]+' · 3D lab'}

