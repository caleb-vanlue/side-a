# ADR-0001: The design pass: Side A, in the family

- Status: **Amended** (2026-12-02), chosen from the design pass boards: the system, Home on a laptop and a phone, My Records, the portfolio and the record label.
- Later changes: [ADR-0003](0003-record-pressings.md) gives the record a pressing per visit and recolors the label to suit it (items 8 and 9, color only). The night gradient's colors changed on 2026-12-06 (item 10; see Amendments). [ADR-0004](0004-the-refinement.md) brings the glass back, makes corners small, and renames the portfolio's sections (items 3, 4, 6 and 11). [ADR-0006](0006-flat-and-larger.md) makes every button flat.

## Context

Side A was built before Fab and fiftythirds.com, and it showed: handwriting for everything, body text included, glassy white cards on a white page, a different color for every technology tag, and a home page that was a blank white room around the record. The record player itself, the label and the handwriting were the parts worth keeping. The aim was to bring the newer sites' design language in without losing what makes this one mine.

## Decision

1. **Day first, with a night mode.** Day stays the default, as the site has always been: "the sleeve", warm paper (`#F7F2E4`) with dark ink. Night is the record label itself: its navy (`#0F1A2E`) is the page and its cream (`#F1E8D0`) the ink, for anyone who turns it on with the toggle; the choice is remembered. (Chosen 2026-12-02 from the "Night, take two" board over walnut and a neutral vinyl black; a first blue-gray slate read as a stock dark mode.) Without JavaScript, it's day. Every text color reads at least 4.5:1 on its ground, and outlines at least 3:1.
2. **Navy, from the record label, is the one accent.** A filled navy button is the one main action in its section. By day it's the site's original button navy (`#355187`) with white words, standing on the label's navy (`#1C3459`), and outlines are a cool slate navy (`#6B7A96`) rather than a warm brown; by night the main action is the label's cream with navy words, like the label's printing, and links and asides are a warm gold (`#E9CF96`).
3. **Two voices.** My handwriting for my name, page titles and short asides; Archivo (as on fiftythirds.com) for everything that's a fact. Handwriting is never body text, tags or buttons.
4. **From Fab:** buttons that press (a full lift for the main action, a soft lift for the rest), chips and tabs that press in, 20 px cards, round pills, 44 px targets, fades instead of hard edges under the header, and short, warm words with no middle dots.
5. **From Fifty Thirds:** a product's own colors appear only inside its own card. Fab's card follows the site's theme, Fab's night by night and Fab's day by day; Now Playing's stays in its dashboard's dark colors.
6. **No glass.** No blur, no translucent white, no shadows standing in for edges: surface on ground.
7. **One chip style.** Technology tags lose their per-tool colors; a tool keeps its color only as its brand icon.
8. **The record player stays as it is.** The record, the tone arm, their sizes, layering, angles and glide don't change. The arm keeps its shapes and today's grays by day, and is brushed cream metal by night so it shows on the navy. On phones, the record and arm are sized to the screen's width so the record no longer runs off its left edge.
9. **The label stays as it is.** Only distances change, so no word sits against a ring: the signature's arc moves in, the 33⅓ and STEREO band is mirrored, the overline and title move down from the hole, the rim line is smaller, and the etched matrix number is centered in the dead wax.
10. **The whole site knows when a record plays.** The gradient behind every page keeps its original pastels by day; by night it moves through the label's blues: navy, indigo, violet, plum, deep sea and teal. Pages other than Home show a small now-spinning pill in the header with the track and a stop button.
11. **The portfolio reads like liner notes:** hello, then the work, then Experience as a tracklist (A1 to A4 for work, B1 for school), then what I work with, then "Say hi". What I Do, Areas of Focus and Side Projects fold into "Say hi"; Education becomes B1.
12. **Skills are curated, not exhaustive.** Six headline skills, each with where I've used it, then a short "Also worked with" grouped by area. Skills from private repos show the technology only, never the project.
13. **Job titles keep their own capitalization.** Sentence case is for the interface.

## Consequences

- The design system lives in `src/app/globals.css` (roles as `--sa-*` variables, exposed to Tailwind as `bg-ground`, `text-ink`, `text-muted`, `text-accent` and so on, and the `.sa-*` component classes). [`docs/design.md`](../design.md) is its rulebook.
- Archivo is self-hosted under the SIL Open Font License (`public/fonts/OFL-Archivo.txt`).
- `techColors.ts` keeps only each technology's link.
- Sorting on My Records is a row of chips, one per field; pressing the chosen one again flips its order, so every sort the old dropdown offered is still there.

## Amendments

- **2026-12-06, item 10:** the night gradient drops indigo, violet and plum, which read as a stock dark-mode palette. It now moves from the label's blue through deep sea, teal and pine, and back.
- **2026-12-29:** the tags on Fab's card name skills that carry to any product (cross-platform apps, payments, design systems), not the platforms it runs on, which its sentence says. Fab's tech stack still stays off the card.
