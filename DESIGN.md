# Poker Pound table screen: design system and layout spec (round 27, `tabledesign`)

Goal: a calm table that reads like the poker apps people already know. Nothing on the table is positioned by a magic offset: every part has a reserved zone, and a geometry detector fails the build when two zones touch.

## 1. Tokens (one block, `td/table.css`, shipped as `pkg/td.css`)

| Group | Tokens |
|---|---|
| Spacing, 4 px grid | `--sp-1` 4, `--sp-2` 8, `--sp-3` 12, `--sp-4` 16, `--sp-5` 20, `--sp-6` 24, `--sp-8` 32 |
| Type scale | `--fs-2xs` 10, `--fs-xs` 11, `--fs-sm` 12, `--fs-md` 14, `--fs-lg` 16, `--fs-xl` 20 (Poppins, tabular for chips) |
| Radii | `--r-sm` 6, `--r-md` 12, `--r-lg` 16, `--r-pill` 999 |
| Elevation | `--e-1` hairline, `--e-2` seat/pill lift, `--e-3` sheet |
| Layers | felt 0, board 1, seats 2, bets/pot 3, hero 4, banner 5, header 10, toast 25 |
| Colours | unchanged: `--bg --cream --gold --red --f1 --f2` (felt), card faces from the suit theme |
| Zones | `--hdr` 44, `--msgh` 32, `--dock` 152, `--stage-max` 1120, `--dock-max` 560 |
| Safe areas | `env(safe-area-inset-*)` folded into the page padding, never into a component |

Fluid sizes (card, seat, chip, pot) are not tokens; they are computed per table size by the layout engine (section 3) and exposed as CSS variables on `#table`: `--cw --ch` (hero card), `--bw --bh --bg` (board), `--ow --oh --peek --ovl` (opponent cards), `--sw --sh --ih` (seat), `--hw --hh` (hero zone), `--btw --bth` (bet chip box), `--potH`, `--py --by` (pot and board rows). All integers (even where a half would land between device pixels), 1 px borders only.

## 2. Page layout (CSS grid on `#app`)

```
 portrait / desktop                         landscape phone (height <= 480)
 +-----------------------------+            +--------------------------+-----------+
 | header   44  gear | title/chips | 😀 📜 |   | header 36                              |
 +-----------------------------+            +--------------------------+-----------+
 | status line  16  (blinds, game)|         | status line 16           | activity 32 |
 +-----------------------------+            +--------------------------+  (2 lines)  |
 |                             |            |                          +-----------+
 |        TABLE STAGE          |            |      TABLE STAGE         |  action    |
 |        (1fr, <= 1.75 x H)   |            |                          |  dock 152  |
 +-----------------------------+            +--------------------------+-----------+
 | activity  32 (2 lines)      |
 +-----------------------------+
 | helper (optional, 0 when off)|
 +-----------------------------+
 | action dock 152 (Fold Call Raise 52 | slider 44 | presets 44) |
 +-----------------------------+
```

* Rows are fixed except the stage (`minmax(0,1fr)`), so nothing resizes between turns: `#pre`, `#ctl`, `#next`, `#showb`, `#drawb` all live in the same dock cell. CLS is 0 across a hand.
* Header, status, activity and dock are centred with a comfortable maximum width (`--dock-max` 560). The stage is at most `1.75 x height` wide: on a desktop window the table is a large centred oval, not a phone column.
* Activity is always exactly two lines of 16 px, each line truncated on its own, directly under the table and above the dock; nothing is positioned over it.

## 3. The stage: zones inside `#table` (layout engine `TDL`, `td/engine.js`)

```
 +---------------------------------------------------------+
 |  [seat]      [seat top row]       [seat]                |  seat ring: named slots per seat count
 |              [bet slot]                                 |  bet slots: first free of inward / below / above
 | [seat]       ( Pot 530 )  <- own row                    |  pot row: its own reserved 26 px strip
 | [bet]      [c][c][c][ ][ ]  <- board row, 5 slots       |  board: widest cards that clear every seat
 | [seat]                      [seat]                      |
 |                [bet slot]                               |  hero bet slot above the cards
 |              [ hero cards ]                             |  hero zone: its own rect, bottom centre
 |              [ hero info  ]                             |
 +---------------------------------------------------------+
```

How it avoids overlap by construction:

1. Input: stage `W x H`, seat count, game flags (hole cards, no-board games, discard games). Cached; recomputed only when one changes (a `ResizeObserver` on `#table` and the window resize feed it).
2. Seat width from `W` and seat count; card sizes from `min(W, H)`; hero zone height from the card height; opponent cards peek out behind the info pill (about 58 % visible) so a seat is one compact box.
3. Seats take named slots (`SL` table: side columns, top row, per seat count 2 to 10). Side columns are spaced so a bet chip always fits under a seat.
4. The core (pot row + board row) is placed between the lowest seat that shares its columns and the hero bet slot. The board is made as wide as possible (down to 20 px cards) while no seat touches the pot or board rect.
5. Bets are fixed-size boxes (`--btw x --bth`, so a 6 digit bet cannot grow into a neighbour). Each bet takes the first free slot that touches no seat, no core rect and no earlier bet.
6. If the whole thing does not fit, the engine steps down hero card size, then seat height, until it does; the last resort is flagged (`TDL.S.fit=false`) and the test matrix fails on it.
7. Transient things never float over cards: the action cue (Call, Fold, Raise 40) is written into the seat's own status row, the winner line replaces the pot pill in the pot row, chip flights end on the seat.

Fallbacks: sizes have CSS fallbacks (`var(--cw, ...)` is always set by JS on first render; before that `#table` is hidden behind the menu). `container-type:size` is declared on `#table` for browsers with container queries; nothing depends on it, so iOS Safari before 16 and old Android WebViews lay out the same.

## 4. Calm table: what is on the table by default

On: blinds/status, pot, cards, bets, the action cue, two activity lines, your chips, the action dock.

Off by default, each one switch under Settings, **Table helpers**: hand strength under my cards, draw odds badge, read-the-table (tells), table talk and emotes, big-moment banners and effects, Pip & Pop at the table, hand helper, tips and hints. The hand-review prompt is removed from play (flag `REVIEW_PROMPT=false`, no UI, no timer). No all-in or big-call confirmation. Toasts do not show over a table: they wait in `sessionStorage.pp_holdq` and appear, one at a time, when the menu is back.

## 5. Tools that lock the look

* `t151_tabledesign.py`: viewport x state matrix (11 viewports x 14 states), overlap detector (`tests/tdlib.py`), baselines (`tests/baselines`), contact sheets (`contact_<tag>_main.png`, `contact_<tag>_edge.png`).
* `tests/td_quick.py`: one viewport, a few states, prints issues and writes screenshots (use while changing layout).
* `tests/td_popups.py`: plays hands and lists every overlay that ever appears over the table (the friction audit).
* Detector rules: no two groups intersect (header buttons, chips pill, status, every seat, every bet, pot, board, hero cards, activity, action bar, slider, presets), nothing outside the viewport or outside the table, no cut-off text in the activity line or buttons, no page scroll, tap targets at least 44 px, nothing forbidden on screen (read chip, tells, helper bubble, mascots, tip coach, toasts).

## 6. Round 29 (`tableexit`): leaving, text roles, even padding, Settings

**Leave.** `#tbback` sits top-left of every table (44 x 44, chevron + "Leave"), one tap, no confirm. It calls `exitTable()`: the page dims at once (`body.pp-leaving`), a non-host sends `leave`, the chip cash-out is raced against 1.5 s (never blocks the exit), then the page reloads to the menu you came from (`pp_tab`) or the town (`pp_backtown`). Escape and the browser Back button leave through the overlay manager (the table is its bottom layer, id `tbl`), so with Settings open they close Settings first. Settings has the same action as a danger row at the top of TABLE.

**Text roles** (tokens `--c-name --c-stack --c-mute --c-dim --c-ok --c-bad --c-hot`):

| Role | Style |
|---|---|
| player name | 700, cream |
| stack | 600, gold, tabular numerals |
| status / last action | italic pill, 16 px: check neutral, bet and raise gold, fold dim red, all-in red outline; the last action stays for the street |
| pot | 800, gold, own pill with a gold hairline |
| activity | regular, earlier line dim, last line cream |
| hand strength | accent pill (`--c-ok`), own row `.hs` (`--hsr` 20 px) under the hero info plate, reserved by the engine so it never touches cards or the seat |
| blinds / game title | small caps, muted |

**Padding.** Action area is 16 px from the screen edges (12 px at 320), 8 px between buttons and between the activity text and the buttons. Limit games (stud, draw, limit hold'em: no slider) use a short dock (`#app.limg`, 68 px) so the table is not followed by an empty band. Empty '+ Bot' seats are not drawn (bots are added from Settings > Advanced). In 3D the engine reserves headroom above the top-row plates for the heads (falls back to none when the table is too small).

**Hand strength** is on by default (`TDL.opt('str')` is true until the stored value is 0); every other helper stays off.

**Settings** (`#tpanel`, `orgSet()` in the core script): one bottom sheet, solid background, header (title, X, grab handle: swipe down, tap outside or Escape close it), scroll lives in `#tpbody` only. Groups: TABLE (Leave table, Sit out, Table style Flat/3D, Hand strength, Invite), TABLE HELPERS (folded), SOUND, DISPLAY, HELP, ACCOUNT & DATA, ADVANCED (folded). Rows are MOVED into the groups, never rebuilt, so every id, handler and storage key is unchanged; unknown rows that other scripts inject land in ADVANCED. Row = label left, control right, 56 px min height, 16 px padding, 1 px divider. The old overlap came from a flex column that shrank its rows inside a max-height box plus a translucent background; rows are now `flex:0 0 auto` on an opaque sheet. Detector: `tests/tdlib.py` `SET_JS` + `settings_issues` (rows 56 px, 16 px padding, no row or label/control intersection, nothing drawn over a row via `elementFromPoint`, no page scroll, taps >= 44), driven by `t154_tableexit.py`.
