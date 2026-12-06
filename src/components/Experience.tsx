"use client";

import { useState } from "react";
import { Section } from "./shared/Section";
import { SectionTitle } from "./shared/SectionTitle";
import { TechTag } from "./shared/TechTag";

interface Track {
  /** Side and number, like a tracklist: A for work, B for school */
  number: string;
  title: string;
  place: string;
  placeUrl?: string;
  location: string;
  dates: string;
  /** The running time, under the dates */
  length?: string;
  notes: React.ReactNode[];
  technologies?: string[];
}

// Job titles keep their own capitalization (docs/adr/0001-the-design-pass.md).
const TRACKS: Track[] = [
  {
    number: "A1",
    title: "Founder & Principal Engineer",
    place: "Fifty Thirds",
    placeUrl: "https://fiftythirds.com",
    location: "Fort Wayne, IN",
    dates: "Sep 2025 to now",
    notes: [
      "Started and run a one-person software studio, handling everything from scoping, building, and supporting projects to the business side of running a company",
      "Build real-time web applications and the APIs and databases behind them, with a focus on reliability, performance, and interfaces that stay fast and accessible",
      "Develop connected hardware end to end, from embedded firmware and signal processing to the cloud backend and the companion app that people actually use",
      "Make privacy, accessibility, and cost part of the design from the start, keeping only the data a feature needs and writing decisions down before any code",
      "Run self-hosted infrastructure and CI with automated testing and backups, and use Claude Code daily for planning, implementation, and code review",
    ],
    technologies: [
      "Next.js",
      "Expo",
      "React Native",
      "TypeScript",
      "PostgreSQL",
      "PostGIS",
      "MapLibre",
      "Stripe",
      "Passkeys",
      "Astro",
      "Supabase",
      "C++",
      "ESP32 / ESP-IDF",
      "Docker",
      "Claude Code",
    ],
  },
  {
    number: "A2",
    title: "Software Engineer",
    place: "The Ferguson Agency",
    placeUrl: "https://theferg.com",
    location: "Fort Wayne, IN",
    dates: "Mar 2025 to Sep 2025",
    length: "7 mo",
    notes: [
      "Built critical extensions to functionality of Ferguson's in-house software solutions using Next.js, NestJS, and GraphQL, improving user experience for multiple clients simultaneously",
      "Wrote data migration scripts using PostgreSQL and MongoDB to move vital client and product data between environments to simplify tedious manual processes",
      "Applied UTM features across Ferguson's fleet of WordPress sites, improving analytics and visibility into software usage",
    ],
    technologies: [
      "Next.js",
      "Tailwind CSS",
      "NestJS",
      "TypeScript",
      "PostgreSQL",
      "MongoDB",
      "WordPress",
      "Railway",
      "GraphQL",
      "Google Cloud",
    ],
  },
  {
    number: "A3",
    title: "Software Engineer",
    place: "Sweetwater Sound",
    placeUrl: "https://sweetwater.com",
    location: "Fort Wayne, IN",
    dates: "May 2022 to Oct 2024",
    length: "2 yr 6 mo",
    notes: [
      "Shipped ~15 REST APIs in NestJS and ASP.NET powering Sweetwater's distribution operations (receiving through order fulfillment), plus mobile tools in SwiftUI and Jetpack Compose for associates to take advantage of these services at scale",
      "Added indexes and query optimizations across logistics relational databases and services to improve efficiency of warehouse operations",
      "Ran daily code reviews to regularly catch issues before reaching production and to standardize team code quality and knowledge",
    ],
    technologies: [
      "NestJS",
      "TypeScript",
      "PostgreSQL",
      "ASP.NET",
      "C#",
      "React",
      "Vue.js",
      "Kotlin",
      "Apache Kafka",
      "SwiftUI",
      "Jetpack Compose",
      "Google Cloud",
    ],
  },
  {
    number: "A4",
    title: "Teaching Assistant, Computer Science Department",
    place: "Ball State University",
    placeUrl: "https://www.bsu.edu",
    location: "Muncie, IN",
    dates: "Jan 2020 to Dec 2021",
    length: "2 yr",
    notes: [
      "Tutored 50+ students in object-oriented programming and algorithm design",
      "Worked with faculty to adjust course material based on student feedback, helping with retention and course satisfaction",
    ],
  },
  {
    number: "B1",
    title: "Bachelor of Science, Computer Science",
    place: "Ball State University",
    placeUrl: "https://www.bsu.edu",
    location: "Muncie, IN",
    dates: "2019 to 2022",
    length: "Summa Cum Laude",
    notes: [
      "Comprehensive curriculum covering Software Engineering, Data Structures & Algorithms, Programming Languages, Cloud Computing, and Networking fundamentals",
      <>
        Developed a mobile fitness application for the BSU{" "}
        <a
          href="https://www.bsu.edu/academics/collegesanddepartments/kinesiology/facilities/adult-fitness"
          target="_blank"
          rel="noopener noreferrer"
          className="sa-link"
        >
          Adult Physical Fitness Program
        </a>{" "}
        as my senior capstone project, delivering a real-world solution for campus health initiatives
      </>,
    ],
  },
];

export default function Experience() {
  const [open, setOpen] = useState<Set<string>>(() => new Set(["A1"]));

  const toggle = (number: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(number)) next.delete(number);
      else next.add(number);
      return next;
    });

  return (
    <Section labelledBy="experience">
      <SectionTitle
        id="experience"
        aside={
          <a href="/doc/Caleb Van Lue.pdf" download className="sa-quiet">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0-5-5m5 5 5-5M5 21h14" />
            </svg>
            Resume
          </a>
        }
      >
        Experience
      </SectionTitle>

      <ol>
        {TRACKS.map((track) => {
          const isOpen = open.has(track.number);
          const panelId = `track-${track.number}`;
          return (
            <li
              key={track.number}
              className="grid grid-cols-[32px_minmax(0,1fr)_44px] items-start gap-x-3 gap-y-1 border-t border-line py-6 sm:grid-cols-[56px_minmax(0,1fr)_220px_44px] sm:gap-x-4"
            >
              <span className="pt-1 text-sm font-extrabold tracking-[0.06em] text-accent">
                {track.number}
              </span>

              <div className="flex min-w-0 flex-col gap-1.5">
                <h3 className="text-[21px] font-bold leading-snug tracking-tight">
                  {track.title}
                </h3>
                <p className="text-muted">
                  {track.placeUrl ? (
                    <a href={track.placeUrl} target="_blank" rel="noopener noreferrer" className="sa-link">
                      {track.place}
                    </a>
                  ) : (
                    track.place
                  )}
                  , {track.location}
                </p>
                {/* On a phone the dates sit under the place */}
                <p className="text-sm tabular-nums text-muted sm:hidden">
                  {track.dates}
                  {track.length && `, ${track.length}`}
                </p>
              </div>

              <div className="hidden flex-col items-end gap-1 pt-0.5 sm:flex">
                <span className="text-[15px] font-semibold tabular-nums">{track.dates}</span>
                {track.length && (
                  <span className="text-[13px] tabular-nums text-muted">{track.length}</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggle(track.number)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-label={`${isOpen ? "Hide" : "Show"} details for ${track.place}`}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-muted transition-transform duration-200 hover:text-ink active:scale-95"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* Its own row: on a phone it runs under the chevron too, instead of a narrow column */}
              {isOpen && (
                <div id={panelId} className="col-start-2 col-end-[-1] sm:col-end-3">
                  <ul className="mt-3.5 flex max-w-[680px] list-disc flex-col gap-2 pl-[18px] leading-relaxed marker:text-accent">
                    {track.notes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                  {track.technologies && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {track.technologies.map((tech) => (
                        <TechTag key={tech} technology={tech} />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
