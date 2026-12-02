# Side A

My portfolio site, built around a vinyl record player. Press play to listen to some songs I've recorded.

![Side A](screenshots/preview2.png)

## Pages

- **Home:** the record player. Drop the needle or press play; while it plays, the whole site knows.
- **Portfolio:** my work, experience as a tracklist, and what I work with.
- **My Records:** my vinyl collection, with my notes on each, from my own [Discogs Collection API](https://github.com/caleb-vanlue/discogs-api).

## How it's built

- [How this site gets built](docs/workflow.md): issues, branches, pull requests, and how a change is proven before it's merged.
- [Decision records](docs/adr/README.md): every decision that matters, written down before its code.
- [The design](docs/design.md): colors, type, and the buttons you can press, night and day.

## Stack

- Next.js, React and TypeScript
- Tailwind CSS
- Framer Motion
- Granim.js (the gradient while a record plays)
- Archivo and my own handwriting, self-hosted
- The Discogs API, through [my own API](https://github.com/caleb-vanlue/discogs-api)

## Running locally

```bash
npm install
npm run dev
```

Requires a `.env.local` with Discogs credentials (see `.env.example`):

```
DISCOGS_API_BASE_URL=
DISCOGS_USERNAME=
DISCOGS_API_KEY=
```

Before a pull request:

```bash
npm run build
npm run lint
```

Then see it in Chrome and Safari, at phone and laptop widths, by night and by day ([the full list](docs/workflow.md#ready-means-proven)).
