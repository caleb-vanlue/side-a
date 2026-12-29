# ADR-0006: Flat buttons, and the work at full size

- Status: **Accepted** (2026-12-29), chosen from the boards drawn that day.
- Issue: #81

## Context

Side A's buttons were raised because Fab's were. Fab's have since gone flat, and Fifty Thirds is taking a look of its own on the grounds it shares with Fab. Side A should belong with both, and still feel the closest to me of the three.

Two things here had also aged. Every project sat in a card with its picture squeezed beside its words and a row of chips under them. And by day, Fab's pale lavender card clashed with the sleeve's cream.

## Decision

1. **Buttons are flat.** The one main action is filled, the rest are outlines. A press changes the face's shade, a hover is half of that, and nothing moves. This covers Get Fab, which keeps its notches and tear, and Play and Stop, which stay round.
2. **Icon buttons and choices** stop shrinking when pressed, for the same reason. Icon buttons stay glass.
3. **The work is shown at full size.** Fab gets one large panel. Now Playing's live feed and the Discogs request each get a solid panel, with their names and words under them. The API's screenshot and the browser frame around the feed go.
4. **Fab wears its night colors by day too,** in the label's cream ink, and without its sun behind the screens.
5. **Technologies are a line of words,** each still linked to its own site.
6. **No small capitals.** The line above my name and "Also worked with" are in sentence case, and the skills lose their arrows.
7. **What's mine stays:** the handwriting, the cream paper and label navy, the glass, the record and arm, my photo on the label, the A1 to B1 tracklist, and "Say hi" printed like the label.

## Consequences

- Fab's card has one set of screenshots instead of two; its day pictures are removed.
- ADR-0004's glass buttons and framed project cards no longer hold. Glass is now for icon buttons, the player's tray, the now-spinning strip, and cards on My Records.
- [`docs/design.md`](../design.md) carries the current rules.
