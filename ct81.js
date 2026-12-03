/* ---------- v99: Act 5 endings (The Commons / The Dissolve). Content is data (lab3d/endings.json); the 3D cutscenes run in the lab (game/story/endings.js).
   Flow: Skyline statue -> invitation -> up to 4 beats (tempters, Rival, the plaque) -> ending A or B (binary; Solidarity weights it, the last choice can still tip it) -> end card -> replayable final choice.
   State: PROG.story.ending ('A'|'B'|null), PROG.story.finale {base,pre,final}. Dev preview (no save): ?ending=A | ?ending=B | ?ending=flow. Every step has a Skip. ---------- */
(()=>{
 const S0=()=>{const S=PROG.story=PROG.story||{};const d={act:1,frags:[],deals:[],solidarity:0,pound:0,friends:{},rival:{},ending:null,intensity:'standard'};for(const k in d)if(S[k]===undefined)S[k]=d[k];return S};
 const stGet=()=>{try{if(window.ST&&ST.get)return ST.get()||S0()}catch(e){}return S0()};
 let DATA=null;const load=()=>DATA?Promise.resolve(DATA):fetch('lab3d/endings.json').then(r=>r.json()).then(d=>DATA=d);
 const RANK={light:0,standard:1,deep:2},nick=()=>{try{return(ACC&&ACC.username)||''}catch(e){return''}};
 const lab=m=>{try{TW3.fr.contentWindow.postMessage(Object.assign({pp3d:1,t:'ending'},m),'*')}catch(e){}};
 const st=document.createElement('style');st.textContent=
  '#endskip{position:fixed;z-index:99991;right:max(12px,env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));min-width:88px;min-height:44px;border-radius:22px;border:1px solid #e8b53a99;background:#1c1230e6;color:#f6e6b8;font:700 15px system-ui,sans-serif;cursor:pointer}'+
  '#endov{position:fixed;inset:0;z-index:99990;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(0deg,#0a0614f2 0%,#0a061499 55%,#0a061400 100%);padding:12px 12px calc(12px + env(safe-area-inset-bottom))}'+
  '#endov .c{width:min(100%,460px);max-height:86vh;overflow:auto;border-radius:20px;border:1px solid #e8b53a88;background:linear-gradient(160deg,#2a1748,#120b22 75%);box-shadow:0 14px 40px #000c,inset 0 1px 0 #ffffff22;color:#f4ecd8;padding:16px;display:flex;flex-direction:column;gap:12px}'+
  '#endov .w{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#e8b53a;font-weight:800}#endov .t{font-size:16px;line-height:1.45}#endov h3{margin:0;font-size:20px;color:#f6e6b8}'+
  '#endov button{min-height:48px;border-radius:14px;border:1px solid #ffffff33;background:linear-gradient(160deg,#ffffff1c,#ffffff0a);color:#fff;font:600 15px/1.3 system-ui,sans-serif;text-align:left;padding:10px 14px;cursor:pointer}'+
  '#endov button.g{background:linear-gradient(160deg,#e8b53a,#b8861a);color:#241a05;border-color:#ffe27a;text-align:center;font-weight:800}#endov button.s{min-height:44px;background:none;border:0;text-align:center;opacity:.75;font-size:13px;text-decoration:underline}';
 document.head.appendChild(st);
 const ov=()=>{let e=document.getElementById('endov');if(!e){e=document.createElement('div');e.id='endov';document.body.appendChild(e)}return e};
 const close=()=>{const e=document.getElementById('endov');if(e)e.remove()};
 const card=(html,btns)=>{const e=ov();e.innerHTML='<div class="c">'+html+'</div>';const c=e.firstChild;btns.forEach(b=>{const x=document.createElement('button');x.type='button';x.className=b[2]||'';x.textContent=b[0];x.onclick=b[1];c.appendChild(x)})};
 const skipBtn=(on)=>{let b=document.getElementById('endskip');if(!on){if(b)b.remove();return}if(b)return;b=document.createElement('button');b.id='endskip';b.type='button';b.textContent=((DATA&&DATA.skip)||'Skip')+' ▸▸';b.onclick=()=>lab({k:'skip'});document.body.appendChild(b)};
 let F=null;
 function calc(f){const D=DATA.score,s=+(stGet().solidarity||0),base=Math.max(-D.solCap,Math.min(D.solCap,s))*D.solWeight;let tl=0;try{if(window.ST&&ST.tally)tl=ST.tally().score}catch(e){}return{base,total:base+f.sum+tl,tally:tl}}
 function decide(f){const D=DATA.score,r=calc(f),t=r.total-D.toA;return t>0?'A':t<0?'B':(f.lastSol>=0?'A':'B')}
 function start(o){o=o||{};load().then(()=>{if(F)return;const S=S0(),it=RANK[S.intensity]!=null?S.intensity:'standard';
  let beats=DATA.finale.beats.filter(b=>RANK[it]>=RANK[b.minIntensity||'standard']);
  let sum=0,base=null;if(o.replay&&S.finale){beats=beats.filter(b=>b.weight==='final');sum=S.finale.pre||0}
  const plain=!!(o.plain||(window.PS&&PS.poker&&PS.poker()));if(plain){beats=[];sum=0}
  let l5=0;try{const c5=ST.decided(5);l5=c5==='share'?1:c5==='short'?-1:0}catch(e){}
  F={it,beats,i:0,sum,lastSol:l5,preview:!!o.preview,replay:!!o.replay,picked:null,skipped:false,plain};if(plain)return fin(false);lab({k:'begin'});
  if(o.replay||it==='light')beat();else card('<div class="w">'+DATA.finale.invite.title+'</div><div class="t">'+DATA.finale.intro.join(' ')+'</div>',[['Continue',beat,'g'],['Skip to the ending',()=>fin(true),'s']])})}
 function beat(){const b=F.beats[F.i];if(!b)return fin(false);
  card('<div class="w">'+b.e+' '+b.who+'</div><div class="t">'+((F.it==='light'&&b.light)||b.text)+(F.it==='deep'&&b.deep?' '+b.deep:'')+'</div>',b.choices.map(c=>[c.label,()=>pick(b,c)]).concat([[DATA.skip+' to the ending',()=>fin(true),'s']]))}
 function pick(b,c){const last=b.weight==='final';F.sum+=c.sol;if(last){F.lastSol=c.sol;F.final=c.id}else F.pre=(F.pre||0)+c.sol;try{toast(c.reply)}catch(e){}close();F.i++;setTimeout(beat,1100)}
 function fin(skipped){close();if(!F)return;const f=F;F=null;f.skipped=skipped;
  const e=decide(f),S=S0(),X=DATA[e];
  if(!f.preview){S.ending=e;const r=calc(f);S.finale={base:r.base,pre:(f.replay&&S.finale?S.finale.pre:(f.pre||0)),final:f.final||null};S.endXp=S.endXp||{};if(!S.endXp[e]){S.endXp[e]=1;try{addXp(X.xp)}catch(x){}}
   try{localStorage.setItem('pp_ending',e);localStorage.setItem('pp_ending_nick',nick())}catch(x){}try{saveProg(true)}catch(x){}}
  else{try{localStorage.setItem('pp_ending_pv','1')}catch(x){}}
  if(f.plain){END=null;endCard({e,preview:false});return}
  END={e,preview:f.preview};lab({k:'play',e,nick:nick(),preview:f.preview});skipBtn(1)}
 let END=null;
 function endCard(d){const X=DATA[d.e],C=DATA.endCard,S=S0();
  card('<div class="w">'+(d.preview?'Preview · ':'')+'Ending '+d.e+'</div><h3>'+X.name+'</h3><div class="t">'+X.closing+(S.intensity==='deep'&&X.closingDeep?' '+X.closingDeep:'')+'</div>'+(d.preview?'':'<div class="t" style="color:#e8b53a">'+C.xp.replace('{xp}',S.endXp&&S.endXp[d.e]===1?X.xp:0)+'</div>'),
   [[C.keep,()=>{close();lab({k:'end'})},'g']].concat(d.preview?[]:[[C.replay,()=>{close();try{if(window.PS&&PS.poker&&PS.poker()){ST.openDecision(5,{replay:true});return}}catch(e){}start({replay:true})}],[(ST.runBtn&&ST.runBtn())||'Start another run',()=>{close();try{ST.openNewRun()}catch(e){}}]]))}
 const pushFit=()=>{try{const l=['head','neck','fit'].reduce((o,k)=>(o[k]=cxEqOf(k),o),{});['cardi','tee'].forEach(k=>{const v=cxEqOf(k);if(v&&v!=='none')l.fit=v});TW3.fr.contentWindow.postMessage({pp3d:1,t:'fit',fit:l.fit,head:l.head,neck:l.neck},'*')}catch(e){}};
 let inv=0;
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='story'){if(d.k==='ending-done'){skipBtn(0);load().then(()=>{if(d.preview&&!END)return;endCard({e:d.e,preview:d.preview||(END&&END.preview)});END=null})}else if(d.k==='refit')pushFit();return}
  if(d.t==='pilgrim'&&d.sc==='sov'){setTimeout(()=>{try{if(F||document.getElementById('endov')||inv++>2)return;const S=S0(),a=+(stGet().act||1);
    if(S.ending){load().then(()=>card('<div class="w">'+DATA.finale.invite.title+'</div><div class="t">'+DATA.finale.invite.replayText+'</div>',[[DATA.finale.invite.replay,()=>{close();start({replay:true})},'g'],['Not now',close,'s']]))}
    else if(a>=5&&(!window.ST||!ST.decided||ST.decided(5)))load().then(()=>card('<div class="w">'+DATA.finale.invite.title+'</div><div class="t">'+DATA.finale.invite.text+'</div>',[[DATA.finale.invite.go,()=>{close();start()},'g'],[DATA.finale.invite.later,close,'s']]))}catch(x){}},3500)}});
 window.ENDINGS={start,replay:()=>start({replay:true}),preview:e=>{END=null;lab({k:'play',e,nick:nick(),preview:true})},data:()=>DATA,_state:()=>({F,END})};
 /* dev flag on the game page: ?ending=A|B (cutscene only) or ?ending=flow (whole finale, nothing saved) */
 {const m=/[?&]ending=(A|B|flow)/i.exec(location.search);if(m){const v=m[1],go=()=>{try{if(MP)return;TW.sc='sov';if(!TW.open)openTown();else twScene('sov');let n=0;const iv=setInterval(()=>{try{if(TW3&&TW3.ready&&TW3.fr&&TW3.fr.src.indexOf('s=sov')>=0){clearInterval(iv);setTimeout(()=>{if(/flow/i.test(v))start({preview:true});else{END={e:v.toUpperCase(),preview:true};skipBtn(1);lab({k:'play',e:v.toUpperCase(),nick:nick()||'You',preview:true})}},1500)}else if(++n>120)clearInterval(iv)}catch(e){clearInterval(iv)}},500)}catch(e){}};setTimeout(go,2500)}}
})();
