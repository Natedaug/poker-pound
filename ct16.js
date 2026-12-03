/* ===== v16: foosball — always a way out, tougher opponents ===== */
Object.assign(FB_LV[0],{rx:.13,sp:210,err:18,sw:.55,pw:330});
Object.assign(FB_LV[1],{rx:.075,sp:290,err:9,sw:.8,pw:390});
Object.assign(FB_LV[2],{rx:.04,sp:390,err:3,sw:1,pw:440});
{const st=document.createElement('style');st.textContent=`#fzov{inset:auto!important;top:0;left:0;width:100%;height:100dvh;overflow:auto;padding-top:calc(6px + env(safe-area-inset-top,0px))!important;padding-bottom:calc(6px + env(safe-area-inset-bottom,0px))!important;box-sizing:border-box}
#fzx{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:12px;z-index:95;width:44px;height:44px;border-radius:50%;background:#000c;color:#ffe9b0;border:1.5px solid #e3b23c99;font-size:20px;padding:0;display:none;align-items:center;justify-content:center}`;document.head.append(st)}
{const _fo=foosOpen;foosOpen=function(){_fo.apply(this,arguments);let x=$('fzx');if(!x){x=document.createElement('button');x.id='fzx';x.textContent='✕';x.setAttribute('aria-label','Leave foosball');x.onclick=()=>foosClose();document.body.append(x)}x.style.display='flex';$('fzov').scrollTop=0}}
{const _fc=foosClose;foosClose=function(){_fc.apply(this,arguments);const x=$('fzx');if(x)x.style.display='none'}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('fzov')&&$('fzov').style.display!=='none')foosClose()});
{const _m=fbMenu;fbMenu=function(msg){_m.apply(this,arguments);const m=$('fzm');if(m&&!/Resume/.test(m.textContent)&&!m.querySelector('.fzl')){const b=document.createElement('button');b.className='alt fzl';b.textContent='Leave table';b.style.cssText='padding:8px 16px;font-size:13px';b.onclick=()=>foosClose();m.append(b)}}}
