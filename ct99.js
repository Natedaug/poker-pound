/* ---------- v99: build stamp + self-test link in Settings. Reads version.json (written by mkversion.py from sw.js's cache name); never blocks anything. ---------- */
(function(){
 try{
  const box=document.getElementById('instnote');if(!box||!box.parentNode)return;
  const sh=document.createElement('div');sh.className='sh';sh.textContent='ABOUT';
  const ver=document.createElement('div');ver.id='verline';ver.style.cssText='font-size:13px;opacity:.85;text-align:left;line-height:1.5;min-height:20px';ver.textContent='Version …';
  const a=document.createElement('a');a.id='selftestlink';a.href='selftest/';a.textContent='Run self-test';
  a.style.cssText='display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:10px;background:#ffffff1f;color:var(--cream);font-weight:800;font-size:14px;text-decoration:none;-webkit-tap-highlight-color:transparent';
  box.parentNode.insertBefore(sh,box.nextSibling);sh.after(ver);ver.after(a);
  let done=0;
  const show=()=>{if(done)return;done=1;
   fetch('version.json',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(v=>{ver.textContent='Version '+v.build+' · '+v.date+' · '+String(v.hash||'').slice(0,8)}).catch(()=>{ver.textContent='Version unknown (offline or older build)'})};
  const tb=document.getElementById('tbtn'),ms=document.getElementById('mset');
  [tb,ms].forEach(b=>{if(b)b.addEventListener('click',()=>{done=0;show()})});
 }catch(e){}
})();
