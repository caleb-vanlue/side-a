"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Each page points at the other one
const NEXT_PAGE: Record<string, { label: string; href: string }> = {
  "/portfolio": { label: "My Records", href: "/collection" },
  "/collection": { label: "Portfolio", href: "/portfolio" },
};

// The year comes from the server (app/layout.tsx), so the HTML and the browser always agree on it
export default function Footer({ year }: { year: number }) {
  const pathname = usePathname();

  // Home is the record player, edge to edge
  if (pathname === "/") return null;

  const next = NEXT_PAGE[pathname];

  return (
    <footer className="mx-auto max-w-[1120px] px-5 pb-10 sm:px-10 xl:px-0">
      <div className="flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-baseline sm:justify-between">
        <p className="text-sm text-muted">
          © {year} Caleb Van Lue. Thanks for visiting!
        </p>
        {next && (
          <Link href={next.href} className="sa-quiet min-h-0 text-[15px]">
            {next.label} <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </footer>
  );
}
