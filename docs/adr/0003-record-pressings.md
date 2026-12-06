# ADR-0003: Record pressings

- Status: **Accepted** (2026-12-03), chosen from the "Side A record pressings" boards: the rotation, two benches of alternates and the turntable they're drawn on.
- Later changes: [ADR-0005](0005-pressings-round-two.md) makes it six pressings: Sea Glass becomes Coke Bottle, Clear Splatter is redrawn, Half & Half replaces Whirlpool and Black joins (item 1). It also draws the grooves as one spiral (item 4).

## Context

The record had been the same black vinyl since the start. Records are pressed in all sorts of colors and patterns now, and the site has a day and a night theme, so the record can show more of both. The groove rules (track bands as wide as their tracks, shading from the music's loudness, the run-out and the etched matrix number), the label's layout and the arm had to stay as they are.

## Decision

1. **Five pressings, one per visit.** Oxblood and Sea Glass, two see-through colors, and three pressed patterns: Galaxy (marbled smoke), Clear Splatter and Whirlpool (a colored core swirled out in spiral arms). Black, Honey, Glow, Yolk, Sunset and Half & Half stay on the bench.
2. **Picked before the first paint, never the same twice in a row.** A script in `<head>` picks one, avoiding the last visit's, and puts it on `<html data-pressing>`. It holds across page changes, since the player and the page stay mounted, and a reload deals a new one. `?pressing=<id>` picks one on purpose.
3. **A day cut and a night cut.** Each pressing has both, made for the cream page and the navy page, and the theme toggle swaps between them.
4. **Only colors change.** The grooves, gaps, rim, run-out, etched matrix number, reflection, arm and geometry are the same on every pressing. Patterns are pressed in under the grooves, so the groove shading still shows over them.
5. **The label is recolored to suit the pressing.** Its layout, lettering and distances are kept from ADR-0001; only its paper and ink change: cream with oxblood ink on Oxblood, the original navy on Sea Glass by day and Galaxy by day, black with gold ink on Galaxy at night, cherry on Clear Splatter, and cream or deep-sea paper on Whirlpool.
6. **The now-spinning pill shows it too.** Off Home, the pill's little turning record is a miniature of the pressing that's playing: its vinyl, pattern and label colors, with two rings for grooves.

## Consequences

- The pressings live in `src/lib/pressings.ts`, which writes their colors as CSS variables (`--vinyl-*`, `--label-*`) for each pressing and theme. The record, grooves and label read those variables, so switching the theme or the pressing needs no React state. Patterns are drawn by `VinylPattern.tsx`, all of them in the markup, and the stylesheet shows only the pressing's own.
- See-through pressings let the page, and the gradient behind it while a record plays, show through.
- Adding a pressing means adding it to that list; a new kind of pattern also needs a layer in `VinylPattern.tsx`.
- This changes ADR-0001's item 8 ("the record player stays as it is") and item 9 ("the label stays as it is") for color only.
