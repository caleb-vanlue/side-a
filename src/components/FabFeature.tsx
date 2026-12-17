import Image from "next/image";
import FabWordmark from "./FabWordmark";
import Button from "./Button";

// Fab's own colors live in globals.css (`.fab-room`): Fab's night by night, Fab's day by day,
// from the fab repo's packages/tokens and the fifty-thirds site. Change them there first.

const FAB_URL = "https://fabmap.app";
const FAB_ABOUT_URL = "https://fiftythirds.com/fab";

// What Fab is sold on, in its own words (the fab repo's store listing and lanes.ts; fiftythirds.com/fab says the rest):
// the people, in aqua (Fab's color for go together), the privacy and safety that make meeting them work, in lime
// (Fab's color for safe), and Fab Pro's tools for venues, in Fab's periwinkle. No tech stack: Fab's build stays private.
const FEATURES = [
  {
    name: "Meet people",
    tick: "var(--fab-aqua-text)",
    lines: ["Connect with people going", "Chat with everyone you’ll meet", "Ask the host before you get there"],
  },
  {
    name: "Stay safe",
    tick: "var(--fab-lime-text)",
    lines: ["Safety is never sold", "Your location stays yours", "No ads, and no data sales"],
  },
  {
    name: "Host it",
    tick: "var(--sa-accent-text)",
    lines: ["Posters and Analytics for venues"],
  },
];

// Fab's ticket icon, for the stub: a ticket with its notches and tear.
const TICKET =
  "M3 7.5a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 21 7.5v2a2.5 2.5 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-2a2.5 2.5 0 0 0 0-5Z";

export default function FabFeature() {
  return (
    <article className="fab-room group relative overflow-hidden rounded-[10px] shadow-[inset_0_0_0_1px_var(--sa-line)]">
      {/* Fab's sun, rising from the card's foot behind the screenshot */}
      <svg
        className="pointer-events-none absolute bottom-0 right-0 w-full translate-y-3 transition-transform duration-700 ease-out group-hover:translate-y-0 motion-reduce:transition-none md:w-[60%]"
        style={{ opacity: "var(--fab-sun-opacity)" }}
        viewBox="0 0 1000 500"
        aria-hidden="true"
        focusable="false"
      >
        {[500, 380, 270, 170].map((r, i) => (
          <circle key={r} cx={500} cy={500} r={r} fill={`var(--fab-sun-${i + 1})`} />
        ))}
      </svg>

      <div className="relative grid gap-10 p-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:pb-0 md:pl-11 md:pr-0 md:pt-11">
        <div className="flex flex-col gap-[18px] md:pb-11">
          <h3>
            <FabWordmark className="h-14 w-auto" />
            <span className="sr-only">Fab</span>
          </h3>
          <p className="text-[28px] font-extrabold leading-tight tracking-tight">
            Make friends and go together.
          </p>
          <p className="text-[17px] leading-relaxed text-muted">
            See what&rsquo;s on near you, who&rsquo;s going, and say hi before you get
            there. It&rsquo;s the first app from my company, Fifty Thirds.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {FEATURES.map(({ name, tick, lines }) => (
              <div key={name}>
                <h4 className="mb-2 text-[15px] font-bold">{name}</h4>
                <ul className="flex flex-col gap-1.5 text-[15px] leading-snug">
                  {lines.map((line) => (
                    <li key={line} className="flex gap-2.5">
                      <svg
                        className="mt-[3px] h-3.5 w-3.5 shrink-0"
                        style={{ color: tick }}
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2.5 8.5 6 12l7.5-8" />
                      </svg>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3.5">
            <a className="fab-stub" href={FAB_URL} target="_blank" rel="noopener noreferrer">
              <svg
                className="h-[22px] w-[22px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={TICKET} />
                <path d="M15 6.5v1.5M15 11.25v1.5M15 16v1.5" />
              </svg>
              <span className="fab-stub-tear" aria-hidden="true" />
              <span>Get Fab</span>
            </a>
            <Button href={FAB_ABOUT_URL} target="_blank" rel="noopener noreferrer" variant="soft">
              More about Fab
            </Button>
          </div>
        </div>

        {/* The event page in a browser frame, in Fab's night or day to match the site */}
        <div className="self-end">
          <div className="sa-frame bg-surface md:rounded-b-none md:rounded-r-none">
            <div className="flex h-[30px] items-center gap-1.5 px-3 text-xs text-muted" aria-hidden="true">
              <i className="h-2 w-2 rounded-full bg-edge" />
              <i className="h-2 w-2 rounded-full bg-edge" />
              <i className="h-2 w-2 rounded-full bg-edge" />
              <span className="ml-2">fabmap.app</span>
            </div>
            <Image
              src="/images/fab-event-desktop.png"
              alt="Fab on the web: the drag brunch's page, with its photo, who's going, and the host's page beside it."
              width={1440}
              height={900}
              sizes="(min-width: 1024px) 600px, (min-width: 768px) 55vw, 100vw"
              className="block h-auto w-full day:hidden"
            />
            <Image
              src="/images/fab-event-desktop-day.png"
              alt="Fab on the web: the drag brunch's page, with its photo, who's going, and the host's page beside it."
              width={1440}
              height={900}
              sizes="(min-width: 1024px) 600px, (min-width: 768px) 55vw, 100vw"
              className="hidden h-auto w-full day:block"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
