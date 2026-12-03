/* ---------- v86: Deep-mode content. Pure data (story/deep.json) plus a thin delivery layer; nothing here runs unless Story intensity is Deep.
   - fragments: letters from Naite (auto-granted by their 'when') and one optional scripted fragment per town. The lab plays the scripts; the page
     awards them here (fr_tell, only on Deep and only at friendship 3 with the giver). Ids start f_deep_ so they never count towards act progress or trust thresholds.
   - banter: Pip and Pop exchanges shown as toasts every few hands. Backstories and injected lines live in the lab's dialogue data (merged at build by pct86.py).
   Rewards: the usual +15 XP per fragment, no bankroll. ---------- */
(function(){
 const X=/*__DEEP_DATA__*/null;if(!X||!window.ST)return;
 try{const D=ST.data(),have=new Set(D.fragments.map(f=>f.id));X.fragments.forEach(f=>{if(!have.has(f.id))D.fragments.push(f)})}catch(e){return}
 const deep=()=>{try{return ST.get().intensity==='deep'}catch(e){return false}};
 const labWin=()=>{try{return TW3&&TW3.fr&&TW3.fr.contentWindow}catch(e){return null}};
 /* the lab reports a finished scripted fragment; award only the Deep ones, only when the giver is a trusted friend */
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='story'||d.k!=='fr_tell')return;
  const w=labWin();if(w&&e.source!==w)return;
  try{const f=X.fragments.find(x=>x.id===d.id&&x.giver);if(!f||!deep())return;
   const R=ST.data().regulars.find(r=>r.key===f.giver);if(R&&(ST.get().friends[R.id]|0)>=3)ST.add(f.id)}catch(x){}});
 /* banter: every 7 hands after the 8th, an unseen exchange whose condition holds; when all have been seen, start over */
 const nap=()=>new Promise(r=>setTimeout(r,0));
 function banter(){const S=ST.get();if(!deep()||document.hidden)return;const h=PROG.hands||0;if(h<8||h-(S.dlast|0)<7)return;
  const seen=Array.isArray(S.dseen)?S.dseen:(S.dseen=[]);let pool=X.banter.filter(b=>ST.cond(b.when));
  let fresh=pool.filter(b=>seen.indexOf(b.id)<0);if(!fresh.length&&pool.length){pool.forEach(b=>{const i=seen.indexOf(b.id);if(i>=0)seen.splice(i,1)});fresh=pool}
  const b=fresh[0];S.dlast=h;if(!b)return;seen.push(b.id);
  b.lines.forEach((l,i)=>setTimeout(()=>{try{if(deep())toast((l.s==='pip'?'Pip: ':'Pop: ')+l.t)}catch(e){}},2600+i*3300))}
 {const s=saveProg;saveProg=function(){const r=s.apply(this,arguments);try{banter()}catch(e){}return r}}
 window.ST.deep={banter:X.banter.length,fragments:X.fragments.length};
})();
