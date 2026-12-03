/* ---------- v98 QA pass: tap-target floor (44px), labels for unlabeled inputs, town overlay collisions. Additive, loaded last so it wins. ---------- */
(()=>{
 const st=document.createElement('style');st.id='qa76';st.textContent=`
/* every control a thumb has to hit is at least 44x44 (was 34 to 40 in places) */
#cok,#cskip,#tclose,#lbclose,#pclose,#twpclose,#hclose,#rclose,#shopclose,#pgclose,#hdclose,#cmx,#cmno,#cmrk,#wmapbtn,#twstart,#aforgot,#wpro{min-width:44px!important;min-height:44px!important}
#tbtn,#ebtn,#hbtn,#chatb,#twgear,#tbtown,#twmus,#tw3b,#twmenu,#twreg,#twstory,#twmap,.ht .hb{min-width:44px!important;min-height:44px!important}
#pf1,#pf2{min-height:44px!important}
#twtop button,#zdaily,#zchips,#rkchip{min-height:44px!important}#zdaily{min-width:44px!important}
@media (max-width:340px){#tbtn,#ebtn,#hbtn,#chatb{min-width:44px!important}}
.cxdet button,#shoppanel button.sm,button.sm,.trow button,.lbrow button,.cm-acts button,#fzm button,#fzm .alt,#fzov button,.phx-r button,.phx-f button,#bitcard button{min-height:44px!important}
.lbrow button{min-width:44px!important}
.q{min-height:44px!important}
/* Pip and Pop help badge: going idle shrinks only the art, never the hit area */
#pphb.idle{transform:none!important}#pphb.idle svg{transform:scale(.82)}
/* in the 3D town the badge sits bottom-left so it cannot cover the lab's Grab bike / Hop buttons on the right */
body.twon #pphb{right:auto!important;left:8px!important}
/* the one-line tap hint must never wrap into the goal chip below it */
#twhint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 10px;box-sizing:border-box;line-height:18px;max-height:20px}
`;document.head.append(st);
 /* names for inputs that only had a placeholder */
 const lab=()=>{try{document.querySelectorAll('input,select,textarea').forEach(e=>{if(e.type==='hidden'||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||(e.labels&&e.labels.length))return;const t=e.placeholder||e.title||(e.id==='nick'?'Your nickname':'');if(t)e.setAttribute('aria-label',t)})}catch(x){}};
 lab();const mo=new MutationObserver(()=>{clearTimeout(lab.t);lab.t=setTimeout(lab,300)});mo.observe(document.body,{childList:true,subtree:true});
})();
