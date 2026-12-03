/* ===== v15: player settings follow the account ===== */
const PREFK=['pp_snd','pp_suits','pp_help','pp_left','pp_big','pp_gest','pp_spd','pp_tips','pp_music','pp_town','pp_guide','pp_lf','pp_seen','pp_lastsc'];
function prefApply(){const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 SND=g('pp_snd')!=='0';SUITS=g('pp_suits')||'classic';HELP=g('pp_help')==='1';LASTF=+g('pp_lf')||0;LEFTY=g('pp_left')==='1';BIGT=g('pp_big')==='1';GEST=g('pp_gest')!=='0';SPDN=g('pp_spd')||'Normal';SPD=SPDS[SPDN]||1;TIPS_ON=g('pp_tips')!=='0';MU.on=g('pp_music')!=='0';GD.on=g('pp_guide')!=='0';
 try{SEEN=JSON.parse(g('pp_seen')||'{}')}catch(e){SEEN={}}
 document.documentElement.setAttribute('data-suits',SUITS);applyComfort();try{twMusBtn();if(!MU.on)musStop()}catch(e){}try{fitSeats()}catch(e){}try{drawSettings()}catch(e){}}
let prefSyncing=0,prefT=0;
{const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){_s.apply(this,arguments);
  if(this===window.localStorage&&!prefSyncing&&ACC&&PREFK.indexOf(k)>=0){if(!PROG.prefs)PROG.prefs={};PROG.prefs[k]=String(v);clearTimeout(prefT);prefT=setTimeout(()=>{try{saveProg(true)}catch(e){}},1200)}}}
{const _l=loadProg;loadProg=function(){_l.apply(this,arguments);if(!ACC)return;
  prefSyncing=1;try{
   if(PROG.prefs&&typeof PROG.prefs==='object'&&Object.keys(PROG.prefs).length){PREFK.forEach(k=>{if(PROG.prefs[k]!=null)localStorage.setItem(k,PROG.prefs[k])});prefApply()}
   else{PROG.prefs={};PREFK.forEach(k=>{const v=localStorage.getItem(k);if(v!=null)PROG.prefs[k]=v});prefT=setTimeout(()=>{try{saveProg(true)}catch(e){}},3000)}
  }catch(e){}prefSyncing=0}}
if(ACC)loadProg();
