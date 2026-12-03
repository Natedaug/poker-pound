/* ---------- v102b: calmer chrome. The docked bottom bar (menu mode) and the floating top bar (town mode) share one rule: quiet monochrome icons, equal-size touch targets, a single gold accent for "where you are". Separate looks: the bottom bar is flat and docked, the top bar is floating glass tiles. ---------- */
{const st=document.createElement('style');st.id='ct111';st.textContent=`
/* bottom bar: flat, docked, one accent */
body #tabbar{background:rgba(9,22,18,.96);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-top:1px solid #ffffff14;box-shadow:0 -6px 18px #0006;padding:5px 8px calc(6px + env(safe-area-inset-bottom,0px));gap:2px}
body #tabbar button[data-t]:not(.on){color:#b9b4a3!important}
body #tabbar button[data-t]{--tc:#d9d2c0;background:none!important;color:#b9b4a3!important;opacity:1!important;font-size:11.5px;font-weight:600;letter-spacing:.01em;min-height:54px;gap:3px;border-radius:14px;box-shadow:none!important}
body #tabbar button[data-t] span{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;font-size:21px;line-height:1;font-size:21px;filter:grayscale(1) brightness(1.35) contrast(.9)!important;opacity:.78!important;transform:none}
body #tabbar button[data-t] span,body #tabbar button[data-t].on span{animation:none!important;transform:none!important}
body #tabbar button[data-t]::before{display:none!important}
body #tabbar button[data-t]:not(.xx).on,body #tabbar button[data-t].on{color:var(--gold,#e3b23c)!important;background:rgba(227,178,60,.13)!important;background:color-mix(in srgb,var(--gold,#e3b23c) 13%,transparent)!important}
body #tabbar button[data-t].on span{filter:none!important;opacity:1!important}
body #tabbar button[data-t]:active{background:#ffffff10!important}
/* top bar in town: floating glass tiles, same icon treatment, Menu gently emphasised */
#twtop{gap:6px;align-items:center}
#twtop button{height:46px!important;min-height:46px!important;padding-top:0!important;padding-bottom:0!important;display:inline-flex!important;align-items:center;justify-content:center;line-height:1;box-sizing:border-box}
#twtop button:not(#twmenu){width:46px;min-width:46px!important;padding-left:0!important;padding-right:0!important;font-size:20px}
#twtop #twmenu{padding-left:10px!important;padding-right:10px!important}
#twtop #twlv{display:none}
#twtop button{background:rgba(8,16,14,.58)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid #ffffff1f!important;border-radius:14px!important;box-shadow:0 2px 10px #0005!important;min-width:44px}
#twtop button:not(#twmenu){filter:grayscale(1) brightness(1.3);opacity:.92}
#twtop #twmenu{border-color:rgba(227,178,60,.6)!important;border-color:color-mix(in srgb,var(--gold,#e3b23c) 60%,transparent)!important;color:var(--gold,#e3b23c)!important;font-weight:700;box-shadow:0 0 0 1px #e3b23c26,0 0 14px #e3b23c2e,0 2px 10px #0005!important}
#twtop #twmenu:active{background:rgba(227,178,60,.18)!important}
/* the game's small chip column moves to the free left side under the minimap while the 3D town is up, so it never sits on the lab's right-hand chips */
/* no backdrop blur support: use a more solid fill so icons stay readable over the 3D scene */
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#twtop button{background:rgba(8,16,14,.82)!important}body #tabbar{background:rgb(9,22,18)}}
@media(prefers-reduced-motion:reduce){body #tabbar button[data-t] span{transition:none}}
`;document.head.append(st)}
try{setInterval(()=>{try{const on=!!(TW&&TW.open&&TW3&&TW3.fr&&getComputedStyle(TW3.fr).display!=='none'&&TW3.fr.offsetHeight>0);document.body.classList.toggle('in3d',on)}catch(e){}},700)}catch(e){}
