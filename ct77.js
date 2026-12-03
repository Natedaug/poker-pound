/* ---------- v76: better table sounds (all generated, no files). Card slides and snaps, ceramic chip clinks, win and lose stingers.
   Replaces the sounds in SFX under the same names, so every existing sfx('...') call just sounds better. One cached noise buffer, a capped number
   of live voices, nothing scheduled until the audio context is actually running (so no autoplay warnings), and the Sound switch (SND) is honoured. ---------- */
(function(){
 let bus=null,nbuf=null,live=0;
 const R=(a,b)=>a+Math.random()*(b-a);
 const act=()=>AC||(navigator.userActivation?navigator.userActivation.hasBeenActive:true);
 const ctx=()=>{if(!SND||!act())return null;const c=au();if(!c||c.state!=='running'||live>20)return null;
  if(!bus||bus.c!==c){const g=c.createGain(),k=c.createDynamicsCompressor();g.gain.value=.9;k.threshold.value=-18;k.knee.value=12;k.ratio.value=4;g.connect(k);k.connect(c.destination);bus={c,g}}return c};
 const fin=(s,a)=>{live++;s.onended=()=>{live--;try{a.forEach(n=>n.disconnect())}catch(e){}}};
 /* n(dur, vol, type, f0, f1, delay, q): filtered noise burst whose filter glides f0 to f1 */
 const n=(d,v,type,f0,f1,t0,q)=>{const c=ctx();if(!c)return;if(!nbuf||nbuf.sampleRate!==c.sampleRate){const L=c.sampleRate,b=c.createBuffer(1,L,L),a=b.getChannelData(0);for(let i=0;i<L;i++)a[i]=Math.random()*2-1;nbuf=b}
  const t=c.currentTime+(t0||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nbuf;f.type=type;f.Q.value=q||.8;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(bus.g);fin(s,[s,f,g]);s.start(t,Math.random()*.8,d+.02)};
 /* o(freq, dur, type, vol, delay, glideTo) */
 const o=(fr,d,type,v,t0,gl)=>{const c=ctx();if(!c)return;const t=c.currentTime+(t0||0),s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(fr,t);if(gl)s.frequency.exponentialRampToValueAtTime(gl,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(bus.g);fin(s,[s,g]);s.start(t);s.stop(t+d+.02)};
 /* ceramic chip clink: a few inharmonic partials, very short, random pitch so a stack never repeats itself */
 const clink=(t0,v,k)=>{const f=R(2100,2900)*(k||1);o(f,.07,'sine',.05*v,t0);o(f*2.76,.045,'sine',.03*v,t0);o(f*5.4,.025,'sine',.012*v,t0);n(.02,.05*v,'highpass',5000,0,t0)};
 const slide=(t0,v)=>{n(.075,.13*(v||1),'bandpass',3800,1300,t0,.9);n(.012,.05*(v||1),'highpass',6000,0,(t0||0)+.07)};
 const kick=(t0,v)=>o(R(150,190),.09,'sine',.14*v,t0,70);
 Object.assign(SFX,{
  deal(){slide(0)},
  deal2(){for(let i=0;i<9;i++)n(.016,.045,'bandpass',R(2600,4200),0,i*.026,2);slide(.3);slide(.42)},
  flip(){slide(0,.7);n(.03,.1,'bandpass',2400,0,.07,1.5);o(640,.04,'triangle',.04,.075,420)},
  chip(){clink(0,1);clink(R(.045,.07),.7,1.08)},
  raise(){for(let i=0;i<4;i++)clink(i*.055,.9,1+i*.07);o(520,.14,'sine',.035,0,780)},
  allin(){for(let i=0;i<10;i++)clink(R(0,.38),.8,R(.85,1.2));n(.35,.1,'lowpass',500,200,0,.5);kick(.02,1.2);o(95,.32,'sine',.16,.02,48)},
  check(){kick(0,.9);kick(.1,.65)},
  fold(){n(.12,.1,'bandpass',2600,500,0,.8);o(120,.07,'sine',.07,.09,70)},
  turn(){o(660,.16,'triangle',.05,0);o(880,.2,'triangle',.05,.1);o(1760,.25,'sine',.015,.1)},
  win(){[523,659,784,1047,1319].forEach((f,i)=>{o(f,.34,'triangle',.07,i*.085);o(f*2,.28,'sine',.018,i*.085+.01)});for(let i=0;i<6;i++)clink(.45+i*.06,.8,R(.9,1.3));[2637,3136,3951].forEach((f,i)=>o(f,.3,'sine',.02,.5+i*.07))},
  lose(){o(330,.28,'triangle',.06,0,277);o(262,.5,'triangle',.06,.24,196);n(.5,.02,'lowpass',500,150,.1,.5)},
  coin(){o(1319,.07,'square',.025,0);o(1760,.16,'square',.025,.06);o(3520,.2,'sine',.012,.06)},
  level(){[523,659,784,1047,1319,1568].forEach((f,i)=>{o(f,.3,'triangle',.07,i*.08);o(f*2,.25,'sine',.016,i*.08)});for(let i=0;i<5;i++)o(R(2800,4200),.12,'sine',.014,.5+i*.07)},
  tick(){o(950,.018,'sine',.025,0)}});
 {const _l={};Object.keys(SFX).forEach(k=>{const f=SFX[k];if(typeof f!=='function')return;SFX[k]=function(){const t=performance.now();if(_l[k]&&t-_l[k]<(k==='tick'?40:70))return;_l[k]=t;return f.apply(this,arguments)}})}
})();
