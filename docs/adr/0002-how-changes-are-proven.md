# ADR-0002: How changes are proven

- Status: **Accepted** (2026-12-02), writing down how this site has been checked since 2026-09-29, when a unit test runner was considered and turned down.

## Context

Most of Side A is what you see and hear: a record that turns, an arm that glides, audio that has to keep playing, two themes. Unit tests would cover little of that, and a suite nobody trusts is worse than none. What catches real problems here is building the site and looking at it, the same way Fab's screens are checked in Chrome, Safari and on a phone before they're called ready.

## Decision

1. **No unit test suite** for now. A change that adds logic worth testing on its own (the record player's state machine is the likeliest) reopens this.
2. **Every change is proven before it's merged:** `npm run build` passes; `npm run lint` adds no new problems; and it's seen in Chrome and in Safari (or WebKit), at 390 px and 1440 px, by night and by day, with a record playing when the change is on screen, and with reduced motion on when it animates. API route changes are tried over real HTTP.
3. **The PR says how.** The [pull request template](../../.github/pull_request_template.md) has the list; what couldn't be checked is said first.

## Consequences

- Reviewing a PR means reading its proof as well as its code.
- Four lint errors predate this record (`SuggestionsTab.tsx` twice, `useMediaQuery.ts`, `useTrackPlayback.ts`). Until they're fixed, "no new problems" is measured against them, and CI can't gate on lint yet.
