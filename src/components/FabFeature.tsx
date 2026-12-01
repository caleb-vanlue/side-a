import Image from "next/image";
import FabWordmark from "./FabWordmark";
import { TechTag } from "./shared/TechTag";

// Fab's Roller Disco palette, by day (fab repo, packages/tokens/src/index.ts).
const FAB = {
  ground: "#F5F4FF",
  surface: "#FFFFFF",
  line: "#E6E3FA",
  edge: "#D3CDF2",
  outline: "#857EB6",
  text: "#16123A",
  muted: "#575181",
  lemon: "#FFE14D",
  lemonDeep: "#B08E00",
  // The sun rising by day, outside in: periwinkle, aqua, lime, lemon.
  sunburst: ["#9AA8FF", "#5EF0D8", "#C2F57A", "#FFE14D"],
} as const;

const FAB_URL = "https://fabmap.app";
const FAB_ABOUT_URL = "https://fiftythirds.com/fab";

const TAGS = [
  "Next.js",
  "Expo",
  "React Native",
  "TypeScript",
  "PostgreSQL",
  "PostGIS",
  "Drizzle ORM",
  "MapLibre",
  "Playwright",
  "Vitest",
  "Docker",
  "Railway",
  "Claude Code",
];

export default function FabFeature() {
  return (
    <article
      className="group relative md:col-span-2 overflow-hidden rounded-lg border p-6 md:p-8 transition-all duration-300 hover:shadow-md"
      style={{
        background: FAB.ground,
        borderColor: FAB.line,
        color: FAB.text,
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
      }}
    >
      <span
        className="absolute right-6 top-6 z-10 rounded-full px-3 py-1 text-xs md:right-8 md:top-8"
        style={{
          color: FAB.muted,
          background: FAB.surface,
          boxShadow: `inset 0 0 0 1.5px ${FAB.outline}`,
        }}
      >
        In testing ahead of launch
      </span>

      {/* Fab's sun, rising from the card's bottom edge behind the screenshot */}
      <svg
        className="pointer-events-none absolute bottom-0 right-0 w-full translate-y-3 transition-transform duration-700 ease-out group-hover:translate-y-0 motion-reduce:transition-none md:w-[60%]"
        viewBox="0 0 1000 500"
        aria-hidden="true"
        focusable="false"
      >
        {[500, 380, 270, 170].map((r, i) => (
          <circle key={r} cx={500} cy={500} r={r} fill={FAB.sunburst[i]} />
        ))}
      </svg>

      <div className="relative grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <h3 className="mb-5">
            <FabWordmark className="h-14 w-auto" />
          </h3>

          <p
            className="mb-3 text-xl font-medium leading-snug"
            style={{ color: FAB.text }}
          >
            What&rsquo;s on tonight, and who&rsquo;s going.
          </p>
          <p className="mb-4 leading-relaxed" style={{ color: FAB.muted }}>
            An app for finding what&rsquo;s on nearby, the places worth going,
            and someone to go with. Events and their hosts, a map of welcoming
            places, and conversations, made with queer folks at its heart. One
            shared core with two shells: Next.js for the web and its API, Expo
            for iPhone and Android, and Postgres with PostGIS underneath. Built
            under my studio, Fifty Thirds, starting in Fort Wayne.
          </p>

          <div className="mb-5 flex flex-wrap gap-3">
            <a
              href={FAB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full px-5 py-2 text-sm font-semibold transition-transform duration-150 hover:-translate-y-px active:translate-y-[3px]"
              style={{
                background: FAB.lemon,
                color: FAB.text,
                boxShadow: `0 4px 0 ${FAB.lemonDeep}`,
              }}
            >
              Hear when Fab opens
            </a>
            <a
              href={FAB_ABOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full px-5 py-2 text-sm font-semibold transition-transform duration-150 hover:-translate-y-px active:translate-y-[3px]"
              style={{
                background: FAB.surface,
                color: FAB.text,
                boxShadow: `inset 0 0 0 1.5px ${FAB.outline}, 0 4px 0 ${FAB.edge}`,
              }}
            >
              More about Fab
            </a>
          </div>

          <div className="flex flex-wrap gap-2">
            {TAGS.map((tag) => (
              <TechTag key={tag} technology={tag} />
            ))}
          </div>
        </div>

        {/* The event page in a browser frame */}
        <div>
          <div
            className="relative overflow-hidden rounded-xl"
            style={{
              background: FAB.surface,
              boxShadow: `0 0 0 1px ${FAB.edge}, 0 20px 40px rgba(22, 18, 58, 0.18)`,
            }}
          >
            <div
              className="flex h-7 items-center gap-1.5 px-3 text-xs"
              style={{ color: FAB.muted }}
              aria-hidden="true"
            >
              <i
                className="h-2 w-2 rounded-full"
                style={{ background: FAB.edge }}
              />
              <i
                className="h-2 w-2 rounded-full"
                style={{ background: FAB.edge }}
              />
              <i
                className="h-2 w-2 rounded-full"
                style={{ background: FAB.edge }}
              />
              <span className="ml-3">fabmap.app</span>
            </div>
            <Image
              src="/images/fab-event-desktop-day.png"
              alt="Fab on the web: an event's ticket, with I'm going, Interested, and Go together."
              width={1440}
              height={1000}
              sizes="(min-width: 1024px) 520px, (min-width: 768px) 50vw, 100vw"
              className="block h-auto w-full"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
