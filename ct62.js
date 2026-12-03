/* ---------- v72: Pip and Pop guide every experience. One-time cameos for the 3D towns, chips, jetpack, secrets, map, golf and The Climb ---------- */
{const FACTS=/*FACTS*/{};
 Object.assign(PPG_SCREEN,{
 s_town:[['p','Welcome to Poker Town! Tap the ground to walk, or grab a bike!'],['o','Collect the poker chips for XP. Tap a glowing building to go inside. The little map is tappable.']],
 s_sov:[['p','Sovereign City! Everything here is gold!'],['o','Notice the towers are taller than the wages. Tap a glowing door to go in.']],
 s_bay:[['p','Neon Bay! Look at that lighthouse!'],['o','The rain is free. The umbrellas are not.']],
 s_shack:[['p','Is it me, or are those eyes glowing?'],['o','Fireflies. And the other thing. Stay on the path and chase the chips.']],
 s_port:[['p','Port Meridian! A real workers’ quay!'],['o','Read the mural: one table, same chips for all. Then notice it is the only place that actually works that way.']],
 s_fair:[['p','Carnival Row! A Ferris wheel!'],['o','Every ride costs more than the last one. The wheel goes round, you do not go up.']],
 chips:[['p','Walk over the gold chips to collect them. Finish the lap for XP!'],['o','XP only, never your bankroll. The first lap of the day pays +'+FACTS.firstLapXp+' XP, a fast lap +'+FACTS.fastBonusXp+', a floating chip +'+FACTS.airChipXp+'.']],
 jet:[['p',''+FACTS.jetLaps+' laps done: you earned the jetpack!'],['o','Tap it, fly anywhere. Finally, a way up that is not a ladder.']],
 secret:[['p','You found a secret! There are '+FACTS.secretsPerTown+' hidden in every town!'],['o','The map shows a glint when one is close. Find all '+FACTS.secretsPerTown+' for +'+FACTS.secretAllXp+' bonus XP.']],
 map:[['p','Tap any place on the map to travel there!'],['o','Chips, bikes and nearby secrets show up too. It is the one map that tells the truth.']],
 golf:[['p','Mini golf! Drag back like a slingshot and let go!'],['o',''+FACTS.golfHoles+' holes, par '+FACTS.golfPar+'. Sand slows you, water costs a stroke. Beat par for XP.']],
 shuffle:[['p','Shuffleboard! Slide your red pucks to the far end!'],['o','Closer to the edge scores more, hanging over scores 4, and you can knock theirs off. Only the leader scores.']],
 climb:[['p','The Climb! Rise from the Parking Lot to the penthouse!'],['o','Rank comes from XP. Anyone can make it to the top. One at a time. That is how a top works.']]
});
 const GR={ace:[['p','A HOLE IN ONE?! Did you see that?!'],['o','I saw it. I also saw you not buy a round for the table.']],eagle:[['p','An eagle! Two under par!'],['o','Beginner’s luck has a very long career.']],birdie:[['p','Birdie! Under par!'],['o','Under par. In this economy, that is basically a bonus.']],par:[['p','Par! Steady as she goes!']],bogey:[['p','Bogey! Still good!'],['o','Participation trophy incoming.']],double:[['o','That was… a lot of strokes.'],['p','Every stroke is practice!']],splash:[['p','Splash! Oh no, my shoes!'],['o','The water hazard is not a suggestion.']]};
 const SR={win:[['p','You scored a frame!'],['o','Joy let you have that one. Probably.']],big:[['p','What a frame! Big points!'],['o','Skipper Joy is questioning her career choices.']],lose:[['o','Joy scored. She will not let you forget it.'],['p','Next frame is yours!']],none:[['p','Nobody scores. Reset and go again!']]};
 let lastGR=0;const golfSay=k=>{try{const now=Date.now(),L=GR[k];if(!L||now-lastGR<9000&&k!=='ace'&&k!=='eagle')return;if(k==='par'&&Math.random()<.6)return;lastGR=now;DUOB.g_golfres=L;duoPlay('g_golfres',true)}catch(e){}};
 const G=k=>{try{if(typeof ppsGuide==='function')ppsGuide(k)}catch(e){}};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.pp3d)return;
  if(d.t==='ready')setTimeout(()=>{try{G('s_'+(TW.sc==='town'?'town':TW.sc))}catch(x){}},2200);
  else if(d.t==='chips'){if(PROG.hunt&&PROG.hunt.laps===3)setTimeout(()=>G('jet'),1600)}
  else if(d.t==='disc')G('secret');
  else if(d.t==='golfres')golfSay(d.k);
  else if(d.t==='shufres'){try{const L=SR[d.k];if(L&&Date.now()-lastGR>9000){lastGR=Date.now();DUOB.g_shufres=L;duoPlay('g_shufres',true)}}catch(x){}}
  else if(d.t==='guide')G(d.k)});
 let n=0;const iv=setInterval(()=>{const c=$('climb');if(c){clearInterval(iv);c.addEventListener('click',()=>setTimeout(()=>G('climb'),800))}else if(++n>40)clearInterval(iv)},500)}
