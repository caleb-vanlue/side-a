"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { FaEnvelope, FaGithub, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { SiLetterboxd } from "react-icons/si";
import { Button } from "./ui";
import { CONTACT } from "../lib/constants";

const PHOTOS = [
  "/images/avatar.jpeg",
  "/images/avatar-2.png",
  "/images/grandest grands.png",
  "/images/kitoonie baboonie!.png",
  "/images/maine with besties.png",
  "/images/avatar-3.png",
  "/images/the best software team since gates.png",
  "/images/steviehhh (like gibbehhhh).png",
  "/images/culvers friends.png",
  "/images/lila and gang.png",
  "/images/avatar-4.png",
  "/images/jon freaking eden.png",
  "/images/prom pals.png",
];

const AUTO_ADVANCE_MS = 10000;

/** The six pride stripes, small, for the Trevor Project link */
function PrideFlag() {
  const stripes = ["#FF4D4D", "#FF9933", "#FFD93D", "#3FCF6E", "#4D8DFF", "#A65BFF"];
  return (
    <svg width="22" height="15" viewBox="0 0 22 15" aria-hidden="true">
      {stripes.map((color, i) => (
        <rect key={color} y={i * 2.5} width="22" height="2.5" fill={color} />
      ))}
    </svg>
  );
}

export default function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % PHOTOS.length);
  }, []);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + PHOTOS.length) % PHOTOS.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(goNext, AUTO_ADVANCE_MS);
    return () => clearInterval(interval);
  }, [isPaused, goNext]);

  return (
    <section
      aria-labelledby="hello"
      className="grid items-center gap-10 pt-10 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-[72px] lg:pt-14"
    >
      {/* My photo as the record's label; the carousel flips through the crate */}
      <div
        className="flex flex-col items-center gap-4"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <div
          className="flex h-[280px] w-[280px] items-center justify-center rounded-full sm:h-[380px] sm:w-[380px]"
          style={{
            background:
              "radial-gradient(circle at 30% 25%, rgba(255,255,255,.10), transparent 45%), repeating-radial-gradient(circle, #121315 0 2px, #1b1c1f 2px 3.5px)",
            boxShadow: "0 0 0 1px var(--sa-edge), 0 30px 60px var(--sa-shadow)",
          }}
        >
          <div className="h-[54%] w-[54%] rounded-full bg-navy-800 p-1.5">
            <div className="relative h-full w-full overflow-hidden rounded-full">
              {PHOTOS.map((src, i) => (
                <Image
                  key={src}
                  src={src}
                  alt={i === currentIndex ? "Caleb Van Lue" : ""}
                  fill
                  sizes="220px"
                  className={`object-cover transition-opacity duration-500 ${
                    i === currentIndex ? "opacity-100" : "opacity-0"
                  }`}
                  priority={i === 0}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" onClick={goPrev} className="sa-icon-btn" aria-label="Previous photo">
            <FaChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="min-w-[72px] text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
            {currentIndex + 1} of {PHOTOS.length}
          </span>
          <button type="button" onClick={goNext} className="sa-icon-btn" aria-label="Next photo">
            <FaChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <p className="sa-aside text-center text-xl">flip through for my favorite people.</p>
      </div>

      {/* A size container, so the name scales to its own column and always fits on one line */}
      <div className="flex min-w-0 flex-col items-center gap-5 text-center [container-type:inline-size] lg:items-start lg:text-left">
        <span className="sa-kicker">Software engineer in Fort Wayne, Indiana</span>
        <h1
          id="hello"
          className="sa-hand whitespace-nowrap text-[clamp(2.5rem,14.5cqi,5.75rem)] leading-none"
        >
          Caleb Van Lue
        </h1>
        <p className="max-w-[600px] text-lg leading-relaxed sm:text-xl">
          I build web apps, the APIs and databases under them, and the occasional
          device. I run Fifty Thirds, where I&rsquo;m making Fab.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
          <Button
            href="/doc/Caleb Van Lue.pdf"
            download
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12m0 0-5-5m5 5 5-5M5 21h14" />
              </svg>
            }
          >
            Resume
          </Button>
          <Button
            href={`mailto:${CONTACT.EMAIL}`}
            variant="soft"
            icon={<FaEnvelope className="h-4 w-4" />}
          >
            Email me
          </Button>
          <span className="hidden h-7 w-px bg-line sm:block" aria-hidden="true" />
          <div className="flex gap-3">
            <a href={CONTACT.GITHUB} target="_blank" rel="noopener noreferrer" className="sa-icon-btn" aria-label="GitHub">
              <FaGithub className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href={CONTACT.LETTERBOXD} target="_blank" rel="noopener noreferrer" className="sa-icon-btn" aria-label="Letterboxd">
              <SiLetterboxd className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="https://www.thetrevorproject.org" target="_blank" rel="noopener noreferrer" className="sa-icon-btn" aria-label="The Trevor Project">
              <PrideFlag />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
