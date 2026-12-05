# Poker Pound style guide

One look, one set of parts, one place to change them. Living page: `/styleguide/` (drawn from the real CSS). Parts live in `td/ui.css` (components and new tokens) and `td/table.css` (spacing, type, radius, elevation, table layers). Both ship in `td.css`.

**The rule:** new UI uses tokens and `pp-` classes. Old UI moves over when it is next touched (no big-bang rewrite, so nothing breaks). `python3 tools/style_audit.py --check` runs in every build and warns when a number gets worse.

## 1. Principles
1. **Mobile first.** Design at 360-430 px wide. Wider screens add columns with grid; they never need a second design.
2. **Tokens, never literals.** No raw hex, px font size, radius, shadow or z-index in a component. Add a token if one is missing, then use it.
3. **Flex for one axis, grid for two.** Rows of things in a line: flex (`.pp-cluster`, `.pp-split`). Anything with columns, cards in a list, forms, page layout: grid (`.pp-grid`, `.pp-field`, `.pp-row`). No `position:absolute` for layout and no magic offsets.
4. **One component per job.** One button, one card, one sheet, one input. Variants are modifiers (`--primary`), never a new class with copied rules.
5. **44 px touch targets.** `--tap`. Small buttons (`--sm`, 36) only inside dense rows.
6. **Chips and XP only.** No real-money language anywhere in copy or UI.
7. **Light by default.** No JS for what CSS can do (hover, focus, state via `[aria-*]`/`[data-*]`), no inline `style=`, no `.style.x=` in new code, no per-block copies of helpers.

## 2. Colour tokens
| Role | Token | Value | Use |
|---|---|---|---|
| Page | `--bg` | #0A1F1A | felt-dark app background |
| Text | `--cream` / `--txt` | #F5EBD0 | all text on dark. `--txt-dim` for secondary |
| Accent | `--gold` | #E3B23C | eyebrows, rewards, borders of the one important thing, focus ring |
| Action | `--pink` | #E8135F | the single primary action on a screen, selected tab, Go buttons |
| Danger | `--red` | #C8202D | destructive actions, loss |
| Ink | `--ink` `--ink-2` `--wood` | #111 #2A1A10 #4A3320 | text on gold/cream surfaces |
| Surfaces | `--surf-1` `--surf-2` | #150E24 #2A1D44 | sheets, raised cards (gradient 2 to 1) |
| Glass | `--glass-1/2/3`, `--line` | white 5% / 8% / 13% | cards, inputs, rows, hairlines |
| State | `--ok` `--bad` `--info` `--neon` | #58D68D #FF8A92 #4AA3FF #38E8FF | gains, losses, info, Town/neon accents |
| Scrim | `--scrim` | #080610 72% | behind sheets and dialogs |

Menu themes re-tint `--bg --gold --cream` on `#menu`. Because of that, never copy a brand colour into a literal; use the token and the theme follows. Do not introduce a new colour: if a design needs one, add a token here first.

## 3. Type
Font: Poppins (`--font`). Sizes: `--fs-2xs` 10, `--fs-xs` 11, `--fs-sm` 12, `--fs-md` 14, `--fs-lg` 16, `--fs-xl` 20, `--fs-2xl` 26, `--fs-3xl` 34. Weights: 500 `--fw-reg`, 700 `--fw-bold`, 800 `--fw-heavy` (nothing else). Line height `--lh` 1.4, `--lh-tight` 1.15.

| Role | Class | Spec |
|---|---|---|
| Screen title | `.pp-h1` | 26 / 800 |
| Card or sheet title | `.pp-h2` | 20 / 800 |
| Row title, subsection | `.pp-h3` | 16 / 700 |
| Section label | `.pp-eyebrow` | 12 / 800, caps, gold |
| Body | `.pp-body` | 14 / 500 |
| Hint, caption | `.pp-small` | 12, dim |

Migration map for old sizes: 13 to 12 or 14 (match the neighbours), 15 to 14 or 16, 17-18 to 16 or 20, 12.5/13.5/11.5 round to the nearest scale step. Chips and numbers use `font-variant-numeric:tabular-nums`.

## 4. Space, shape, depth, motion
- Spacing, 4 px grid: `--sp-1..8` (4 8 12 16 20 24 32). Card padding `--sp-4`, gap between cards `--sp-3`, inside a card `--sp-3`.
- Radius: `--r-xs` 4 (tags), `--r-sm` 6, `--r-md` 12 (buttons, inputs, rows), `--r-lg` 16 (cards), `--r-xl` 22 (sheets), `--r-pill`.
- Elevation: `--e-1` hairline, `--e-2` lift, `--e-3` sheet/raised card. Flat glass cards have none.
- Layers: table layers in `table.css`; app layers `--z-nav` 20, `--z-sheet` 8850, `--z-full` 9000, `--z-modal` 9100, `--z-toast-app` 9500. No other z-index numbers.
- Motion: `--t-fast` .12s (press), `--t-med` .22s (sheets, fades), `--ease`. Animate `transform` and `opacity` only. Every animation has a `prefers-reduced-motion` off switch.
- Safe areas: `env(safe-area-inset-*)` goes on the page or sheet edge, never inside a component.

## 5. Buttons
`.pp-btn` + one variant. **One primary (`--primary`, pink) per screen.** `--gold` is for rewards and cash-ins. `--danger` only for destructive confirms. Default (glass) for everything else, `--ghost` for cancel. Sizes `--sm` / default 44 / `--lg` 52, `--block` for full width. Button groups: `.pp-btnrow` (equal columns grid). Icon-only: `.pp-iconbtn` with an `aria-label`. Disabled: the `disabled` attribute (the style follows). Labels are verbs, sentence case, max about 3 words ("Sit down", "Go", "Buy in").

## 6. Cards, rows, lists
- `.pp-card` (glass, 16 radius). Variants: `--raised` (gradient + shadow, once per screen), `--accent` (pink border: what to do next), `--gold` (reward). Header: `.pp-card__hd` (title left, chip or action right).
- A list of things is a stack of `.pp-row`: `icon | title + small | action`. State by attribute: `data-locked` (grayed, no action), `data-on` (pink outline). Town list, Friends, shop items, settings rows all use it.
- Card header colour and font are the same everywhere: `.pp-h3` or `.pp-eyebrow`; never a custom size.

## 7. Sheets and dialogs (modals)
`.pp-scrim` > `.pp-sheet`. Bottom sheet on phones, `.pp-scrim--center` for yes/no dialogs only. Structure: `.pp-sheet__hd` (title + close), body, `.pp-sheet__ft` (actions, equal columns, primary on the right). Tapping the scrim or Escape closes. Build them with `ppSheet({title, body, actions:[{t,cls,fn}], center})` (section 9), not by hand. Full-screen overlays use `--z-full`. Toasts: one `#toast`, `--z-toast-app`.

## 8. Forms
Every field is `.pp-field` (label, control, optional `<small>` hint) so spacing and error state are identical. Controls: `.pp-input`, `.pp-select`, `.pp-check` (label left, switch/checkbox right), `.pp-range`. 44 px high, 16 px text (stops iOS zoom on focus). Error: set `data-bad` on the field and put the message in the `<small>`. Placeholders are examples, never instructions. Focus ring: gold, from `:focus-visible`.

## 9. JS: reduce redundancy
- **Build DOM with `ppEl(tag, class, props, ...kids)`**, e.g. `ppEl('button','pp-btn',{text:'Go',on:{click:go}})`. Props: `text`, `on:{evt:fn}`, `data:{}`, or any element property/attribute. It replaces the 15 private `el()` and 9 `mk()` helpers (audit 2026-12: delete each when you touch its block).
- **Open modals with `ppSheet`**. One close path, one scrim, one Escape handler.
- **State in attributes and classes** (`data-locked`, `aria-selected`, `.on`), styled by CSS. No `.style.` writes except for values that are computed per frame (positions from the layout engine).
- **Delegate events**: one listener on the container (`e.target.closest('[data-act]')`) instead of one `onclick` per node.
- **Lists from data**: build rows from an array with one function; never paste the same markup per row.
- **No new global helpers without a grep first** (`$`, `toast`, `ppEl`, `ppSheet`, `ppWorld`, `ppGoal` exist). Late chunks may use core helpers; core may not use late ones.
- **Keep first paint light.** Menu-critical CSS stays in `td/menu.css` (inlined) and may only use tokens defined in the inline root. `td/ui.css` loads after first paint, so components in it must not be needed for the first frame. Heavy features load on demand (`PPL.world()`), with Pip and Pop covering the wait.

## 10. Layout recipes
- Menu column: `.pp-stack` of cards; desktop (min-width 900) becomes a 2-column grid. One breakpoint, 900.
- Equal columns: `grid-auto-flow:column;grid-auto-columns:1fr` (`.pp-btnrow`, `.pp-tabs`, `.pp-sheet__ft`).
- Responsive card grid with no media query: `.pp-grid` (`--min` sets the minimum card width).
- Row with a trailing action: `.pp-row` or `.pp-split`.
- Never size by viewport height inside a card; let content set height and the page scroll.

## 11. Checklist before merging UI
1. No hex, px font size, radius, shadow or z-index literal in new CSS. 2. Uses a `pp-` component or adds a variant to one. 3. 44 px targets, visible focus, `aria-label` on icon buttons. 4. Looks right at 320 and 390 wide and at 1280. 5. `python3 tools/style_audit.py --check` is not worse; if you cleaned something up, run `--save`. 6. Pip and Pop and any animation respect reduced motion.

## 12. Cleanup plan (measured on 2026-12-05)
Baseline in `style_baseline.json`; `python3 tools/style_audit.py` prints the current numbers, `--top` lists the most-repeated rule bodies to merge first.

| Metric | Now | Goal |
|---|---|---|
| distinct hex colours | 1,312 | under 60 (tokens plus card-face art) |
| off-scale font sizes | 405 uses (40 distinct) | 0 off-scale |
| off-scale radii | 200 uses (23 distinct) | 0 |
| distinct z-index values | 55 | under 15 |
| JS `.style.` writes / inline `style=` | 635 / 128 | halve both |
| token uses | 857 | only goes up |

Order of work (each step is its own small round, run the menu and table tests after each): (1) menu cards and Friends/More to `.pp-card`/`.pp-row`/`.pp-field`; (2) settings and profile sheets to `ppSheet`; (3) table action dock and seats to tokens; (4) Town HUD and overlays; (5) fold the 15 `el()` and 9 `mk()` copies into `ppEl`; (6) collapse gradient and shadow duplicates into tokens.
