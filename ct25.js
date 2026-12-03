/* ===== v25: phone polish — tap targets, readable minimum text, spacing ===== */
{const st=document.createElement('style');st.textContent=`
/* tap targets: at least ~40px */
#tclose,#lbclose,#pclose,#twpclose,#cmx,#hclose,#rclose,#ph button,.ph>button{min-width:40px;min-height:40px}
#tbtn,#ebtn,#hbtn,#chatb,#twgear,#tbtown{min-width:40px;min-height:40px}
#wmapbtn,#twstart,#aforgot,#wpro,#cskip,#cok,#cmno,#cmrk{min-height:40px}
.q{min-height:34px!important}
#fzm button,#fzm .alt,#fzov button{min-height:40px}
button.sm,.trow button,.lbrow button,.cm-acts button{min-height:40px}
.lbrow button{min-width:40px}
/* readable minimum sizes */
#sub{font-size:11px!important}
.newtag{font-size:11px!important}
.ccpi,.ccpi span{font-size:11px!important}
.cc button,.campcard button,.townrow button,.crow button{min-height:38px}
button:not(.q):not(.seat *){min-height:34px}
.ht .hb small,#zbk small{font-size:9.5px!important}
.seat .nm,.seat .ch{font-size:11px}
/* messages never collide with the button under them */
#msg{padding-bottom:6px;line-height:1.25;max-height:none!important;overflow:visible!important;min-height:30px}
body.big #msg{padding-bottom:10px}
/* tips: never taller than a third of a short screen */
#coach{max-height:42vh;overflow:auto}
@media (max-height:640px){#coach{font-size:14px!important;padding:10px 13px!important}.big #coach{font-size:15px!important}}
/* very narrow phones: slightly tighter header gaps so 40px buttons still fit */
@media (max-width:340px){header{padding-left:6px;padding-right:6px}.ht .hb{padding:4px 9px;font-size:14px}#tbtn,#ebtn,#hbtn,#chatb{min-width:38px}}
`;document.head.append(st)}
