import Image from "next/image";
import FabWordmark from "./FabWordmark";
import Button from "./Button";
import { TechTag } from "./shared/TechTag";

// Fab's own colors live in globals.css (`.fab-room`): Fab's night by night, Fab's day by day,
// from the fab repo's packages/tokens and the fifty-thirds site. Change them there first.

const FAB_URL = "https://fabmap.app";
const FAB_ABOUT_URL = "https://fiftythirds.com/fab";

// Fab sits among the projects in their pattern (the founder, 2026-12-17: "a presentation of myself and my skills"):
// the name, one line, what it is and my part in it, the main things it does, two actions, tags, and real screens.
// The four main things, in the order a newcomer cares about, each ticked in Fab's color for it (the fab repo's store
// listing and lanes.ts; fiftythirds.com/fab says the rest): finding something in lemon, the people in aqua (Fab's
// color for go together), privacy in lime (Fab's color for safe), and venues in Fab's periwinkle.
const FEATURES = [
  { line: "Swipe through what’s on near you", tick: "var(--fab-lemon-text)" },
  { line: "See who’s going, and go together", tick: "var(--fab-aqua-text)" },
  { line: "No ads, and no data sales", tick: "var(--fab-lime-text)" },
  { line: "Posters and Analytics for venues", tick: "var(--sa-accent-text)" },
];

// What it shows of my work, at a product level. No tech stack: Fab's build stays private.
const TAGS = ["Product design", "iPhone and iPad", "Android", "The web", "English, Spanish, French"];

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
          <p className="text-xl font-medium leading-snug">Make friends and go together.</p>
          <p className="leading-relaxed text-muted">
            See what&rsquo;s on near you, who&rsquo;s going, and say hi before you get there.
            It&rsquo;s the first app from my company, Fifty Thirds, and I lead its product,
            design and engineering.
          </p>
          <ul className="grid gap-x-5 gap-y-1.5 text-[15px] leading-snug sm:grid-cols-2 md:grid-cols-1">
            {FEATURES.map(({ line, tick }) => (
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
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((tag) => (
              <TechTag key={tag} technology={tag} />
            ))}
          </div>
        </div>

        {/* The event page in a browser frame, and the Queue on an iPhone in front of it, in Fab's night or day to
            match the site */}
        <div className="relative self-end">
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
          {/* An iPhone's frame, sized from its own width (the fifty-thirds site's FabDevice): the shot keeps the phone's
              corners and island */}
          <div className="absolute bottom-[5%] left-[3%] w-[25%] [container-type:inline-size] md:bottom-[7%] md:left-[-3%] md:w-[27%]">
            <div className="rounded-[15cqw] bg-[#1c1b20] p-[3.4cqw] shadow-[0_18px_40px_rgba(0,0,0,0.35),0_0_0_1.5px_#3b3a40]">
              <Image
                src="/images/fab-queue-iphone.png"
                alt="Fab's Queue on an iPhone: tonight's late-night comedy, with Pass, I'm going and Interested under it."
                width={460}
                height={1000}
                sizes="(min-width: 1024px) 170px, (min-width: 768px) 15vw, 25vw"
                className="block h-auto w-full rounded-[11.6cqw] day:hidden"
              />
              <Image
                src="/images/fab-queue-iphone-day.png"
                alt="Fab's Queue on an iPhone: tonight's late-night comedy, with Pass, I'm going and Interested under it."
                width={460}
                height={1000}
                sizes="(min-width: 1024px) 170px, (min-width: 768px) 15vw, 25vw"
                className="hidden h-auto w-full rounded-[11.6cqw] day:block"
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
