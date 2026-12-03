/* ---------- v49: 3D poker table (perspective felt, thick rail, lifted seats, 3D cards and chips, lamp, win sway, Pip & Pop on the rail) ---------- */
{const st=document.createElement('style');st.id='st49';st.textContent=`
#table{contain:layout style;transform:perspective(1000px) rotateX(11deg) scale(1.03);transform-origin:50% 100%;
 box-shadow:inset 0 0 46px #000b,inset 0 0 0 2px #0005,0 2px 0 #24170b,0 4px 0 #20140a,0 6px 0 #1b1108,0 8px 0 #170e06,0 10px 0 #130b05,0 12px 0 #0f0804,0 28px 34px #000d,var(--railfx,0 0 0 #0000)!important}
#tlamp{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;
 background:radial-gradient(ellipse 58% 40% at 50% 40%,#ffe9b04a,#ffe9b014 55%,transparent 72%),radial-gradient(ellipse 120% 80% at 50% 120%,#000a,transparent 60%)}
.seat .info{box-shadow:0 2px 0 #0007,0 6px 10px #000a,inset 0 1px 0 #ffffff22}
.card:not(.back):not(.empty){background:linear-gradient(135deg,#ffffff 0%,#f7f0e0 55%,#e8dcc2 100%);box-shadow:0 1px 0 #d6ccb4,0 2px 0 #c2b89f,0 4px 5px #000b,0 9px 12px #0008,inset 0 0 0 1px #00000018,inset 0 1px 0 #fff}
.card.back{box-shadow:0 1px 0 #6e0f18,0 2px 0 #5b0c14,0 4px 5px #000b,0 8px 11px #0008,inset 0 0 0 1px #0004,inset 0 8px 10px -6px #ffffff40}
.card.deal{animation-name:deal3d;animation-duration:.5s}
.card.flip{animation-name:flip3d;animation-duration:.55s}
@keyframes deal3d{0%{opacity:0;transform:perspective(500px) translate3d(0,-70px,120px) rotateX(75deg) rotateZ(-16deg) scale(.55)}55%{opacity:1}100%{opacity:1;transform:none}}
@keyframes flip3d{0%{transform:perspective(380px) rotateY(100deg) translateY(0)}55%{transform:perspective(380px) rotateY(-14deg) translateY(-12px)}100%{transform:none}}
.bet{background:radial-gradient(circle at 34% 28%,#ff7a85,var(--red) 52%,#92101c);box-shadow:0 1px 0 #7a0c17,0 2px 0 #6a0a14,0 3px 0 #5a0810,0 4px 0 #4a060d,0 7px 7px #000b}
#pot::before{content:"";flex:0 0 auto;width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#ffe9a0,#e3b23c 55%,#9a6e12);border:2px dashed #fff8;box-sizing:border-box;box-shadow:0 1px 0 #8a6210,0 2px 0 #7a5410,0 3px 0 #6a480d,0 4px 0 #5a3d0b,0 6px 6px #000a}
#tbduo{position:absolute;left:0;right:0;top:-30px;height:44px;pointer-events:none;z-index:1}
#tbduo i{position:absolute;top:0;width:36px;height:42px;filter:drop-shadow(0 4px 3px #000a);animation:tbbob 3.2s ease-in-out infinite}
#tbduo i svg{width:100%;height:100%;display:block;animation:none}
#tbduo .a{left:7%}#tbduo .b{right:7%;animation-delay:-1.6s}
#tbduo.hop i{animation:tbhop .7s cubic-bezier(.3,.8,.4,1) 2}
@keyframes tbbob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-3px) rotate(2deg)}}
@keyframes tbhop{0%,100%{transform:translateY(0)}40%{transform:translateY(-16px) rotate(-8deg)}}
#table.sway{animation:tbsway .9s ease-out}
@keyframes tbsway{0%{transform:perspective(1000px) rotateX(11deg) scale(1.03)}35%{transform:perspective(1000px) rotateX(16deg) rotateZ(.7deg) scale(1.06)}100%{transform:perspective(1000px) rotateX(11deg) scale(1.03)}}
@media (prefers-reduced-motion:reduce){#table.sway,#tbduo i,#tbduo.hop i{animation:none}}
#table.flat{transform:none;transform-style:flat}
`;document.head.appendChild(st);
const T=document.getElementById('table');
if(T){const l=document.createElement('div');l.id='tlamp';T.insertBefore(l,T.firstChild);
 const d=document.createElement('div');d.id='tbduo';let a='',b='';try{a=pipSvg('')}catch(e){}try{b=popSvg('')}catch(e){}
 d.innerHTML='<i class="a">'+a+'</i><i class="b">'+b+'</i>';T.appendChild(d)}
{const _h=handDone;handDone=function(){const w0=PROG.wins;_h.apply(this,arguments);try{if(!T)return;const won=PROG.wins>w0;T.classList.remove('sway');void T.offsetWidth;T.classList.add('sway');setTimeout(()=>T.classList.remove('sway'),950);const dd=$('tbduo');if(won&&dd){dd.classList.remove('hop');void dd.offsetWidth;dd.classList.add('hop');setTimeout(()=>dd.classList.remove('hop'),1500)}}catch(e){}}}
}
