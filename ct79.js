/* ---------- v79: Fragments and Regulars (game side). The 3D lab plays the Tells and regular conversations (lab-src/t3/game/story/); this block owns the state:
   PROG.story.frags (via ST.add), PROG.story.friends[name] = 0..3 (via ST.friend), PROG.story.fr = { q:{ name: 0 none | 1 errand on | 2 item found } }.
   Content is data (story/fragments.json, story/regulars.json). Rewards are XP and wardrobe cosmetics only. Lab messages use the 'fr_' prefix:
   fr_ask, fr_greet, fr_q, fr_help, fr_tell, fr_trust; the reply is always {k:'fr_sync', s:{frags,friends,q,pound,intensity}}. ---------- */
(function(){
 if(!window.ST){ /* storycore not present: a tiny stand-in with the same names so this block (and the lab) still work */
  const g=()=>{const s=PROG.story=(PROG.story&&typeof PROG.story==='object')?PROG.story:{};if(!s.act)s.act=1;['frags','deals'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});['friends','rival','flags'].forEach(k=>{if(!s[k]||typeof s[k]!=='object')s[k]={}});s.solidarity|=0;s.pound|=0;if(!s.intensity)s.intensity='standard';if(s.ending===undefined)s.ending=null;return s};
  window.ST={get:g,data:()=>null,sub:()=>{},
   add:f=>{const s=g(),id=typeof f==='string'?f:f&&f.id;if(!id||s.frags.indexOf(id)>=0)return false;s.frags.push(id);addXp(15);toast('📜 Naite’s Tell found');saveProg(true);return true},
   sol:n=>{const s=g();s.solidarity+=n|0;saveProg();return s.solidarity},
   flag:(k,v)=>{const s=g();if(v===undefined)return s.flags[k];s.flags[k]=v;saveProg();return v},
   friend:(n,d)=>{const s=g(),o=s.friends[n]|0,v=Math.max(0,Math.min(3,o+(d==null?1:d)));if(v>o){s.friends[n]=v;s.solidarity+=1;saveProg(true)}return v}};
 }
 let DATA=null,loading=null;
 const data=()=>{try{const d=ST.data&&ST.data();if(d&&d.regulars&&d.fragments)return Promise.resolve(d)}catch(e){}
  if(DATA)return Promise.resolve(DATA);
  return loading||(loading=Promise.all(['fragments','regulars'].map(k=>fetch('story/'+k+'.json').then(r=>r.json()))).then(a=>{DATA={fragments:a[0].fragments,regulars:a[1].regulars};return DATA}).catch(()=>{loading=null;return null}))};
 const fr=()=>{const S=ST.get();if(!S.fr||typeof S.fr!=='object')S.fr={};if(!S.fr.q||typeof S.fr.q!=='object')S.fr.q={};return S.fr};
 const trustOk=(r,S)=>{const n=String(r.trustNeeds||'');if(n==='tell')return S.frags.indexOf(r.tell)>=0;if(n.indexOf('frag:')===0)return S.frags.indexOf(n.slice(5))>=0;if(n.indexOf('frags:')===0)return S.frags.filter(i=>!/^f_deep_|_deep$/.test(i)).length>=+n.slice(6);return true};
 const win=()=>{try{return TW3&&TW3.fr&&TW3.fr.contentWindow}catch(e){return null}};
 const sync=(to)=>{try{const S=ST.get(),w=to||win();if(w)w.postMessage({pp3d:1,t:'story',k:'fr_sync',s:{frags:S.frags.slice(),friends:Object.assign({},S.friends),q:Object.assign({},fr().q),pound:S.pound|0,intensity:S.intensity||'standard'}},'*')}catch(e){}};
 try{ST.sub(()=>{sync()})}catch(e){}
 const give=(it)=>{if(!it)return false;const key=it.k+':'+it.id;PROG.shop=PROG.shop||{};PROG.shop.own=PROG.shop.own||[];
  if(typeof cxGet==='function'&&!cxGet(it.k,it.id))return false;if(PROG.shop.own.indexOf(key)<0){PROG.shop.own.push(key);toast('🎁 '+it.n+' is yours. Find it in your Wardrobe')}return true};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d||d.t!=='story'||typeof d.k!=='string'||d.k.indexOf('fr_')!==0)return;
  const w=win();if(w&&e.source!==w)return;
  const src=e.source;
  data().then(D=>{try{
   const S=ST.get(),F=fr(),R=D&&D.regulars.find(x=>x.id===d.id),cur=R?(S.friends[R.id]|0):0;
   if(d.k==='fr_ask'){}
   else if(!D){}
   else if(d.k==='fr_greet'&&R&&cur<1){ST.friend(R.id,1);addXp(R.xp[0]);toast('💛 You met '+R.id+' · +'+R.xp[0]+' XP');saveProg(true)}
   else if(d.k==='fr_q'&&R){const o=F.q[R.id]|0,n=d.st|0;if((o===0&&n===1&&cur>=1)||(o===1&&n===2)){F.q[R.id]=n;saveProg()}}
   else if(d.k==='fr_help'&&R&&cur===1&&(F.q[R.id]|0)===2){ST.friend(R.id,1);addXp(R.xp[1]);toast('🤝 You helped '+R.id+' · +'+R.xp[1]+' XP');saveProg(true)}
   else if(d.k==='fr_tell'){const f=D.fragments.find(x=>x.id===d.id),G=f&&f.script&&D.regulars.find(x=>x.tell===f.id);
    if(f&&f.script&&(f.id==='f_plaque'||(G&&((S.friends[G.id]|0)>=2||ST.flag('boss_'+f.town)))))ST.add(f.id)}
   else if(d.k==='fr_trust'&&R&&cur===2&&trustOk(R,S)){ST.friend(R.id,1);addXp(R.xp[2]);toast('🤝 '+R.id+' trusts you · +'+R.xp[2]+' XP');give(R.reward&&R.reward.item);saveProg(true)}
  }catch(x){}sync(src)})});
})();
