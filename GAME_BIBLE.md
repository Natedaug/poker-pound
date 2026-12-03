# Poker Pound: the big picture (v1, living document)

> **Story update (Nov 17):** the story plan was reworked. See `STORY_STRUCTURE.md`: five linear town chapters (each: town tasks, campaign finale win, a decision), Vega replaced by Wildman, the Dennis/Wildman pick decides which tempter approaches you, the Shack has no story and only reacts. Where this file's story sections (5, 11, 12) disagree, `STORY_STRUCTURE.md` wins.

This is the plain-English map of the whole game: what it is, how the pieces fit, and why. It is written so a new teammate (or future us) can understand the game without reading code. The older `DESIGN_BIBLE.md` covers the Naite story in detail; this file covers everything around it.

Status words used below: **Built** (in the game now), **Partly** (exists but is being reshaped), **Planned** (agreed, not built), **Open** (a question we have not settled).

---

## 1. What the game is

Poker Pound is a mobile-first poker game with a living town around it.

- **Poker is the heart.** Everything else exists to give the next hand meaning.
- **The town is the world around the table.** You can walk and bike through it, meet people, find things. You never have to; a "Poker Only" play style skips it.
- **The story is the reason to care.** A legend (Naite) and a community idea (the Pound) sit underneath the poker, and your choices decide how it ends.
- **Rewards are XP and cosmetics only. Never bankroll.** Nothing in the town, story or side activities can change your chips.

The one-line theme: **nobody wins a long game alone, and the table includes everyone sitting at it.** The tone is warm and a little funny, never preachy. We are not dogmatic: the game describes what happened and lets the player draw conclusions.

## 2. Who it is for (three players, one game)

1. **The poker player.** Wants a solid table, many game types, tournaments, good bots, a clean UI. Picks "Poker Only" and gets exactly that, with the campaign as a ladder and the Rival table as an optional challenge. Story and town never interrupt them. (Built)
2. **The explorer.** Wants a charming place to wander, secrets, bikes, people with small stories. The town should feel natural and discoverable, not a grid of labels. (Partly: layouts being opened up now)
3. **The story follower.** Wants the legend of Naite, the Rival, the choices and the ending. They get it through the menu or the town, and the two stay in sync. (Built)

The rule: **every feature has to work for the poker player alone, and be richer if you also play the town and story.** Progress is one shared record, so it does not matter where you earned it.

## 3. The shape of a play session

1. Open the game. The menu shows **Next Up**: continue the story, today's quest, and one collection goal.
2. Play poker (cash tables, tournaments, the campaign, the Rival table, the Long Table). Hands earn XP, rank, and sometimes story beats or lessons.
3. If you want, walk into town: talk to people, read the statue's plaque, ride the Ribbon Run, find secrets, step into a card room.
4. Pip and Pop (your two guides) speak at key moments, and in lighter ways if you allow it (see section 8).
5. Everything you did feeds one profile: rank, XP, cosmetics, story flags, the Pound.

## 4. The world

Five main towns plus a swamp shack, each with its own look and poker tier. The campaign unlocks them in order; a "master key" currently opens roads for exploring (testing aid).

| Town | Flavour | Poker tier / campaign page |
|---|---|---|
| **Poker Town** (start) | Friendly main street, statue in the square | Home Games |
| **Neon Bay** | Boardwalk, casinos, rain and neon | Casino Circuit |
| **Port Meridian** (the Port) | Docks, tours, short-deck and pubs | World Tour |
| **Carnival Row** (the Fair) | Carnival games, big wheel, Big Top tournaments | Mixed Games |
| **Sovereign City** (the Skyline) | Gold and glass, top tables, the finale | Stud and H.O.R.S.E. |
| **The Shack** (the swamp) | A trailer in the bayou; dark, quiet, strange | Hidden matches |

Roads between towns open as you progress through the campaign (checkpoints at stages 7, 14, 21 and 28; Sovereign City also needs the story's Act III).

**Direction we are taking the 3D towns (Partly):** bigger, looser, more natural. Bending streets, open plazas, buildings of different shapes and heights, little landmarks to discover, a lighter camera, and a tap marker so you always see where you sent your character. Signs and cues should be part of the town (shop signs, lit doorways, props), not floating interface labels. An optional town map sheet is the only explicit lookup.

## 5. The two story threads (and how they fit)

There are two threads. They share characters and places, and they should feel like one story.

### Thread A: the Campaign (Dennis vs Vega) (Built)
The original career plot. You rise through the towns; in Neon Bay you choose to back Dennis or Vega; the finale in Sovereign City changes with your side and whether you win. Sady, Dennis, Vega and the regulars react to your choice. This is the *what happens* of your poker career.

### Thread B: the Legend of Naite (Built, being extended)
The meaning layer. The town's statue plaque is worn blank. Over five acts you piece together who Naite really was and what the "pound" (a shared pot anyone could draw from in a bad week) was for.

| Act | Where | What happens |
|---|---|---|
| 1. The Cold Open | Poker Town | First hands with Pip, meet the regulars, win a hand, read the blank plaque |
| 2. The Road | Port, Fair, Swamp, Bay (any order) | One of Naite's Tells (a story fragment) per town, found at its statue |
| 3. The Rival | Any town | Ivey, one rank above you, remembers every hand. Beat her three times |
| 4. The Twist | Any town | The fragments assemble: Naite did not cheat; Naite read the whole table, and the table included everyone |
| 5. The Skyline | Sovereign City | The top table, the final offers, the ending at the statue |

**How A and B relate (Open, needs a decision):** the simplest reading is that Thread A is the plot you live and Thread B is what it *means*. Dennis and Vega are two ways to play (and two ways to treat people); the Naite fragments reframe that choice. We have not yet written the explicit bridge, for example: which side you backed colours which tempter speaks to you, or Dennis and Vega each hold one fragment. Decide this before writing more story content.

### Cast
- **You**: a reluctant heir, mostly silent; your choices speak.
- **Pip** (believer, warm, over-explains) and **Pop** (veteran, dry, protective): your guides. They disagree sincerely and are both right at times.
- **Naite**: heard only through fragments; dockhand, organizer, table-reader. Neither saint nor cheat.
- **Rivals**: Ivey (the story Rival), plus the second ladder: Hester Quill (rock), Dex Ocampo (maniac, bike courier), Verity Crane (trickster). Each has a tell to learn, a memory of you, and a small arc.
- **Regulars**: each town has people with small needs; helping them builds friendship and unlocks cosmetics and story lines.
- **The tempters**: two fictional factions written as real people with real reasons, never cartoon villains. The **Gilded Hand** ("own it all") and the **Iron Order** ("keep it pure").

### The hidden value: Solidarity
One invisible number, shown only as the world's mood (more people, more lights, the plaque regaining words). It goes up when you top up the Pound, help regulars, decline a deal, share a win. It goes down when you take a tempter's deal or hoard at the finale. Thresholds are soft; a sincere late choice can still tip the ending.

### Two endings, no middle
- **The Commons**: the pound is full, the plaque is restored with every contributor's name (including yours), a long table with an empty chair for whoever comes next. Materialist hope: a better world is built by ordinary people organizing, not handed down.
- **The Dissolve**: the towns thin out one by one, the world comes apart at its edges, you end alone with the biggest stack in an empty skyline. Tragic, not a punishment screen, and the last choice can be replayed.

After the ending the game does not stop: the **Long Table** (endless mode) keeps the world open. The Naite story is the spine of the first run; it is not the cage.

## 6. How progress and rewards work

- **One ladder, three views.** Rank and XP look the same in the menu, at the table and in the town.
- **XP and cosmetics only.** Bankroll is never touched by quests, chips, lessons, tells, rivals or story.
- **The Collection is fully open** in the shop (all cosmetics visible); earning shows a ✦ mark.
- **The Pound** is a communal meter you can voluntarily top up with a slice of session XP (never bankroll), and draw from in lean spells.
- **Side content feeds the same profile:**
  - **Pip's lessons** (one idea per hand, tracked automatically)
  - **Table Tells** (spot a gesture before showdown for bonus XP and sometimes a story line; also playable in the 3D card rooms)
  - **Rival ladders** (practice-chip matches for XP and titles)
  - **Weekly event** and **Deep** content (extra letters and backstories when story intensity is set to Deep)
  - **Regular friendships**, **stamps and postcards**, **Ribbon Run** bike time trials with medals
- **Story intensity** is a dial: Light (banter and fragments only), Standard (full arc, default), Deep (extra letters and backstories).

## 7. Exploring the town: how the pieces should feel

The town is meant to be one small, fun part of the whole, never homework.

- **Chip Hunt (changed today):** each town hides one set of chips. Collect them all and that town is cleared forever: XP once, no respawn. Clearing chips in three towns earns the **jetpack** (currently force-unlocked for testing; re-lock before release). Chips are one small activity, not the main attraction.
- **Planned: the Town Journal.** One quiet page per town that gathers everything to do there: chips, secrets, the Ribbon Run, meeting regulars and finding the story piece, stamps. Exploring means filling a journal, not repeating a chore. The jetpack and other rewards should hang off *exploring a town*, not off chip counts alone.
- **Bikes** are for fun and speed: boost pads, ramps, rails, drifts, tricks, the Ribbon Run. Towns need wide, flowing routes for them.
- **Interiors** (card rooms, Shack, homes) have their own scenes; card rooms host lessons and Table Tells.

## 8. Pip and Pop: the guides

- They are helpers, so they are the exception to "less interface".
- **Guide mode (Partly):** when they speak, the town dims and pauses, movement is locked, the top menu stays tappable, and if they point at a place the dimming opens around it while the camera pans there and back. Skippable, never a trap.
- **A setting for how much they speak (Planned in this round):** Full, Key moments only, or Off (only essential story beats). Poker Only defaults to Key moments.
- They appear at key story points even when you avoid the town: the story is reachable from the 2D menu and stays in sync.

## 9. How it is built (macro view)

- **One game page** (`index.html` plus a deferred `app.js`): menu, poker tables, campaign, shop, story UI, profile. A service worker caches it; `/selftest/` and `/version.json` tell you what is deployed.
- **One 3D lab** (`lab3d/`, three.js): towns, bikes, crowds, endings. It talks to the game page by messages (`pp3d`), and the game page is the source of truth for progress.
- **Story content is data** (`story/*.json`: acts, fragments, regulars, factions, rival, rivals2, endings, lessons, tells, deep, weekly, longtable, botai). Tone can be rewritten without code.
- **One progress record** (`PROG`) holds rank, XP, story state (act, fragments, deals, solidarity, pound, friends, rival, ending) and is saved to the player's profile.
- **Performance:** quality tiers (0 to 2) with an automatic governor, shared geometry, WebP textures, towns that are stretched at load rather than shipped bigger. We aim to keep load light even as towns get larger.
- **Modes:** Poker Only, Standard and Deep; Light/Full guidance; story intensity. These dials must never break the shared progress.

## 10. Principles for anything new

1. Does it make the next hand matter more, or at least not get in its way?
2. Does it work for the poker-only player?
3. Is the reward XP or a cosmetic, never bankroll?
4. Is it one small part of the whole, not a chore to repeat?
5. Is it skippable and replayable?
6. Is the text data, not code?
7. Mobile first: 44px targets, light on tier 0, readable at 320px.
8. Poker, menu and town stay in sync.

## 11. Decisions we have made

- Exactly two endings; no middle ending.
- The finale is nice, but everything around it matters more.
- The game is endless after the story (Long Table).
- All cosmetics are open in the shop.
- Poker-only players get a first-class experience.
- Chips do not respawn; clearing a town is permanent.
- Labels in the town should feel natural (signs, doorways, props), with an optional map sheet.
- Pip and Pop pause and dim the town when they speak.

## 12. Open questions for the creator

1. **Bridge between the two threads:** how exactly do Dennis vs Vega and the Naite legend connect? (See section 5.)
2. **What unlocks the jetpack long term:** three cleared Town Journals? A story beat? Something earned through the Pound?
3. **Town Journal contents:** which activities count, and how many make a town "explored"?
4. **Length of a full first run:** is it a weekend, a month, or open-ended? What is the target?
5. **Should the Rival ever be unbeatable** (a loss that is part of the story)?
6. **Where do the tempters appear most:** in the 3D town, at the tables, in the menu, or all three?
7. **Social features:** how much of the story is shared with friends (private tables, weekly leaderboard), and how much is private?

## 13. What is currently in flight

- Natural, bigger town layouts and more varied buildings (merged, being refined).
- In-world signs and cues, a town map sheet, and the Pip and Pop guide mode with a guidance setting (in progress).
- Chip Hunt reworked to one permanent set per town (done, shipping next build).
- Planned next: Town Journal, a story bridge between Dennis/Vega and Naite, and re-locking the jetpack.
