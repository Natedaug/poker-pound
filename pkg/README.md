# Poker Pound

One app for solo and multiplayer: Texas Hold'em, Omaha and Omaha Hi/Lo, 2 to 10 seats, bots with personalities, live table list, accounts with a £ bankroll, stats and avatars.

## Set up (free, about 10 minutes)
1. Create a free project at supabase.com.
2. SQL Editor > New query: paste the contents of `supabase-setup.sql` and click Run. (This creates the profiles table and the bankroll/stats functions.)
3. Easier sign-up (optional, recommended): Authentication > Providers > turn ON "Allow anonymous sign-ins" (enables the Quick start button: play instantly with a saved profile, no email). Also under Email:  for the quickest start, turn OFF "Confirm email" so new accounts can play right away. (If you leave it on, people confirm by email first.)
4. Project Settings > API: copy the Project URL and the anon public key. Open index.html in a text editor, find `SUPABASE_URL` near the top of the script, and paste both between the quotes.
5. Upload this folder to Netlify Drop (app.netlify.com/drop), or GitHub Pages / Cloudflare Pages / Vercel. Share the link.

## Update 2 (campaign, achievements, daily bonus)
After supabase-setup.sql, also run supabase-update-2.sql once in the SQL Editor. It adds XP/achievement/campaign progress saving and the daily login bonus. Without it the app still works; progress is just saved on the device instead of your account.

## Update 3 (stakes, daily challenges, shop, friends, weekly leaderboard)
Run supabase-update-3.sql once in the SQL Editor (after the other two). It raises the buy-in limit for high stakes, adds weekly winnings tracking, the shop spend function, daily challenge rewards and the friends list.

## Update 4 (tournaments, private tables)
Run supabase-update-4.sql once in the SQL Editor. It adds the tournament prize and entry-refund function.

## How it works
- Quick start: tap one button and you have a profile, £ bankroll and stats right away. Add an email and password later in your Profile ("Save your account") to keep it.
- Or tap Sign in and enter an email and password. New email? It creates your account. Existing? It signs you in. Or play as a guest (no stats, free chips).
- Everyone starts with £10,000. Sitting at a table costs a £1,000 buy-in; busting means an automatic £1,000 rebuy. Leaving the table cashes your chips back into your bankroll. If you're nearly broke, claim a free £5,000 top-up once a day.
- Profile: change your avatar (emoji and color), username, see your stats and the £ leaderboard.
- Without Supabase keys the app still works offline for solo play against bots.

## Notes
- The host's browser runs each table, and chips and results are reported by each player's browser. That's fine for friends, but a technically skilled player could tamper with their own bankroll or stats, so don't use it for anything with real value.
- Hole cards are visible in the shared game data.
- Anyone with your link uses your free Supabase quota. The anon key is meant to be public.

## Update 6
- Your clone bot (learns your style, earns £ while you're away) and Hand of the Day (daily puzzle with streak).
- Run `supabase-update-6.sql` once in your poker project's SQL Editor (after update 5) to turn on clone payouts and the £150 daily reward.

## Poker Town
The classic menu is still the landing page. Tap the "Poker Town" card on it to enter a little lo-fi town. Tap to walk (or use the arrow keys / WASD), tap a building to go in:
Casino (quick table), Tournament Hall, Campaign Lodge, Shop, Hall of Fame (leaderboards), Poker School (tutorial), Home (progress and clone), the Puzzle Table (Hand of the Day) and the Bulletin Board (dailies, live tables, rumours). Tap the characters to hear them talk. 🎵 toggles the lo-fi music.
"☰ Menu" goes to the classic menu; the "Start here" switch at the bottom of any town panel (open the board) makes the town the landing page instead.

## Update 7: stud and H.O.R.S.E.
New games (in the game list): 7-Card Stud, Razz, 7-Card Stud Hi/Lo, Limit Hold'em, Limit Omaha Hi/Lo and H.O.R.S.E. (rotates Hold'em, Omaha Hi/Lo, Razz, Stud, Stud Hi/Lo every 6 hands). All are fixed-limit (bets are a set size, max 4 bets a round) and stud tables seat up to 7. Stud is also in Dealer's Choice. Campaign page 5 ("Stud & H.O.R.S.E.") adds 7 stages.
Run `supabase-update-7.sql` once (after update 6) so the database pays rewards for all 35 campaign stages.

## New regulars
- **Wildman** 👴: old, skinny, calls everyone "wildman". Calls nearly everything and rarely raises, but is always cheerful. Lives in Poker Town and sits at the Kitchen Table (campaign stage 1).
- **Sady** 🤘: young rebel who grew up with the regulars. Cold to newcomers in town and warms up as you play. At the table she starts decent and keeps improving with your total hands played and with every session. Cameo in The Quiet Corner (stage 3).
- **Dennis** 🤵: wealthy, smooth and better than average. The "donk whisperer": when he raises, the loose and timid bots at the table (callers, gamblers, Wildman) get much more willing to follow him in, and he talks them into it by name. Lives in Poker Town; cameo in Casino Night (stage 2).
- **Ronnie** 🧔: a poor but savvy hick who wears it on his sleeve. Tight and passive early in a session, then turns aggressive as the hands go by (the late game). Lives in Poker Town; cameo in Raymond's Game (stage 7).

## Town camera
The town now fills the whole screen (woods and hedges all around). It opens with a slow zoom in, then follows you. Pinch, mouse wheel, the ＋/－ buttons or the +/- keys zoom smoothly between a close-up and the whole town. Tapping a person zooms in on the chat. Tap-to-walk finds its way around buildings.

## Poker Town: residents & Regulars
- Wildman, Sady, Dennis and Ronnie now have their own spots in town (bench, crate, café table, pickup truck) and wander back home.
- 👥 button in town (and a note on the board) opens **The Regulars**: everyone you've met, trust level (Not met → Regular), style notes, and resident bios that unlock as you get to know them. Progress is stored in your profile progress; no new SQL needed.
- Zoomed in, drag to look around (with a little glide); tapping to walk glides the camera back to you.

## Scenic Trail (new)
- A 🥾 gate at the north end of Poker Town leads to a long forest trail: winding path, creek and wooden bridge, lookout, signposts and a campfire at the end.
- 7 hidden trail secrets to find, plus Wildman (lost), Ronnie (fishing), Sady (lookout) and Dennis (camp). Talking to them on the trail builds Regulars trust faster, and finding Ronnie's lucky card pays off.
- Reaching the fire earns XP and the Trail blazer badge; all secrets give Eagle eye; three days gives Trail regular. No new SQL needed (3 new badges, 30 total).
- Tables opened from Poker Town have a 🏘️ button in the header: one tap leaves the table (cashing out) and drops you back in town.

## Neon Bay (new second town)
- Follow the road at the south end of Poker Town (🌃 sign between Home and Poker School). Neon Bay is a night-time boardwalk with a river.
- Riverboat Casino (High stakes, or Standard if you are below the High unlock level), Whale Tower (Whale stakes, level 10), Harbor Tournament, and Mimi's Diner (free pie, +25 XP once a day, tip of the day).
- New characters: Captain Duke (riverboat gambler), Vega (polished pro), Mimi (sweet, slow-plays), plus Marty wandering. They also appear at poker tables and on the Regulars page.
- New badge: Neon nights (visit Neon Bay), 31 badges total. No new SQL needed.
- Leaving a Neon Bay table with the 🏘️ button puts you back in Neon Bay.

## Big tournaments and higher stakes (update 8)
- **Run `supabase-update-8.sql` once** in the Supabase SQL Editor. It raises the server limits so big buy-ins, big prizes and the new stakes work.
- Neon Bay's Harbor now runs field tournaments: Bay Classic (24 players, £2,000) and Bay Championship (30 players, £5,000). You play one table while the rest of the field is simulated: other tables bust out, players move to your table, and the final table is played out for real. Top 15% get paid, with a bubble and in-the-money badge.
- New cash stakes: Titan (£1,000/£2,000, level 13) and Sovereign (£5,000/£10,000, level 16), for the upcoming top-tier town.

## The story: Dennis vs Vega (new)
- A 📖 button in Poker Town opens the quest log. Chapters trigger scenes automatically in town when you complete their goals.
- Act I (Poker Town): The New Face, The Quiet Whisper, Earning Sady's Trust. Act II (Neon Bay): Down the Road, Prove It (you pick Dennis or Vega), The Championship. Act III (Sovereign City): The Invitation, Warm-Up Round, The Main Event.
- Dennis, Vega and Sady react to the side you chose. 3 new badges (Act I, Made your pick, Act II), 35 total. Progress is stored in your profile; no new SQL beyond update 8.

## More characters
- **Gary** (Neon Bay bench): tight old veteran who knows what everyone should have done.
- **Purse Gary** (stall in Poker Town): sells purses and sheets, tight and observant, enjoys being hated and gets uncomfortable if you start liking him.
- **Rita** (picnic table in Poker Town): sweet and sticky, calls everything, never folds pocket eights.
- **Louis** (outside his dive in Poker Town): cranky wheelchair-using dive owner whose style swings hand to hand.
- All four also play at tables and appear on the Regulars page.
- **Kurt** (Neon Bay, by the hydrant): friendly firefighter, up for any game, complains constantly.
- **Brian** (top of the Neon Bay boardwalk): HVAC repair man, genuinely good at poker and obnoxious about it.

## Sovereign City (Act III, third town)
- A gold-and-glass desert casino city at the north end of Neon Bay (gold gate at the top of the boardwalk). Invitation only: it opens when you finish Act II of the story.
- Grand Casino: Titan (1,000/2,000) and Sovereign (5,000/10,000) cash games. Main Event Arena: the Sovereign Open (60 players, £10,000) and The Main Event (120 players, £25,000). Sovereign Lounge: daily +40 XP.
- New characters: Lady Aurelia (old money, huge pots), Tycoon Tate (relentless bluffer), Dee (cold, tight pit boss). Dennis and Vega are both here.
- Story Act III: The Invitation, Warm-Up Round, The Main Event (finale changes with your chosen side and whether you win). 3 new badges (Gold and glass, Act III, Sovereign champion), 41 total. Leaving a table with 🏘️ puts you back in Sovereign City. No new SQL needed.

## Roads, your home, the world guide (new)
- The towns are now joined by walkable roads instead of fades: **Old Pine Road** (Poker Town to Neon Bay) and the **Gilded Highway** (Neon Bay to Sovereign City). Each has a rest stop, three hidden finds, and story characters: Drifter Moss (ex-dealer of Dennis), Madame Zola (fortune teller), Trucker Hank (broken-down truck, daily coffee).
- **Your home plot** is halfway along Old Pine Road. Build Campsite (£1,000, Lv 1), Log cabin (£8,000, Lv 4), Townhouse (£40,000, Lv 8), Manor (£200,000, Lv 13), then buy decorations. Daily rest XP, a trophy shelf, and regulars you are friends with drop by. Needs `supabase-update-8.sql` (it raises the spend limit above £20,000).
- **🗺️ World guide** button in town and a **🌍 The world** card in the classic menu list what each town adds. The classic menu can now start all four field tournaments directly (Bay Classic Lv 6, Bay Championship Lv 8, Sovereign Open Lv 13, The Main Event Lv 16); the stakes were already in the table picker.
- More life: dogs, cats, pigeons, ducks, peacocks, rabbits, gulls, and townsfolk who stroll around, plus characters chatting to themselves. A short "new here" banner appears the first time you enter each town.
- 3 new badges (Home sweet home, Lord of the manor, Wayfarer), 44 total. No new SQL beyond update 8.

## Guide arrow
- A gold arrow and a 🧭 chip at the bottom tell you where to go next: the current story step, then free-play goals (build your home, walk the trail). It points across towns too ("Head to Neon Bay"). Tap the chip for the full objective list and to hide or show the arrow. The classic menu's 🌍 card shows the same next step.

## One journey (classic menu and world in sync)
- The 🌍 card in the classic menu is now "Your journey": your rank (Poker Town regular, Neon Bay high roller, Sovereign contender), the current story chapter with checkboxes, a hint for both ways to do it, and a Continue button. The same card sits at the top of the 🗺️ guide in town.
- Story chapters accept classic-menu progress: clear campaign stage 7 instead of walking the trail, reach level 6 or 13 instead of walking to the Bay or Sovereign City, or get to know Dennis and Vega at the tables. Tournament cashes from the classic menu count too.
- Bots follow the ladder: Poker Town regulars fill Penny and Standard tables, the Bay crowd High and Whale, the Sovereign set Titan, Sovereign and the big tournaments, with a few cameos from other tiers.
- Campaign pages are tagged with the town tier they match, and the progress card shows your rank. No new SQL.

## Table UI polish
- Header is now a three-column grid so the title stays centred when the 🏘️ button or the chat button shows.
- The dealer "D" badge sits on the corner of the seat, so player names are no longer cut to "C…" or "Ray…".
- On short screens the action log shows the latest two lines instead of clipping the third behind the helper tip.
- Full tables and tournaments (7 to 10 seats) use a fixed ring layout so seats no longer overlap, seats shrink a little on short screens, and the "Folded" label is hidden at 8+ seats (the dimmed seat already shows it).

## Profile & Progress hub
- The blue card at the top of the menu is now your profile: name, level, rank, what is next, and a 🏆 Profile button showing how many things are in progress (it turns gold when a story chapter is ready).
- The Progress page is now "Profile & Progress": avatar, name, level bar, key stats (hands, wins, win rate, campaign, badges, regulars met, tournament cashes, bankroll), then everything in progress with bars and buttons: current story chapter, next campaign stage, today's challenges, next unlock, closest badges, the friendship that is closest to levelling up, the trail and your home. Badges and head-to-head sit below.

## Campaign front and centre, tied to the towns
- The main menu now leads with a gold **Campaign** card: your next stage and boss, a progress bar, five page chips (🏘️ Home Games, 🌃 Casino Circuit and World Tour, 👑 Mixed Games and Stud & HORSE) and a big Play button. The second button opens the matching town's campaign board.
- Every town has a campaign board for its tier (Campaign Lodge in Poker Town, a notice board in Neon Bay and in Sovereign City). Stages start straight from the board and "Back to town" returns you there. Later pages stay locked until the earlier stages are cleared, so the campaign paces the world.
- The guide arrow points to the right board for your next stage once the story steps are done. Everything is reachable from the menu or the world.

## Campaign card: stages inside
All stages for the selected page now live inside the yellow Campaign card. The five page chips switch the list in place (short fade, no scrolling), a caption names the page, cleared count and town tier, the next stage is highlighted with ⭐, and Play/Replay/Locked buttons sit on every row.

## Five towns, one per campaign page
Poker Town (Home Games) → Old Pine Road → Neon Bay (Casino Circuit) → Coast Highway → **Port Meridian** (World Tour) → Lantern Lane → **Carnival Row** (Mixed Games) → Gilded Highway → Sovereign City (Stud & H.O.R.S.E.).
- Every town has a Campaign Board for its own page, its own look, and the campaign characters from that page walking around.
- Port Meridian: Tour Terminal tournaments (Dockside Open, Meridian Cup, World Tour Final), Short-Deck Den, Drunk Tank Pub (Pineapple), Hi/Lo Harbour Club, Fisherman's Wharf daily catch, Tour Office odd jobs.
- Carnival Row: Courchevel Café, Irish Pub, Big O Boulevard, Dealer's Den plus the Big Top tournaments, Grand Wheel daily spin, Fun-Fair Office odd jobs.
- Sovereign City gains the Stud Salon, Limit Hall, H.O.R.S.E. Room and a Concierge Desk with odd jobs.
- New road NPCs: Barker Bix (Lantern Lane), Valet Vance (Gilded Highway). Skipper Joy runs the Wharf.
- Odd jobs are saved in `PROG.tq` (no SQL needed). The gold arrow and the world guide know the full chain.
- The only gate is the old one: the Gilded Highway opens in Act III (story chapter 7).

## Gated roads, the Shack, the world map
- Every road ends in a checkpoint that opens with campaign progress (or once you have already visited the town on the other side): Neon Bay at stage 7, Port Meridian at 14, Carnival Row at 21, Sovereign City and the Shack at 28 (Sovereign also needs Act III). You can still walk the roads themselves, so the home plot stays reachable. The guide arrow sends you to the campaign board when a gate is the blocker.
- New: **The Shack**, a trailer in the swamp. Carnival Row → Bayou Trail → Shack → Riverside Track → Neon Bay. Five matches against Catfish Carl, Bayou Belle, Deacon Dupree and Old Man River (campaign games, locked until stage 28) and a Titan/Sovereign back room.
- **World map**: the 🗺️ button in town, or "World map" on the main menu. Tap a visited town to travel.
- **Master key** 🗝️ sits just below where you start in Poker Town. It opens every road checkpoint for exploring. Campaign stages and Shack matches stay locked. Remove it by setting `MASTER_KEY=false` (search for it in index.html).

## Inside the Shack (world mode only)
- The Shack no longer appears in the classic menu world card, and its characters never join normal tables.
- Shack cast: Nate, Ben, Matty Williams, Todd, Jake, Loyd, Chris, Pete (best at foosball, horrible at poker) (plus Carl, Belle, Deacon and Old Man River outside).
- Door opens the interior: poker table (opens the Shack matches and back room), foosball table (first to 5, drag to slide rods, +40 XP first win a day), drum kit on the left and a guitar rig on the right.
- The band (Matty on drums, Jake on guitar) plays randomly generated rock songs, synthesised live. Tap the drums or rig for a new song or to mute. The music button also controls it.

## Open-path exits
Every town exit (Poker Town, Neon Bay, Port Meridian, Carnival Row, Sovereign, The Shack) is now drawn as a dirt path leading off the map edge, with animated arrows, a glow, and a label naming the road and the town it reaches (🔒 if still gated).

Taking the master key now drops you at the Shack.

## Shack and world update
- World geometry is consistent: roads leave each town on the side shown on its path, and the world map (north up) matches. Poker Town's road to Neon Bay is now on its north edge, with the scenic trail south. Neon Bay, Port Meridian, Carnival Row and Sovereign City chain northward. The Shack sits west of Neon Bay and Carnival Row (their west exits; the Shack's east exits).
- Inside the Shack: band stage (drums and guitar) top-left, open bar bottom-right, poker table, foosball.
- Poker table: choose game, stakes and which Shack regulars sit down, then play a real game. The back room still holds the campaign matches.
- Foosball: slide with your finger, swing with a tap, a flick up, or the SWING button. Three difficulty levels vs Pete.
- Band: tap the chip, drums or rig for the setlist (18 songs plus random jams), shuffle/loop, tempo and volume.
- Hint banners are smaller and moved out of the play area.

## Campaign Halls
Each town's campaign entrance is now a walkable hall: Campaign Lodge (Poker Town, log cabin), Neon Bay Campaign Club (neon nightclub), Meridian Customs House (nautical), Big Top Ticket Tent (circus ring) and Hall of Crowns (marble palace). Every stage on that town's page is a themed table with its boss; cleared (✅), next (⭐) and locked (🔒) stages are shown, and walking up opens the stage to play or replay. A Stage list board opens the classic menu. Other buildings stay as simple menu options.

## Foosball v3, bars, Shack poker setup
- Foosball: pauses the town renderer behind it, caches the table art, sizes to the screen and lays out horizontally on wide displays. Mouse moves the rods, click/Space swings; touch drags and taps/flicks. Pick First to 3/5/7 and a difficulty, pause any time, and see shots and possession at the end.
- Bars (Shack Open Bar, Drunk Tank Pub, The Irish Pub): a real bar menu with XP-perk drinks (3 a day, 10 minutes), gossip with campaign tips, and a dice duel for XP.
- Shack poker table uses the same controls as the main menu: game and seat selects, a More options section for stakes and who sits down, and a Create table button.

## Round: bars, foosball, hints
- Clicking any bar (Shack Open Bar, Drunk Tank Pub, Irish Pub) sits you down with a 🍺 next to your avatar. No bar menu. Moving stands you up.
- Foosball pauses the town render loop and the band while open, and resumes on close.
- Hints: only essential game-mode tips, at most one per 90s, none at Shack tables.

- Town/world panels restyled to match the main menu (dark cards, gold accents, gold buttons, consistent headers and selects).

## Round: comeback loop
- **Master key is temporary**: 30 minutes (countdown chip). When it expires you are sent home if you are somewhere you have not earned; roads re-lock until the campaign opens them. The key reappears once a day in Poker Town.
- **Daily Board** (📌 board in Poker Town, or the 📋 chip): 3 daily jobs picked only from content you have unlocked, 150 XP chest, streak with prizes (day 3/7/14/30), hot regular of the day (🔥 over their head), daily special game (double XP), rival of the week, lucky-chip collection, Rumor Mill story page per day.
- **Lucky chips**: 12 hidden in the towns, prizes at 3/6/9/12 (felts, card back, frame).
- **Street events** (hustler, dealer, wallet, umbrella peddler, night stranger), guaranteed when the daily job asks for one. Weather overlays (rain, fog).
- **Shack**: dartboard and arm-wrestling table. **Back Alley** (Poker Town, after dark): night-only table, +120 XP per win.
- **Quick Enter**: Enter button becomes Resume · <town>. **Fast travel** list in the world map.
- Not built: friends visible in town and shared community goals / leaderboards. They need new Supabase tables.

## Round: Arcade
- Six wager mini-games, one per place: Shuffleboard (Poker Town), Darts (Neon Bay), Shell Game (Port Meridian), High Striker (Carnival Row), Chip Tower (Sovereign City), Arm Wrestling (The Shack). Old darts/arm-wrestling removed.
- Wagers use the real bankroll: stake via `spend`, payout via `award` (queued and retried if the 15 s award cooldown blocks it). No cap on winnings.
- Arcade button on the main menu lists the games you have found (Shuffleboard is always open). Mini-game wins feed the Daily Run.
- Mini-game text scales with the app's Big text setting and has a minimum readable size.
- Raise slider resistance halved (RES .45 to .9).

- Bankroll shown large on the main page (account card) and as a gold pill at the top of the world, with a floating +/- change when it moves.

- Fun mode removed: every mini-game needs a stake (no bet, no game). Guests, an empty bankroll or the daily cap show a clear block message instead.

## Round: performance
- Poker table was dropping frames because five infinite pulse animations ran on the main thread. Removed (empty seats, discard highlight, menu glow cards), win glow now plays 4 times. Table is layout-contained.
- World canvas: text and emoji are cached sprites, static ground layers (Poker Town, Shack, halls, roads) are cached, tint plus vignette is one cached blit, canvas pixel count capped for big retina windows.
- Loading: preconnect to CDN and fonts, fonts load without blocking first paint, service worker caches the Supabase script and fonts first and falls back to cache after 2.5 s on slow networks (cache pp-v3).
- Press feedback on every button, tap delay removed, reduced-motion respected.
- Mini-game daily win limit: 25,000 plus 5,000 per level. Bots think about 20% longer with human-like variance, and longer on big bets. Street pauses are slightly longer.
- Test scripts used: perf.py (frame stats at 4x CPU throttle), tleak.py (listener and heap leaks), tall.py (all 17 poker variants), t11.py (all mini-games).

- Currency switched from pounds to dollars everywhere (build step). Bankroll pill vertically centred; hint, chips and pill now sit on a spaced vertical rhythm.

## Round: calmer story guidance + visible economy
- Tips are larger (15.5px), fade on their own after a readable time (thin timer bar), tap anywhere on a tip to dismiss.
- World interact button is now a small pill and hides while you walk.
- Bankroll shows in the table header (guests see "Sign in"), in every world panel header, and as a guest pill in the world.
- Slimmer action bar buttons / quick-bet row.

## Round: settings saved per player
Sound, music, card suits, hand helper, left-handed, big text, gestures, game speed, tips, world arrow, start-in-town, bet preset and seen-tips are now stored in the account (inside the existing progress save, no SQL change). They load on sign-in on any device and save a moment after each change. Guests keep using this device's storage; a first sign-in uploads the current device settings.

## Round: foosball exit + difficulty
- Always-visible ✕ (top right, safe-area aware), Esc key, and a "Leave table" button in the start menu; overlay uses the real visible screen height and scrolls if tiny.
- All three opponents are tougher (Casual noticeably faster/more accurate; Pete and Pro Pete sharper).

## Round: foosball hitting
Double-tap (SWING or table) within 0.3s = power hit (x1.3, can re-swing mid-swing). Flick is detected sooner (short fast swipe) and its power scales with flick speed (up to x1.8). Swing recovery is quicker.

## Round: foosball real layout
Rod order from your goal: your 1, your 2, his 3, your 5, his 5, your 3, his 2, his 1 (evenly spaced, interleaved like a real table).

## Round: community (players + bots)
**Run `supabase-update-9.sql` once** (after update 8). Everything works without it except wall, gifts, feed and "last seen", which show a friendly "run update 9" note.

- **Player profiles:** tap anyone on Bankroll / This week / Friends / Feed, or tap an opponent's seat at a table. Shows level + title, bankroll, win rate, hands, biggest pot, best hand, weekly net, badges, campaign stage, streak, online / last seen, head-to-head vs you, recent moments and their wall.
- **Say something (presets only, no free text, so no abuse):** Cheer, GG, Respect, Rematch?, Challenge. Rate limited server-side.
- **Gifts:** $50 / $100 / $250; they receive 90%, max 5 a day.
- **Friends tab** sorts by who's online / active most recently.
- **Feed tab:** big pots, level-ups, campaign clears, win streaks across the whole community (friends starred).
- **While you were away:** on sign-in you get a toast + red badge on Leaderboards for new wall posts / gifts / friend moments.
- **Bots tab:** every table bot and Shack regular has a profile: bio, playing style, a quote, how well you know them, hands together and your win/loss record against them. Tap a bot's seat at a table to open it.

## Round: forgot password
"Forgot password?" on the sign-in screen emails a reset link; opening it shows a "New password" screen. If an old account was wiped, signing in with the same email and any password just creates it fresh (that already worked; the screen now says so).
**Supabase setup:** Authentication > URL Configuration: set Site URL to your Vercel URL and add it to Redirect URLs, or reset links will not come back to the game.

## Round: comeback + session recap
- **Broke?** Below $1,000 total, Gramps offers the $5,000 stake right on the menu/world (uses the existing once-a-day top-up). If he's tapped out it tells you how many hours remain and points to the Daily Run, arcade and bar tables.
- **Session recap:** after 3+ hands, leaving a table shows a card on the next screen: hands, won, net (or XP), and XP to the next level.

## Round: guided onboarding revamp
- New 4-step visual welcome (your 2 cards → 5 shared cards → what beats what → ready?) with a quiet "I already know poker" skip.
- The 3 practice hands are now stacked so the lesson matches the tip: hand 1 you hold pocket Aces and hit three of a kind; hand 2 you hold Queens and practise raising; hand 3 you get 7-2 and learn to fold.
- Tutorial tips are shorter and wait for a tap ("Got it ▸") instead of fading away.
- New send-off screen recapping what you did, +100 XP and badge, and a nudge for guests to create an account.

## Round: ask-to-sit, friends' tables, weekly season
**Run `supabase-update-10.sql` once** (after update 9) for the season. Ask-to-sit and friends' tables need no SQL.
- **Ask to sit:** a table with no empty seats but at least one bot now shows **Ask to sit** in the lobby. The host gets a prompt ("Ana wants to sit down: pick a bot to send home", with each bot's stack, Decline and Profile). The chosen bot is replaced at the next hand. If the host doesn't answer in 30s the shortest-stacked bot is removed so guests are never stuck.
- **Friends' tables:** tables now advertise the host's account, so a friend hosting shows "🃏 Hosting a table" in Friends (tap to join/ask) and a **Join** button on their profile.
- **Weekly season (Feed tab):** everyone's net result against bots (cash/quick tables, not tournaments or campaign) feeds a shared weekly total against a goal that grows with the number of players. Beat it and everyone with 15+ hands claims $1,500.

## Round: anti-cheat hardening
**Run `supabase-update-11.sql` once** (after update 10). No game-code changes; it tightens the database rules:
- `award()` pays only what your own stakes could have earned: mini-game wins draw on a credit of 10x what you staked, tournament prizes/refunds on 60x your entry, plus a $30,000 daily allowance for Daily Run / chips / events. Anything beyond is quietly dropped.
- `cash_out()` / `sync_stack()` cap a table stack at 1.5x the buy-in, growing to 9x over ~15 minutes, and table profit is capped at $1,000,000/day (constant `daily_cap` in `cash_out`; raise it if your top stakes need more).
- `save_progress()` pays each achievement / campaign stage / daily challenge once ever (high-water marks), so reset-and-reclaim no longer works, and campaign can only advance 3 stages per save.
- `record_hand()` stats are clamped and rate limited; season totals count at most $20,000 per player and reports are limited to one per 20s.
- Tested against a local Postgres 16 with the full chain of SQL files: all 11 ran clean and the exploit cases (instant 100k cash-out, award with no credit, ach 60 → 0 → 60, camp 0 → 35 jump) were blocked.
Honest limit: the game itself runs in the browser, so a determined cheater can still win up to these caps. Fully closing that needs a server that deals the cards.

## Round: phone polish sweep
Automated audit of 16 screens (menu, settings, welcome, sign-in, leaderboards x3, profile, bot, recap, comeback, table, tutorial, world, arcade, foosball) at 320x568 and 390x844, normal and large text, checking horizontal overflow, tap targets and tiny text. No screen overflowed. Fixed:
- Tap targets: every ✕/close, header buttons (⚙ 😀 📜), World map, Start here, Forgot password, Skip/Got it, arcade/campaign Play buttons and the foosball menu are now 38-40px+ tall; quick-bet row 34px+.
- Text: table subtitle, NEW tag and world-map captions raised from 8.5-10px to 11px.
- Table status line no longer gets clipped behind the Add-a-bot button on small screens with large text.
- Tips are limited to 42% of screen height on short phones and use a slightly smaller font there.
- Arcade rows keep the Play button on the right instead of dropping above the title at large text.

## Sound & haptics (v26)
- New audio cues: card flips on flop/turn/river, two-card deal, fold, check, chip clicks, raise (stacked chips + rising ping), all-in rattle, win fanfare, soft loss tone, coin ping when your bankroll goes up, level-up fanfare, quiet tick on every button. Mini-game wins/losses get the same cues.
- Vibration (phones that support it; iOS Safari ignores it): light pulses on your own bet/fold/check, a pattern on all-in, win, level-up; short tap on buttons.
- Settings: "Sound & vibration" is now "Sound" and a new "Vibration (phones)" switch is saved with your account preferences (`pp_hap`).
- Each sound is throttled (70ms) so bursts never pile up.

## Weekly Showdown + hand review (v27, v28)
**Run `supabase-update-12.sql` once** (after update 11). Adds `tourney_week` and the RPCs `tourney_enter`, `tourney_finish`, `tourney_board`, `tourney_claim`.
- **🏁 Weekly Showdown** (new "Weekly" tab on the leaderboards, plus a card at the top of the Feed): a free 45-player tournament, 5,000 chips, same field for everyone. Play any time Mon-Sun (UTC week). One scored run per account per week; leaving early counts as last place; more runs are practice. Ranked by finish, then hands survived, then who finished first. Tap anyone on the board for their profile.
- Prizes, claimed the following week from the same tab: 1st $50,000, 2nd $25,000, 3rd $10,000, 4th-10th $2,500, everyone who finished $500.
- **🔍 Hand review**: after a big loss (the greater of 8 big blinds or 25% of your stack) a "That one stung" card offers a review (only if tips are on; at most once every 4 hands). It is also under Hand history as "Review my last loss". Shows what beat you, then grades your pre-flop to river calls/folds/raises by pot odds vs estimated equity in plain words, with a takeaway ("sound play, just variance" or the biggest leak). Hold'em-style two-card games only.

## Weekly Showdown, made easy to find (v29)
- A quiet **🏁 Weekly Showdown** row now sits on the main menu under Hand of the Day. It says where you stand ("Free · 45 players", "You are #2 this week", or "Your prize is ready" with a Claim button). No badges, pulses or popups.
- In Poker Town, the **Tournament Hall** now offers Weekly Showdown (free) or the Sit & Go. The world guide also lists it.
- Finishing gives a celebratory toast (win, podium, top 10).
- Weekly Showdown row and cards use Claude orange (#D97757) for outline and buttons.

## Start point
- Refreshing or opening the game always lands on the main menu. The old "Start here" town switch is removed (any saved setting is ignored). Leaving a table you opened from Poker Town still returns you to town.

## The Collection (v30)
The old Shop (17 items) is now **🎨 Collection**: 102 cosmetics in 7 tabs with a live preview of your table before you equip or buy.
- **Table felts (17)**, **card backs (18)**, **chip styles (10)**, **avatar frames (15)**, **rails (8)**, **dealer buttons (8)**, **titles (26)**.
- Most are *earned*, not bought: achievements, levels, hands/wins, Weekly Showdown results (first run, top 10, podium, win), arcade wins, bots met, bankroll. A few common ones can be bought with $. Locked items show exactly how to unlock them, with progress.
- Others see your **frame, chip style, dealer button** at the table, and your **frame + title** on your profile card. Felt, card back and rail are your own view.
- A quiet toast appears when something new unlocks. Items you already qualify for are unlocked automatically.
- All art is original, generated in SVG/CSS (about 18 tiling motifs). Inspired by classic geometric pattern sets (Hero Patterns is CC BY 4.0, Kenney's card and board-game packs are CC0) but nothing is copied, so no attribution is required.
- Cosmetic choices are stored in your progress (`shop.eq`, counters in `cx`), so they sync across devices. No SQL change needed.

## Clean modern base + a style per town (v31)
- **Main menu**: one quiet card style, and a big **Play now** card at the top (quick table with bots seated, friends can join). The Weekly Showdown row keeps its orange.
- **Town styles**: each place re-skins the whole UI (colours, headings, corners, glow, default felt and rail): Poker Town and the classic menu stay clean modern; **Neon Bay** neon, **Port Meridian** harbor, **Carnival Row** carnival, **Sovereign City** black and gold. **The Shack** (its own easter-egg sandbox) is **dusty western**.
- Tables opened from a town keep that town's style. A felt or rail you equipped in the Collection always wins over the town default.
- Settings has a **Town styles** On/Off switch (saved with your account) for anyone who prefers one look.
- Display fonts load only when you first visit that town. Offline they fall back to the standard font.
- Not done yet (waiting on your call): the bottom tab bar from the mockup.

## Main menu tab bar (v32)
- A bottom bar with **Play · Town · Weekly · Collection · Profile**. Play: the Play now card, quick table, live tables, new table. Town: Poker Town, Arcade, world map, journey, campaign. Weekly: Weekly Showdown, Leaderboards, Community feed. Collection and Profile open their panels. Your tab is remembered for the session.
- Poker Town keeps its pink call-out (and the Town tab turns pink when selected) while Town play is still experimental. Other call-out colours can be rolled out later.

## v33 — Tab bar fix, Story from the menu
- Bottom tab bar now stays visible over Collection, Profile, Leaderboards and other panels; styled Poker Town pink.
- Play tab holds almost everything: Play now, Story card, Campaign, Journey, Arcade. Town tab = Poker Town, towns list, world map.
- Main story is playable from the menu (ct33.js): Begin, chat with townsfolk, cutscenes, chapter advance, event entry, no need to enter town mode.

## v34 — Play now ramps into the campaign
- First-timers (under 5 hands, campaign not started): "Play now" is still a quick Hold'em table with bots.
- Returning players: the card shows the next campaign stage with **Continue campaign**, plus **Random game** (random variant vs bots, for XP). After the campaign is cleared, Random game is the main button. (ct34.js)
- Tab bar: pink only on the Town tab.

## v35 — Hidden hole cards, contrast fixes
- **Hole cards are no longer broadcast.** The host used to send every player's cards to everyone (the UI hid them, but they were readable in network traffic). Now the shared table state carries only face-down placeholders for hole cards (stud up-cards and showdown hands are still public) and each human player is sent just their own hand privately (`hand` message, ct35.js). Bots' cards are never sent.
- **Still trusted to the host:** the host's own browser still holds the deck and deals, so a modified host client could peek. Closing that fully needs the game engine running on the server (Supabase Edge Function / Postgres) — a rewrite of betting, evaluation and every variant. A cheaper middle step is a commit–reveal shuffle (host publishes a hash of the deck before dealing and reveals it after the hand so clients can verify it). Neither is built yet.
- Collection: locked tiles and the "Equipped" button now meet contrast guidelines (audit: 0 fails). 9- and 10-seat tables checked at 360×640: no seat overlap.

## v36–v38 — Unique towns, real rivers, new world map
- **Geography (ct36.js):** every town has its own landscape. Poker Town has a winding river with a wooden bridge; Neon Bay and Port Meridian sit on the eastern sea with beaches; Carnival Row wraps a lake and a creek with a paper bridge; Sovereign City has a golden river and stone bridges; The Shack sits in a swamp pond. Roads 1–6 each have their own river or coast and bridges where they cross. Water is drawn with shallow/deep bands, foam and flow; it blocks walking, NPCs and pathfinding, and doors/paths are carved clear.
- **Architecture (ct37.js):** ~23 building styles (log cabin, false-front saloon, brick casino, glass tower, dock house, lighthouse, gingerbread café, Tudor pub, colosseum, palazzo…), assigned per town.
- **World map (ct38.js):** redrawn to match: eastern sea, northern peaks, the western marsh, six named rivers, bridge icons at crossings, curved roads. Locks, 📍, 🏡 and the "Where to next" list behave as before.
- Service-worker cache bumped to pp-v5.

## v39 — Tab bar and Collection
- **Tabs:** Play now always returns to the menu (closing the walkable town); Town drops straight into the walkable town; Weekly/Collection/Profile also leave the town first. The Town button lights up while you are in town.
- **Collection redesign (ct39.js):** intro with progress bar, sticky live preview + selected-item card, category tabs with counts, All/Mine/To-earn filter, clear status on every tile (Equipped / Owned / price / 🔒 how to unlock + progress bar), rarity-coloured edges, "Closest unlock" nudge, Equip toast. Service-worker cache pp-v6.

## v40 — Tab bar colours
- Each bottom tab has its own colour and flare: Play gold (pulsing glow), Town pink, Weekly orange (waving flag), Collection purple (palette wiggle), Profile cyan; active tab gets a glowing top bar, tinted pill and pop animation (reduced-motion respected). Cache pp-v7.

## v41 — Guided tour
- New first screen: Show me around / New to poker? Teach me first / Skip. The tour (12 short steps, spotlighting the real screens) covers Play now, Campaign, the game list and arcade, Weekly, Collection, then Poker Town: tap to walk, buildings, chatting, world map. Poker lesson users get the tour after the practice hands. Replay from Settings (Take the guided tour). Cache pp-v8.

## v42 — Visual polish
- Poker table: felt vignette and light, polished cards with depth, 3D action buttons, glowing turn indicator, roomier seats so names are not cut off. Main menu: ambient background, shimmering logo, illustrated Play now card with a glossy button, consistent card styling, staggered entrance. Styling only (ct42.js). Cache pp-v9.

## v43–v44 — Town atmosphere and Pip
- **Town atmosphere (ct43.js):** painted ground detail per town (flowers, tufts, puddles, confetti, shells, gold flecks), building cast shadows, a real night lighting system (warm pools around lamps, windows and doors, a glow around you, coloured light per town), time-of-day colour (dawn, golden hour, dusk), chimney smoke, drifting leaves/confetti/petals, marsh mist, water glints, gulls, footstep dust, neon drizzle in Neon Bay. Switch in Settings (Town effects) and an automatic lite mode on slow devices.
- **Pip (ct44.js):** an original poker-chip buddy who guides the welcome screen, the tour and the tutorial hints. Cache pp-v10.

## v45 — Pip does vaudeville
- Pip now wears a straw boater and bow tie and performs a corny joke and a gag on every tour step (hat tip, pratfall, double take, spit-take, juggling, bow) with a synthesised ba-dum-tss rimshot (respects the sound setting), a joke on the welcome screen, and quips in the poker tutorial hints. Cache pp-v11.

## v46–v48 — Pip & Pop, the double act
- Pop (Pip's deadpan straight-man buddy) joins the tour. Both hop across the screen to whatever they are showing, babble in synthesised chirps, trade a gag and a reply on every step, and cheer when you do the interactive steps (walk, tap a person, open the map). They also pop up as short cameos around the app (wins, losses, level-ups, first visit to each town, Collection, idle), a daily "Pip & Pop bit" card on the Play tab with an Another button, and quips in the poker tutorial hints. Switch cameos off in Settings. Cache pp-v12.

## v49 — 3D poker table
Perspective-tilted felt with a thick wood rail, 3D card deals and flips, chunkier chips, a lamp glow, a camera sway after each hand, and Pip & Pop on the rail (they hop when you win). Pure CSS, no libraries. Plan for the next steps is in PLAN-3D.md.

## v50 — 2.5D Poker Town + 3D Lab
Town: extruded roof and side faces on buildings, long sun-cast shadows that follow the real time of day, depth haze, shadowed characters (all cheap canvas work, ~0.02 ms/frame).
3D Lab (`/lab3d/`, opened from Settings): a real-time WebGL poker table written from scratch with no libraries (~25 KB): lit felt and rail, 3D cards and chips, projected shadows, Pip & Pop, a dealing hand loop, and an fps readout to test on your phone. It does not touch the main game.

## v51 — the poker table is real 3D now
The table body (felt, rail, trim, shadow, lamp light, Pip & Pop on the rail) is drawn with WebGL, written from scratch, no libraries. Seats, cards, chips and buttons stay as DOM on top and line up through an orthographic camera fitted to the table box, so every table size and variant keeps working. The felt and rail colors follow the equipped Collection items (felt patterns fall back to plain color). Settings → "3D table" switches it off. If a device cannot hold about 40 fps with it on, the game switches itself to the CSS 3D table and remembers that. No WebGL: CSS table automatically.

## v52–v53: Pip & Pop, a major part of the game
- **Tour:** compact pop-out Pip & Pop over the normal layout, smooth in/out, an off-stage vaudeville hook finale, and gags (the hook yanks one of them off, the other comments, they sneak back) on steps 3, 5, 7, 9, 11.
- **At the table (v53):** a live double act during real hands. Preflop hand tips, pot odds when facing a bet, free-check reminders, all-in/big-pot/win/loss reactions, fold-streak and slow-decision gags with the hook. Sits above the table so your cards stay visible.
- **Toggle:** a *Quiet* button on the stage, and Settings → "Pip & Pop at the table": Chatty / Tips only / Off.
- v51 additions: 3D cards and chips on the WebGL table, with the automatic CSS-3D fallback when frames run slow.
- **3D player busts (v53):** on the WebGL table every seated opponent gets a small 3D character with their avatar as its face, turned toward the table; the active player bobs and winners hop.
- **3D town lab (/lab3d/town.html):** the real town in WebGL: extruded buildings wearing their real facades, hip roofs, 3D trees and lamps, props and avatar busts, day/night, tap or WASD to walk, drag to orbit. **Bicycles:** a Ride button doubles your speed, bikes get parked where you hop off, and stopping fast gives a tire-screech skid with rubber marks, dust and a sound. Not wired into the game yet.

## v54: the 3D town (in the game)
- Poker Town, Neon Bay, Sovereign City and the Shack now open as a real 3D world (`lab3d/town.html`, drawn inside the game). Walk up to a door and tap the button to go in; every door opens the same screen the 2D town used. The 🧊 button in the top bar switches 3D/2D and remembers your choice. Devices without WebGL fall back to 2D automatically. The roads and the other towns (hike, road, camps) are still 2D.
- Look: cel-shaded storybook style with ink outlines, per-town themes (pink dusk, neon rain, gold sci-fi city, dusty western), real seasons (from the date) and weather (Auto, or rain, storm, snow, fog, wind), cloud shadows, string lights, fireflies/butterflies/leaves.
- Interiors in the standalone lab (casino, hall, shop, bar, lounge); in the game, doors open the game screens.
- 👁 Look: first-person look-around. Look up at the night sky (real moon phase, poker-suit constellations, shooting stars, aurora in winter) and hold your gaze on a glowing thing for 1.6s to discover it. Three future towns (Lantern Port, Midway Fair, Starlight Station) shimmer on the horizon.
- Secret places to explore in every town (glowing beacons).
- Bikes: any bike you find can be ridden; hop off with 🤾 Toss and the bike tumbles away; bunny hop with HOP/Space; 🏁 Stunt Line (boost arrows, ramp, rings) with a score.
- Known gaps: NPC chat/quests are paused while the 3D town is showing (use 2D for those), only tested on desktop software rendering.
- The Shack (easter egg) is 3D too: the swamp outside (mist, fireflies, lanterns) and a full jam room inside (poker table, drum kit, amps, foosball, bar, neon, string lights).
- The menu is mapped to the town: Shop, Leaderboards, Poker School, Hand of the Day and Campaign Play now walk you to the matching building before they open. The world map is a board in every 3D town (and the 🗺️ button).
- Each town opens with its own title card and lore line.

## v55 – Bike Park
- New 3D-only scene `bikepark` (gate sign in Poker Town, "Back to Poker Town" gate at the park).
- Three tracks: Green (easy kickers), Blue (gap jumps, x2), Black (mega ramp, x4). Boost pads, rings from flight physics, landing scores multiplied per track.
- Ramps can now face any direction; a Perfect Line posts a `found` for that track.
- Bike rack at the start for tossing and grabbing bikes.

## v55b – Home
- Your plot on Old Pine Road is a real 3D building in Poker Town that grows with your home stage (tent and campfire, cabin, townhouse, manor). Windows glow at night.
- Walk to the door to open your Home panel. New "Host a game" button opens a private table with a 4-letter invite code; bigger homes seat more.
- Sun shadows and a bloom/grade post pass in the 3D views (auto-disabled on slow devices).
- Hosting scales with the home. Campsite: Hold'em, Draw, Pineapple at Penny, 5 seats. Cabin: + Short-Deck, Omaha, Limit Hold'em, Standard stakes, 7 seats. Townhouse: + Omaha variants, Stud, Razz, Courchevel, Irish, High stakes, Sit & Go tournaments, 8 seats. Manor: everything incl. Big O, Stud Hi/Lo, Dealer's Choice, H.O.R.S.E. and Whale stakes, 9 seats. Your level still gates stakes.
- Tap a person in the 3D town and they talk: speech bubbles over their head, with the same lines, quests and friendship points as the 2D town.
- Performance: render scale capped at 1.5x, shadows refresh every other frame, and the 3D drops to Smooth (no shadows or glow) if the first frames average over 21 ms.

### v56 – lag fix
- Menu was ~87ms/frame in software render: the 3D table kept drawing behind the menu and the logo shine repainted text every frame. The table now idles while the menu/welcome is up; logo is static; button sheen uses transform. SW cache pp-v27.

### v57 – three.js town (opt-in)
- lab3d/town3.html renders Poker Town with three.js r187 (vendor/): soft shadows, filmic tone mapping, bloom, lamp lights, building fade. Opt in: localStorage pp_town3=1 or add ?t3=1 to the game URL. Old lab remains default. SW pp-v28.

### v58 – Town tab stays in the menu; 3D town opens only from Enter/Go. SW pp-v29.

### v59 – Town: mobile-first + movement fixes
- Spawn was inside a sign hitbox (character could never move): now freed. Taps use A* path-finding (walks around buildings; goes to nearest reachable spot).
- Scroll/two-finger swipe looks around; pinch or Ctrl+scroll zooms.
- Phones (coarse pointer) start in Smooth mode; top bar is Look / bike / gear (gear shows day, season, weather, quality); 44px targets; render capped to ~60fps; High DPR cap 1.25. SW pp-v30.

### v60 – Pip & Pop Help Desk
- Floating help button (draggable, dims when idle) opens a playbill-style card for the current screen: Menu, Towns, Weekly, Collection, Profile, walking the town, and the table. "Show me" lights up the real control. "Explain a button" lets you tap anything and they say what it does. One-time nudges per screen. Cameo bubbles restyled. SW pp-v31.

- v61: Pip & Pop Help Desk fixes (click-away, explain mode no longer activates tapped control); trailer v7 added.
- v62: lab town defaults to Smooth render (High opt-in, remembered); tap a bike to walk up and hop on.
- v63: map loops (west ring, riverside promenade, 2nd bridge, east bank plaza+park), town is 26 wide; bike steering smoothed (turn rate, accel, no skid on tap-go); drag/scroll pans camera, two-finger rotate+zoom, Recenter chip, tap marker.
- v64: Town perf — no CSS blur/looping animations over the live 3D view (was ~65ms/frame on Intel Iris), lab: GL state dedupe + frustum culling, tilt-shift blur strips removed in embed.

## Code layout (v65) — mobile first

**Rules:** phone first (touch targets 44px+, safe-area insets, "Smooth" 3D by default, no blur/looping animation over the live 3D view), desktop is the enhancement.

**3D town lab** — source of truth is `lab-src/` (not shipped). `python3 lab-src/build_lab.py` writes `lab3d/town.{html,css,js}`.
- `shell.html` markup, `style.css`
- `js/00-boot` … `js/99-render-fast`: boot, math, GL, world/collision, camera+input, frame/render, seasons+weather, interiors, art+lights, secrets, look-around, bike tricks, bike grab/toss, shack, bike park, post+shadows, home, GL state dedupe + culling. Plain ordered scripts sharing globals (no bundler needed).
- Experimental three.js town lives in `lab-src/experimental/` and is not shipped.

**Game** — `ct*.js` feature modules (e.g. `ct56` Pip & Pop Help Desk, `ct58` Town perf) are inserted into the single `index.html` by `pct*.py` patchers; `build.sh` runs them in order from `archive/index.pre-ct3.html`. Add a feature = new `ctNN.js` + `pctNN.py` + one line in `build.sh`.

**Release checklist:** `bash build.sh`; bump `sw.js` cache name; zip `pkg/` (trailers: keep the latest only).
- v65: night town readable (moonlit palette, lit windows, bigger lamp pools); table: help button measures the action bar so it never overlaps Fold; coach tips compact.

## Three.js town (v68, default for the main town)
Source: `lab-src/t3/` (core, ui, world, actors, game modules). Built by `lab-src/build_t3.py` into `pkg/lab3d/town3.html` + `t3/`. Default for the main town; `?e=2` switches to the classic canvas town (stored as `pp_engine=2`), `?e=3` switches back. Features: 3-storey buildings with lit windows, wind-swayed grass/flowers, forest edge, seasons + daily weather, bikes with hop (Space / HOP button), Chip Hunt with escalating laps, par-time bonus, floating air chip, daily streak. Protocol is identical to the classic town, plus `{t:'chips'}` (XP only, handled in ct59.js). Classic town stays the default until measured on real devices.

Jetpack (v69): earned after 3 finished chip laps (`pp3d_laps`, JET_AT in game/quest.js). Button / J key toggles flight: 13s fuel, refuels on the ground, flies over everything into the forest margin; ground chips need low altitude, the air chip works while flying.

Sovereign City (v70): 3D engine also runs `s=sov` — gold palette, red carpet, colonnade, fountain + crown, domed Grand Casino with 19m towers, skyscrapers, searchlights, beacon, fireworks (lab-src/t3/world/extras.js).

## Port Meridian and Carnival Row in 3D
Port Meridian is a workers' quay: red banners with a gear-and-star emblem, a "ONE TABLE / SAME CHIPS FOR ALL" mural, gantry cranes with moving trolleys, container stacks and chimney smoke (`lab-src/t3/world/scenes/port.js`). Carnival Row has a spinning Ferris wheel and drifting balloons (`scenes/fair.js`). Both register in `world/extras.js` and `world/themes.js`; scene data is in `lab-src/data/`.

## The Climb (satire)
A menu card plus overlay (`ct61.js`): eight rungs from Parking Lot to Sovereign Penthouse, driven by XP level only. Pip cheers each rung, Pop points out the contradiction. Daily "Rise & Grind" claim pays small XP. Edit the RUNGS array to add or reword rungs.

## Pip and Pop guide everything
`ct62.js` adds one-time Pip/Pop cameos for every town, chips, jetpack, secrets, map, golf and The Climb. Numbers in their lines come from `lab-src/data/facts.json`; `checkfacts.py` (run by build.sh) fails the build if the town code disagrees. The 3D HUD shows your Climb rank; tap it to open the same Climb screen as the menu.

## Lilly Fluff
`ct63.js`: a terrier mutt who rushes in at random (at most 3 visits a day, spaced 3-8 minutes apart) on any screen, menu, table or town, barks about something nearby (town-specific lines), and slinks off when petted (+5 XP, up to 3 a day, XP only). She never blocks play and leaves on her own after 9s. `localStorage.pp_lilly='0'` turns her off; `lillyVisit()` calls her for testing.

## Draw odds and the Discover strip
`ct65.js`: at Hold'em tables, a badge above your seat shows flush/straight/combo draws with outs, the chance to hit (by the river on the flop, on the river card on the turn) and the pot-odds price when you face a bet. Display only; no rules change. `ct64.js`: a swipeable Discover row on the menu that links every feature, with NEW badges until tapped.

## Smart buttons
`ct66.js`: the Fold / Call-Check / Raise buttons resize to the best play, using the same equity and pot-odds rules as the Helper. The recommended button grows and glows; the others shrink but stay at least 46px tall. Display only; all three stay tappable.

## Mini games v78
- Mini Games card on the main menu launches Mini Golf (Poker Town) and Dockside Shuffleboard (Port Meridian) directly; they are free and XP only.
- Shuffleboard: 3 opponents (Skipper Joy, Dockhand Dmitri, Admiral Vega, unlocked in order), Quick (3 frames) and Classic (first to 15) modes. Physics and AI live in `lab-src/t3/game/shuffle/engine.js`, UI in `ui.js`.
- Arcade games (Darts, Shell Game, High Striker, Chip Tower, Arm Wrestling, Wildman's Shuffleboard) can now be played free in practice mode (`ct68.js`): no stake, XP only, capped at 10 rounds a day.
- Riverboat Casino (Neon Bay) is now a stern-wheeler model: `lab-src/t3/world/scenes/riverboat.js`.

## Wardrobe v79 and Arcade polish v80
- Collection has three new tabs: Outfits, Hats (hats and headbands), Scarves (scarves and ties). Slots mix and match, from dirty (Dust Bowl Drifter, Mudlark, Tattered Scarf) through in-between (Rolled Sleeves, Newsboy, Varsity Scarf) to debonair (High Roller, Top Hat, Silk Cravat, The Count).
- Data: `lab-src/data/outfits.json` (single source; inlined into the game by `ct69.js`, fetched by the lab). 3D builders: `lab-src/t3/actors/outfits.js`. To add an item, add a JSON row; add a builder only for a new part shape. Grime adds a dirty texture, cheek smudges and flies.
- Arcade: `ct70.js` adds win streaks, best streak, haptics and a Pip/Pop line to every game's result; keyed by game id so new games inherit it.

## v81 notes
- Fisherman's Wharf and the Grand Wheel are real daily mini games (`ct71.js`). Mini Games card now launches Mini Golf / Shuffleboard directly (fixed: Port and Carnival are registered 3D scenes in the game, `ct67.js`).

## 3D skin v2 (phases 1-2)
- Avatars: `lab-src/t3/actors/rig.js` is a jointed chibi rig (legs, shoes, torso, arms, hands, head, 8 hair styles, skin tones seeded from the name) with walk and idle animation. `people.js` keeps the same API, and outfits (`outfits.js`) attach to the rig.
- Building exteriors: `lab-src/t3/world/arch.js` generates wall textures (brick / clapboard / plaster, world-scaled UVs), plinth, pilasters, cornice, door lanterns, striped awnings, side windows and three roof types (hip, gable, flat with water tower and rooftop gear). All trim is one merged mesh per building. Style is chosen from the POI id.
- Interiors (phase 3): `lab-src/t3/world/interiors.js`. Doors with a game behind them open a themed dollhouse room (shop, casino, pub, office, generic) built on demand beside the map; the usual action fires at the room's spot (counter, felt, bar, desk) and a Leave door returns you outside. Add a room kind with one entry in KINDS and a keyword in kindOf(). Collision inside uses `world.ov`.
- Next phases: lighting/materials pass, props and nature pass.

## Dialogue and ambience (v82)
- `ct72.js`: one conversation panel for the town, the 3D world, interiors and the menu (`menuChat` and `tw3Talk` both open it). Trust (the existing `PROG.met` / `trustLv`) unlocks topics: how they play, a daily tip (+XP, capped 60 XP a day from talking), backstory chapters (Acquaintance, Friend, Trusted) and, at Friend, real intel on their tendencies. Interior staff (Shopkeeper, Dealer, Barkeep, Clerk, Host) are talkable by tapping them.
- Lab: `world/life.js` (birds by day, fireflies at night, pollen motes), and golden-hour / dawn grading in `core/config.js` (automatic clock, or force with `&ph=dusk|dawn`).

### Signature dialogue (v83)
Each main character now has their own greetings per trust level, play-style speech, tips, four backstory chapters, gossip and one special scene (Sady quiz, Ronnie boots fund, Dennis donk whisperer, Wildman bad beat). Content lives in `ct72c.js` (`DLG_CHAR`); engine in `ct72.js`.

### Tees and cardigans (v84)
22 tees (cute patterns, joke/comedy tees, fictional sports and brand-style prints) and 10 cardigans, as two new Collection tabs. Data in `lab-src/data/outfits.json` (`pat` tiles and `print` SVGs, shared by shop preview and 3D). Logos are original, not real marks.

### Unique interiors (v85)
Home, School, Tournament Hall and Back Alley now have their own rooms (couch and fireplace, chalkboard and desks, trophy stage and bracket, bins and barrel table) instead of the generic room.

### Hand of the Day polish (v86)
Equity-vs-price meter, Pip/Pop reaction, 7-day result dots on the card, and unlimited practice hands (3 XP per correct, 30 XP/day cap). `ct73.js`.

### Nature pass (v87)
Round broadleaf trees mixed in with conifers (three tinted blobs per tree) and a vertex-shader wind sway on all foliage, with no per-frame JS cost.

### Props, prints, rain (v88)
Street furniture (benches, planters, hydrants, crates, barrels, mailboxes) beside building doors, merged into one mesh with small solids (`world/streetprops.js`). Bigger chest prints on tees. Rainy days (bay, random elsewhere) give your character an umbrella in the outfit accent colour.

### Weather, statue (v89)
Weather adds storm (heavy rain, lightning, faster wind) and fog days; snow now settles on the Creator statue. The Naite statue (`world/statue.js`) is a heroic monument in Poker Town and Sovereign City: striding figure, pointing arm, windblown cardigan, Bang Bang tee, green crocs, tall plinth, banners, floodlights, and Pip and Pop minions bowing in reverence. `&wx=storm|fog|snow|rain|clear` forces weather for testing.

### Naite minions and vaudeville (v90)
Pip and Pop clones roam every town (`world/minions.js`) and gather around the Naite statue, running vaudeville routines (patter with rimshots, pratfalls, spit-takes, "Slowly I turned", can-can tribute and curtain call) and mostly praising Naite. Tap a minion for a personal tribute. Drone tour video added to the trailer folder.

## Softer particles (v91)
Square point sprites (leaves, snow, fireflies, embers, sparkles, dust, stars) now use soft round glow textures at lower opacity, so they no longer flicker as hard pixels.

## Smoother graphics (v92)
MSAA antialiasing on all tiers, up to 1.5x pixel ratio on mobile, 2048 shadow map; statue kept big (town 1.25x, Sovereign 1.5x).

## Carnival games and Ferris wheel (v93)
Carnival Row now has four midway booths (Ring Toss, Whack-a-Mole, Can Smash, High Striker; game/carnival/) and a rideable Ferris wheel (walk to its base, tap Enter, Get off any time). XP only, capped per day. Add a booth by adding a GAMES entry in game/carnival/games.js and a c:<id> POI in world/pois.js.

## Prizes, wheel show, pilgrimage (v94)
- Carnival booths award tickets; the Prize Counter (south midway) trades them for wardrobe items (cosmetics only).
- Ferris wheel: night rainbow light show, Pip and Pop banter, fireworks at the top.
- Naite Pilgrimage: a statue or shrine in all six towns; visit each for XP (+bonus for all six), Pip and Pop point to the next.
- Low-end phones (<=4 cores or <=2 GB) skip MSAA and render at 1x.

## Cinematic jetpack camera (v95)
Flying now drifts between low swoops and high overviews, pulls wide, and orbits the Naite statue when you pass it, the same language as the drone tour.

## Finale, seasons, midway, share (v96)
- Naite Pilgrimage finale: all six shrines unlock the Pilgrim title plus a Golden Naite tee and cardigan (Collection / Wardrobe) and a celebration with fireworks at the statue.
- Carnival: Daily Challenge (one game each day, beat its par for tickets + XP), new Duck Pond and Balloon Darts booths.
- Statue seasons: winter scarf and beanie, spring flowers, summer sunglasses and lei, autumn pumpkins; fireworks on holidays (test with &fw=1, &season=).
- Share: camera button (top right in the 3D town): photo or 5 second clip with a Poker Pound card, via the phone share sheet or download.

## Specialist pass (v97)
Four specialist agents: world art and sound (dusk glow, street life, ambient audio), poker/menu UX (play-now first, coach bubbles, tap targets, a11y), game design (Skee-Ball, Fortune Teller, 41 prizes, Postcard Tour), perf/QA (light-beam recompiles fixed, HUD layout, carnival and ride bugs).
Mobile audit: python3 t90_audit.py

## Specialist pass 2 (v98)
- Props: procedural scenery, signage, pier/boats, swamp lanterns (lab-src/t3/world/scenery.js).
- Crowds: ambient townsfolk with idles, night statue crowd (world/crowd.js).
- Audio: generated poker/menu SFX (ct77.js), town foley, per-booth sounds, autoplay fix.
- QA: trees now render, shared interior lights, tap targets >=44px, labels, duck message, hand-eval cross-check (t92_handeval.py), repeatable audit (t90_audit.py).
- Evaluated, not adopted: postprocessing, three-mesh-bvh, yuka.

## Story build (v99)
Story arc per DESIGN_BIBLE (kept outside the deployed folder): PROG.story + window.ST (ct78), Next Up / Pound / Codex, Naite's Tells + regulars + plaque (ct79), Gilded Hand / Iron Order encounters + Rival (ct80), Act 5 finale with two endings (ct81). Content is data in story/*.json. Preview endings with ?ending=A|B|flow.

## v100
Feel pass (ct82): raised/pressed buttons, recessed 16px inputs, pill switches, drag-to-close sheets, motion timing. Outdoor collision re-enabled (interior hook no longer masks it; statue collision shrunk to the plinth). Story flow fixed: three Rival meetings now advance Act 3; scripted flow test t100_flow.py.

## v103: the big round
Finale writing + Pound drawing (ct84), Deep content (ct86), weekly events (ct87), Table Tells (ct85), The Long Table / endless chapters (ct88), Pip's lessons (ct83), epic moments (ct91) and epic skies (lab epic.js), super-fun biking (lab bikefun.js, ct94), app-wide UI/UX pass (ct93), Poker Only play style with story playable from poker (ct92), all cosmetics open in the Collection (CX_OPEN in ct30). Tests: t79, t100_flow, t104_pokeronly, t102_endless, t105_bikes, t111_ux, t92_handeval, t90_audit.

## v104
Performance pass (ct95: governor tiers, Performance setting, minified lab, idle unload, layout fixes), Hand coach + history + leaks + drills (ct96), bot personalities + difficulty ladder + tournament polish (ct97), share cards + invite sheet + emote polish (ct98). Perf harness: t106_perf.py; bot simulation: t112_botsim.py; coach math: t112_math.py.

## pp-v91 — Trust build
- Settings → About shows "Version pp-v91 · date · hash" and a "Run self-test" link.
- `/selftest/` page: loads the game in a frame and checks menu, progress state, hand evaluator, layout/tap sizes; green = deploy is healthy.
- `/version.json` lists build, hash and data files. After deploying, open `/selftest/` and `/sw.js` to confirm.

## pp-v92 — Lab speed
- NPCs: limbs are one skinned mesh, hair/outfits merged: ~30-40% fewer draw calls per scene (town 292→214, bay 534→344).
- Scene textures re-encoded as WebP: scene JSON 4.4 MB → 1.6 MB; old-browser fallback files are `*.png.json`.
- Low graphics tier halves ground texture memory.

## pp-v93 — Faster start
- Game script moved from inline to deferred `app.js` (index.html 1.5 MB → 55 KB); DOM-ready ~1270 → ~780 ms on a throttled phone profile; a slow CDN no longer blocks first paint.
- `app.js` is precached by the service worker. Set PP_NOMIN=1 to skip minify when building.

## pp-v94 — Town hotfix (phone)
- FIXED: taps/drags did nothing in the 3D town (an empty placeholder canvas sat over the real one). Movement, tap-to-talk and bike steering work again.
- Camera: steeper on portrait phones so tall buildings stop hiding your character; intro "reveal" shortened to 3.4 s and runs on real time (was minutes on slow frame rates).
- Taps on rooftops/walls now walk to the nearest reachable spot instead of doing nothing.
- Fewer townsfolk on phones (ambient crowd and night crowd trimmed).

## pp-v95 — Rivals II + card-room lessons
- Second Rival ladder: Hester Quill, Dex Ocampo, Verity Crane (Codex → Rivals). Practice-chip matches, XP/titles only; Poker Only shows a plain "Rival table".
- 3D card rooms: Pip's lesson board and Table Tells (tap a seated regular, call Strong/Weak/Bluff). XP only.
- Bike ramps/pads added in tight towns (plaza, fair, port, bay, sov).

## pp-v96 — Tap marker + roomier camera
- A pulsing ring marks where you tapped; it follows the target and fades when you arrive.
- Camera pulls back further (more when boosting/biking) so the view is less cluttered.

> **TODO before release: re-lock the jetpack.** `JET_TEST = true` in `lab-src/t3/main.js` unlocks it for testing; set it to `false` so it is earned with chip laps again.

### Chip Hunt (pp-v97 change)
Each town hides one set of chips (same spots every visit, partial progress saved). Collect them all and the town is cleared for good: XP once, no respawn. Clearing chips in 3 towns unlocks the jetpack (currently force-unlocked by JET_TEST). Planned: fold chips into a per-town Journal alongside secrets, Ribbon Run, regulars/story and stamps so chips are one small part of exploring.

## pp-v98 — Roomier towns, guide mode, one-time chips
- Towns are ~1.7x bigger with bending roads, open lots, varied roofs/heights, landmarks; haze resized to fit; tap marker; roomier camera.
- Pip & Pop guide card: dimmed, paused town; top buttons stay; spotlight + camera pan to a place; Settings → "Pip & Pop guidance" (Full / Key moments / Off).
- In-world door cues (mats, glow, near-door plaque) and a Places list on the big map.
- Chip Hunt: one permanent set per town; 3 towns cleared = jetpack (JET_TEST currently unlocks it for testing; re-lock before release).

## pp-v99 — Native-style auto updates
- The installed home-screen icon now checks for a new build on launch, when the app returns to the foreground, when the phone goes back online, and every 15 minutes. When a new build is ready it reloads itself at the main menu (or when the app is in the background). Mid-hand it shows an "Update ready · tap to refresh" chip instead and never interrupts play.
- `vercel.json` makes sure `sw.js`, `version.json` and `index.html` are never cached by Vercel's edge or the browser.
- Every release must bump the cache name in `sw.js` (the build scripts already do this); that is what triggers the update.

## pp-v100 — Shut campaign doors, mini golf fix, prompt fix
- 3D town: buildings that host campaign matches are shut (dark shutter, CLOSED sign) until the menu says that match is open; boards, shops and cash rooms stay open. Opening a door shows a glow and a Pip line.
- Mini golf: Enter appears anywhere on the course and tapping the course walks you to the entry.
- Door/Enter prompt is re-checked every frame, so it comes back after chatting with someone nearby.
- Auto-update (pp-v99) included.

## pp-v101 — Story chapters, Ivey, readable Pip & Pop tour
- Five linear story chapters with a decision after each finale, two endings (Commons / Dissolve). Vega is now Wildman; the Rival is now Ivey.
- Campaign matches and their town venues open strictly in order, in menu and town alike.
- Full tour on phones: the card now fits the screen, scrolls inside itself if needed, keeps Back/Next pinned and visible, uses the full height, and the text is about 40% larger. Story popups no longer interrupt the tour.

## pp-v102 — Town animals, Ivey
- Lilly is now a real 3D dog who roams the towns. Pet her for hearts and small XP (capped per day), build friendship levels 1-4, and she follows you at level 3. New ambient animals: Simone the cat (Neon Bay), seagulls (Port Meridian) and pigeons (Sovereign City). Settings: "Lilly & town animals" Roam / Off. Poker Only has a Lilly card in the menu.
- The rival is just "Ivey" everywhere (no last name).

## Editing the cast

Every custom person (the real poker friends, the kept regulars, the rivals) lives in ONE file: `story/cast.json`. No code mentions a person by name.

To change someone, edit their entry and rebuild (`bash build.sh`):

- `name` is the in-world name. `custom.nickname` overrides it everywhere (name tags, chat, tables, story text). `custom.bio` replaces the profile bio. `custom.lines` adds your own chat lines to the person's list.
- `look`: `emoji` (face), `fit` / `head` / `neck` (ids from `lab-src/data/outfits.json`), `hair` (hex), `hairStyle` (short, bun, spiky, long, curly, bald, parted), `skin` (0-5 or hex), `build` (kid, tiny, normal, tall, big), `acc` (shades, glasses, cig, cigar, phone).
- `style`: `base` is an existing bot preset (rock, tag, lag, station, bluff, timid, trap, gambler, bal, nit ...), `over` tweaks its numbers (t tightness, a aggression, b bluffs, f folds, d think time in ms), `skill` 1-5 nudges how sharp they are relative to the table's difficulty, `swing` makes them change gear when they are ahead (Toodles, Bomber).
- `tell`: three small gestures for strong / weak / bluff hands (used by Table Tells) and one line `l3` for friendship level 3.
- `lines`: 4 to 8 chat lines. A line is a string, or an object `{ "t": "...", "when": { "ch": 3, "tempter": "gilded", "side": "dennis", "met": 5 } }`. Adding `"ref": "<id>"` marks a line about another person (spouse, sibling, crush).
- Rated lines: put `"r": 1` and a `"tame"` alternative. Settings, "Mature humor", off swaps in the tame version. Never use slurs or bigotry, explicit sexual content or cruelty; these are affectionate portraits.
- `home`: `{ "scene": "port", "slot": "Shark" }` takes over a placeholder in the town's scene file (`was` lists the old placeholder names everywhere else in the game); `{ "scene": "town", "at": [x, y] }` adds a new person at that spot (design-space grid, before the layout spread); `"regular": "<key>"` makes them the story regular of that slot (they stand by the statue and carry that quest).
- If you rename a person that is a story regular or a rival, run `python3 cast_sync.py` to copy the name into `story/regulars.json` and `story/rivals2.json`. The build tells you if they disagree.

Test: `python3 t143_cast.py http://localhost:<port>`.

## pp-v103 — Cast, prompt manager, story tasks, calmer bars
- 32 new custom characters across the towns plus Butch, all data-driven from story/cast.json (see "Editing the cast"). Settings has a "Mature humor" toggle.
- One prompt manager in the 3D town: a primary action button plus up to two small chips, fixing prompts that went missing near NPCs.
- Chapter tasks now work in the 3D towns (quiet chapter chip, tap for what's next).
- Cleaner chrome: matching quiet icons and spacing on the menu bottom bar and the town top bar, with Menu gently emphasised in town. The game chip column moves aside in town so it does not cover lab chips.
- Ivey is he/him throughout.

## pp-v104 — Raw R-rated cast
- The whole cast is now R-rated (13 to 16 lines each, heavy banter, cross-cast ribbing). No Mature humor toggle and no clean versions.
- Skeet is a lovable low-key weed smuggler (church bus, a guy at the border).
- Standing weight budget (check_budget.py) added to every build; first-load script trimmed slightly.

## pp-v105
- Lighter load: first-load game script cut from 536 KB to 331 KB gzipped. Story, cast, dialogue, coach, social, bot AI, rivals, endings and other non-critical blocks load in the background (pkg/late/g1-g4.js, cached for offline). Collection tab opens first and fills on the next frame. Target was ~250 KB; not met yet.
- Town HUD: Menu, minimap, one goal chip, bike button; everything else in the Town Journal drawer. One short arrival card. Camera less steep, smaller avatar, lighter weather particles at low tier.
- Cast: 11-14 R-rated lines for most keepers (cast.json + castx.json loaded on idle), Raymond moved to Poker Town, Casino Night bossed by Liz, hand-end win/lose/bet talk for 11 bot styles.
- Known: t145 town HUD test fails a few checks (goal-chip timing, Escape closes Journal); open-table tap is slow in the load test; Shack friends still have no lines; not tested on a real phone.

## pp-v106
- Lighter load again: first-load game script 331 KB -> 152 KB gzipped (budget now 195 KB). Most of the game code moved into 5 background chunks (pkg/late/g1-g5.js); a tap on a button before they arrive is held and replayed. Menu paints about 1.4 s earlier on slow 4G.
- World state: each town is alive or rotting (Share = alive, Shortcut = rot; a later Share revives). Rotted towns look dim and grey in 3D, rides stop, NPCs shuffle and repeat one worn line. Menu mood follows the world (cosmetic). Replay loop: a new run keeps world, XP and wardrobe, resets the story; cast greetings change by run ("Back so soon?", "You again?"). Data in story/world.json.
- Skeet's Run: four short neutral errands in towns 2 to 5 (Town Journal row, quiet); Main Event rail shows your alive towns' people and Skeet's church bus (2D table only; the 3D arena is not populated yet). Data in cast.json `skeetRun`.
- Shack: all eight friends have their own lines plus story-reactive lines and lines asking about other town characters.
- Known: t145 town HUD test still fails sometimes (a second guide card can follow the arrival card; goal chip hidden while a card shows); open-table tap is slow in the test (software WebGL); not tested on a real phone.

## pp-v107
- Game page: one next step on the day-one menu (Profile, Quick Seat, Town, one Next-up row); Hand Coach, Mini Games, Arcade, Lilly and the Pound unlock by progress; Tournaments and the Weekly Showdown live under Compete; no mascot bubbles over the table; money wording is chips and XP only; no second onboarding sheet.
- Town: exactly one entry card per visit (no race with the lab welcome); the 3D Main Event arena in Sovereign City fills from world state (alive towns send people, rotted towns leave an empty seat, Skeet's bus adds faces); per-town visible changes after each decision (diner, neon, cranes, wheel, skyline) and their rotted versions.
- First-load script 155 KB gz (budget 195 KB).
- Known: t142 flaky NPC-tap checks and a Journal that overhangs the screen by ~24 px in one scene at 390x760; some leftover "$" wording in Starlight Station and Sit & Go text; not tested on a real phone.

## pp-v108
- Sovereign City interiors and the Main Event arena were nearly black (the far-ridge, landmark and mist layers sat between the camera and every walk-in room). They are now hidden while you are inside a room, the arena has warm glow pools over the stage and rail, rail figures and the bus are larger, and the hall's rows are spaced so name tags do not overlap.
- Known: not tested on a real phone; the arena sits in the upper half of the screen with empty space below; other towns' interiors were not re-screenshotted; t143 occasionally fails once on a load-timing race and passes on rerun.

## pp-v109
- FIXED: cards dealing over and over from the first flop. The 3D table (ct51.js) gave all five board cards the same identity and kept their deal marker forever, so it re-dealt a board card about every 0.6 s. Board cards now have unique identities and each card can trigger its deal once. Measured: deals per hand now 10, 13, 14, 15 (one per card) where before it climbed to 28 and beyond. This bug was present in v104 and v106 too.
- A page-card deal/flip animation is now strictly one-shot (safety net against replays).
- New: a small "Something glitched. Tap to copy details" toast appears if the page hits an error; tapping copies browser, screen size and the error so it can be pasted to the developer.
- Known: the screen still re-renders more than it should on each action (feels jerky); hidden menu panels rebuild about 5 times a second while a table is open (older than v104). Not fixed yet.

## pp-v110
- Smoother table: the hidden menu panels no longer rebuild while a table is open (they were rebuilding ~5 times a second); they repaint once when the menu is shown again. The table no longer changes height on every turn (action bar and "Next hand" space is reserved; message line has a fixed height). Layout shift over a 30 s hand 1.06 -> 0.26 in the test.
- New test t149_flash.py: menu rebuild rate, one node per card per deal, 3D deal counts per street.
- Known: Pip tip boxes still overlap the top of the table; a few text nodes still rewrite unchanged text each render (no visible effect); two leftover "$" wording lines (Sit & Go, Starlight "bankroll"); not tested on real Safari.

## pp-v111
- Poker and the world are now separate doors. Poker only is a lean poker app: it loads only the poker chunk (p1.js), never the 3D town, story, cast, Pip and Pop or world timers. Poker-only JS 571 KB -> 216 KB gz; open table tap 681 ms -> 42 ms (test conditions); idle menu mutations 405 -> 20 per 10 s. The Town tab (or Settings > Play style) loads the world on demand and switches to Poker + Town and story.
- Poker-only default table is the smooth flat table; the 3D table is an opt-in Settings toggle ("Use 3D table (heavier)"). Existing choices are kept; Full mode still defaults to 3D.
- Known: a brand-new first visit still downloads the world chunks once before you answer the chooser, then reloads lean after "Poker only". A player whose Poker-only style exists only in the cloud (new device) loads the full page until they toggle it. The Pip tip banner still overlaps the table header text. Not tested on real Safari.

## pp-v112
- Table screen rebuilt on a fluid grid with reserved zones (td/table.css, td/engine.js, DESIGN.md): no overlaps by construction; overlap detector clean over 11 viewports x 19 states (t151_tabledesign.py).
- Calm table: review-this-hand and all-in confirm removed; Table helpers (hand strength, odds, reads, emotes, banners, Pip & Pop, tips) are in Settings and OFF by default; toasts held until the menu.
- Poker-only first visit is lean (no world download, no reload), cloud style honored, Town works offline after first visit, money wording replaced by chips, flat table no longer boots WebGL.
- Known: t149_flash 3D deals-per-street check is flaky (sampling artifact; card nodes verified created once). Not tested on real iPhone/Safari. td.css not precached.

## pp-v113
- Returning players see their own profile on the first frame (local snapshot; skeleton if nothing is known), cloud sync updates in place; no Guest/Lv 3 flash; hero button label no longer flips; load layout shift ~0.27-0.43 -> ~0.00.
- Table paints complete on its first frame (fixed a latent TW error / render-before-hide ordering). The empty-table frame from the recording was not reproduced locally, so not confirmed fixed.
- Desktop (>=900 px): two-column menu, side nav rail, fluid Town/Compete/Collection/Profile; mobile pixel-identical to pp-v112.
- Known: first load after this update shows the skeleton once; helper bubble can still overlap cards on phones; "Promoted to Side Hustle" toast can overlay the account card; t149_flash 3D check flaky; not tested on real devices or real Supabase latency.

## pp-v133 (round 37, Town camera)
- Town camera tightened again (dist 8.6 wide / 9.2 tall, pitch .70/.82): the player is ~14% of screen height in the open, ~17% at doors; building occlusion still clears the awning at the casino. t115_town3d and t145_townhud now wait for the lazy world chunk (they predated it) and pass.

## pp-v132 (round 37, atomizing the games, step 3)
- Betting structure is one object: `BETS` {nl, pl, lim} with `cap(p)`, `fixed`, `maxRaises`; `BET()`/`betCapped()` replace the scattered `g.lim`/`RC>=4` checks in `plCap`, `act`, the raise button and the "Capped" label.

## pp-v131 (round 37, atomizing the games, step 2)
- Evaluators are a table (`EVALS`: hold/omaha/stud/razz, chosen by `evalKind`); `hiLo`/`studEval` are lookups; one `lowKey` replaces the copy-pasted 8-or-better qualifier. Courchevel's quirks are game data (`pb`, `fl`) instead of the `cv` flag.

## pp-v130 (round 37, atomizing the games, step 1)
- Street scripts are data: `streets(g)` returns each game's streets (board games flop/turn/river with a discard hook for pineapple/Irish, draw round, stud 4th-7th). `advance()` walks it; `advStud()` is gone (its body is `studStreet`); shared helpers `nextToAct`/`resume`. No st/dr/cv/pa/ir branching left in `advance()`.

## pp-v129 (round 36)
- Font sizes snapped to a 12-step scale (40 -> 12 distinct); CSS colours snapped to a 96-colour palette (tools/snap.py, tools/palette.json); SVG icon sprite (ppIcon) on tabs, Town list, Friends, Random game.
- Town camera is closer (GTA-style follow view: fov 38, dist 8.6/9.2, pitch .70/.82).
- 9-handed is the table limit (seat picker, create clamp, layout engine slots). Chopped pots: gold SPLIT tag + "N each" in the pot-row banner and a toast naming the winners (WIN.sp). Table polish: stacks in big blinds (tap your own stack number), short names + hidden emoji badge on 8-9 seat tables, opponents' last action above the seat, folded seats dimmed harder, thicker gold ring on the seat to act.

## pp-v127 (round 35, style guide)
- STYLE_GUIDE.md plus a living page at /styleguide/ (colour, type, buttons, cards, sheets, forms, spacing/radius).
- td/ui.css (shipped inside td.css): new tokens (--pink, surfaces, glass, state colours, type weights, motion, app z-layers) and opt-in pp- components (text, stack/cluster/split/grid, buttons, cards, rows, chips, tabs, sheet/dialog, forms). Nothing existing is restyled.
- ppEl (element builder) and ppSheet (modal) in core JS, for new code; the lean menu stub now uses ppEl.
- tools/style_audit.py with style_baseline.json: counts literals, off-scale sizes, duplicate rules; build warns when a number gets worse.

## pp-v126 (round 34, Town loads only when asked)
- The whole Town/world code set (about 350 KB gzipped) no longer loads with the menu. It loads when you tap Town, Go on a town, or the Story/Arcade row. First load drops to about 250 KB on the wire (menu visible about 1.6 s on the slow-phone profile).
- The menu keeps its Town list (7 towns, same wording and unlock rules, locked ones grayed, Go on unlocked ones) and a Next up row (the real next campaign match from ppGoal) through small stand-ins (pct128.py). The real Next up, Story and Arcade cards replace the stub once the world is in.
- Loading Town shows Pip and Pop: a comedy bit plus a useful tip, rotating, only if the load takes longer than a blink (about 0.35 s); it stays at least 1.1 s once shown so it never flashes.
- Pip and Pop no longer jump out over the menu by themselves: no help-button nudge on menu screens, no idle/Collection/level/unlock cameos on the menu, no first-visit menu/Collection guides. They still appear at tables, in Town and from the help button.
- Tests: t158_lean.py (new). The test rig now loads the world set after each page load unless TD_LEAN=1; t148 and the self-test page wait for the world set.

## pp-v124 (round 32, lean load)
Measured on a throttled phone profile (1.6 Mbps, 150 ms latency, 4x slower CPU), local server with gzip:
- First visit: the first 25 seconds used to make 149 requests and pull about 3 MB more in the background (the offline copy of the 3D Town: 122 files). Now 19 requests; the Town copy is fetched only after you open Town for the first time, and only on a fast unmetered connection (never cellular, Data Saver, or a browser that does not say, such as iPhone Safari/Brave; Town still works, it just downloads its pieces as you go). Menu visible 1.7 s, taps live 3.8 s (unchanged: 605 KB gzip before taps work).
- Repeat visits: the app, the stylesheet and the six late chunks have a content hash in their URL, so the service worker now serves them from its cache without asking the network (it used to ask the network first and wait up to 2.5 s on a slow connection before using its copy). Repeat visit server requests: 111 -> 6. Those files live in their own cache that survives updates, so an update only downloads the chunks that changed.
- Tried and dropped: preloading the late chunks from the HTML (it made the menu appear 1.9 s later because they share bandwidth with app.js); renaming local variables in the minifier (the gzip size got bigger).
- Known: not measured on a real phone; the first visit is still 605 KB gzip (Vercel sends brotli, which is smaller); the next real saving is splitting the story/arcade code so it loads when opened.

## pp-v122 (round 31f, desktop Play card)
- Desktop keeps the pp-v119 layout (Next up across the top, Play card and Friends beside the Campaign, New to poker under the Town list).
- Fix for the dead space under the Player card: the Play your first hand card is slimmer (padding, title and button sizes trimmed, no min-height) and the Player card stretches to the same height, so the two cards line up. Friends and private tables gets full rounded corners (it no longer joins the Play card).

## pp-v117 (round 31b, menu polish)
- Friends and private tables header uses the Campaign header's font, size and colour.
- More options is always open and laid out for a phone: Stakes label above its picker, switches with readable text, password box fits (long placeholder ends in an ellipsis).
- Unlocked towns have the pink outline and pink button; locked ones stay gray.
- Known: not tested on a real iPhone.

## pp-v116 (round 31, townlist)
- The menu's Town card is now the list of towns: Poker Town, Neon Bay, Port Meridian, Carnival Row, The Shack, Sovereign City, Your Home. Locked ones are grayed with a lock and what unlocks them. Any unlocked town (visited, or its campaign gate cleared) has a Go button that starts you there. The list redraws when a campaign stage is cleared. The single Town button is gone.
- Left-handed layout starts Off for everyone (new setting key pp_left2; an old saved On is ignored once, the toggle still works and is remembered).
- Known: not tested on a real iPhone; The Shack stays secret until found; 3D own-seat tap not done.

## pp-v115 (round 30, menuorg)
- Table: more room above the action pills; Leave asks first ("Leave table?", Stay is the default; Esc and Back = Stay); the settings gear moved to the right of the header; tap your own seat to open your profile (flat table; the 3D table is not wired yet).
- Menu: Play now + Friends/private tables are one card at the top, Campaign right under it, then the rest; Lilly is gone from the menu (cameo, card, tile, toast; she stays in Town; Settings row says "Town animals"); Mini Games and Arcade are one Arcade card.
- Campaign sync: the menu Campaign card shows the story chapter, next goal, the five towns (alive/rotting) and Skeet's Run, with Continue in Town; the Town tab lists the campaign stage and links back to it.
- ONE mode: 'Poker only' / 'Poker + Town' and the first-run door chooser are gone. Everyone (old poker-only profiles too) gets the one menu: Play now + Friends/private tables, Campaign (playable from the menu; Town is optional), Arcade, Coach and the rest. Flat table is the default. No first-run welcome sheet in front of the menu. The loader no longer has a poker-only 'lean' subset.
- Known: not tested on a real iPhone; the 3D table's own-seat tap is not done; Continue in Town opens Town (at the next objective's town when known), not a specific spot.
- Rebuilt after an environment reset: late_split.js, late_match.js, cast_lib.py, h.py were recreated (output byte-identical to pp-v114); cast_sync.py is still missing.

## pp-v114
- Leave/back button on every table (one tap, no confirm; Esc and browser Back also leave); "Leave table" row at the top of Settings.
- Settings rebuilt as one grouped sheet (TABLE, TABLE HELPERS folded, SOUND, DISPLAY, HELP, ACCOUNT & DATA, ADVANCED folded) with visible X, Esc, tap-outside and swipe-down close; centered panel on desktop; opaque so nothing shows through.
- Hand strength under your cards ON by default (stays off if you turned it off); other table helpers still off.
- Table text roles (bold name, gold stack, action pills, pot pill, accent hand-strength pill), even 4/8 px padding, stud/draw on the same grid as hold'em, no ghost "+ Bot" seats, desktop table scales up (names/pot ~18 px at 1920).
- Pip tip bubble no longer sits over menu cards; menu settings gear tappable on phones; version label now matches the build.
- Known: t152 all-in check and t149 3D per-street check are flaky; 3D table not checked on a real device; Full-mode table no longer has the perspective tilt; index.html.gz has only ~400 bytes of budget left.
