"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAVIGATION_LINKS, CONTACT } from "../lib/constants";
import ThemeToggle from "./ThemeToggle";
import NowSpinningPill from "./NowSpinningPill";
import { FaGithub } from "react-icons/fa";

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const isScrolled = () => window.scrollY > 10;

export default function Navigation() {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(subscribeScroll, isScrolled, () => false);
  // The menu belongs to the page it was opened on, so moving to another page closes it
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuOpen = menuFor === pathname;
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") setMenuFor(null);
        return;
      }
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuFor(null);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menuOpen]);

  // A solid ground once the page scrolls, fading out below instead of a hard edge
  const solid = scrolled || menuOpen;

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
          solid ? "bg-ground" : "bg-transparent"
        }`}
      >
        {/* Three columns on desktop, so the links stay centered when the now-spinning pill appears */}
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:h-20 lg:grid-cols-[1fr_auto_1fr] lg:px-12">
          <Link
            href="/"
            className="sa-hand shrink-0 justify-self-start whitespace-nowrap rounded-lg text-[26px] leading-none text-ink no-underline lg:text-[30px]"
          >
            Caleb Van Lue
          </Link>

          <nav aria-label="Pages" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {NAVIGATION_LINKS.map((link) => {
                const current = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch
                      aria-current={current ? "page" : undefined}
                      className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg font-semibold no-underline transition-colors duration-150 ${
                        current ? "text-accent" : "text-ink hover:text-accent"
                      }`}
                    >
                      {link.label}
                      <span
                        aria-hidden="true"
                        className={`h-[5px] w-[5px] rounded-full ${current ? "bg-accent" : "bg-transparent"}`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5 justify-self-end">
            {pathname !== "/" && <NowSpinningPill placement="header" />}
            <div className="hidden items-center gap-2.5 lg:flex">
              <ThemeToggle />
              <a
                href={CONTACT.REPO}
                target="_blank"
                rel="noopener noreferrer"
                className="sa-icon-btn"
                aria-label="This site's source on GitHub"
              >
                <FaGithub className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
            <button
              type="button"
              className="sa-icon-btn lg:hidden"
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuFor(menuOpen ? null : pathname)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="site-menu" className="bg-ground px-4 pb-4 sm:px-6 lg:hidden">
            <nav aria-label="Pages">
              <ul className="flex flex-col">
                {NAVIGATION_LINKS.map((link) => {
                  const current = pathname === link.href;
                  return (
                    <li key={link.href} className="border-t border-line">
                      <Link
                        href={link.href}
                        aria-current={current ? "page" : undefined}
                        className={`flex min-h-12 items-center text-lg font-semibold no-underline ${
                          current ? "text-accent" : "text-ink"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="flex items-center gap-2.5 border-t border-line pt-3">
              <ThemeToggle />
              <a
                href={CONTACT.REPO}
                target="_blank"
                rel="noopener noreferrer"
                className="sa-icon-btn"
                aria-label="This site's source on GitHub"
              >
                <FaGithub className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {/* Fab's fade: content scrolls under the header softly, never against a hard line */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-full h-[18px] bg-gradient-to-b from-ground to-transparent transition-opacity duration-200 ${
            solid ? "opacity-100" : "opacity-0"
          }`}
        />
      </header>
      {pathname !== "/" && <NowSpinningPill placement="dock" />}
    </>
  );
}
