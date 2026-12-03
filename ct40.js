/* ---------- v40: every tab gets its own colour and flare ---------- */
{const st=document.createElement('style');st.textContent=`
#tabbar{background:linear-gradient(180deg,color-mix(in srgb,var(--bg) 94%,#fff),color-mix(in srgb,var(--bg) 82%,#000));border-top:1px solid #ffffff22;box-shadow:0 -8px 22px -10px #000c}
#tabbar button{--tc:#ffd25a;position:relative;opacity:1!important;color:color-mix(in srgb,var(--tc) 62%,#fff 38%)!important;transition:transform .18s,background .2s;-webkit-tap-highlight-color:transparent}
#tabbar button[data-t=play]{--tc:#ffc93c}#tabbar button[data-t=town]{--tc:#ff3d8b}#tabbar button[data-t=weekly]{--tc:#ff8a3d}#tabbar button[data-t=coll]{--tc:#b58cff}#tabbar button[data-t=prof]{--tc:#3fd0ff}
#tabbar button span{filter:drop-shadow(0 0 0 transparent);transition:transform .2s,filter .2s;display:inline-block}
#tabbar button:not(.on){color:color-mix(in srgb,var(--tc) 38%,#d9d2c0 62%)!important}
#tabbar button:not(.on) span{opacity:.82}
#tabbar button.on{background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 26%,transparent),color-mix(in srgb,var(--tc) 6%,transparent))!important;color:color-mix(in srgb,var(--tc) 55%,#fff 45%)!important}
#tabbar button.on::before{content:"";position:absolute;top:-7px;left:22%;right:22%;height:3px;border-radius:0 0 4px 4px;background:var(--tc);box-shadow:0 0 12px 1px var(--tc)}
#tabbar button.on span{transform:translateY(-2px) scale(1.18);filter:drop-shadow(0 0 7px var(--tc));animation:tbpop .42s cubic-bezier(.3,1.6,.5,1)}
#tabbar button:active{transform:scale(.94)}
#tabbar button[data-t=play].on span{animation:tbpop .42s cubic-bezier(.3,1.6,.5,1),tbpulse 2.6s ease-in-out .5s infinite}
#tabbar button[data-t=town].on{box-shadow:inset 0 0 0 1px #ff3d8b55}
#tabbar button[data-t=weekly].on span{animation:tbpop .42s cubic-bezier(.3,1.6,.5,1),tbwave 2.2s ease-in-out .5s infinite}
#tabbar button[data-t=coll].on span{animation:tbpop .42s cubic-bezier(.3,1.6,.5,1),tbspin 3.2s ease-in-out .6s infinite}
#tabbar button[data-t=prof].on span{animation:tbpop .42s cubic-bezier(.3,1.6,.5,1)}
@keyframes tbpop{0%{transform:translateY(4px) scale(.8)}100%{transform:translateY(-2px) scale(1.18)}}
@keyframes tbpulse{0%,100%{filter:drop-shadow(0 0 5px var(--tc))}50%{filter:drop-shadow(0 0 13px var(--tc))}}
@keyframes tbwave{0%,100%{transform:translateY(-2px) scale(1.18) rotate(0)}30%{transform:translateY(-2px) scale(1.18) rotate(-9deg)}60%{transform:translateY(-2px) scale(1.18) rotate(8deg)}}
@keyframes tbspin{0%,80%,100%{transform:translateY(-2px) scale(1.18) rotate(0)}90%{transform:translateY(-2px) scale(1.18) rotate(14deg)}}
@media(prefers-reduced-motion:reduce){#tabbar button span{animation:none!important}}
`;document.head.append(st)}
