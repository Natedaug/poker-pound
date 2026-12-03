/* ===== v20: forgot password / reset ===== */
{const box=document.querySelector('#au .abox'),sm=box.querySelector('small');
 const f=document.createElement('button');f.id='aforgot';f.type='button';f.textContent='Forgot password?';f.style.cssText='background:none;color:var(--gold);text-decoration:underline;padding:4px;font-size:13px;font-weight:600';
 box.insertBefore(f,sm);
 sm.textContent='New here? Enter an email and password and we’ll create your account. Already have one? Same thing, it signs you in. If an old account was wiped, use the same email and pick any password: it’s set up fresh.';
 f.onclick=async()=>{const email=$('aem').value.trim(),e=$('aerr');e.textContent='';
  if(!/^\S+@\S+\.\S+$/.test(email)){e.textContent='Type your email above first, then tap Forgot password.';return}
  f.disabled=true;try{const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(r.error)throw r.error;
   e.style.color='var(--gold)';e.textContent='If that email has an account, a reset link is on its way. No account anymore? Just tap Continue with that email and a new password.';setTimeout(()=>{e.style.color=''},9000)}
  catch(x){e.textContent=/rate|seconds/i.test(x.message||'')?'Please wait a minute before asking again.':(x.message||'Could not send the email')}
  finally{f.disabled=false}};
 const rec=document.createElement('div');rec.id='arec';rec.style.cssText='position:fixed;inset:0;background:#0A1F1A;z-index:60;display:none;align-items:center;justify-content:center;padding:18px 16px';
 rec.innerHTML='<div class="abox"><div class="logo">♠ NEW PASSWORD ♠</div><input id="arp" type="password" placeholder="New password (6+ characters)" autocomplete="new-password"><button id="arsave">Save password</button><div id="arerr"></div></div>';document.body.append(rec);
 $('arsave').onclick=async()=>{const p=$('arp').value,e=$('arerr');e.textContent='';if(p.length<6){e.textContent='Use 6 or more characters';return}
  $('arsave').disabled=true;try{const r=await sb.auth.updateUser({password:p});if(r.error)throw r.error;rec.style.display='none';$('au').style.display='none';await loadAcct();toast('✅ Password updated')}
  catch(x){e.textContent=x.message||'Could not update'}finally{$('arsave').disabled=false}};
 const hook=()=>{try{if(sb&&sb.auth&&sb.auth.onAuthStateChange)sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){$('au').style.display='none';rec.style.display='flex'}})}catch(x){}};
 if(sb)hook();else{let n=0;const t=setInterval(()=>{if(sb){clearInterval(t);hook()}else if(++n>40)clearInterval(t)},250)}
 if(/type=recovery/.test(location.hash))setTimeout(()=>{rec.style.display='flex'},800)}
