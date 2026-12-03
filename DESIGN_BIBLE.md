# Poker Pound — Design Bible (v0.1, living document)

**Status:** draft. Everything here is a direction, not a law. When playtesting, feel, or the player's own reading of the story disagrees with this page, the page changes.

---

## 0. Principles

1. **Poker is the core verb.** Town, story and quests exist to give the next hand meaning.
2. **Mobile first, approachable first.** A new player sits at a table in under a minute. Depth is optional and arrives gradually.
3. **Rewards are XP and cosmetics only, never bankroll.**
4. **One ladder, three views.** Menu, table HUD and town always show the same rank and progress.
5. **Story is something the player does, not something they read.** Short beats, big moments, no lectures.
6. **Flexible, not dogmatic.** The theme is solidarity ("we make each other whole"), but the game never scolds. Players reach their own read of Naite. Tone dials (see §9) let story intensity scale from light to full.
7. **Poker, menu and town stay in sync.** Any new state (rank, quest, story flag) lives in `PROG` and is mirrored to the lab by postMessage.
8. **Modular.** Story content is data (JSON/JS tables), not hard-coded scenes, so beats can be added, moved or cut.

---

## 1. Premise

A **pound** is the shared pot Naite's town kept behind the bar: anyone could draw from it in a bad week, and everyone topped it up in a good one. Naite is long gone, the pound is empty, and the statue stands in the square with nobody sure what it is for.

You arrive broke and just want a seat at a table. Pip and Pop, your guides, tell two different Naite stories. By the end you find out which is closer to the truth, and that both were partly wrong.

**Theme in one line:** nobody wins a long game alone, and the table includes everyone sitting at it.

---

## 2. Cast

| Who | Role | Voice | Arc |
|---|---|---|---|
| **You** | Reluctant heir | Mostly silent; choices speak | Walk-on to torch-bearer, but only if you choose to |
| **Pip** | Believer, guide | Warm, eager, over-explains | Learns that believing is not the same as doing |
| **Pop** | Veteran, guide | Dry, tired, protective | Admits he stopped hoping because he was afraid of being let down again |
| **Naite** | The legend | Heard only through fragments | Dockhand, organizer, table-reader; neither saint nor cheat |
| **The Rival** | Recurring opponent, one rank above you | Sharp, funny, sympathetic | Mirror of you; could be a friend by the end |
| **Town regulars** | One small need per town | Each distinct | Friendship levels unlock cosmetics and story |

Pip and Pop disagree sincerely and are both right at times. Neither is a mouthpiece.

---

## 3. Story arc (five acts, flexible order after Act 1)

Acts map to the existing towns/scenes. After Act 1 the middle three towns can be played in any order; the game checks flags, not sequence.

### Act 1 — The Cold Open (starter town)
- Tutorial table with Pip (one concept per hand: position, pot odds, folding).
- You can walk away at any point. If you stay, it's for a person, not a prophecy.
- Hook: the statue's plaque is worn blank, and Pop mutters "it used to say something."

### Act 2 — The Road (the middle towns, any order)
Each town gives one **Naite's Tell** (a story fragment) after you beat or befriend its table boss, and one **tempter encounter** (§5).

| Town | Fragment | Gameplay flavour |
|---|---|---|
| **Port / Dockside** | Naite as a dockhand splitting a week's pay when shifts were cut; the first pound was a hat on a barrel | Tight, grinding table; port regulars |
| **Fair** | Naite's wheel and booths were run as a co-op: everyone staffed a stall and everyone ate | Carnival games, tickets, prize counter, ferris wheel |
| **Swamp** | The town that never had a pound: what happens when everyone guards their own stack | Dark, quiet, lantern-lit; loose, paranoid table |
| **Bay** | Naite organizing the crews; the first strike won by refusing to deal | Aggressive table; group challenges |

### Act 3 — The Rival
The Rival appears one rank above you in a different town each time and remembers your hands ("you folded that last time"). They are written to be likeable. The rivalry is about two ways to play, not good against evil.

### Act 4 — The Twist
The fragments assemble: Naite did not cheat and was not a genius. Naite read the table, and the table included everyone sitting at it. This reframes the poker skills you've been learning (reading opponents, position, patience) as the same skill as caring about the people at the table.

### Act 5 — The Skyline (final town, skyscrapers)
The top table. The Rival is there, the tempters make their final offers, and the pilgrimage ends at the statue with the fireworks and golden outfit already built. Ending depends on §6.

---

## 4. The Pound (core story mechanic)

- A **communal meter** shown in the menu and at the statue.
- After a good session you can **top up** the pound with a slice of your session XP. It's voluntary, and the contribution costs a little progress and never bankroll.
- You can **draw** from it in lean spells (a small XP or cosmetic boost) so contributing never feels like pure loss.
- NPCs react to the pound level (more people in the square, lights on, the statue's plaque slowly regains words).
- Pound level feeds **Solidarity** (§6) but is not the only input.

---

## 5. Tempters (written to be tempting)

Two fictional factions. They must be written as their real supporters would defend them: their values are real, which makes the choice real.

### The Gilded Hand — "Own it all"
- **Pitch:** your stack is yours. Nobody should be dragged down by others, and you'd go further alone.
- **Offers:** faster XP, a private table, flashy cosmetics, a shortcut past the Rival.
- **Strongest argument:** freedom and reward for effort are real goods.
- **The cost, shown not told:** the people around you quietly thin out.

### The Iron Order — "Keep it pure"
- **Pitch:** the town was safer when everyone knew their place; close the gates, trust the old families.
- **Offers:** safety, belonging, a clear enemy, a place in a tight group.
- **Strongest argument:** security and tradition are real goods too.
- **The cost, shown not told:** someone you've met gets turned away, and you see it.

**Rules for writing them:**
- No cartoon villains. Members are people with reasons.
- They never get to win by lying about the stakes, but they do get good lines.
- Pop is tempted by both at different moments, which gives the player a living example.
- Taking a deal is always allowed. It changes what happens, not whether you can continue.

---

## 6. Solidarity (the hidden value) and endings

Track a single integer, **Solidarity**, invisibly. Never show it as a number; show it as the world's mood.

**Raises it:** topping up the pound, completing regulars' small quests, protecting or staking a struggling NPC, declining a deal, sharing a win with the table.
**Lowers it:** accepting a tempter's deal, ignoring requests repeatedly, hoarding at the finale.

Thresholds are soft. The final choices in Act 5 are weighted by Solidarity but not decided by it alone, so a late, sincere choice can still tip the ending.

### Ending A — The Commons
The pound is full, the plaque is restored with every contributor's name (including yours), and Pip and Pop agree on one thing. Final image: a long shared table with the whole cast and an empty chair for whoever comes next. The note is **materialist hope**: a better world is built by ordinary people organizing, and it is never handed down.

### Ending B — The Dissolve
If shortcuts dominate, the towns thin out one by one: the Swamp's lights, then the Fair, then the Port. The world comes apart at its edges: geometry glitches, empty tables, a statue with nobody beneath it. Pip goes quiet. You end alone with the biggest stack in an empty skyline. It is tragic, not a punishment screen, and the final choice can be replayed.

### No middle ending
There are exactly two endings. The final choice is binary in outcome, though the road to it is shaped by many small choices.

---

## 7. Progression & side content

### Rank ladder
- One ladder shown everywhere. Ranks gate towns, and each town also needs its tutorial table done.
- A **Next Up** card on the menu shows exactly three things: continue the story, today's quest, and one collection goal.

### Side quests
- **Town quests:** carnival games, ferris wheel, daily challenge, prize counter (tickets).
- **Poker challenges** tied to Pip's lessons ("win with a pair of 7s", "fold a strong hand correctly"), tracked automatically.
- **Regular friendships:** each town regular has a 3-step relationship (greet, help, trust). Level 3 unlocks a cosmetic and a story line.
- **Collections:** postcards and stamps, statue seasons, golden outfit.
- **Weekly rotating event:** a themed night or mini-tournament.

### Table Tells
Spotting an NPC's tell (a gesture, a sip) before showdown earns bonus XP and sometimes opens a story line. Reading someone well is the same skill as the story's twist.

---

## 8. Onboarding (first 60 seconds)

1. One guided hand with Pip. No jargon, with "Call = match the bet" style captions.
2. Drop into the town with one obvious goal marker.
3. Hints and odds are switchable; advanced stats appear with rank.

---

## 9. Flexibility knobs (so we are not dogmatic)

- **Story intensity setting:** *Light* (Pip/Pop banter and fragments only), *Standard* (full arc), *Deep* (extra letters, regular backstories). Default Standard.
- **Neutral framing in text:** the game describes what happened and lets the player draw the conclusion. Characters argue, the narrator doesn't.
- **Faction lines are data.** Dialogue lives in tables so tone can be tuned or rewritten without code changes.
- **Endings are flags + a scene list.** Adding, removing or softening an ending is a data change.
- **Skip and replay:** any cutscene is skippable; fragments live in a codex and can be re-read.
- **Playtest veto:** if a beat reads as preachy, cut it, or move it into optional codex text.

---

## 10. Technical hooks (for the builders)

- **State:** `PROG.story = { act, frags:[], deals:[], solidarity, pound, friends:{}, ending }`. Saved via `saveProg`.
- **Messages:** lab↔game `{pp3d:1, t:'story', ...}` events (`frag`, `deal`, `pound`, `friend`, `ending`). Add handlers in `ct67.js`, and lab-side `on('story', …)`.
- **Content tables:** `story/acts.json`, `story/fragments.json`, `story/factions.json`, `story/regulars.json`, with a tiny loader and schema check in the QA script.
- **UI:** "Next Up" card in the menu, pound meter in menu and statue scene, codex screen. All 44px+ tap targets, checked by `t90_audit.py`.
- **Existing assets to reuse:** pilgrimage + fireworks + golden outfit (ending A), statue seasons, stamps, carnival tickets, minion gags, new crowd module (the town reacting to Solidarity), new foley (ending sounds).
- **Dissolve effect:** per-scene fade of lights and crowd agents, plus a mild vertex-jitter shader on distant geometry. It needs a quality-tier fallback for low-end phones.

---

## 11. Build plan (parallel specialists)

1. **Story data and state** (`PROG.story`, tables, loader, saves)
2. **Next Up card and pound meter** (menu + statue)
3. **Fragments and regulars** (town scenes, dialogue UI, codex)
4. **Tempters and deals** (encounters, choice UI, consequence hooks)
5. **Rival** (hand-history memory, recurring tables)
6. **Endings** (Commons sequence, Dissolve effect)
7. **Writing pass** (Pip/Pop voice, faction lines, tone check)
8. **QA** (mobile audit, story-state tests, no soft-locks, skip/replay)

Open questions for the creator: how long should a full run be, and should the Rival ever be unbeatable?
