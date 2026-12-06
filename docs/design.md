# The design

Side A's design language, decided in [ADR-0001](adr/0001-the-design-pass.md) and refined in [ADR-0004](adr/0004-the-refinement.md). It borrows Fab's feel and Fifty Thirds' manners, under my own handwriting and around the record player. When a page and this file disagree, one of them changes in the same PR.

The tokens and components live in [`src/app/globals.css`](../src/app/globals.css).

## Color

Every color has one name and one job in both themes; only its shade moves.

| Role | Day (the default) | Night | Job |
|---|---|---|---|
| `ground` | `#F7F2E4` sleeve | `#0F1A2E` label navy | The page |
| `surface` | `#FFFCF4` | `#17243D` | Fields and other solid panels |
| `line` | `#E8E0CB` | `#22314E` | Dividers, chips, a pressed-in choice |
| `edge` | `#CDD5E3` | `#2F405F` | A soft lift's side, quiet edges |
| `outline` | `#6B7A96` | `#8494B3` | A control's edge (3:1 or more) |
| `ink` | `#141821` | `#F1E8D0` | Reading |
| `muted` | `#5B5648` | `#B3B6BD` | Secondary text |
| `accent` | `#355187` | `#F1E8D0` label cream | **The one main action**: the filled button |
| `accent-text` | `#355187` | `#E9CF96` gold | Links, asides, quiet actions, the current page |
| `accent-deep` | `#1C3459` | `#B8A77F` | A full lift's side |
| `on-accent` | `#FFFFFF` | `#1C3459` label navy | Words on the main action |

In Tailwind they're `bg-ground`, `bg-surface`, `text-ink`, `text-muted`, `text-accent` (the text role), `bg-accent-fill` and so on. Night is the record label itself: its navy is the page, its cream the ink and the main action, like the label's printing. The record label's own navy scale (`navy-50` to `navy-950`, `navy-800` is the label) is kept for the label's art only.

**Glass:** cards, chips, icon buttons and every button but the main one are frosted glass (`--sa-glass*`): half-clear white by day, a faint cream tint by night. On the resting page it reads as a soft lighter panel; while a record plays, the gradient shows through. Only the player's tray and the now-spinning strip blur what's behind them (`.sa-glass`); cards don't, because only the smooth gradient is ever behind a card.

**Rooms:** Fab's card (`.fab-room`) and Now Playing's (`.np-room`) override these roles with the product's own colors, so the same chips and buttons inside them take the product's look. Fab's follows the site's theme; Now Playing's is dark in both. "Say hi" is a room too (`.label-room`): the record label's navy with cream ink, in both themes.

## Type

- **My handwriting** (`.sa-hand`, `.sa-aside`): my name, page titles, and short lowercase asides in the accent, at most one per section. Never body text, tags or buttons.
- **Archivo** (`font-sans`): everything else. Section heads at 800 (`.sa-h2`); body at 400, 17 px; kickers in caps at 700 with 8 % tracking (`.sa-kicker`).

## Shape and space

- Corners are small: cards 10 px (`.sa-card`), buttons and fields 8 px, icon buttons 10 px, chips and choices 6 px. Nothing is a pill. Round is for things that are round: the record, a photo on its label, Play and Stop.
- A card frames something (a project, a record, a form). Lists of facts sit on the page between rules instead, like the skills.
- Targets at least 44 px.
- Content in a 1120 px column, with 20 px gutters on a phone and 40 px on a tablet.
- Sections 128 px apart on a laptop, 72 px on a phone.

## Things you press

- **Full lift** (`.sa-btn`): the one main action. A 3 px side in `accent-deep`; it rises 1 px on hover, sinks into place on press, and springs back.
- **Glass** (`.sa-btn .sa-btn-soft`): every other button. It gains an outline on hover and presses in.
- **Quiet** (`.sa-quiet`): accent words alone, for "Source ↗" and the like.
- **Press-in:** icon buttons (`.sa-icon-btn`), choices (`.sa-choice`), and cards scale down slightly when pressed. A choice that's on is filled with the accent. Tabs (`.sa-seg`) sit on a rule, the chosen one underlined in the accent.
- **Disabled is flat:** the line color, muted words, no side and no press.
- Transform and box-shadow only. Reduced motion still sinks, with no spring.

## Words

Short and warm, first person, sentence case, American English. Plain over clever: a section is named for what it is ("Projects", "Experience", "Skills"), and the handwriting is for me talking, not for taglines. No exclamation marks in the interface, apart from the footer's "Thanks for visiting!", and no middle dot (·) as a separator. Lists of facts take commas, relations take a word ("Sep 2025 to now", "Fifty Thirds, Fort Wayne, IN"). Errors say what happened and what to do next. Job titles and names keep their own capitalization.

## The record player

The record, tone arm and label are the site's charm and change only on purpose:

- The record is one of six pressings, picked once per visit, each with a day and a night cut ([ADR-0003](adr/0003-record-pressings.md), [ADR-0005](adr/0005-pressings-round-two.md)). Their colors live in `src/lib/pressings.ts`; the grooves, label layout and arm are the same on all of them. The label's paper and ink follow the pressing.
- The arm keeps today's shapes. By day it's today's grays; by night it's brushed cream metal, from the `--sa-arm*` variables.
- The label's text keeps at least 3 units (of its 100) clear of every printed ring.
- While a record plays, the gradient behind every page cycles: the original pastels by day; by night, the label's blue, then deep sea, teal and pine, with cream text at 8.4:1 or better over all of them and no purples. Pages other than Home show the now-spinning pill in the header.
