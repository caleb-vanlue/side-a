# ADR-0004: The refinement: less template, more mine

- Status: **Amended** (2026-12-06), chosen from the refinement board.
- Later changes: [ADR-0006](0006-flat-and-larger.md) makes the buttons flat, turns the quieter ones into outlines, takes the projects out of their cards, and sets technologies as words (items 2 and 3).

## Context

The design pass ([ADR-0001](0001-the-design-pass.md)) made Side A consistent, and took some of its character with it. Capsule-shaped tags and buttons, large rounded boxes around every list, and a tagline beside each heading are what most sites built this year look like. The old site's frosted glass over the pastel gradient was gone, and it was the part people remembered. A first attempt at fixing this went too far the other way: with the icons, cards and button press removed, the page looked unfinished.

## Decision

1. **Small corners, no pills.** Cards 10 px, buttons and fields 8 px, icon buttons 10 px, chips and choices 6 px. Round is kept for things that are round: the record, the photo on its label, Play and Stop.
2. **The glass is back.** Cards, chips, icon buttons and every button but the main one are frosted glass: half-clear white by day, a faint cream tint by night. The gradient behind it stays tied to playback, so pressing Play changes the whole site, as it always did.
3. **The polish stays.** Brand icons, the main button's press, the browser frames and the cards that frame a project or a record are kept.
4. **Boxes only where they frame something.** The six headline skills lose their cards and sit under heavy rules with their icons.
5. **Plain section names.** "Projects", "Experience" and "Skills", with no label before them and no tagline beside them. The handwriting stays for my name, page titles and the few asides that are me talking.
6. **"Say hi" is printed like the record label:** navy with cream ink in both themes.
7. **Tabs sit on a rule** with the chosen one underlined, and a chosen sort is filled with the accent.
8. **The night gradient has no purples** (amended in ADR-0001 the same day): the label's blue, deep sea, teal and pine.
9. **"Thanks for visiting!" keeps its exclamation mark,** the one exception to the rule.

## Consequences

- ADR-0001's "no glass", "round pills", "20 px cards" and "liner notes" labels no longer hold. [`docs/design.md`](../design.md) carries the current rules.
- Glass needs color behind it to look frosted. On the resting page it reads as a soft lighter panel, and that is accepted.
- Cards don't blur what's behind them, only the player's tray and the now-spinning strip do, because a page of blurred cards scrolls slowly and only the smooth gradient is ever behind a card.
- The glass and room colors live in `src/app/globals.css` as `--sa-glass*` and `.label-room`.
