/* ---------- v104: Hand coach (ct96). Optional depth for serious players, all local, all optional, nothing is shown during live play unless "Live odds" is on.
   PPC (window.PPC) is a pure math core with no game dependencies: a 7-card evaluator, preflop ranges, exact and Monte Carlo equity against weighted ranges, pot odds, outs.
   CC (window.CC) is the app layer: it records every Hold'em-style hand by observing act() / newHand() / handDone() (poker rules are never touched), reviews hands
   (equity against the range you faced, pot odds, what-if lines, plain-language takeaways), keeps a capped hand history in localStorage (pp_cc_hh1) with filters and replay,
   finds leaks over your last sessions, and runs XP-only drills. Small counters live in PROG.coach (no new SQL). Rewards are XP only, never bankroll. ---------- */
(()=>{
/*PPC-BEGIN*/
const PPC=(()=>{
const RN='23456789TJQKA';
const rng32=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
function sth(m){for(let h=12;h>=4;h--)if(((m>>(h-4))&31)===31)return h;return(m&0x100F)===0x100F?3:-1}
/* 5 to 7 cards (ints 0..51; rank=c>>2 with 0=deuce..12=ace, suit=c&3) -> category<<20 | five 4-bit tiebreak ranks. Higher is better. */
function ev(cs){
 const rc=[0,0,0,0,0,0,0,0,0,0,0,0,0],sm=[0,0,0,0],sc=[0,0,0,0];let all=0;
 for(let i=0;i<cs.length;i++){const c=cs[i],r=c>>2,s=c&3;rc[r]++;sc[s]++;sm[s]|=1<<r;all|=1<<r}
 let fs=-1;for(let s=0;s<4;s++)if(sc[s]>=5)fs=s;
 if(fs>=0){const h=sth(sm[fs]);if(h>=0)return(8<<20)|(h<<16)}
 let quad=-1;const trips=[],pairs=[];
 for(let r=12;r>=0;r--){const k=rc[r];if(k===4)quad=r;else if(k===3)trips.push(r);else if(k===2)pairs.push(r)}
 if(quad>=0){let k=0;for(let r=12;r>=0;r--)if(r!==quad&&rc[r]){k=r;break}return(7<<20)|(quad<<16)|(k<<12)}
 if(trips.length&&(trips.length>1||pairs.length)){const p=trips.length>1?(pairs.length?Math.max(trips[1],pairs[0]):trips[1]):pairs[0];return(6<<20)|(trips[0]<<16)|(p<<12)}
 if(fs>=0){let o=5<<20,sh=16,n=0;for(let r=12;r>=0&&n<5;r--)if(sm[fs]>>r&1){o|=r<<sh;sh-=4;n++}return o}
 const sh=sth(all);if(sh>=0)return(4<<20)|(sh<<16);
 const kick=(ex,n,o,s)=>{for(let r=12;r>=0&&n>0;r--)if(rc[r]&&ex.indexOf(r)<0){o|=r<<s;s-=4;n--}return o};
 if(trips.length)return kick([trips[0]],2,(3<<20)|(trips[0]<<16),12);
 if(pairs.length>=2)return kick([pairs[0],pairs[1]],1,(2<<20)|(pairs[0]<<16)|(pairs[1]<<12),8);
 if(pairs.length===1)return kick([pairs[0]],3,(1<<20)|(pairs[0]<<16),12);
 return kick([],5,0,16)}
const CATN=['High card','a Pair','Two pair','Three of a kind','a Straight','a Flush','a Full house','Four of a kind','a Straight flush'];
const cat=s=>s>>20;
const classOf=(a,b)=>{let r1=a>>2,r2=b>>2;if(r1<r2){const t=r1;r1=r2;r2=t}return r1===r2?RN[r1]+RN[r2]:RN[r1]+RN[r2]+((a&3)===(b&3)?'s':'o')};
/* 169 starting-hand classes, best first: raw equity against a random hand with a small bonus for pairs, suited and connected hands (playability). Computed offline, fixed here. */
const ORDER='AA KK QQ JJ TT 99 88 77 AKs AQs 66 AJs KQs ATs AKo KJs A9s 55 AQo A8s QJs KTs A7s AJo KQo ATo A6s K9s QTs A5s KJo 44 A3s A4s JTs K8s K7s KTo A2s Q9s QJo K6s A9o A8o J9s Q8s K5s 33 QTo A7o K4s T9s K9o JTo A6o Q7s K3s J8s A5o Q5s T8s K7o K8o A4o Q6s Q9o K2s J7s 22 98s A3o K6o Q4s Q8o Q3s J9o A2o T7s Q2s K5o J6s J5s T9o K4o 97s Q7o K2o J4s J8o T6s 87s K3o Q6o J3s J2s Q5o T8o J7o T5s 96s 98o 86s Q4o 76s T4s Q3o T3s 95s T7o J6o J5o Q2o T2s 97o 85s 75s 94s 87o 65s 93s J4o T6o J3o 54s 92s 84s T5o 96o J2o 64s 74s 86o T4o 76o 83s T3o 53s 95o 82s 43s 73s 63s T2o 85o 65o 75o 94o 72s 52s 62s 93o 42s 54o 32s 92o 84o 64o 74o 82o 83o 43o 53o 73o 63o 52o 72o 62o 42o 32o'.split(' ');
const CLS={};ORDER.forEach((n,i)=>{CLS[n]={i,combos:[]}});
const ALL=[];for(let a=0;a<52;a++)for(let b=a+1;b<52;b++){ALL.push([a,b]);CLS[classOf(a,b)].combos.push([a,b])}
const CUM=[];{let t=0;ORDER.forEach(n=>{t+=CLS[n].combos.length;CUM.push(t)})}
/* top `hi` fraction of all 1326 combos (optionally starting below the top `lo` fraction); the boundary class gets a fractional weight */
function rangeTop(hi,lo){const out=[],H=Math.min(1,hi)*1326,L=(lo||0)*1326;
 ORDER.forEach((n,i)=>{const s=i?CUM[i-1]:0,e=CUM[i],ov=Math.min(e,H)-Math.max(s,L);if(ov>1e-9){const w=ov/(e-s);CLS[n].combos.forEach(c=>out.push([c[0],c[1],w]))}});return out}
const rangeAll=()=>ALL.map(c=>[c[0],c[1],1]);
const handPct=(a,b)=>{const i=CLS[classOf(a,b)].i,n=CLS[ORDER[i]].combos.length;return((i?CUM[i-1]:0)+n/2)/1326};
const mass=r=>r.reduce((s,c)=>s+c[2],0);
function filt(range,dead){const o=[];for(let i=0;i<range.length;i++){const c=range[i];if(!dead[c[0]]&&!dead[c[1]]&&c[2]>0)o.push(c)}return o}
function deadOf(cards){const d=new Uint8Array(52);cards.forEach(c=>d[c]=1);return d}
/* heads-up exact equity against a weighted range. 1 or 2 board cards to come (or none); every runout of every combo is enumerated. */
function eqExact(hole,board,range){
 const dead=deadOf(hole.concat(board)),R=filt(range,dead),k=5-board.length;let W=0,win=0,tie=0,n=0;
 const rest=[];for(let c=0;c<52;c++)if(!dead[c])rest.push(c);
 const hb=hole.concat(board),hl=hb.length;
 for(let q=0;q<R.length;q++){const a=R[q][0],b=R[q][1],w=R[q][2];
  const rr=rest.filter(c=>c!==a&&c!==b),m=rr.length;
  const h=hb.concat(k>=1?[0]:[],k>=2?[0]:[]),o=[a,b].concat(board,k>=1?[0]:[],k>=2?[0]:[]);
  const oi=2+board.length;
  if(k===0){const x=ev(h),y=ev(o);W+=w;n++;if(x>y)win+=w;else if(x===y)tie+=w}
  else if(k===1){for(let i=0;i<m;i++){h[hl]=rr[i];o[oi]=rr[i];const x=ev(h),y=ev(o);W+=w;n++;if(x>y)win+=w;else if(x===y)tie+=w}}
  else{for(let i=0;i<m;i++){h[hl]=rr[i];o[oi]=rr[i];for(let j=i+1;j<m;j++){h[hl+1]=rr[j];o[oi+1]=rr[j];const x=ev(h),y=ev(o);W+=w;n++;if(x>y)win+=w;else if(x===y)tie+=w}}}}
 if(!W)return null;return{eq:(win+tie/2)/W,win:win/W,tie:tie/W,lose:1-(win+tie)/W,n,exact:true,se:0}}
/* Monte Carlo against one or more weighted ranges (each opponent draws from their own range, cards never collide) */
function eqMC(hole,board,opps,N,rng){
 const dead=deadOf(hole.concat(board)),k=5-board.length;
 const rs=opps.map(r=>{const f=filt(r,dead),cum=new Float64Array(f.length);let t=0;for(let i=0;i<f.length;i++){t+=f[i][2];cum[i]=t}return{f,cum,t}});
 if(!rs.length||rs.some(r=>!r.f.length))return null;
 const used=new Uint8Array(52),R=rng||Math.random,h=hole.concat(board),hl=h.length,hh=h.concat(new Array(k).fill(0));
 let sum=0,sq=0,win=0,tie=0,done=0,tries=0;
 while(done<N&&tries<N*4){tries++;used.set(dead);const picks=[];let ok=true;
  for(let o=0;o<rs.length&&ok;o++){const r=rs[o];let got=null;
   for(let t=0;t<40;t++){const x=R()*r.t;let lo=0,hi=r.f.length-1;while(lo<hi){const m=(lo+hi)>>1;if(r.cum[m]>=x)hi=m;else lo=m+1}const c=r.f[lo];if(!used[c[0]]&&!used[c[1]]){got=c;break}}
   if(!got)ok=false;else{used[got[0]]=1;used[got[1]]=1;picks.push(got)}}
  if(!ok)continue;
  const add=[];for(let i=0;i<k;i++){let c;do{c=R()*52|0}while(used[c]);used[c]=1;add.push(c)}
  for(let i=0;i<k;i++)hh[hl+i]=add[i];
  const x=ev(hh);let best=-1,tb=0;
  for(let o=0;o<picks.length;o++){const y=ev([picks[o][0],picks[o][1]].concat(board,add));if(y>best){best=y;tb=1}else if(y===best)tb++}
  let s=0;if(x>best){s=1;win++}else if(x===best){s=1/(tb+1);tie++}
  sum+=s;sq+=s*s;done++}
 if(!done)return null;const m=sum/done,v=Math.max(0,sq/done-m*m);
 return{eq:m,win:win/done,tie:tie/done,lose:1-(win+tie)/done,n:done,exact:false,se:Math.sqrt(v/done)}}
/* equity of `hole` on `board` against opponents' ranges. Exact when it is heads-up and cheap enough, Monte Carlo otherwise. */
function equity(hole,board,opps,opt){opt=opt||{};
 if(!Array.isArray(opps[0][0]))opps=[opps];
 if(opps.length===1&&opt.exact!==false&&board.length>=3){
  const dead=deadOf(hole.concat(board)),m=filt(opps[0],dead).length,k=5-board.length,work=m*(k===2?990:k===1?44:1);
  if(work<=(opt.maxWork||520000))return eqExact(hole,board,opps[0])}
 return eqMC(hole,board,opps,opt.sims||2500,opt.rng||rng32(opt.seed||7))}
/* ---- pot odds and outs ---- */
const potOdds=(call,pot)=>call<=0?0:call/(pot+call);               /* pot = chips in the middle INCLUDING the bet you face */
const facePrice=(bet,potBefore)=>bet/(potBefore+2*bet);              /* same price from the pot before that bet */
const evCall=(eq,call,pot)=>eq*(pot+call)-call;
const choose=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
const hitChance=(outs,unseen,toCome)=>1-choose(unseen-outs,toCome)/choose(unseen,toCome);
const ruleOf=(outs,toCome)=>Math.min(100,outs*(toCome>=2?4:2));
function outs(hole,board,pred){const dead=deadOf(hole.concat(board)),b0=ev(hole.concat(board)),r=[];for(let c=0;c<52;c++){if(dead[c])continue;if(pred(b0,ev(hole.concat(board,[c])),c))r.push(c)}return r}
/* ---- opponent ranges from actions (a documented model, not a mind-reader) ---- */
const openFor=(pos,n)=>n<=2?(pos==='BTN'?.8:.5):n===3?(pos==='BTN'?.5:pos==='SB'?.42:.3):(OPEN[pos]||.25);
const OPEN={UTG:.15,'UTG+1':.17,'UTG+2':.18,LJ:.19,HJ:.22,CO:.28,BTN:.42,SB:.36,BB:.30};
function posNames(n){ /* names clockwise from the button: BTN, SB, BB, then UTG..CO */
 if(n<=2)return['BTN','BB'].slice(0,n);if(n===3)return['BTN','SB','BB'];
 const k=n-3,back=['CO','HJ','LJ'],rest=[];for(let i=0;i<k;i++){if(i<3)rest.unshift(back[i]);else rest.unshift('UTG+'+(k-i-1))}
 if(k>3)rest[0]='UTG';
 return['BTN','SB','BB'].concat(rest)}
const wmap=r=>{const m=new Map();r.forEach(c=>m.set(c[0]*52+c[1],c[2]));return m};
/* kind: open | 3bet | 4bet | 5bet | callopen | callbb | call3 | call4 | limp | bbcheck | shove. fac = looseness multiplier from the player's style */
function preRange(kind,pos,fac,n){fac=fac||1;const S=p=>Math.min(.9,p*fac);
 switch(kind){
  case'open':return rangeTop(S(openFor(pos,n||6)));
  case'3bet':return rangeTop(S(.075));case'4bet':return rangeTop(S(.035));case'5bet':case'shove':return rangeTop(S(.02));
  case'callopen':return downTop(S(.24),.04,.35);
  case'callbb':return downTop(S(.40),.05,.35);
  case'call3':return downTop(S(.13),.02,.4);case'call4':return downTop(S(.06),.015,.5);
  case'limp':return downTop(S(.5),.08,.3);
  case'bbcheck':return downTop(1,.12,.5);
  default:return rangeAll()}}
function downTop(hi,topFrac,topW){const r=rangeTop(hi),H=topFrac*1326;let cum=0;const out=[];
 /* rangeTop emits classes best-first, so a running combo count marks the top slice */
 for(let i=0;i<r.length;i++){const c=r[i];out.push([c[0],c[1],cum<H?c[2]*topW:c[2]]);cum+=c[2]}return out}
function intersect(prev,next){if(!prev)return next;const pm=wmap(prev),o=[];next.forEach(c=>{const w=pm.get(c[0]*52+c[1]);if(w)o.push([c[0],c[1],c[2]*w])});return o.length?o:next}
/* how strong is each combo on this board (0..1)? Rollout equity against a random hand, shared samples for stable ordering. River: made-hand rank. */
function strengths(range,board,rng){const k=5-board.length;
 if(k===0)return range.map(c=>ev([c[0],c[1]].concat(board)));
 const R=rng||rng32(99),S=k===1?110:64,dead=deadOf(board),sc=[];
 for(let i=0;i<S;i++){const u=Uint8Array.from(dead),pk=()=>{let c;do{c=R()*52|0}while(u[c]);u[c]=1;return c},run=[],opp=[];for(let j=0;j<k;j++)run.push(pk());opp.push(pk(),pk());sc.push({run,opp})}
 return range.map(c=>{let s=0,n=0;const a=c[0],b=c[1];
  for(let i=0;i<S;i++){const z=sc[i];if(z.run.indexOf(a)>=0||z.run.indexOf(b)>=0||z.opp.indexOf(a)>=0||z.opp.indexOf(b)>=0)continue;
   const x=ev([a,b].concat(board,z.run)),y=ev(z.opp.concat(board,z.run));s+=x>y?1:x===y?.5:0;n++}
  return(n?s/n:.5)+ev([a,b].concat(board))*1e-9})}
const SIZE=r=>r<.4?0:r<.8?1:r<1.3?2:3;
const KEEP_BET=[.72,.58,.45,.35],KEEP_CALL=[.8,.65,.52,.42];
/* narrow a range by one postflop action. kind: bet | raise | call. ratio = chips put in / pot before the bet. Weights are soft: some bluffs and some slow-plays always remain. */
function narrow(range,board,kind,ratio,rng){if(!range.length)return range;
 const st=strengths(range,board,rng),idx=range.map((_,i)=>i).sort((x,y)=>st[y]-st[x]),T=mass(range),z=SIZE(ratio);
 let keep,floor,topCut=0,topW=1;
 if(kind==='bet'){keep=KEEP_BET[z];floor=.14}else if(kind==='raise'){keep=KEEP_BET[z]*.6;floor=.08}else{keep=KEEP_CALL[z];floor=.08;topCut=.08;topW=.45}
 const out=new Array(range.length);let cum=0;
 for(let q=0;q<idx.length;q++){const c=range[idx[q]],mid=(cum+c[2]/2)/T;cum+=c[2];let w=mid<topCut?topW:mid<keep?1:floor;out[idx[q]]=[c[0],c[1],c[2]*w]}
 const res=out.filter(c=>c[2]>1e-9);return res.length?res:range}
return{ev,cat,CATN,rng32,classOf,ORDER,rangeTop,rangeAll,handPct,mass,filt,eqExact,eqMC,equity,potOdds,facePrice,evCall,choose,hitChance,ruleOf,outs,OPEN,openFor,posNames,preRange,intersect,strengths,narrow,wmap,deadOf}})();
/*PPC-END*/
window.PPC=PPC;

/*DRL-BEGIN*/
/* drill generators: pure functions of a seeded rng, so a question can be re-made and checked. Every answer is computed, never hand-typed. */
const DRL=(()=>{
const RNm='23456789TJQKA';
const pick=(R,a)=>a[R()*a.length|0];
const shuf=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const cn=c=>(RNm[c>>2]==='T'?'10':RNm[c>>2])+'♠♥♦♣'[c&3];
function choices(R,correct,wrongs,fmt){const seen=new Set([correct]),w=[],mx=fmt(1)==='1%'?90:1e9;wrongs.forEach(x=>{if(!seen.has(x)&&x>=0&&x<=mx){seen.add(x);w.push(x)}});let g=0;while(w.length<3&&g++<30){const x=Math.max(0,correct+(R()<.5?-1:1)*(2+(R()*6|0)));if(!seen.has(x)&&x<=mx){seen.add(x);w.push(x)}}
 const all=shuf(R,[correct].concat(w.slice(0,3)));return{ch:all.map(fmt),ans:all.indexOf(correct)}}
const fm=x=>x+'%';
function potPrice(R){const P=pick(R,[40,60,80,100,120,150,200,240,300,400,500,600]),f=pick(R,[1/3,.5,2/3,.75,1,1.5,2]),B=Math.max(5,Math.round(P*f/5)*5);
 const need=Math.round(PPC.facePrice(B,P)*100),wrong=[Math.round(B/(P+B)*100),Math.round(B/P*100),50,Math.round(100*B/(2*B+P)+10)];
 const c=choices(R,need,wrong,fm);
 return{k:'pot',t:'price',q:'The pot is $'+P+'. Your opponent bets $'+B+'. How much chance to win do you need to call?',ch:c.ch,ans:c.ans,
  why:'You pay $'+B+' to win the $'+P+' pot plus their $'+B+' bet. After your call the pot is $'+(P+2*B)+', so you need $'+B+' ÷ $'+(P+2*B)+' = '+need+'%. (If your chance to win is higher than that, calling makes money.)'}}
function callFold(R){let P,B,need,e,t=0;do{P=pick(R,[60,80,100,120,150,200,300,400]);B=Math.max(5,Math.round(P*pick(R,[.33,.5,.66,.75,1])/5)*5);need=PPC.facePrice(B,P);e=Math.round((.12+R()*.6)*20)/20;t++}while(Math.abs(e-need)<.07&&t<50);
 const call=e>need;return{k:'pot',t:'decide',q:'You estimate you have about '+pc0(e)+' to win. The pot is $'+P+' and your opponent bets $'+B+'. Call or fold?',ch:['Call','Fold'],ans:call?0:1,
  why:'The price is $'+B+' ÷ $'+(P+2*B)+' = '+pc0(need)+'. You have about '+pc0(e)+'. '+(call?'Your chance is bigger than the price, so calling makes money over time.':'Your chance is smaller than the price, so calling loses money over time. Fold.')}}
const pc0=x=>Math.round(x*100)+'%';
function bluffBE(R){const p=pick(R,[60,80,100,150,200,300]),b=Math.max(5,Math.round(p*pick(R,[.33,.5,.66,.75,1,1.5])/5)*5),be=Math.round(b/(p+b)*100);
 const c=choices(R,be,[Math.round(b/p*100),50,Math.round(p/(p+b)*100),be+12],fm);
 return{k:'pot',t:'bluff',q:'You bet $'+b+' into a $'+p+' pot as a pure bluff. How often must they fold for it to break even?',ch:c.ch,ans:c.ans,
  why:'You risk $'+b+' to win $'+p+'. Break-even is $'+b+' ÷ ($'+p+' + $'+b+') = '+be+'%. A bigger bet needs more folds; a smaller bet needs fewer.'}}
const SU4=[0,1,2,3];
function deal(R,n,ex){const u=new Set(ex||[]),o=[];while(o.length<n){const c=R()*52|0;if(!u.has(c)){u.add(c);o.push(c)}}return o}
function outsFor(hole,board,kind){const L=PPC.outs(hole,board,(b0,a1,c)=>{
  const after=PPC.ev(hole.concat(board,[c])),boardOnly=PPC.ev(board.concat([c]));
  if(kind==='flush')return PPC.cat(after)>=5&&PPC.cat(b0)<5;
  if(kind==='straight')return PPC.cat(after)>=4&&PPC.cat(b0)<4&&PPC.cat(after)<5;
  if(kind==='sf')return(PPC.cat(after)>=4)&&PPC.cat(b0)<4;
  if(kind==='pair')return PPC.cat(after)>PPC.cat(boardOnly);
  if(kind==='trips')return PPC.cat(after)>=3&&PPC.cat(b0)<3;return false});return L}
const mk=(r,s)=>r*4+s;
function mkOuts(R,type){
 for(let tries=0;tries<400;tries++){let hole,board,kind,name,want;
  if(type==='flush'){const s=pick(R,SU4),rs=shuf(R,[0,1,2,3,4,5,6,7,8,9,10,11,12]).slice(0,5);hole=[mk(rs[0],s),mk(rs[1],s)];board=[mk(rs[2],s),mk(rs[3],s),mk(rs[4],(s+1+(R()*3|0))%4)];kind='flush';name='a flush draw';want=9}
  else if(type==='oesd'){const r=1+(R()*8|0),s=shuf(R,SU4),extra=pick(R,[0,1,2,3,4,5,6,7,8,9,10,11,12].filter(x=>x<r-2||x>r+5));hole=[mk(r+1,s[0]),mk(r+2,s[1])];board=[mk(r,s[2]),mk(r+3,s[3]),mk(extra,s[1])];kind='straight';name='an open-ended straight draw';want=8}
  else if(type==='gut'){const r=1+(R()*8|0),s=shuf(R,SU4),extra=pick(R,[0,1,2,3,4,5,6,7,8,9,10,11,12].filter(x=>x<r-2||x>r+6));hole=[mk(r,s[0]),mk(r+1,s[1])];board=[mk(r+3,s[2]),mk(r+4>12?r-1:r+4,s[3]),mk(extra,s[0])];kind='straight';name='an inside straight draw (gutshot)';want=4}
  else if(type==='combo'){const r=1+(R()*7|0),s=pick(R,SU4);hole=[mk(r+1,s),mk(r+2,s)];board=[mk(r,s),mk(r+3,(s+1)%4),mk(pick(R,[0,1,2,3,4,5,6,7,8,9,10,11,12].filter(x=>x<r-2||x>r+5)),s)];kind='sf';name='a flush draw and an open-ended straight draw together';want=null}
  else if(type==='over'){const lo=(R()*7|0),b=[lo,lo+1+(R()*2|0),lo+3+(R()*2|0)].map(x=>Math.min(x,7)),sD=shuf(R,SU4);const hi=[9+(R()*4|0),9+(R()*4|0)];if(hi[0]===hi[1]||b.some((x,i)=>b.indexOf(x)!==i))continue;hole=[mk(hi[0],sD[0]),mk(hi[1],sD[1])];board=[mk(b[0],sD[2]),mk(b[1],sD[3]),mk(b[2],sD[0])];kind='pair';name='two overcards (no draw)';want=6}
  else{const r=R()*13|0,s=shuf(R,SU4),rs=shuf(R,[0,1,2,3,4,5,6,7,8,9,10,11,12].filter(x=>x!==r)).slice(0,3);hole=[mk(r,s[0]),mk(r,s[1])];board=[mk(rs[0],s[2]),mk(rs[1],s[3]),mk(rs[2],s[2])];kind='trips';name='a pocket pair (waiting for a set)';want=2}
  if(new Set(hole.concat(board)).size!==hole.length+board.length)continue;
  const L=outsFor(hole,board,kind),n=L.length;
  if(want!=null&&n!==want)continue;if(want==null&&(n<12||n>15))continue;
  return{hole,board,kind,name,n,list:L}}
 return null}
const TARGET={flush:'make your flush',straight:'make your straight',sf:'make a straight or a flush',pair:'make a pair or better with your own cards',trips:'make three of a kind'};
function outsQ(R,type){type=type||pick(R,['flush','oesd','gut','combo','over','set']);const o=mkOuts(R,type);if(!o)return potPrice(R);
 const c=choices(R,o.n,[o.n+1,o.n-1,o.n+4,o.n-4,9,8,6,4,12],x=>String(x));
 const hit=Math.round(PPC.hitChance(o.n,47,2)*100),rule=o.n*4;
 return{k:'outs',t:type,hole:o.hole,board:o.board,q:'You hold '+o.hole.map(cn).join(' ')+' on a flop of '+o.board.map(cn).join(' ')+'. You have '+o.name+'. How many cards left in the deck '+TARGET[o.kind]+'?',ch:c.ch,ans:c.ans,
  why:'There are '+o.n+' cards that '+TARGET[o.kind]+': '+o.list.map(cn).join(' ')+'. Rule of 4: on the flop, outs × 4 is about '+rule+'% to hit by the river (exactly '+hit+'%). On the turn, use outs × 2.'}}
function ruleQ(R){const n=pick(R,[4,6,8,9,12,15]),street=pick(R,[3,4]),est=n*(street===3?4:2),ex=Math.round(PPC.hitChance(n,street===3?47:46,street===3?2:1)*100);
 const c=choices(R,est,[n*2,n*3,n*(street===3?2:4),est+10,est-8],fm);
 return{k:'outs',t:'rule',q:'You have '+n+' outs on the '+(street===3?'flop (two cards to come)':'turn (one card to come)')+'. About how likely is it that you hit?',ch:c.ch,ans:c.ans,
  why:'Quick rule: '+(street===3?'multiply outs by 4 on the flop':'multiply outs by 2 on the turn')+' → about '+est+'%. The exact figure is '+ex+'%.'+(est>ex+1?' The rule runs a little high with many outs.':'')}}
const POSQ=['UTG','HJ','CO','BTN','SB'];
function clsName(a,b){return PPC.classOf(a,b)}
function preQ(R){const pos=pick(R,POSQ),op=PPC.OPEN[pos];let c,a,b,pct,t=0;
 do{a=R()*52|0;b=R()*52|0;t++;pct=a===b?9:PPC.handPct(a,b)}while((a===b||(pct>op*.75&&pct<op*1.4))&&t<400);
 const open=pct<=op*.75,cls=clsName(a,b);
 return{k:'range',t:'open',cls,pos,op,q:'You are '+pos+' in a 6-player game. Everyone before you folded. Your hand is '+cn(a)+' '+cn(b)+' ('+cls+'). Raise or fold?',ch:['Raise','Fold'],ans:open?0:1,
  why:cls+' is in the top '+Math.round(pct*100)+'% of starting hands. A normal opening range from '+pos+' is about the top '+Math.round(op*100)+'%. '+(open?'It is inside, so raise.':'It is outside, so fold. Later positions can open more hands.')}}
function preQ3(R){const pos=pick(R,['BTN','CO','BB','SB']);let a,b,pct,t=0,ans;
 do{a=R()*52|0;b=R()*52|0;t++;pct=a===b?9:PPC.handPct(a,b)}while((a===b||(pct>.04&&pct<.07)||(pct>.14&&pct<.2)||(pct>.07&&pct<.09))&&t<500);
 ans=pct<=.04?0:pct<=.14?1:2;const cls=clsName(a,b);
 return{k:'range',t:'vs',cls,pos,q:'A player in early position raises. You are '+pos+' with '+cn(a)+' '+cn(b)+' ('+cls+'). Fold, call or re-raise?',ch:['Re-raise','Call','Fold'],ans:ans===0?0:ans===1?1:2,
  why:cls+' is in the top '+Math.round(pct*100)+'% of hands. Against an early raise (a strong range) re-raise only about the top 4%, call with solid hands up to about the top 14% (especially suited or paired), and fold the rest. '+(ans===0?'This one is a re-raise.':ans===1?'This one is a call.':'This one is a fold.')}}
function make(kind,seed){const R=PPC.rng32(seed>>>0);
 if(kind==='pot'){const t=R();return t<.4?potPrice(R):t<.75?callFold(R):bluffBE(R)}
 if(kind==='outs'){return R()<.2?ruleQ(R):outsQ(R)}
 if(kind==='range'){return R()<.7?preQ(R):preQ3(R)}
 const ks=['pot','outs','range'];return make(ks[R()*3|0],(R()*4294967296)>>>0)}
return{make,mkOuts,outsFor,potPrice,callFold,bluffBE,preQ,preQ3,outsQ,ruleQ,cn}})();
/*DRL-END*/

/* ================= helpers ================= */
const $$=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,fn)=>{const b=el('button',c,x);b.type='button';if(fn)b.onclick=fn;return b};
const J=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const W=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const tick=()=>new Promise(r=>setTimeout(r,0));
const day=()=>new Date().toISOString().slice(0,10);
const toI=c=>(c.r-2)*4+c.s;
const money=x=>(x<0?'-':'')+'$'+Math.round(Math.abs(x)).toLocaleString('en-GB');
const pc=x=>Math.round(x*100)+'%';
const SUY='♠♥♦♣';
const RKT=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const cardTxt=i=>RKT[i>>2]+SUY[i&3];
const STREET=['Pre-flop','Flop','Turn','River'];
const isHE=g=>!g.st&&!g.dr;
const coachable=g=>isHE(g)&&g.hc===2&&!g.om&&!g.pa&&!g.ir&&!g.cv;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};

/* ================= storage: capped hand history ================= */
const KEY='pp_cc_hh1',MK='pp_cc_meta1',CAP=250,CAPSTAR=30;
let HH=[];try{HH=JSON.parse(J(KEY,'[]'));if(!Array.isArray(HH))HH=[]}catch(e){HH=[]}
let META={sid:0,last:0,code:''};try{META=Object.assign(META,JSON.parse(J(MK,'{}')))}catch(e){}
let svT=0;
function persist(now){const run=()=>{svT=0;let n=0;
  while(true){try{localStorage.setItem(KEY,JSON.stringify(HH));break}catch(e){const i=HH.findIndex(h=>!h.star);if(i<0||++n>200)break;HH.splice(i,1)}}
  W(MK,JSON.stringify(META))};
 if(now){clearTimeout(svT);run()}else if(!svT)svT=setTimeout(run,400)}
function trim(){let un=HH.filter(h=>!h.star);while(un.length>CAP){const o=un.shift();HH.splice(HH.indexOf(o),1)}
 const st=HH.filter(h=>h.star);if(st.length>CAPSTAR){st[0].star=0}}
const coachOn=()=>J('pp_cc_on','1')!=='0',liveOn=()=>J('pp_cc_live','0')==='1';
function CD(){if(typeof PROG==='undefined')return {dr:{},xd:{d:'',x:0},ev:0};if(!PROG.coach||typeof PROG.coach!=='object')PROG.coach={};const c=PROG.coach;if(!c.dr||typeof c.dr!=='object')c.dr={};if(!c.xd||typeof c.xd!=='object')c.xd={d:'',x:0};if(!c.sets||typeof c.sets!=='object')c.sets={d:'',n:0};if(typeof c.rv!=='number')c.rv=0;return c}

/* ================= recorder (observes the engine; never changes it) ================= */
let REC=null,LASTH=null;
const facOf=sk=>{try{const s=STY[sk];if(!s)return 1;return Math.max(.45,Math.min(1.9,(1-s.t)/.28))}catch(e){return 1}};
function session(){const t=Date.now(),code=(MP&&MP.code||'')+'|'+((MP&&MP.game)||'holdem');
 if(!META.sid||t-META.last>25*60000||META.code!==code){META.sid=(META.sid|0)+1;META.code=code}META.last=t;return META.sid}
function recStart(){REC=null;
 if(!MP||!MP.isHost||SPEC||MP.tut||over||typeof G_!=='function')return;const g=G_();if(!isHE(g))return;
 const me=P[ME];if(!me||me.empty||!me.hand.length)return;
 const act=[];P.forEach((p,i)=>{if(!p.empty&&!p.out&&p.hand.length)act.push(i)});if(act.length<2)return;
 const ord=[];for(let k=0;k<P.length;k++){const i=(dealer+k)%P.length;if(act.indexOf(i)>=0)ord.push(i)}
 const names=PPC.posNames(ord.length),pn=P.map(()=>'');ord.forEach((s,k)=>{pn[s]=names[k]});
 REC={id:Date.now().toString(36)+'_'+G,G,t:Date.now(),s:session(),gm:MP.game||'holdem',bb:BB,sb:SB,hs:ME,d:dealer,n:act.length,act,
  nm:P.map(p=>p.empty?'':p.n),sk:P.map(p=>p.bot?(p.sk||''):''),st:P.map(p=>p.empty?0:p.chips+p.tot),bt:P.map(p=>p.tot|0),pn,
  h:me.hand.map(toI),b:[],a:[],K:MP.tour?'t':MP.camp?'c':'',pos:pn[ME]}}
function recAct(pre){if(!REC||REC.G!==G)return;const p=P[pre.i];if(!p)return;
 let code,add=Math.max(0,pre.ch-p.chips);
 if(p.fold)code='f';else if(curBet>pre.cb)code=pre.cb===0?'b':'r';else code=add===0?'k':'c';
 REC.a.push([pre.i,pre.ph,code,add,pre.pot,Math.max(0,pre.cb-pre.pb),p.all?1:0,p.bet]);REC.b=board.map(toI);
 try{liveSoon()}catch(e){}}
function recEnd(){if(!REC||REC.G!==G||!WIN)return;const me=P[ME],r=REC;REC=null;if(!me)return;
 r.b=board.map(toI);r.net=Math.round(me.chips-r.st[ME]);r.mf=r.a.some(a=>a[0]===ME&&a[2]==='f')?1:0;
 r.sd=WIN.w.some(x=>x.s!=='Everyone else folded')?1:0;
 r.sh={};P.forEach((p,i)=>{if(p.show&&!p.empty&&p.hand.length)r.sh[i]=p.hand.map(toI)});
 r.win=WIN.w.map(x=>[x.i,Math.round(x.a),x.s||'']);
 HH.push(r);trim();persist();LASTH=r;try{chipPaint()}catch(e){}}
{const _n=newHand;newHand=function(){const r=_n.apply(this,arguments);try{recStart();chipPaint()}catch(e){REC=null}return r}}
{const _a=act;act=function(i,t,to,auto){let pre=null;try{if(REC&&REC.G===G&&!over){const p=P[i];pre={i,ph:phase,pot:potOf(),cb:curBet,pb:p.bet,ch:p.chips}}}catch(e){}
 const r=_a.apply(this,arguments);try{if(pre)recAct(pre)}catch(e){}return r}}
{const _h=handDone;handDone=function(){const g0=doneG;const r=_h.apply(this,arguments);try{if(g0!==G&&REC&&REC.G===G)recEnd()}catch(e){}return r}}

/* ================= analysis ================= */
const REVC={};
const factor=h=>s=>facOf(h.sk&&h.sk[s]);
const BD=(h,ph)=>h.b.slice(0,[0,3,4,5][ph]);
/* replay the recorded actions in order, keeping a weighted range for every opponent. hooks.dec(ctx) runs before each of the hero's actions. */
async function walk(h,hooks){
 const hero=h.hs,rng=PPC.rng32(hash(h.id)),inv=h.bt.slice(),R={},fc=factor(h);
 h.act.forEach(s=>{if(s!==hero)R[s]={rg:null,alive:true}});
 let rl=0;
 for(let k=0;k<h.a.length;k++){
  const a=h.a[k],seat=a[0],ph=a[1],code=a[2],add=a[3],pot=a[4],tc=a[5],bd=BD(h,ph);
  if(seat===hero){
   if(hooks&&hooks.dec)await hooks.dec({k,a,ph,bd,pot,tc,code,add,rl,R,stack:h.st[hero]-inv[hero]});
   if(ph===0&&code==='r')rl++;
  }else{const o=R[seat];
   if(o){
    if(code==='f')o.alive=false;
    else if(ph===0){let kind;
     if(code==='r'){rl++;kind=rl===1?'open':rl===2?'3bet':rl===3?'4bet':'5bet'}
     else if(code==='c')kind=rl===0?'limp':rl===1?(h.pn[seat]==='BB'?'callbb':'callopen'):rl===2?'call3':'call4';
     else kind='bbcheck';
     o.rg=PPC.intersect(o.rg,PPC.preRange(kind,h.pn[seat],fc(seat),h.n))}
    else if(code!=='k'){
     const base=PPC.filt(o.rg||PPC.rangeAll(),PPC.deadOf(bd)),ratio=code==='c'?tc/Math.max(1,pot-tc):add/Math.max(1,pot);
     o.rg=PPC.narrow(base,bd,code==='b'?'bet':code==='r'?'raise':'call',ratio,rng);await tick()}
    if(ph===0&&code==='r'){}
   }else if(ph===0&&code==='r')rl++}
  inv[seat]+=add}
 return{R,rl,inv}}
const TIPS={
 callNoOdds:'Before you call, compare the price to your chance. If your chance to win is lower than the price, fold and keep the chips.',
 tightFold:'When your chance to win is bigger than the price of the call, folding gives chips away over time. Price = call ÷ (pot + call).',
 looseOpen:'Stick to hands inside your position\u2019s range when you raise: the later you act, the more hands are worth playing.',
 tightOpen:'That hand is normally a raise from this seat. Folding too much from late positions leaves easy chips on the table.',
 limp:'Limping lets everyone in cheaply and leaves you without the initiative. Raise or fold is the simpler plan.',
 missedValue:'When you are far ahead, bet. Worse hands that call you are where your profit comes from.',
 multiBluff:'Bluffs lose power against several players: someone usually has something. Save them for one opponent.',
 spewRaise:'A raise needs a reason: you are ahead and want a call, or you expect a fold. Here neither was likely.'};
function dMoney(d){return money(d)}
async function judge(h,ctx,seq){
 const hero=h.hs,R=ctx.R,pos=h.pn[hero],ph=ctx.ph,bd=ctx.bd,pot=ctx.pot,tc=ctx.tc,code=ctx.code,hole=h.h;
 const alive=Object.keys(R).map(Number).filter(s=>R[s].alive);
 const d={k:ctx.k,ph,s:STREET[ph],code,add:ctx.add,pot,tc,pos,bd:bd.slice(),nOpp:alive.length,stack:ctx.stack,bad:0,tag:'',alt:[],ic:'➖',head:'',text:''};
 const pct=PPC.handPct(hole[0],hole[1]);d.pct=pct;
 const act=code==='f'?'folded':code==='k'?'checked':code==='c'?'called '+money(ctx.add):code==='b'?'bet '+money(ctx.add):'raised to '+money(ctx.a[7]);
 d.line=(ph===0?'Pre-flop':STREET[ph])+': you '+act+(tc>0&&code!=='f'&&code!=='c'?' (facing '+money(tc)+')':tc>0&&code==='f'?' (facing '+money(tc)+')':'')+' · pot '+money(pot);
 if(ph===0&&ctx.rl===0){
  if(code==='k')return null;
  const op=PPC.openFor(pos,h.n),pp=Math.round(pct*100),op100=Math.round(op*100);
  d.rangeNote='Your hand is in the top '+pp+'% of starting hands. A typical '+pos+' opening range is about the top '+op100+'%.';
  if(code==='r'){if(pct<=op*1.12){d.ic='✅';d.head='Good open';d.text='A top-'+pp+'% hand is comfortably worth raising from '+pos+'.'}
   else if(pct<=op*1.4){d.ic='➖';d.head='Borderline open';d.text='Right at the edge of a normal '+pos+' range. Fine now and then, but it is the first hand to drop when the table fights back.'}
   else{d.ic='⚠️';d.bad=1;d.tag='looseOpen';d.head='Loose open';d.text='A top-'+pp+'% hand is outside a normal '+pos+' range (about the top '+op100+'%). Opens like this lose money in the long run.'}}
  else if(code==='f'){if(tc>0&&pct<=op*.72){d.ic='⚠️';d.bad=1;d.tag='tightOpen';d.head='Tight fold';d.text='A top-'+pp+'% hand is well inside a normal '+pos+' opening range (about the top '+op100+'%). It is usually a raise.'}
   else{d.ic='✅';d.head='Fine fold';d.text='Outside a normal '+pos+' range, so folding is standard.'}}
  else{ /* limp or complete */
   if(pos==='SB'){d.ic='➖';d.head='Completing from the small blind';d.text='Common in friendly games. Raising your good hands and folding the weak ones is usually stronger.'}
   else{d.ic='⚠️';d.bad=1;d.tag='limp';d.head='Limp';d.text='Entering by just calling gives the big blind a cheap look and leaves you without the initiative. Raise it or fold it.'}}
  return d}
 const opps=ph===0?alive.map(s=>R[s].rg).filter(Boolean):alive.map(s=>R[s].rg||PPC.rangeAll());
 const opps2=opps.length?opps:[PPC.rangeAll()];
 const e=PPC.equity(hole,bd,opps2,{sims:2200,seed:hash(h.id)+ctx.k*31,maxWork:260000});
 if(!e)return null;await tick();
 d.eq=e.eq;d.exact=e.exact;d.need=tc>0?PPC.potOdds(tc,pot):0;
 if(ph===0&&opps.length===1)d.rangeNote='About the top '+Math.max(1,Math.round(PPC.mass(opps[0])/1326*100))+'% of starting hands is what a player who acts like that usually holds.';
 else d.rangeNote=opps2.length>1?'Against '+opps2.length+' players, each narrowed by how they bet.':'Against the stronger part of their range: the hands that bet, raise or call like that.';
 const X=pc(d.eq),N=pc(d.need);
 if(tc>0){d.ev=PPC.evCall(d.eq,tc,pot);const diff=d.eq-d.need;
  if(code==='f'){if(diff>=.08){d.ic='❌';d.bad=diff>=.16?2:1;d.tag='tightFold';d.loss=Math.max(0,d.ev);d.head='Folded a profitable call';d.text='You folded with about '+X+' to win when the price was only '+N+'. Calling averages about '+money(d.ev)+' of profit.'}
   else if(diff>-.04){d.ic='➖';d.head='Close fold';d.text='About '+X+' to win against a price of '+N+'. Close enough that folding is fine, especially when out of position.'}
   else{d.ic='✅';d.head='Good fold';d.text='The price was '+N+' and you had about '+X+'. Folding saves chips.'}
   d.alt.push('If you had called: about '+(d.ev>=0?'+':'-')+money(Math.abs(d.ev))+' on average ('+money(tc)+' to win '+money(pot)+').')}
  else if(code==='c'){if(diff<-.05){d.ic='❌';d.bad=diff<-.14?2:1;d.tag='callNoOdds';d.loss=Math.max(0,-d.ev);d.head='Call without the odds';d.text='You called '+money(ctx.add)+' needing '+N+' and had about '+X+'. On average that call loses about '+money(-d.ev)+'.'}
   else if(diff>=.05){d.ic='✅';d.head='Good call';d.text='You needed '+N+' and had about '+X+'. A profitable call.'}
   else{d.ic='➖';d.head='Close call';d.text='You needed '+N+' and had about '+X+'. Right on the edge; either choice is fine.'}
   d.alt.push('If you had folded: you keep '+money(tc)+' and lose the chance to win '+money(pot)+'. Calling averages '+(d.ev>=0?'+':'-')+money(Math.abs(d.ev))+'.')}
  else{ /* raise */
   if(d.eq>=.5){d.ic='✅';d.head='Raise with the best hand';d.text='About '+X+' to win. Raising builds the pot when you are ahead.'}
   else if(d.eq<.3&&diff<-.08){d.ic='⚠️';d.bad=1;d.tag='spewRaise';d.head='Raise with a weak hand';d.text='Only about '+X+' to win. This raise works only if they fold, and a player who bet or raised usually has something.'}
   else{d.ic='➖';d.head='Aggressive raise';d.text='About '+X+' to win. A reasonable raise when you expect folds or have a draw.'}
   d.alt.push('If you had just called: the price was '+N+' and you had about '+X+' ('+(d.ev>=0?'+':'-')+money(Math.abs(d.ev))+' on average).')}}
 else{ /* nobody has bet yet: bet or check */
  const be=ctx.add>0?ctx.add/Math.max(1,pot+ctx.add):.33;
  if(code==='b'||code==='r'){const fe=ctx.add/Math.max(1,pot+ctx.add);d.be=fe;
   if(d.eq>=.55){d.ic='✅';d.head='Value bet';d.text='About '+X+' to win. Hands worse than yours can call, so this bet earns money.'}
   else if(d.eq<.35){if(alive.length>=3){d.ic='⚠️';d.bad=1;d.tag='multiBluff';d.head='Bluff into several players';d.text='About '+X+' to win against '+alive.length+' players. Someone usually has a hand, so this needs everyone to fold.'}
    else{d.ic='➖';d.head='Bluff';d.text='About '+X+' to win. This bet works if they fold more than '+pc(fe)+' of the time.'}}
   else{d.ic='➖';d.head='Thin bet';d.text='About '+X+' to win. A reasonable bet to take the pot or get a worse hand to call.'}
   if(alive.length===1){const rg=PPC.narrow(PPC.filt(R[alive[0]].rg||PPC.rangeAll(),PPC.deadOf(bd.concat(hole))),bd,'call',ctx.add/Math.max(1,pot),PPC.rng32(7)),ec=PPC.equity(hole,bd,[rg],{sims:1500,seed:5,maxWork:200000});
    if(ec)d.alt.push('If they call: you are about '+pc(ec.eq)+' to win against the hands that would call.');await tick()}
   d.alt.push('As a pure bluff, a '+money(ctx.add)+' bet into '+money(pot)+' needs them to fold more than '+pc(fe)+' of the time.')}
  else{
   if(d.eq>=.72&&(ph===3||alive.length<=2)){d.ic='⚠️';d.bad=1;d.tag='missedValue';d.loss=Math.max(0,(d.eq-.5)*pot*.5);d.head='Missed value';d.text='About '+X+' to win and you checked. When you are this far ahead, a bet gets paid by worse hands.'}
   else if(d.eq>=.55){d.ic='➖';d.head='Check with a good hand';d.text='About '+X+' to win. Checking can set a trap or protect against a raise, but betting usually earns more.'}
   else{d.ic='✅';d.head='Fine check';d.text='About '+X+' to win. Checking keeps the pot small and costs nothing.'}
   d.alt.push('If you had bet half the pot ('+money(pot/2)+'): it makes worse hands pay, or folds out better ones. You were about '+X+' to win.')}}
 return d}
function lossOf(d){return d.loss||0}
async function review(h,progress){
 if(!h)return null;if(REVC[h.id]&&REVC[h.id].pend)return REVC[h.id].pend;if(REVC[h.id])return REVC[h.id];
 const run=(async()=>{
  const g=GAMES[h.gm];if(g&&!coachable(g)||!h.h||h.h.length!==2){return REVC[h.id]={unsupported:true,dec:[],take:['The coach reviews Texas Hold’em style hands. Replay still works for this one.']}}
  const decs=[],hero=h.hs;let st=null;
  st=await walk(h,{dec:async ctx=>{const d=await judge(h,ctx);if(d)decs.push(d);if(progress)progress(decs.length)}});
  const out={dec:decs,take:[],luck:null};
  /* luck check: where did the chips go in, and how often does that win? */
  let ci=-1;decs.forEach((d,i)=>{if(d.code==='b'||d.code==='r'||d.code==='c'){if(ci<0||d.add>=.35*d.stack||d.ph>=decs[ci].ph)ci=i}});
  if(ci>=0&&decs[ci].eq!=null){const d=decs[ci],shown=Object.keys(h.sh||{}).map(Number).filter(s=>s!==hero&&h.a.some(a=>a[0]===s&&a[2]!=='f')&&h.sh[s]);
   let eqA=null;if(shown.length&&d.bd){const e=PPC.equity(h.h,d.bd,shown.map(s=>[[h.sh[s][0],h.sh[s][1],1]]).map(x=>x[0]),{sims:2500,seed:11,exact:shown.length===1&&d.bd.length>=3});if(e)eqA=e.eq}
   const e0=eqA!=null?eqA:d.eq,tag=eqA!=null?'against the hand they really held':'against the range they showed';
   const won=h.net>0;
   if(!won&&h.net<0&&e0>=.62)out.luck={t:'bad',txt:'Unlucky: when the chips went in on the '+d.s.toLowerCase()+' you were about '+pc(e0)+' to win '+tag+'. It lost about '+Math.max(1,Math.round((1-e0)*100))+' times in 100.'};
   else if(won&&e0<=.38)out.luck={t:'good',txt:'Lucky: when the chips went in on the '+d.s.toLowerCase()+' you were only about '+pc(e0)+' to win '+tag+'. Enjoy it, but do not copy it.'};
   else if(eqA!=null)out.luck={t:'info',txt:'When the chips went in you were about '+pc(eqA)+' to win against the hand they really held.'};
   out.commit=ci}
  const bads=decs.filter(d=>d.bad).sort((a,b)=>b.bad-a.bad||lossOf(b)-lossOf(a));
  bads.slice(0,2).forEach(d=>{out.take.push((d.s==='Pre-flop'?'Pre-flop':d.s)+': '+(TIPS[d.tag]||d.text))});
  if(!bads.length){const good=decs.filter(d=>d.ic==='✅')[0];
   if(good&&good.head==='Good fold')out.take.push('Nice discipline: '+good.text);else if(good)out.take.push(good.head+'. '+good.text);
   out.take.push(h.net<0?'No clear mistakes. The cards went the other way, and that is part of poker.':'Clean hand: your decisions held up against the odds.')}
  if(out.luck&&out.luck.t==='bad')out.take.push('Judge the decision, not the result: a good play can still lose.');
  out.mist=bads.length;out.loss=bads.reduce((s,d)=>s+lossOf(d),0);out.tags=bads.map(d=>d.tag);
  h.rv={m:out.mist,l:Math.round(out.loss),t:out.tags,g:decs.filter(d=>d.ic==='✅').length,n:decs.length};h.rvf=1;persist();
  REVC[h.id]=out;return out})();
 REVC[h.id]=Object.assign(REVC[h.id]||{},{pend:run});const r=await run;delete REVC[h.id].pend;return r}

/* ================= leak finder ================= */
function handStats(h){const A=h.a,hero=h.hs,o={n:1,vpip:0,pfr:0,o3:0,d3:0,f3o:0,f3f:0,saw:0,ag:0,cl:0,cbo:0,cb:0,fco:0,fc:0,wtsd:0,wsdo:0,wsd:0,net:(h.net||0)/(h.bb||1)};
 let rl=0,heroR=false,aggr=-1,preFold=false;
 A.forEach(a=>{if(a[1]!==0)return;const me=a[0]===hero;
  if(me){if(a[2]==='f')preFold=true;if((a[2]==='c'&&a[3]>0)||a[2]==='r'||a[2]==='b')o.vpip=1;if(a[2]==='r')o.pfr=1;
   if(rl===1&&!heroR){o.o3=1;if(a[2]==='r')o.d3=1}
   if(heroR&&rl>=2&&!o.f3o){o.f3o=1;if(a[2]==='f')o.f3f=1}
   if(a[2]==='r')heroR=true}
  if(a[2]==='r'){rl++;aggr=a[0]}});
 const bd=h.b||[];o.saw=(!preFold&&bd.length>=3)?1:0;
 if(o.saw){const fl=A.filter(a=>a[1]===1),first=fl.find(a=>a[0]===hero),firstBet=fl.find(a=>a[2]==='b'||a[2]==='r');
  if(aggr===hero&&first&&first[5]===0){o.cbo=1;if(first[2]==='b')o.cb=1}
  if(aggr>=0&&aggr!==hero&&first&&first[5]>0&&firstBet&&firstBet[0]===aggr){o.fco=1;if(first[2]==='f')o.fc=1}}
 A.forEach(a=>{if(a[0]!==hero||a[1]<1)return;if(a[2]==='b'||a[2]==='r')o.ag++;else if(a[2]==='c'&&a[3]>0)o.cl++});
 if(o.saw&&h.sd&&!h.mf){o.wtsd=1;o.wsdo=1;if(h.net>0)o.wsd=1}
 return o}
function sumStats(hs){const t={n:0,vpip:0,pfr:0,o3:0,d3:0,f3o:0,f3f:0,saw:0,ag:0,cl:0,cbo:0,cb:0,fco:0,fc:0,wtsd:0,wsdo:0,wsd:0,net:0};
 hs.forEach(h=>{const g=GAMES[h.gm];if(g&&!coachable(g))return;const o=handStats(h);for(const k in t)t[k]+=o[k]});return t}
const pctOf=(a,b)=>b?a/b*100:null;
const STATS=[
 {id:'vpip',n:'VPIP',d:'Hands you chose to play',v:t=>pctOf(t.vpip,t.n),need:t=>t.n>=20?0:20-t.n,z:[18,30],u:'%',lo:'Tight',hi:'Loose'},
 {id:'pfr',n:'PFR',d:'Hands you raised before the flop',v:t=>pctOf(t.pfr,t.n),need:t=>t.n>=20?0:20-t.n,z:[12,24],u:'%',lo:'Passive',hi:'Very aggressive'},
 {id:'b3',n:'3-bet',d:'Re-raised when someone had opened',v:t=>pctOf(t.d3,t.o3),need:t=>t.o3>=15?0:15-t.o3,z:[4,10],u:'%',lo:'Rarely',hi:'Often'},
 {id:'f3',n:'Fold to 3-bet',d:'Gave up your raise when re-raised',v:t=>pctOf(t.f3f,t.f3o),need:t=>t.f3o>=6?0:6-t.f3o,z:[40,68],u:'%',lo:'Sticky',hi:'Folds a lot'},
 {id:'af',n:'Aggression',d:'Bets and raises per call after the flop',v:t=>t.cl?t.ag/t.cl:(t.ag>=5?9:null),need:t=>(t.ag+t.cl)>=25?0:25-(t.ag+t.cl),z:[1.5,3.5],u:'',lo:'Passive',hi:'Very aggressive',dec:1},
 {id:'cb',n:'C-bet',d:'Bet the flop after raising before it',v:t=>pctOf(t.cb,t.cbo),need:t=>t.cbo>=8?0:8-t.cbo,z:[45,75],u:'%',lo:'Gives up',hi:'Always bets'},
 {id:'fcb',n:'Fold to c-bet',d:'Folded to a flop bet from the raiser',v:t=>pctOf(t.fc,t.fco),need:t=>t.fco>=8?0:8-t.fco,z:[35,62],u:'%',lo:'Sticky',hi:'Folds a lot'},
 {id:'wtsd',n:'Showdown',d:'Saw the flop and went to showdown',v:t=>pctOf(t.wtsd,t.saw),need:t=>t.saw>=20?0:20-t.saw,z:[24,34],u:'%',lo:'Folds early',hi:'Calls too long'},
 {id:'wsd',n:'Wins at showdown',d:'Won when you reached showdown',v:t=>pctOf(t.wsd,t.wsdo),need:t=>t.wsdo>=8?0:8-t.wsdo,z:[48,62],u:'%',lo:'Pays off weak',hi:'Strong'},
 {id:'bb',n:'Win rate',d:'Big blinds won per 100 hands',v:t=>t.n?t.net/t.n*100:null,need:t=>t.n>=30?0:30-t.n,z:null,u:' BB',lo:'',hi:'',dec:0}];
const LEAKS=[
 {id:'loose',t:s=>s.vpip!=null&&s.vpip>34,sev:2,ti:'You play too many hands',bd:'Playing over a third of your hands means many of them start behind. Fold the weakest ones before the flop; it is the cheapest fix there is.',dr:'range'},
 {id:'tight',t:s=>s.vpip!=null&&s.vpip<14,sev:1,ti:'You fold a lot before the flop',bd:'Very tight play is safe but predictable. From the button and cutoff, many more hands are worth a raise.',dr:'range'},
 {id:'limp',t:s=>s.vpip!=null&&s.pfr!=null&&s.vpip-s.pfr>13,sev:2,ti:'You call more than you raise',bd:'A big gap between hands played and hands raised means lots of limping and calling. Raising your good hands wins pots without a fight and gets more value.',dr:'range'},
 {id:'lowpfr',t:s=>s.pfr!=null&&s.pfr<8&&!(s.vpip!=null&&s.vpip-s.pfr>13),sev:1,ti:'You rarely raise before the flop',bd:'Raising is how you take control of a hand. Try opening with your good hands instead of just calling.',dr:'range'},
 {id:'passive',t:s=>s.af!=null&&s.af<1.1,sev:2,ti:'You are too passive after the flop',bd:'You call a lot more than you bet. Betting wins pots that calling cannot: hands that would fold, and extra money from hands that would call.',dr:'pot'},
 {id:'wild',t:s=>s.af!=null&&s.af>4.5,sev:1,ti:'You bet and raise very often',bd:'Aggression wins, but constant betting runs into strong hands. Slow down when several players are involved and your hand is weak.',dr:'pot'},
 {id:'cbl',t:s=>s.cb!=null&&s.cb<35,sev:1,ti:'You give up too often on the flop',bd:'After raising before the flop, a bet on the flop often takes the pot right there. You are leaving those pots behind.',dr:'pot'},
 {id:'cbh',t:s=>s.cb!=null&&s.cb>85,sev:1,ti:'You always bet the flop',bd:'Betting every flop is easy to spot and expensive on boards that missed you.',dr:'pot'},
 {id:'fcbh',t:s=>s.fcb!=null&&s.fcb>70,sev:2,ti:'You fold to nearly every flop bet',bd:'Opponents can bet and win without having a hand. Check the price: a small bet needs only a small chance to be worth a call.',dr:'pot'},
 {id:'fcbl',t:s=>s.fcb!=null&&s.fcb<22,sev:1,ti:'You rarely fold to a flop bet',bd:'Calling a lot after the flop is how chips leak away. Count your outs and the price before you call.',dr:'outs'},
 {id:'wtsdh',t:s=>s.wtsd!=null&&s.wtsd>38,sev:1,ti:'You go to showdown too often',bd:'Seeing every showdown costs chips. Some of those river calls are worth skipping.',dr:'pot'},
 {id:'wsdl',t:s=>s.wsd!=null&&s.wsd<42,sev:2,ti:'You lose too many showdowns',bd:'Winning fewer than about half your showdowns means you are paying to see hands that are behind. Fold more weak pairs to big bets.',dr:'pot'},
 {id:'f3h',t:s=>s.f3!=null&&s.f3>78,sev:1,ti:'You fold to nearly every 3-bet',bd:'If you always fold to a re-raise, opponents can 3-bet you with anything. Keep your best hands and a few draws to fight back.',dr:'range'},
 {id:'bbl',t:s=>s.bb!=null&&s.bb<-25,sev:1,ti:'You are losing a lot',bd:'This is a small sample and swings are normal. Look at the leaks above first.',dr:null}];
function statVals(hs){const t=sumStats(hs),s={};STATS.forEach(S=>{s[S.id]=S.need(t)===0?S.v(t):null});return{t,s}}
function leakList(s){return LEAKS.filter(L=>{try{return L.t(s)}catch(e){return false}}).sort((a,b)=>b.sev-a.sev)}
function pickSessions(n){const ids=[];HH.forEach(h=>{if(ids.indexOf(h.s)<0)ids.push(h.s)});const keep=n?ids.slice(-n):ids;return HH.filter(h=>keep.indexOf(h.s)>=0)}

/* ================= styles ================= */
{const st=el('style');st.textContent=`
.ccov{position:fixed;inset:0;z-index:9100;display:flex;align-items:flex-end;justify-content:center;background:#080610c8;-webkit-tap-highlight-color:transparent}
.ccsh{width:100%;max-width:480px;max-height:94vh;overflow-y:auto;-webkit-overflow-scrolling:touch;border-radius:22px 22px 0 0;background:linear-gradient(#2a1d44,#150e24);border-top:3px solid var(--gold);color:#fff;padding:12px 14px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;text-align:left;box-shadow:0 -14px 40px #000a;font-size:14px;line-height:1.4}
.ccsh>*{flex:0 0 auto}
.ccsh button{font-family:inherit}
.cchd{display:flex;align-items:center;gap:8px;position:sticky;top:-12px;margin:-12px -14px 0;padding:10px 14px 8px;background:#2a1d44;z-index:3}
.cchd b{flex:1;font-size:17px;min-width:0}
.cchd button{min-width:44px;min-height:44px!important;border-radius:12px;border:1px solid #ffffff33;background:#ffffff14;color:#fff;font-size:18px;padding:0 10px}
.ccsec{font-size:12px;letter-spacing:.14em;color:var(--gold);font-weight:800;margin-top:4px}
.ccb{min-height:46px!important;border-radius:12px;border:1px solid #ffffff2e;background:#ffffff14;color:#fff;font-weight:700;font-size:14px;padding:8px 12px}
.ccb.g{background:var(--gold);color:#111;border:0}.ccb:disabled{opacity:.4}
.ccb:active{transform:translateY(1px)}
.ccgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ccgrid .ccb{min-height:76px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:13px}.ccgrid .ccb span{font-size:24px;line-height:1}.ccgrid .ccb small{font-weight:500;opacity:.75;font-size:11.5px}
.cctg{display:flex;align-items:center;gap:10px;min-height:52px!important;border-radius:14px;border:1px solid #ffffff22;background:#ffffff0f;padding:6px 10px;width:100%;color:#fff;text-align:left}
.cctg div{flex:1;min-width:0}.cctg b{display:block;font-size:14px}.cctg small{display:block;opacity:.75;font-size:12px;line-height:1.3}
.cctg u{flex:0 0 46px;height:28px;border-radius:14px;background:#ffffff26;position:relative;text-decoration:none;transition:background .15s}
.cctg u:after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .15s}
.cctg.on u{background:#2f9c62}.cctg.on u:after{transform:translateX(18px)}
.cck{display:inline-block;padding:1px 5px;border-radius:5px;background:#f4efe3;color:#111;font-weight:800;font-size:14px;margin-right:3px;line-height:1.35;white-space:nowrap}.cck.r{color:#c0272d}.cck.sm{font-size:12px;padding:0 4px}.cck.x{background:#ffffff22;color:#fff}
.ccf{display:flex;gap:6px;flex-wrap:wrap}.ccf button{min-height:44px!important;border-radius:22px;border:1px solid #ffffff2e;background:#ffffff10;color:#fff;font-size:13px;font-weight:700;padding:0 14px}.ccf button.on{background:var(--gold);color:#111;border-color:var(--gold)}
.ccsh select{min-height:44px!important;font-size:16px;border-radius:12px;background:#ffffff14;color:#fff;border:1px solid #ffffff2e;padding:0 10px}.ccsh select option{color:#111}
.cchr{display:flex;align-items:stretch;gap:6px}
.cchr>button.m{flex:1;min-width:0;min-height:56px!important;border-radius:14px;border:1px solid #ffffff22;background:#ffffff0f;color:#fff;text-align:left;padding:7px 10px;display:flex;flex-direction:column;gap:2px}
.cchr>button.m .a{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.cchr>button.m small{opacity:.75;font-size:12px}
.cchr>button.s{flex:0 0 44px;min-height:44px!important;border-radius:14px;border:1px solid #ffffff22;background:#ffffff0f;color:#fff;font-size:20px;padding:0}
.ccw{color:#6fe3a0;font-weight:800}.ccl{color:#ff8c8c;font-weight:800}.ccn{opacity:.8;font-weight:800}
.cctk{border-radius:14px;border:1px solid #e3b23c88;background:linear-gradient(160deg,#e3b23c22,#e3b23c0a);padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.cctk b{color:var(--gold)}.cctk div{font-size:14px;line-height:1.4}
.ccdc{border-radius:14px;border:1px solid #ffffff22;background:#ffffff0c;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.ccdc .t{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}.ccdc .t b{font-size:13px}.ccdc .t small{opacity:.75}
.ccdc.bad{border-color:#ff8c8c88}.ccdc.good{border-color:#6fe3a066}
.ccdc details summary{min-height:44px!important;display:flex;align-items:center;cursor:pointer;color:var(--gold);font-weight:700;font-size:13px}.ccdc details div{font-size:13px;opacity:.92;padding:2px 0 6px}
.ccbar{position:relative;height:14px;border-radius:7px;background:#ffffff1c;margin:4px 0 0}.ccbar i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:linear-gradient(90deg,#2f7a4f,#58c27d)}.ccbar u{position:absolute;top:-3px;bottom:-3px;width:3px;margin-left:-1px;background:var(--gold);text-decoration:none}
.ccbl{display:flex;justify-content:space-between;font-size:12px;opacity:.85;gap:8px}
.ccld{padding:18px 6px;text-align:center;opacity:.85}
.ccsm{font-size:12px;opacity:.65;line-height:1.35}
.cctabs{display:flex;gap:6px}.cctabs button{flex:1;min-height:44px!important;border-radius:12px;border:1px solid #ffffff2e;background:#ffffff10;color:#fff;font-weight:800}.cctabs button.on{background:var(--gold);color:#111;border-color:var(--gold)}
.ccst{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:339px){.ccst{grid-template-columns:1fr}}
.ccsc{border-radius:14px;border:1px solid #ffffff22;background:#ffffff0c;padding:9px 10px;display:flex;flex-direction:column;gap:3px;min-width:0}
.ccsc b{font-size:12px;opacity:.85}.ccsc .v{font-size:24px;font-weight:900;line-height:1.1}.ccsc small{font-size:11.5px;opacity:.7;line-height:1.3}
.ccz{position:relative;height:8px;border-radius:4px;background:#ffffff1c;margin:3px 0}.ccz i{position:absolute;top:0;bottom:0;background:#2f9c6288;border-radius:4px}.ccz u{position:absolute;top:-3px;bottom:-3px;width:4px;margin-left:-2px;border-radius:2px;background:#fff;text-decoration:none}
.ccsc.ok .v{color:#6fe3a0}.ccsc.off .v{color:#ffd166}
.ccrp{display:flex;flex-direction:column;gap:8px}
.ccrb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;background:#0a2a1c;border:1px solid #2f7a4f}
.ccseat{display:flex;align-items:center;gap:8px;min-height:44px!important;padding:4px 10px;border-radius:10px;background:#ffffff0c;border:1px solid transparent;font-size:13px}.ccseat.me{border-color:#e3b23c66}.ccseat.act{border-color:#fff;background:#ffffff1c}.ccseat.fd{opacity:.45}.ccseat span.pn{flex:0 0 46px;font-weight:800;color:var(--gold);font-size:12px}.ccseat span.nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ccseat span.sk{flex:0 0 auto;opacity:.85}
.cclog{font-size:13px;display:flex;flex-direction:column;gap:2px;max-height:130px;overflow-y:auto;padding:6px 8px;border-radius:10px;background:#00000040}.cclog div.cur{color:var(--gold);font-weight:700}
.ccctl{display:flex;gap:6px}.ccctl button{flex:1}
.ccq{border-radius:16px;border:1px solid #e3b23c66;background:linear-gradient(160deg,#ffffff14,#ffffff06);padding:12px;font-size:16px;line-height:1.45}
.ccans{display:flex;flex-direction:column;gap:8px}.ccans button{min-height:50px!important;font-size:16px;border-radius:12px;border:1px solid #ffffff33;background:#ffffff14;color:#fff;font-weight:800;text-align:center}
.ccans button.ok{background:#1f7a48;border-color:#6fe3a0}.ccans button.no{background:#7a2330;border-color:#ff8c8c}.ccans button:disabled{opacity:.9}
.ccfb{border-radius:14px;padding:10px 12px;background:#00000040;border:1px solid #ffffff22;font-size:14px;line-height:1.45}.ccfb.ok{border-color:#6fe3a0aa}.ccfb.no{border-color:#ff8c8caa}
.ccgr{display:grid;grid-template-columns:repeat(13,1fr);gap:1px;width:100%;max-width:340px;margin:0 auto}.ccgr i{aspect-ratio:1;font-style:normal;font-size:8px;display:flex;align-items:center;justify-content:center;border-radius:2px;background:#ffffff14;color:#fff9}.ccgr i.in{background:#2f9c62;color:#fff}.ccgr i.me{outline:2px solid var(--gold);outline-offset:-1px;background:#e3b23c;color:#111;font-weight:800}
#ccmenu{display:flex;flex-direction:column;gap:8px;border-radius:20px;padding:12px 14px;background:linear-gradient(135deg,#1c2a45,#151027 75%);border:1px solid #6fa8ff55;box-shadow:0 12px 28px -10px #000c,inset 0 1px 0 #ffffff1f;color:#fff;text-align:left;flex:0 0 auto;margin:8px 0}
#ccmenu .nh{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.14em;color:#8fc0ff;font-weight:800;text-transform:uppercase}
#ccmenu p{margin:0;font-size:13px;opacity:.85;line-height:1.35}
#ccmenu .ccb{flex:1 1 30%;min-width:0}
#ccmenu .br{display:flex;gap:8px;flex-wrap:wrap}
#ccchip{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:50;min-height:44px!important;padding:0 16px;border-radius:22px;border:1px solid #8fc0ff99;background:#16264acc;color:#fff;font-weight:800;font-size:14px;display:none;box-shadow:0 6px 18px #000a;backdrop-filter:blur(6px)}
#ccchip.on{display:block}
#cclive{position:fixed;left:8px;right:8px;bottom:calc(132px + env(safe-area-inset-bottom,0px));z-index:49;display:none;margin:0 auto;max-width:440px;padding:6px 10px;border-radius:12px;background:#0b1a33ee;border:1px solid #8fc0ff77;color:#fff;font-size:13px;line-height:1.35;text-align:center;pointer-events:none}
#cclive.on{display:block}#cclive b{color:#ffd166}
@media(prefers-reduced-motion:reduce){.ccsh *,.ccov{transition:none!important;animation:none!important}}
`;document.head.append(st)}

/* ================= overlay with a small view stack (Back, Escape, browser Back) ================= */
let OV=null;
const cardEl=(i,cls)=>{const s=el('span','cck'+((i&3)===1||(i&3)===2?' r':'')+(cls?' '+cls:''),cardTxt(i));return s};
const cardsEl=(arr,cls)=>{const w=el('span');(arr||[]).forEach(c=>w.appendChild(cardEl(c,cls)));return w};
let selfBack=0;
function ovClose(fromPop){if(!OV)return;const o=OV;OV=null;try{o.cleanup&&o.cleanup()}catch(e){}o.o.remove();if(o.hist&&!fromPop){o.hist=false;selfBack++;try{history.back()}catch(e){selfBack--}}}
function ovOpen(title,build){const keep=!!(OV&&OV.hist);ovClose(true);const o=el('div','ccov');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Hand coach');const s=el('div','ccsh');o.appendChild(s);document.body.appendChild(o);
 OV={o,s,stack:[{title,build}],cleanup:null,hist:false};
 o.addEventListener('click',e=>{if(e.target===o)ovClose()});
 if(keep)OV.hist=true;else if(!document.body.classList.contains('ux-sheet')){try{history.pushState({cc:1},'');OV.hist=true}catch(e){}}
 ovPaint()}
function ovGo(title,build){if(!OV)return;if(OV.cleanup){try{OV.cleanup()}catch(e){}OV.cleanup=null}OV.stack.push({title,build});ovPaint()}
function ovBack(){if(!OV)return;if(OV.stack.length>1){if(OV.cleanup){try{OV.cleanup()}catch(e){}OV.cleanup=null}OV.stack.pop();ovPaint()}else ovClose()}
function ovPaint(){const o=OV;if(!o)return;if(o.cleanup){try{o.cleanup()}catch(e){}o.cleanup=null}const v=o.stack[o.stack.length-1],s=o.s;s.textContent='';
 const hd=el('div','cchd');if(o.stack.length>1){const b=btn('','‹',ovBack);b.setAttribute('aria-label','Back');hd.appendChild(b)}
 hd.appendChild(el('b','',v.title));const x=btn('','✕',()=>ovClose());x.setAttribute('aria-label','Close');hd.appendChild(x);s.appendChild(hd);
 try{v.build(s)}catch(e){s.appendChild(el('div','ccsm','Something went wrong: '+(e&&e.message||e)))}s.scrollTop=0}
addEventListener('keydown',e=>{if(e.key==='Escape'&&OV){e.preventDefault();ovBack()}});
addEventListener('popstate',()=>{if(selfBack>0){selfBack--;return}if(OV&&OV.hist){OV.hist=false;ovClose(true)}});
const sec=(s,t)=>s.appendChild(el('div','ccsec',t));
function toggleRow(s,title,sub,get,set){const b=el('button','cctg'+(get()?' on':''));b.type='button';b.setAttribute('role','switch');b.setAttribute('aria-checked',get()?'true':'false');
 const d=el('div');d.appendChild(el('b','',title));d.appendChild(el('small','',sub));b.appendChild(d);b.appendChild(el('u'));
 b.onclick=()=>{const v=!get();set(v);b.classList.toggle('on',v);b.setAttribute('aria-checked',v?'true':'false');try{chipPaint();liveSoon()}catch(e){}};s.appendChild(b);return b}
const fmtNet=h=>{const n=h.net||0,bb=h.bb||20;return(n>0?'+':n<0?'-':'')+money(Math.abs(n))+' · '+(n>0?'+':n<0?'-':'')+Math.abs(n/bb).toFixed(1)+' BB'};
const when=t=>{const d=new Date(t);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})};

/* ----- hub ----- */
function hubView(s){
 s.appendChild(el('div','ccsm','Optional extras for players who want to dig into the numbers. Nothing here changes how the game plays, and everything stays on this device.'));
 toggleRow(s,'Review button after each hand','A small button appears between hands. Off during play.',coachOn,v=>W('pp_cc_on',v?'1':'0'));
 toggleRow(s,'Live odds on my turn','Shows your chance to win and the price of a call. Off by default.',liveOn,v=>W('pp_cc_live',v?'1':'0'));
 const g=el('div','ccgrid'),last=LASTH||HH[HH.length-1];
 const mk=(ic,t,sub,fn,dis)=>{const b=el('button','ccb');b.type='button';b.innerHTML='<span>'+ic+'</span>'+t+'<small>'+sub+'</small>';b.onclick=fn;if(dis)b.disabled=true;g.appendChild(b)};
 mk('🔍','Review last hand',last?fmtNet(last).split(' · ')[0]:'No hands yet',()=>ovGo('Hand review',s2=>handView(s2,last,'review')),!last);
 mk('🗂','Hand history',HH.length+' saved',()=>ovGo('Hand history',histView),!HH.length);
 mk('🩺','Leak finder',HH.length>=10?'Your habits':'Needs ~10 hands',()=>ovGo('Leak finder',leakView));
 mk('🎯','Drills','Odds · outs · ranges',()=>ovGo('Drills',drillMenu));
 s.appendChild(g);
 const d=CD(),tot=Object.keys(d.dr).reduce((a,k)=>a+(d.dr[k].n|0),0);
 if(tot)s.appendChild(el('div','ccsm','Drills answered: '+tot+' · XP from drills today: '+(d.xd.d===day()?d.xd.x:0)+'/'+XPCAP));
 s.appendChild(el('div','ccsm','The coach estimates your chance to win against the range of hands a player might hold, built from how they bet. It cannot see cards, and it is a guide, not a verdict.'))}

/* ----- history ----- */
let HF={f:'all',p:'all',n:30};
const POSG={all:null,early:['UTG','UTG+1','UTG+2','LJ'],mid:['HJ'],late:['CO','BTN'],blinds:['SB','BB']};
function histFilter(){return HH.slice().reverse().filter(h=>{
 const f=HF.f;if(f==='won'&&!(h.net>0))return false;if(f==='lost'&&!(h.net<0))return false;if(f==='sd'&&!h.sd)return false;if(f==='big'&&Math.abs(h.net||0)<20*(h.bb||20))return false;
 if(f==='bad'&&!(h.rv&&h.rv.m>0))return false;if(f==='star'&&!h.star)return false;
 const pg=POSG[HF.p];if(pg&&pg.indexOf(h.pos)<0)return false;return true})}
function histView(s){
 const fs=el('div','ccf');[['all','All'],['won','Won'],['lost','Lost'],['sd','Showdown'],['big','Big pots'],['bad','Mistakes'],['star','⭐ Saved']].forEach(f=>{const b=btn(HF.f===f[0]?'on':'',f[1],()=>{HF.f=f[0];HF.n=30;ovPaint()});fs.appendChild(b)});s.appendChild(fs);
 const sl=el('select');sl.setAttribute('aria-label','Position filter');[['all','Any position'],['early','Early (UTG to LJ)'],['mid','Middle (HJ)'],['late','Late (CO, BTN)'],['blinds','Blinds']].forEach(o=>{const op=el('option','',o[1]);op.value=o[0];if(HF.p===o[0])op.selected=true;sl.appendChild(op)});sl.onchange=()=>{HF.p=sl.value;HF.n=30;ovPaint()};s.appendChild(sl);
 const L=histFilter();
 if(HF.f==='bad'){const un=HH.filter(h=>!h.rvf&&coachableH(h)).length;if(un){const b=btn('ccb','Analyse '+Math.min(un,40)+' unreviewed hand'+(un===1?'':'s'),()=>{ovGo('Analysing hands',analyseView)});s.appendChild(b)}}
 if(!L.length){s.appendChild(el('div','ccld',HH.length?'No hands match these filters.':'No hands saved yet. Play a hand and it will appear here.'))}
 L.slice(0,HF.n).forEach(h=>{const r=el('div','cchr'),m=el('button','m');m.type='button';
  const a=el('div','a');a.appendChild(cardsEl(h.h));const nt=el('span',h.net>0?'ccw':h.net<0?'ccl':'ccn',fmtNet(h));a.appendChild(nt);m.appendChild(a);
  const l2=el('small');l2.appendChild(h.b&&h.b.length?cardsEl(h.b,'sm'):document.createTextNode('No flop'));
  l2.appendChild(document.createTextNode(' · '+(h.pos||'')+' · '+when(h.t)+(h.sd?' · showdown':h.mf?' · folded':'')+(h.rv&&h.rv.m?' · ⚠️ '+h.rv.m:'')));m.appendChild(l2);
  m.onclick=()=>ovGo('Hand',s2=>handView(s2,h,'review'));
  const st=el('button','s',h.star?'⭐':'☆');st.type='button';st.setAttribute('aria-label',h.star?'Remove from saved':'Save this hand');st.onclick=()=>{h.star=h.star?0:1;if(h.star)trim();persist();st.textContent=h.star?'⭐':'☆';st.setAttribute('aria-label',h.star?'Remove from saved':'Save this hand')};
  r.append(m,st);s.appendChild(r)});
 if(L.length>HF.n)s.appendChild(btn('ccb','Show more ('+(L.length-HF.n)+')',()=>{HF.n+=30;ovPaint()}));
 s.appendChild(el('div','ccsm','The last '+CAP+' hands are kept on this device (plus up to '+CAPSTAR+' saved ones). Hands from Hold’em style games are reviewed; every board game can be replayed.'))}
const coachableH=h=>{const g=GAMES[h.gm];return g&&coachable(g)&&h.h&&h.h.length===2};

/* ----- hand view: review and replay ----- */
function handView(s,h,tab){
 if(!h){s.appendChild(el('div','ccld','No hand to show.'));return}
 const top=el('div','ccrb');top.appendChild(cardsEl(h.h));top.appendChild(document.createTextNode(' '));if(h.b&&h.b.length)top.appendChild(cardsEl(h.b,'x'));else top.appendChild(el('span','ccsm','no flop'));
 top.appendChild(el('span',h.net>0?'ccw':h.net<0?'ccl':'ccn',fmtNet(h)));top.appendChild(el('span','ccsm',(h.pos||'')+' · '+when(h.t)));s.appendChild(top);
 const tb=el('div','cctabs'),body=el('div');const tk={};
 const go=t=>{[...tb.children].forEach(b=>b.classList.toggle('on',b.dataset.t===t));if(OV.cleanup){try{OV.cleanup()}catch(e){}OV.cleanup=null}const my=tk.v=(tk.v||0)+1;body.textContent='';
  if(t==='review')reviewBody(h,body,()=>tk.v===my);else replayBody(h,body)};
 [['review','🔍 Review'],['replay','▶ Replay']].forEach(x=>{const b=btn(x[0]===tab?'on':'',x[1],()=>go(x[0]));b.dataset.t=x[0];tb.appendChild(b)});
 s.appendChild(tb);s.appendChild(body);go(tab);
 const act=el('div','ccgrid');const st=btn('ccb',h.star?'⭐ Saved':'☆ Save this hand',()=>{h.star=h.star?0:1;if(h.star)trim();persist();st.textContent=h.star?'⭐ Saved':'☆ Save this hand'});
 const del=btn('ccb','Remove from history',()=>{const i=HH.indexOf(h);if(i>=0)HH.splice(i,1);persist(true);ovBack();ovPaint()});act.append(st,del);s.appendChild(act)}
async function reviewBody(h,body,alive){
 const ld=el('div','ccld','Crunching the odds…');body.appendChild(ld);
 let r;try{r=await review(h,n=>{ld.textContent='Crunching the odds… decision '+n})}catch(e){r={dec:[],take:['Could not review this hand: '+(e&&e.message||e)]}}
 if(!alive())return;body.textContent='';
 if(r.take&&r.take.length){const t=el('div','cctk');t.appendChild(el('b','','Takeaways'));r.take.forEach(x=>t.appendChild(el('div','','• '+x)));body.appendChild(t)}
 if(r.luck){const l=el('div','ccdc '+(r.luck.t==='bad'?'':''));l.appendChild(el('div','',(r.luck.t==='bad'?'🍀 ':r.luck.t==='good'?'🎲 ':'🎯 ')+r.luck.txt));body.appendChild(l)}
 if(r.unsupported){return}
 if(!r.dec.length)body.appendChild(el('div','ccld','No decisions to grade in this hand.'));
 r.dec.forEach(d=>{const c=el('div','ccdc'+(d.bad?' bad':d.ic==='✅'?' good':''));const t=el('div','t');t.appendChild(el('b','',d.ic+' '+d.head));t.appendChild(el('small','',d.s+(d.pos?' · '+d.pos:'')));c.appendChild(t);
  c.appendChild(el('div','ccsm',d.line));
  if(d.bd&&d.bd.length){const w=el('div');w.appendChild(el('span','ccsm','Board '));w.appendChild(cardsEl(d.bd,'sm'));c.appendChild(w)}
  if(d.eq!=null){const bar=el('div','ccbar');const i=el('i');i.style.width=Math.round(d.eq*100)+'%';bar.appendChild(i);if(d.need>0){const u=el('u');u.style.left=Math.round(d.need*100)+'%';bar.appendChild(u)}c.appendChild(bar);
   const lb=el('div','ccbl');lb.appendChild(el('span','','Your chance ~'+pc(d.eq)));lb.appendChild(el('span','',d.need>0?'Price '+pc(d.need):'No bet to call'));c.appendChild(lb)}
  c.appendChild(el('div','',d.text));if(d.rangeNote)c.appendChild(el('div','ccsm',d.rangeNote));
  if(d.alt&&d.alt.length){const dt=el('details');dt.appendChild(el('summary','','What if…'));d.alt.forEach(a=>dt.appendChild(el('div','',a)));c.appendChild(dt)}
  body.appendChild(c)});
 body.appendChild(el('div','ccsm','Estimates against the hands a typical player could hold given how they bet. It does not know what your opponents were really thinking.'))}

/* ----- replay ----- */
function replaySteps(h){const inv=h.bt.slice(),fold=new Set(),all=new Set(),steps=[];let last=-1;
 const snap=(lab,bdN,actor,cur)=>steps.push({lab,bdN,actor,pot:inv.reduce((a,b)=>a+b,0),stk:h.st.map((x,i)=>x-inv[i]),fold:new Set(fold),all:new Set(all),cur});
 snap('Cards are dealt, blinds are in.',0,-1,'');
 h.a.forEach(a=>{const[seat,ph,code,add,pot,tc,al]=a;inv[seat]+=add;if(code==='f')fold.add(seat);if(al)all.add(seat);
  const nm=h.nm[seat]||'Seat '+(seat+1),who=seat===h.hs?'You':nm,pos=h.pn[seat]||'';
  const txt=code==='f'?'folds':code==='k'?'checks':code==='c'?'calls '+money(add):code==='b'?'bets '+money(add):'raises to '+money(a[7]);
  const bdN=[0,3,4,5][ph];
  if(ph!==last){last=ph;if(ph>0)steps.push(Object.assign({},steps[steps.length-1],{lab:'— '+STREET[ph]+' —',bdN,actor:-1,street:true}))}
  snap(who+' ('+pos+') '+txt+(al&&code!=='f'?' (all-in)':''),bdN,seat,'')});
 snap('Result',(h.b||[]).length,-1,'end');return steps}
function replayBody(h,body){
 const steps=replaySteps(h),seatList=h.act.slice();h.a.forEach(a=>{if(seatList.indexOf(a[0])<0)seatList.push(a[0])});seatList.sort((x,y)=>x-y);let i=0,timer=0;
 const box=el('div','ccrp'),bw=el('div','ccrb'),seats=el('div'),log=el('div','cclog'),ctl=el('div','ccctl'),jump=el('div','ccf');
 seats.style.cssText='display:flex;flex-direction:column;gap:4px';
 const paint=()=>{const st=steps[i];bw.textContent='';bw.appendChild(el('span','ccsm','Board'));
  const bd=(h.b||[]).slice(0,st.bdN);if(bd.length)bw.appendChild(cardsEl(bd));else bw.appendChild(el('span','ccsm','—'));bw.appendChild(el('b','','Pot '+money(st.pot)));
  seats.textContent='';seatList.forEach(sI=>{const r=el('div','ccseat'+(sI===h.hs?' me':'')+(st.actor===sI?' act':'')+(st.fold.has(sI)?' fd':''));r.appendChild(el('span','pn',h.pn[sI]||''));r.appendChild(el('span','nm',(sI===h.hs?'You':(h.nm[sI]||'Seat'))));
   const c=el('span','sk');if(sI===h.hs)c.appendChild(cardsEl(h.h,'sm'));else if(st.cur==='end'&&h.sh&&h.sh[sI]&&!st.fold.has(sI))c.appendChild(cardsEl(h.sh[sI],'sm'));else if(st.fold.has(sI))c.textContent='folded';else c.textContent='? ?';r.appendChild(c);r.appendChild(el('span','sk',money(st.stk[sI])+(st.all.has(sI)?' · all-in':'')));seats.appendChild(r)});
  log.textContent='';const from=Math.max(0,i-5);for(let k=from;k<=i;k++){const d=el('div',k===i?'cur':'',steps[k].lab);log.appendChild(d)}
  if(st.cur==='end'){const w=(h.win||[]).map(x=>(x[0]===h.hs?'You':(h.nm[x[0]]||'Seat'))+' won '+money(x[1])+(x[2]&&x[2]!=='Everyone else folded'?' with '+x[2]:' (everyone else folded)')).join(' · ');log.appendChild(el('div','cur',w||'Hand over'))}
  log.scrollTop=log.scrollHeight;prev.disabled=i===0;next.disabled=i===steps.length-1;play.textContent=timer?'⏸ Pause':'▶ Play'};
 const stop=()=>{if(timer){clearInterval(timer);timer=0}};
 const prev=btn('ccb','⏮ Back',()=>{stop();i=Math.max(0,i-1);paint()}),next=btn('ccb g','Next ⏭',()=>{stop();i=Math.min(steps.length-1,i+1);paint()}),play=btn('ccb','▶ Play',()=>{if(timer){stop();paint();return}if(i>=steps.length-1)i=0;timer=setInterval(()=>{if(i>=steps.length-1){stop();paint();return}i++;paint()},950);paint()});
 ctl.append(prev,play,next);
 [['Start',0],['Flop',1],['Turn',2],['River',3]].forEach(x=>{const k=steps.findIndex(s=>s.street&&s.lab.indexOf(x[0])>=0);if(x[1]===0||k>=0)jump.appendChild(btn('',x[0],()=>{stop();i=x[1]===0?0:k;paint()}))});
 box.append(bw,seats,log,ctl,jump);body.appendChild(box);OV.cleanup=stop;paint()}

/* ----- leak finder ----- */
let LK={n:5};
function leakView(s){
 const fs=el('div','ccf');[[3,'Last 3'],[5,'Last 5'],[10,'Last 10'],[0,'All']].forEach(f=>{fs.appendChild(btn(LK.n===f[0]?'on':'',f[1]+' sessions',()=>{LK.n=f[0];ovPaint()}))});s.appendChild(fs);
 const hs=pickSessions(LK.n),V=statVals(hs),ses=new Set(hs.map(h=>h.s)).size;
 s.appendChild(el('div','ccsm',V.t.n+' Hold’em hands over '+ses+' session'+(ses===1?'':'s')+'. A session is one sit at a table. Healthy ranges are for a 6-player game.'));
 if(V.t.n<10){s.appendChild(el('div','ccld','Play about 10 hands and the coach will start showing your habits here.'));return}
 const L=leakList(V.s);sec(s,'WHAT TO WORK ON');
 if(!L.length)s.appendChild(el('div','cctk',null)).appendChild(el('div','','No clear leaks in this stretch. Keep playing and check back with more hands.'));
 L.slice(0,3).forEach(l=>{const c=el('div','ccdc'+(l.sev>1?' bad':''));c.appendChild(el('b','',(l.sev>1?'⚠️ ':'➖ ')+l.ti));c.appendChild(el('div','',l.bd));if(l.dr)c.appendChild(btn('ccb','🎯 Drill this',()=>ovGo('Drills',s2=>drillRun(s2,l.dr))));s.appendChild(c)});
 sec(s,'YOUR NUMBERS');const g=el('div','ccst');
 STATS.forEach(S=>{const c=el('div','ccsc'),v=V.s[S.id],need=S.need(V.t);let cls='';
  c.appendChild(el('b','',S.n));
  if(v==null){c.appendChild(el('div','v','—'));c.appendChild(el('small','',need?'Needs about '+need+' more '+(S.id==='b3'||S.id==='f3'?'chances':S.id==='cb'||S.id==='fcb'?'flops':'hands')+'.':S.d))}
  else{const txt=S.dec!=null?v.toFixed(S.dec):String(Math.round(v));c.appendChild(el('div','v',txt+S.u));
   if(S.z){const lo=S.z[0],hi=S.z[1],mx=S.id==='af'?6:100,z=el('div','ccz'),i=el('i');i.style.left=(lo/mx*100)+'%';i.style.width=((hi-lo)/mx*100)+'%';z.appendChild(i);const u=el('u');u.style.left=Math.max(1,Math.min(99,v/mx*100))+'%';z.appendChild(u);c.appendChild(z);
    const st=v<lo?S.lo:v>hi?S.hi:'Healthy';cls=v<lo||v>hi?'off':'ok';c.appendChild(el('small','',(st+' · '+S.d)))}
   else{c.appendChild(el('small','',S.d));cls=v>=0?'ok':'off'}}
  c.className+=' '+cls;g.appendChild(c)});s.appendChild(g);
 sec(s,'COSTLY HABITS (FROM REVIEWS)');
 const rv=hs.filter(h=>h.rvf),un=hs.filter(h=>!h.rvf&&coachableH(h));
 if(rv.length){const tg={};rv.forEach(h=>(h.rv.t||[]).forEach(t=>{tg[t]=(tg[t]||0)+1}));const NM={callNoOdds:'Calls without the odds',tightFold:'Folds with a profitable call',looseOpen:'Loose opens',tightOpen:'Tight folds before the flop',limp:'Limps',missedValue:'Missed value bets',multiBluff:'Bluffs into several players',spewRaise:'Raises with weak hands'};
  const ks=Object.keys(tg).sort((a,b)=>tg[b]-tg[a]);
  if(ks.length)ks.slice(0,4).forEach(k=>s.appendChild(el('div','ccdc',(NM[k]||k)+': '+tg[k]+' hand'+(tg[k]===1?'':'s')+' of '+rv.length+' reviewed')));
  else s.appendChild(el('div','ccsm','No mistakes flagged in the '+rv.length+' hands reviewed so far.'))}
 if(un.length)s.appendChild(btn('ccb',(rv.length?'Review ':'Analyse ')+Math.min(un.length,40)+' more hand'+(un.length===1?'':'s')+' for habits',()=>{AN.list=un.slice(-40);ovGo('Analysing hands',analyseView)}));
 else if(!rv.length)s.appendChild(el('div','ccsm','Nothing to analyse yet.'))}
const AN={list:null,run:0};
function analyseView(s){
 const list=(AN.list||HH.filter(h=>!h.rvf&&coachableH(h)).slice(-40)).filter(h=>!h.rvf);const my=++AN.run;
 const t=el('div','ccld','Starting…'),bar=el('div','ccbar'),i=el('i');bar.appendChild(i);s.appendChild(t);s.appendChild(bar);
 s.appendChild(el('div','ccsm','The coach reviews each hand in the background. You can leave this screen; it stops when you do.'));
 let n=0;OV.cleanup=()=>{AN.run++};
 (async()=>{for(const h of list){if(AN.run!==my)return;t.textContent='Reviewing hand '+(n+1)+' of '+list.length+'…';i.style.width=Math.round(n/list.length*100)+'%';try{await review(h)}catch(e){}n++;await tick()}
  if(AN.run!==my)return;AN.list=null;persist(true);OV.cleanup=null;ovBack();ovPaint()})()}

/* ----- drills ----- */
const XPCAP=60,SETN=5;
const DRM=[['pot','💰','Pot odds','Price of a call, bluff break-even'],['outs','🃏','Outs','Count your outs, rule of 4 and 2'],['range','📊','Preflop ranges','Raise, call or fold by position'],['mix','🎲','Mixed set','A bit of everything']];
function drillMenu(s){
 s.appendChild(el('div','ccsm','Five quick questions per set. +2 XP for each right answer and +8 for a set of 4 or more, up to '+XPCAP+' XP a day. XP only, never chips.'));
 const d=CD(),today=d.xd.d===day()?d.xd.x:0;
 DRM.forEach(m=>{const st=d.dr[m[0]]||{n:0,c:0};const r=el('div','cchr'),b=el('button','m');b.type='button';const a=el('div','a');a.appendChild(el('b','',m[1]+' '+m[2]));a.appendChild(el('span','ccsm',st.n?Math.round(st.c/st.n*100)+'% of '+st.n:'New'));b.appendChild(a);b.appendChild(el('small','',m[3]));b.onclick=()=>ovGo('Drill: '+m[2],s2=>drillRun(s2,m[0]));r.appendChild(b);s.appendChild(r)});
 s.appendChild(el('div','ccsm','XP from drills today: '+today+' / '+XPCAP));
 s.appendChild(btn('ccb','📊 See the opening ranges by position',()=>ovGo('Opening ranges',chartView)))}
function rangeGrid(op,cls){const g=el('div','ccgr'),set=new Set();PPC.rangeTop(op).forEach(c=>{if(c[2]>=.5)set.add(PPC.classOf(c[0],c[1]))});
 for(let r=12;r>=0;r--)for(let c=12;c>=0;c--){const hi=Math.max(r,c),lo=Math.min(r,c),name='23456789TJQKA'[hi]+'23456789TJQKA'[lo]+(hi===lo?'':r>c?'s':'o'),i=el('i',(set.has(name)?'in':'')+(name===cls?' me':''),'23456789TJQKA'[hi]+'23456789TJQKA'[lo]);i.setAttribute('aria-hidden','true');g.appendChild(i)}
 return g}
function chartView(s){s.appendChild(el('div','ccsm','Hands to raise when everyone before you folded, in a 6-player game. Green = raise. Above the diagonal = suited, below = offsuit. These are guides, not laws.'));
 ['UTG','HJ','CO','BTN','SB'].forEach(p=>{s.appendChild(el('div','ccsec',p+' · about '+Math.round(PPC.OPEN[p]*100)+'% of hands'));s.appendChild(rangeGrid(PPC.OPEN[p],''))})}
function addDrillXp(n){const d=CD();if(d.xd.d!==day())d.xd={d:day(),x:0};const g=Math.max(0,Math.min(n,XPCAP-d.xd.x));if(g>0){d.xd.x+=g;try{addXp(g)}catch(e){}try{saveProg(false)}catch(e){}}return g}
function drillRun(s,kind){
 const d=CD();let q=0,right=0,gained=0,cur=null;const mine=kind;
 const seed0=(Date.now()&0x7fffffff)^(Math.random()*1e9|0);
 const paintQ=()=>{s.textContent='';const hd=el('div','cchd');const b=btn('','‹',()=>ovBack());b.setAttribute('aria-label','Back');hd.appendChild(b);hd.appendChild(el('b','','Question '+(q+1)+' of '+SETN));const x=btn('','✕',()=>ovClose());x.setAttribute('aria-label','Close');hd.appendChild(x);s.appendChild(hd);
  cur=DRL.make(kind==='mix'?'mix':kind,seed0+q*7919);
  const qq=el('div','ccq',cur.q);s.appendChild(qq);
  if(cur.k==='range'&&cur.t==='open'){}
  const as=el('div','ccans'),fb=el('div');
  cur.ch.forEach((c,i)=>{const b=btn('',c,()=>{[...as.children].forEach((bb,j)=>{bb.disabled=true;if(j===cur.ans)bb.classList.add('ok');else if(j===i)bb.classList.add('no')});
   const ok=i===cur.ans;const st=d.dr[cur.k]||(d.dr[cur.k]={n:0,c:0});st.n++;if(ok){st.c++;right++}
   const g=ok?addDrillXp(2):0;gained+=g;
   fb.className='ccfb '+(ok?'ok':'no');fb.textContent='';fb.appendChild(el('b','',ok?'✅ Right'+(g?' · +'+g+' XP':''):'❌ Not quite'));fb.appendChild(el('div','',cur.why));
   if(cur.k==='range'&&cur.t==='open')fb.appendChild(rangeGrid(cur.op,cur.cls));
   s.appendChild(fb);
   const last=q>=SETN-1;s.appendChild(btn('ccb g',last?'See results':'Next question',()=>{if(last)done();else{q++;paintQ()}}));
   try{saveProg(false)}catch(e){}
   fb.scrollIntoView&&fb.scrollIntoView({block:'nearest'})});as.appendChild(b)});
  s.appendChild(as);s.appendChild(fb)};
 const done=()=>{s.textContent='';const hd=el('div','cchd');const b=btn('','‹',()=>ovBack());b.setAttribute('aria-label','Back');hd.appendChild(b);hd.appendChild(el('b','','Set complete'));const x=btn('','✕',()=>ovClose());x.setAttribute('aria-label','Close');hd.appendChild(x);s.appendChild(hd);
  let bonus=0;if(right>=4){if(d.sets.d!==day())d.sets={d:day(),n:0};if(d.sets.n<3){d.sets.n++;bonus=addDrillXp(8)}}
  s.appendChild(el('div','ccq','You got '+right+' of '+SETN+' right.'+(bonus?' Set bonus +'+bonus+' XP.':right>=4?' Nice. The set bonus is used up for today.':' Review the explanations and go again.')));
  s.appendChild(el('div','ccsm','XP from drills today: '+(d.xd.d===day()?d.xd.x:0)+' / '+XPCAP+(gained+bonus?' · this set +'+(gained+bonus):'')));
  s.appendChild(btn('ccb g','Another set',()=>{q=0;right=0;gained=0;paintQ()}));s.appendChild(btn('ccb','Back to drills',()=>ovBack()));try{saveProg(false)}catch(e){}};
 paintQ()}

/* ================= live odds (off unless the player turns it on) ================= */
let liveT=0,liveKey='';
function liveEl(){let e=$$('cclive');if(!e){e=el('div');e.id='cclive';e.setAttribute('role','status');e.setAttribute('aria-live','polite');document.body.appendChild(e)}return e}
function livePos(){const e=$$('cclive'),c=$$('ctl');if(!e)return;try{const r=c&&c.getBoundingClientRect();if(r&&r.height>0&&getComputedStyle(c).display!=='none')e.style.bottom=Math.round(innerHeight-r.top+6)+'px'}catch(x){}}
function liveHide(){const e=$$('cclive');if(e)e.classList.remove('on');liveKey=''}
function liveSoon(){clearTimeout(liveT);liveT=setTimeout(liveTick,260)}
async function liveTick(){
 try{const me=P[ME];
  const on=liveOn()&&REC&&REC.G===G&&MP&&!SPEC&&!over&&cur===ME&&me&&!me.fold&&me.hand.length===2&&!MP.tut;
  if(!on){liveHide();return}
  const key=G+':'+REC.a.length+':'+phase;if(key===liveKey)return;liveKey=key;
  const h=REC,e=liveEl();e.textContent='Working out your odds…';livePos();e.classList.add('on');
  const st=await walk(h,null);if(REC!==h||liveKey!==key||over||cur!==ME)return;
  const bd=board.map(toI),hole=me.hand.map(toI),pot=potOf(),tc=Math.max(0,curBet-me.bet),ph=phase,pos=h.pn[ME];
  const alive=Object.keys(st.R).map(Number).filter(s=>st.R[s].alive);
  let html;
  if(ph===0&&st.rl===0){const pct=PPC.handPct(hole[0],hole[1]),op=PPC.openFor(pos,h.n);
   html='Top <b>'+Math.max(1,Math.round(pct*100))+'%</b> hand · a normal '+pos+' open is the top '+Math.round(op*100)+'% → <b>'+(tc===0?'free look':pct<=op?'raise':'fold')+'</b>'}
  else{const opps=ph===0?alive.map(s=>st.R[s].rg).filter(Boolean):alive.map(s=>st.R[s].rg||PPC.rangeAll());
   const r=PPC.equity(hole,bd,opps.length?opps:[PPC.rangeAll()],{sims:1400,seed:G,maxWork:150000});if(!r){liveHide();return}
   const need=tc>0?PPC.potOdds(Math.min(tc,me.chips),pot):0;
   html='Chance ~<b>'+pc(r.eq)+'</b> '+(tc>0?'· price <b>'+pc(need)+'</b> → <b>'+(r.eq>need+.05?'call is +EV':r.eq<need-.05?'fold is better':'close')+'</b>':'· nobody has bet → <b>'+(r.eq>=.6?'bet for value':'check is fine')+'</b>')}
  if(REC!==h||liveKey!==key||over||cur!==ME)return;e.innerHTML=html+'<div class="ccsm">estimate vs likely hands</div>';livePos();e.classList.add('on')}catch(err){liveHide()}}
setInterval(()=>{try{liveTick()}catch(e){}},800);

/* ================= review chip between hands ================= */
function chipEl(){let c=$$('ccchip');if(!c){c=btn('','🎓 Review this hand',()=>{if(LASTH)ovOpen('Hand review',s=>handView(s,LASTH,'review'))});c.id='ccchip';document.body.appendChild(c)}return c}
function worthChip(h){if(!h)return false;const mine=h.a.filter(a=>a[0]===h.hs);if(!mine.length)return false;if(mine.length===1&&mine[0][2]==='f'&&mine[0][1]===0)return false;return true}
function chipPaint(){const c=chipEl();let show=false;try{const menuUp=$$('menu')&&getComputedStyle($$('menu')).display!=='none';
  show=coachOn()&&!OV&&!menuUp&&!!MP&&!SPEC&&over&&!!LASTH&&LASTH.G===G&&worthChip(LASTH)}catch(e){}
 c.classList.toggle('on',show)}
setInterval(()=>{try{chipPaint()}catch(e){}},500);

/* ================= entry points: menu card, settings rows, history panel button ================= */
function openHub(){ovOpen('🎓 Hand coach',hubView)}
function openDrills(){ovOpen('Drills',drillMenu)}
function menuCard(){let m=$$('ccmenu');const anchor=$$('pfstory')||$$('pfnext')||$$('progcard');if(!anchor)return false;
 if(!m){m=el('div');m.id='ccmenu';
  const h=el('div','nh');h.appendChild(el('span','','🎓 Hand coach'));m.appendChild(h);m.appendChild(el('p','')).id='ccmt';
  const br=el('div','br');br.appendChild(btn('ccb','🗂 History',()=>ovOpen('Hand history',histView)));br.appendChild(btn('ccb','🩺 Leaks',()=>ovOpen('Leak finder',leakView)));br.appendChild(btn('ccb','🎯 Drills',openDrills));m.appendChild(br);}
 if(m.previousElementSibling!==anchor)anchor.after(m);
 const t=$$('ccmt');if(t){const n=HH.length;let txt='Review hands, spot leaks and sharpen your odds. All on this device.';
  if(n>=10){const V=statVals(pickSessions(5));if(V.s.vpip!=null)txt='Last sessions: '+n+' hands saved · VPIP '+Math.round(V.s.vpip)+'% · PFR '+Math.round(V.s.pfr||0)+'%'}else if(n)txt=n+' hand'+(n===1?'':'s')+' saved. Play about 10 and your habits show up in the leak finder.';
  if(t.textContent!==txt)t.textContent=txt}
 return true}
function mkSettings(){if($$('ccset'))return true;const a=$$('pfam')||$$('tipt');const r0=a&&a.closest('.srow');if(!r0)return false;
 const row=(label,id,fn)=>{const r=el('div','srow');r.id=id==='ccset'?'ccrow0':'ccrow1';r.appendChild(el('span','',label));const b=el('button','tg');b.id=id;b.type='button';b.onclick=fn;r.appendChild(b);return r};
 const h=el('div','sh','HAND COACH');
 const a1=row('Hand coach, history and drills','ccset',()=>{try{$$('tclose').click()}catch(e){}openHub()}),a2=row('Live odds on my turn','cclvs',()=>{W('pp_cc_live',liveOn()?'0':'1');setPaint();liveSoon()});
 const a3=row('Review button after hands','ccons',()=>{W('pp_cc_on',coachOn()?'0':'1');setPaint();chipPaint()});
 r0.after(h);h.after(a1);a1.after(a2);a2.after(a3);setPaint();return true}
function setPaint(){const a=$$('ccset');if(a){a.textContent='Open';a.classList.remove('on')}const b=$$('cclvs');if(b){b.textContent=liveOn()?'On':'Off';b.classList.toggle('on',liveOn())}const c=$$('ccons');if(c){c.textContent=coachOn()?'On':'Off';c.classList.toggle('on',coachOn())}}
{let n=0;const iv=setInterval(()=>{try{const a=menuCard(),b=mkSettings();if((a&&b)||++n>80)clearInterval(iv)}catch(e){if(++n>80)clearInterval(iv)}},400)}
setInterval(()=>{try{menuCard();setPaint()}catch(e){}},3000);
try{drawHist;{const _d=drawHist;drawHist=function(){const r=_d.apply(this,arguments);try{const l=$$('hlist');if(l&&!l.querySelector('.ccopen')){const b=btn('rvbtn ccopen','🎓 Hand coach · saved history · replay',()=>{$$('hpanel').style.display='none';openHub()});l.prepend(b)}}catch(e){}return r}}}catch(e){}
try{if(window.PS&&PS.goalSources)PS.goalSources.push(()=>{try{const d=CD();if((PROG.hands|0)<30)return null;if(d.xd.d===day()&&d.xd.x>0)return null;return{ic:'🎯',t:'Quick drill: pot odds and outs',s:'Hand coach · five questions · +XP',fn:openDrills}}catch(e){return null}})}catch(e){}

window.CC={PPC,DRL,open:openHub,openDrills,openLast:()=>{if(LASTH||HH.length)ovOpen('Hand review',s=>handView(s,LASTH||HH[HH.length-1],'review'))},history:()=>HH,rec:()=>REC,last:()=>LASTH,review,walk,judge,handStats,sumStats,statVals,leakList,pickSessions,replaySteps,
 clear:()=>{HH.length=0;persist(true)},close:()=>ovClose(),live:{tick:liveTick,on:liveOn},mkOuts:DRL.mkOuts,cap:CAP,key:KEY};
})();
