/* ===== v8: bar = sit with a beer; foosball hold; fewer tips ===== */
TW.drink=0;
{const _tf=twFrame;twFrame=function(ts){if(TW.hold)return;_tf(ts)}}
{const _tc=twChar;twChar=function(c,o,e,name,t,mv){_tc(c,o,e,name,t,mv);if(o&&o.x===TW.px&&o.y===TW.py&&!o.home){if(mv)TW.drink=0;else if(TW.drink){const x=o.x*TT,y=o.y*TT;twText(c,'🍺',x+8,y-1,7)}}}}
{const _ts=twScene;twScene=function(n,f){TW.drink=0;return _ts(n,f)}}
const BAR_IDS=['bar','pub','irish'];
function sitBar(){TW.drink=1}
function shackBar(){sitBar()}
{const _a=ctAct;ctAct=async function(id){if(BAR_IDS.indexOf(id)>=0&&(TW.sc==='shackin'||TW.sc==='port'||TW.sc==='fair')){sitBar();if(id==='bar')return}return _a(id)}}
{const _tt=twTap;twTap=function(ev){const w=twWorld(ev),p=TW_POI.find(p=>p.id==='bar'&&w.x>=p.x-.3&&w.x<=p.x+p.w+.3&&w.y>=p.y-.9&&w.y<=p.y+p.h+.3);if(p){twGo(p.dx,p.dy,p.id);return}return _tt(ev)}}
/* foosball: stop the town loop and band while open */
{const _fo=foosOpen,_fc=foosClose;
foosOpen=function(){TW.hold=1;cancelAnimationFrame(TW.raf);try{rkbStop()}catch(e){}return _fo.apply(this,arguments)};
foosClose=function(){_fc.apply(this,arguments);TW.hold=0;if(TW.open){TW.last=0;cancelAnimationFrame(TW.raf);TW.raf=requestAnimationFrame(twFrame);try{if(TW.sc==='shackin')musStart()}catch(e){}}}}
/* tips: only the essentials, spaced out, none at the Shack */
{const _tip=tip,OK=['turn1','tour','pl','lim','hilo'];let last=0;
tip=function(id,text,force){if(!force){if(MP&&MP.shk)return;if(OK.indexOf(id)<0)return;const n=Date.now();if(n-last<90000)return;last=n}return _tip(id,text,force)}}
