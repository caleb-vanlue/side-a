import { IconType } from "react-icons";
import {
  SiDocker,
  SiExpo,
  SiNestjs,
  SiPostgresql,
  SiReact,
  SiTypescript,
} from "react-icons/si";
import { Section } from "./shared/Section";
import { SectionTitle } from "./shared/SectionTitle";

interface Strength {
  name: string;
  icon: IconType;
  /** The brand's own color, for its icon only */
  color: string;
  /** Where I've used it, most telling first */
  where: string[];
}

// The few I'd lead with, each with where it was used. Skills from private repos show the
// technology only, never the project (docs/adr/0001-the-design-pass.md).
const STRENGTHS: Strength[] = [
  {
    name: "TypeScript",
    icon: SiTypescript,
    color: "#3178c6",
    where: [
      "Fifty Thirds' apps, on the web, iPhone and Android",
      "Now Playing and the Discogs API",
      "This site",
    ],
  },
  {
    name: "React and Next.js",
    icon: SiReact,
    color: "#61dafb",
    where: [
      "Fifty Thirds' web apps",
      "Now Playing's live dashboard",
      "Client apps at The Ferguson Agency",
    ],
  },
  {
    name: "NestJS and REST APIs",
    icon: SiNestjs,
    color: "#e0234e",
    where: [
      "About 15 APIs for Sweetwater's warehouses",
      "The Discogs Collection API",
      "GraphQL services at The Ferguson Agency",
    ],
  },
  {
    name: "PostgreSQL and PostGIS",
    icon: SiPostgresql,
    color: "#6d9ad0",
    where: [
      "Map and place search with PostGIS",
      "Query tuning across Sweetwater's logistics",
      "The Discogs API's nightly cache",
    ],
  },
  {
    name: "Expo and React Native",
    icon: SiExpo,
    color: "currentColor",
    where: [
      "iPhone and Android apps from one codebase",
      "Groove Jockey's companion app",
      "Before that, SwiftUI and Jetpack Compose at Sweetwater",
    ],
  },
  {
    name: "Docker and Linux",
    icon: SiDocker,
    color: "#2496ed",
    where: [
      "Now Playing, self-hosted",
      "Production and staging servers",
      "My homelab: TrueNAS, Plex, Jellyfin and Immich",
    ],
  },
];

const ALSO = [
  { area: "Web", list: "Astro, Vue.js, Tailwind CSS, Framer Motion, MapLibre" },
  { area: "Mobile", list: "Swift and Kotlin native modules, Live Activities, in-app purchase" },
  {
    area: "Backend and data",
    list: "C# and ASP.NET, GraphQL, Supabase, Deno, MongoDB, Apache Kafka, Stripe, passkeys",
  },
  { area: "Devices", list: "C++ on ESP32, FreeRTOS, Bluetooth LE" },
  {
    area: "Infrastructure",
    list: "Railway, Cloudflare, Google Cloud, AWS, GitHub Actions, TrueNAS",
  },
  { area: "Testing and tools", list: "Vitest, Playwright, Jest, Claude Code" },
];

export default function TechnicalSkills() {
  return (
    <Section labelledBy="skills">
      <SectionTitle id="skills">Skills</SectionTitle>

      {/* No boxes: each skill sits under a heavy rule, its icon in the brand's color */}
      <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {STRENGTHS.map(({ name, icon: Icon, color, where }) => (
          <li key={name} className="flex flex-col gap-3 border-t-2 border-ink pb-2 pt-4">
            <div className="flex items-center gap-2.5">
              <Icon className="h-6 w-6 shrink-0" style={{ color }} aria-hidden="true" />
              <h3 className="text-[21px] font-extrabold leading-tight tracking-tight">{name}</h3>
            </div>
            <ul className="flex flex-col gap-1.5 text-[15px] leading-snug">
              {where.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <span className="text-accent" aria-hidden="true">
                    →
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <div className="mt-9">
        <h3 className="sa-kicker mb-2 text-ink">Also worked with</h3>
        <dl>
          {ALSO.map(({ area, list }) => (
            <div
              key={area}
              className="grid gap-1 border-t border-line py-2.5 text-[15px] leading-normal sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6"
            >
              <dt className="text-muted">{area}</dt>
              <dd>{list}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
