/* ---------- v42: visual polish for the main menu and the poker table (styling only) ---------- */
{const st=document.createElement('style');st.textContent=`
/* ===== table ===== */
#table{box-shadow:inset 0 0 46px #000b,inset 0 0 0 2px #0005,0 14px 34px #000c,0 0 0 1px #ffffff14}
#table::before{content:"";position:absolute;inset:-1px;border-radius:inherit;pointer-events:none;border:1px solid #ffffff30;mix-blend-mode:screen}
#table::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(ellipse 70% 45% at 50% 34%,#ffffff1c,transparent 70%),radial-gradient(ellipse 100% 70% at 50% 118%,#0008,transparent 62%),radial-gradient(ellipse at 50% 50%,transparent 55%,#0005 100%)}
#pot{background:linear-gradient(180deg,#000a,#000d);border:1px solid #e3b23c66;box-shadow:0 2px 8px #0008;font-size:13.5px;padding:3px 14px;letter-spacing:.02em}
.card{border-radius:7px;background:linear-gradient(165deg,#ffffff,#f1e9d6);box-shadow:0 3px 7px #000a,inset 0 0 0 1px #00000018,inset 0 1px 0 #fff}
.card b{font-size:1.12em;letter-spacing:-.02em}.card i{font-size:1.3em;line-height:1}
.card.back{background:repeating-linear-gradient(45deg,var(--b1,#C8202D),var(--b1,#C8202D) 4px,var(--b2,#8a111b) 4px,var(--b2,#8a111b) 8px);border:2px solid #f5ebd0;box-shadow:0 3px 7px #000a,inset 0 0 0 1px #0004,inset 0 8px 10px -6px #ffffff40}
.card.empty{background:#ffffff08;border:1.5px dashed #f5ebd02e}
#board .card{box-shadow:0 5px 10px #000b,inset 0 0 0 1px #00000018,inset 0 1px 0 #fff}
.info{background:linear-gradient(180deg,#0009,#000d);border:1px solid #ffffff26;border-radius:14px;padding:3px 10px;box-shadow:0 3px 8px #0008}
.seat:not(.m){width:112px}.seat:not(.m) .nm{max-width:88px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.seat.turn .info{border-color:var(--gold);animation:stturn 1.3s ease-in-out infinite}
.seat.turn .cards{transform:translateY(-2px)}
@keyframes stturn{50%{box-shadow:0 0 16px 2px var(--gold)}}
.seat .cards{transition:transform .2s}
.seat.m .info{border-color:#ffffff40;background:linear-gradient(180deg,#0b2a22cc,#000d)}
.seat.won .info{box-shadow:0 0 18px 3px var(--gold)}
#ctl>#fold,#ctl>#call,#ctl>#raise{border-radius:14px;font-size:15.5px;letter-spacing:.01em;box-shadow:0 4px 0 #0006,inset 0 1px 0 #ffffff55,0 8px 14px -6px #000a;transition:transform .08s,box-shadow .08s,filter .15s;text-shadow:0 1px 0 #0003}
#fold{background:linear-gradient(180deg,#7a3636,#4f2020)!important;color:#ffe9e4}#call{background:linear-gradient(180deg,#3aa882,#237457)!important;color:#fff}#raise{background:linear-gradient(180deg,#f2c75a,#d49f26)!important;color:#241a05;text-shadow:0 1px 0 #fff6}
#ctl>#fold:active:not(:disabled),#ctl>#call:active:not(:disabled),#ctl>#raise:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 #0006,inset 0 1px 0 #ffffff55}
.q button{border-radius:11px;background:#ffffff14;color:var(--cream);border:1px solid #ffffff1c;box-shadow:inset 0 1px 0 #ffffff12}
/* ===== main menu ===== */
#menu{background:radial-gradient(120% 55% at 50% -8%,#1e5240 0,transparent 62%),radial-gradient(70% 40% at 100% 100%,#3a1f5a66,transparent 70%),radial-gradient(60% 40% at 0% 70%,#6b1d2a33,transparent 70%),var(--bg)}
#menu::before{content:"♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦ ♠ ♥ ♣ ♦";position:absolute;inset:0;font-size:26px;line-height:2.3;letter-spacing:.9em;word-break:break-all;color:#fff;opacity:.025;pointer-events:none;overflow:hidden;transform:rotate(-8deg) scale(1.3)}
#menu .mbox>.logo{font-size:23px;letter-spacing:.16em;background:linear-gradient(90deg,#b9801a,#ffe7a0 45%,#b9801a 70%,#ffe7a0);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:#f0c868;-webkit-text-fill-color:transparent;animation:lgshine 6s linear infinite;filter:drop-shadow(0 2px 10px #e3b23c44);padding:4px 0 2px}
@keyframes lgshine{to{background-position:-220% 0}}
#menu .mbox>*:not(.tbh):not(.logo):not(#townlist){animation:mUp .5s cubic-bezier(.2,.8,.3,1) both}
#menu .mbox>*:nth-child(3){animation-delay:.04s}#menu .mbox>*:nth-child(4){animation-delay:.08s}#menu .mbox>*:nth-child(5){animation-delay:.12s}#menu .mbox>*:nth-child(6){animation-delay:.16s}#menu .mbox>*:nth-child(7){animation-delay:.2s}#menu .mbox>*:nth-child(n+8){animation-delay:.24s}
@keyframes mUp{from{transform:translateY(12px)}to{transform:none}}
#menu .progcard:not(#wkrow),#menu .campcard,#menu .worldcard,#menu .trow:not(#wkrow):not(.townrow),#menu .hotdcard,#menu .clonecard,#menu #storycard,#menu .twl-r{border:1px solid #ffffff22!important;border-radius:18px!important;box-shadow:0 8px 20px -8px #000b,inset 0 1px 0 #ffffff14!important}
#menu #hero{flex:0 0 auto;min-height:150px;position:relative;overflow:hidden;background:linear-gradient(135deg,#2f6b45 0,#1b4a38 55%,#123226 100%) #1b4a38!important;border:1px solid #e3b23c88!important;border-radius:20px!important;padding:16px 16px 16px!important;box-shadow:0 12px 28px -10px #000c,0 0 0 1px #e3b23c22,inset 0 1px 0 #ffffff26!important;text-align:left}
#menu #hero::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 120% at 100% 0,#ffd96b30,transparent 60%);pointer-events:none}
#menu #hero::after{content:"A♠";position:absolute;right:14px;top:10px;width:44px;height:62px;border-radius:7px;background:linear-gradient(165deg,#fff,#efe5cf);color:#15171a;font-weight:800;font-size:19px;display:flex;align-items:center;justify-content:center;transform:rotate(9deg);box-shadow:0 6px 12px #0009;pointer-events:none}
#menu #hero b{font-size:23px;display:block;margin-bottom:2px;position:relative}#menu #hero small{display:block;max-width:70%;opacity:.92;font-size:13px;line-height:1.4;position:relative}
#menu #heroplay{background-color:#e3a929;position:relative;overflow:hidden;margin-top:12px;width:100%;min-height:54px;font-size:17px;border-radius:15px;background:linear-gradient(180deg,#ffd96b,#e3a929) #e3a929;color:#241a05;box-shadow:0 5px 0 #8a5f10,0 10px 18px -6px #000b,inset 0 1px 0 #fff9;text-shadow:0 1px 0 #fff6}
#menu #heroplay::after{content:"";position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(100deg,transparent,#ffffff88,transparent);transform:skewX(-18deg);animation:btnsheen 4.5s ease-in-out infinite}
@keyframes btnsheen{0%,60%{left:-80px}100%{left:120%}}
#menu #heroplay:active{transform:translateY(4px);box-shadow:0 1px 0 #8a5f10,inset 0 1px 0 #fff9}
#menu .mbox button:not(#heroplay):not(.tg){border-radius:13px}
#menu #storycard button,#menu .twl-r button{box-shadow:0 3px 0 #8a5f1066,inset 0 1px 0 #fff6}
#menu .bar,#menu .progcard .bar{height:9px;border-radius:9px;background:#0007;box-shadow:inset 0 1px 3px #000a}
#menu .bar i,#menu #ccbar{background:linear-gradient(90deg,#c98a14,#ffd96b);border-radius:9px;box-shadow:0 0 8px #e3b23c66}
@media(prefers-reduced-motion:reduce){#menu .mbox>*,#menu .mbox>.logo,#menu #heroplay::after,.seat.turn .info{animation:none!important}}
`;document.head.append(st)}
