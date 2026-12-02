# How this site gets built

Side A is small, but it's built the way I build everything else: every change starts as an issue, every decision is written down, and nothing is called done until it's been seen working.

## One issue, one branch, one pull request

1. **An issue first.** Every piece of work has a GitHub issue: a bug, or a change with what it's for. A task inside a bigger issue is a checkbox there. Use the templates: [a change](../.github/ISSUE_TEMPLATE/change.yml) or [a bug](../.github/ISSUE_TEMPLATE/bug.yml).
2. **A branch per issue**, from the latest `main`, named like the commit it will become: `type(scope)/short-description`, for example `feat(portfolio)/skills-cards` or `fix(player)/stuck-needle`.
3. **One concern per pull request.** Small and quick to review. Tiny fixes in one area can share a PR, each with its own line in the description.
4. **The PR says what it closes** ("Closes #12", or "Part of #12" when it's one step of several) and fills in the [template](../.github/pull_request_template.md), including how it was proven.
5. **Squash-merge**, then delete the branch. `main` deploys to calebvanlue.com on Vercel.

**Commit messages:** `type(scope): description`, imperative and under 72 characters. Types are `feat`, `fix`, `docs`, `style`, `refactor` and `test`.

## Decisions are written down

Anything that changes how the site looks, sounds or works, beyond a bug fix, gets a decision record in [`docs/adr/`](adr/README.md) before its code: what was decided, why, and what it changes. A later decision doesn't rewrite an earlier one; it adds a line under it saying what changed.

The design itself lives in [`docs/design.md`](design.md). When a page and that file disagree, one of them changes in the same PR.

## Ready means proven

A change isn't ready until it has been run for real and seen working. There's no unit test suite here on purpose ([ADR-0002](adr/0002-how-changes-are-proven.md)); the site is mostly what you see, so it's checked by looking at it:

- `npm run build` passes.
- `npm run lint` adds no new problems. Four are known and older than this list: `SuggestionsTab.tsx` (two), `useMediaQuery.ts` and `useTrackPlayback.ts`. Fixing them is its own issue.
- **Seen in Chrome and in Safari** (or WebKit), at a phone's width (390 px) and a laptop's (1440 px).
- **In night and in day.**
- **With a record playing,** when the change touches anything on screen: the gradient, the header's now-spinning pill, and the record and arm on Home.
- **With reduced motion on,** when the change animates anything.
- **API routes over real HTTP** against the Discogs API, when they change.

What couldn't be checked is said first in the PR, not last.

## The voice

Short and warm, first person. Few plain words, said kindly. Sentence case, American English, no exclamation marks in the interface, and never a middle dot (·) as a separator: use commas, or a word. An error says what really happened and what to do next. Job titles and names keep their own capitalization.

## What's never committed

Secrets and `.env*` files (`.env.example` lists what's needed, with no values), and anything personal that isn't already public on the site.
