/* ===== v9: town panels match the app's menu design ===== */
{const s=document.createElement('style');s.textContent=`
#twpanel{background:radial-gradient(ellipse at 50% 0,#12392fee,#0A1F1Af4 70%);padding:calc(14px + env(safe-area-inset-top,0px)) 14px 22px}
#twpanel .pbox{max-width:400px;gap:12px}
#twpanel .ph{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 2px 8px;border-bottom:1px solid #e3b23c55;font-weight:800;letter-spacing:.08em;color:var(--gold);font-size:16px}
#twpanel .ph button{background:#ffffff1f;color:var(--cream);width:36px;height:36px;padding:0;border-radius:10px;font-size:15px}
#twpbody{gap:8px!important}
.twnote{transform:none!important;background:#0006!important;color:var(--cream)!important;border:1px solid #f5ebd01f;border-left:3px solid var(--gold);border-radius:10px;box-shadow:none;padding:10px 12px;display:grid;grid-template-columns:1fr auto;column-gap:12px;align-items:center}
.twnote>*{grid-column:1/-1;min-width:0}
.twnote b{font-size:14px;color:var(--cream);display:block}
.twnote p{margin:3px 0 0;font-size:12.5px;line-height:1.45;opacity:.82}
.twnote small{opacity:.7}
.twnote:nth-child(even){background:#0006!important}
.twnote>button{margin:0;background:var(--gold);color:#111;padding:9px 14px;border-radius:10px;font-size:13px;white-space:nowrap}
.twnote>button:only-of-type{grid-column:2;grid-row:1/span 6;align-self:center}
.twnote>button:not(:only-of-type){margin-top:8px;grid-column:1/-1}
.twnote>button:active{transform:scale(.96)}
.twnote button.alt,.twnote>button+button{background:#ffffff1f;color:var(--cream)}
#twpbody>button{padding:13px;font-size:15px;border-radius:12px;background:var(--gold)}
#twpbody>.link,#twstart{font-size:12px}
#twpbody h3,#twpbody h4{color:var(--gold);letter-spacing:.08em;font-size:13px;margin:8px 2px 0}
.worldcard .twnote{background:#0006!important}
#twpbody .row2{display:flex;gap:8px;min-width:0}#twpbody .row2>select{flex:1;min-width:0;width:100%}
.twnote>:not(button),.twnote b,.twnote p{color:var(--cream)!important}
#twpbody select{padding:10px;border-radius:10px}
`;document.head.append(s)}
