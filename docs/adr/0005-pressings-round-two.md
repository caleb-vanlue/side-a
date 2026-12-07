# ADR-0005: Pressings, round two, and one long groove

- Status: **Accepted** (2026-12-06), chosen from the "Side A — Record Pressings, round two" board.

## Context

Three of the five pressings from [ADR-0003](0003-record-pressings.md) looked drawn rather than pressed. Whirlpool's four even spiral arms are a shape no plant makes: vinyl is squashed outward from a puck at the centre, so its color moves from the label to the rim, never in a pinwheel. Clear Splatter was 54 perfect circles, where a press smashes chips into lumps and streaks. Sea Glass read as coke-bottle glass, which was liked, but flatly. The grooves were also about 180 separate rings, where a real side is one groove from the rim to the label.

## Decision

1. **Six pressings.** Oxblood and Galaxy stay as they are. Sea Glass becomes Coke Bottle, Clear Splatter is redrawn, Half & Half replaces Whirlpool, and Black joins.
2. **Coke Bottle** is paler and greener than Sea Glass and lets more of the page through, deepening at the rim, where see-through vinyl is thickest.
3. **Clear Splatter keeps its colors and cherry label.** Its chips are lumpy, stretched along the radius they were pushed out on, bunched unevenly, mostly small with a few big blots and long streaks, and the bigger ones throw flecks.
4. **Half & Half** is Whirlpool's colors as two pucks pressed side by side: the second color on one side of a seam that wanders through the centre and feathers.
5. **Black** is plain black vinyl, with the navy label by day and the black and gold one at night.
6. **The side is one groove.** It runs in from the rim, around each track's band, across each gap between tracks in a single wider turn (with no ring marking the gap, so the side reads as one unbroken groove), and through the dead wax to a locked groove. Each turn is still shaded by how loud the music is there. The shade changes about once a turn, at a different angle each time, so the changes don't line up into a seam across the record. The record turns clockwise, so the groove visibly carries inward under the needle.
7. **The arm is unchanged.** It still follows the audio, so it sits at the right radius at the right time. The drawing has about 90 turns where a real side has several hundred, so the needle isn't in one drawn turn throughout, and the record's speed isn't slowed to make it so.

## Consequences

- `src/lib/pressings.ts` holds the six. A cut's `disc.rim` is an optional shade laid over the outer edge; the pattern kinds are smoke, splatter and split.
- `VinylPattern.tsx` generates the splatter and the seam from seeded generators, as paths. The splatter adds about 25 KB of markup, before compression, to every page that shows the record. The now-spinning pill draws a smaller set of bigger chips.
- `VinylGrooves.tsx` draws each turn as two half-circles, which is exact for a spiral that steps in evenly every half turn.
- Sunburst, Marble, Smash, Bone Splatter, Blue Smoke, Sea Glass & Milk and Black Ice are on the board and stay on the bench.
