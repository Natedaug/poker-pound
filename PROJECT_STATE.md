# Poker Pound: where we are and what we are doing (Nov 18, 2026)

This is the one page to re-read before every round. If a request or an agent drifts from it, this wins.

## Goal
A fun, smooth, adult (R-rated), mobile-first poker game. Poker, menu and the 3D towns stay in sync. The story: five towns, five decisions, two endings (Commons or Dissolve), the legend of Naite. Solidarity over shortcuts is the theme. A finished, not-sloppy game we can then improve.

## Standing rules
1. MOBILE FIRST, light and smooth: first-load budget in budget.json (check_budget.py runs every build; never raise it). Taps respond in about 100 ms. New data and features load lazily.
2. Rewards are XP and cosmetics only, never bankroll.
3. Never touch the kfamhub Supabase project.
4. Everything is R-rated and fiction: no toggle, no clean versions. Content line: no character promotes fascist, Nazi or Zionist views unless the story coherently counters them. Do not spend effort on content morality beyond that.
5. Natural, in-world labels. Pip and Pop are the guides; dim and pause the town when they speak.
6. Campaign matches are strictly in order (menu and town agree). Chips are one small optional part. Hide complexity until needed.
7. Every round: report honestly what is unverified or out of date. No claiming "up to date" without checking.
8. Method: specialist agents on clones, merge patches, rebuild, test, bump pkg/sw.js cache name, append to pkg/README.md, zip, send.

## Locked decisions
- Story: STORY_STRUCTURE.md (sections 2b, 9a, 9b). Chapters in order; each = town tasks, finale match (stages 7, 14, 21, 28, last), decision, Naite fragment.
- Dennis backs the Gilded Hand tempter, Wildman the Iron Order. Ivey is a Black man (he/him), at tables in chapters 2 to 4 and the final.
- Endings: Dissolve is a PUNISHMENT (dilapidated towns, zombie-like NPCs); Commons is hopeful (everyone working together, everything works out). The campaign is completable on any path; each town's state (alive or rotting) is tracked separately and later shared-table decisions can revive a rotted town; the player's path changes the world. Main Event table fills with your people by town decisions; Ivey has the last word in both. See STORY_STRUCTURE.md 9c.
- Replay loop: after an ending you can run the whole game again; world state, cosmetics, XP and friendships carry over, story progress resets; rotted towns can be revived, thriving ones can be burned by better tempter offers; unlimited runs with a counter the cast mentions; the menu shows world state cosmetically only (skin and mood, no text or logic). See STORY_STRUCTURE.md 9d.
- Skeet's Run: neutral weed-smuggling thread as optional side missions in town mode, 1 to 2 short missions per town in towns 2 to 5 (carry packages, meet contacts, distractions, chases), payoff: his church bus fills the stands at the Main Event.
- Cast: 32 custom characters plus Butch, all in story/cast.json (single editable source). Roster notes in CHARACTERS.md.
- Trailer and advert (after the build is final): vertical 9:16 for X, Facebook and texting; 15 s advert plus 60 s trailer; funny first, epic ending; real gameplay footage. See TRAILER_BRIEF.md.
- Jetpack stays unlocked for testing (JET_TEST) until the reminder on Fri Nov 27, 9am.

## Audit decisions (Nov 18, from AUDIT.md)
- Chips and XP only in all wording: no cash words ('bank your winnings', '$50,000', 'bankroll' go). 'Sign in to save your progress'.
- Menu: day one shows Profile, one 'Next up' row, Quick Seat and Town; Hand Coach, Pound, Codex and Lilly unlock by progress; Tournaments, Weekly and Showdown merge into one 'Compete' tab; one campaign card, not four.
- Town HUD: four things on screen (Menu, minimap, one goal chip, bike button); Chip Hunt, Secrets, Parking Lot, Ribbon Run, regulars live in a Town Journal drawer. KEEP the in-town Menu button (creator asked for it, the audit wanted it cut).
- Guide on entering a town collapses to one short card; no mascot bubbles over the table; no second onboarding sheet.

## Where things stand
- Shipped to you: pp-v103 (cast, prompt manager, chapter tasks in town, cleaner bars, Ivey he/him).
- Built here, NOT yet shipped: R-rated cast pass (cast2), Skeet weed lines, removal of the Mature humor toggle. Cast test (t143) rerun is in progress after the last edit.
- Out for review: loadlight agent (cut first-load weight, make taps smooth) and audit agent (blunt first-30-minutes playthrough, writes AUDIT.md).
- Queued: Skeet's Run build, then audit fixes (un-sloppify, make it fun), then the trailer and advert.
- Not verified anywhere: real phone frame rate, tour card, prompt stacking, animals, bike at speed, auto-update. Needs your phone testing.
- Known: app.js is heavy (about 552 KB gz; budget 556 KB, target about 250 KB). Some tests flaky under load (t122 guide, t115 casino door).

## Order of work (next)
1. Merge loadlight and audit reports. 2. Fix the audit's P0 and P1 items. 3. Skeet's Run and per-town story polish (Shack reactive dialogue, town changes after decisions, Town Journal). 4. Phone test round with you. 5. Trailer and advert. 6. Re-lock jetpack.

## DECISION 2026-11-26 (creator): split poker from the world
- One site, two doors. Poker (front door) is pure poker: smooth, fast, no town/story/lab/Pip&Pop code loaded, flat table by default (3D table stays as an opt-in setting). Town/Story is its own world experience opened on demand (Town button), calls the poker table as a game inside the world. Shared engine and shared save (XP, cosmetics, progress carry over).
- Reason: Poker-only carried town code (hidden menu rebuilt 5x/s, jerky layout, 3D table re-dealt cards from the flop, since v104); town was bent around the poker menu.
- EVERY round now includes a real-hand check: play a full hand with software GL on, count 3D deals (GL3.deals), take film-strip screenshots, LOOK. Tests that only check state are not enough.
- Round 25: `pokerlean`. Round 26 (after): `worldfront` (the town's own front end).
