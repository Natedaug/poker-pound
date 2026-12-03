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
