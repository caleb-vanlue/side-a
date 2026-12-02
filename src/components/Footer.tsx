"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ASIDES: Record<string, { before: string; link: string; href: string; after: string }> = {
  "/portfolio": { before: "flip it over: ", link: "side B", href: "/collection", after: " is my records." },
  "/collection": { before: "flip it back: ", link: "side A", href: "/portfolio", after: " is me." },
};

export default function Footer() {
  const pathname = usePathname();

  // Home is the record player, edge to edge
  if (pathname === "/") return null;

  const aside = ASIDES[pathname];

  return (
    <footer className="mx-auto max-w-[1120px] px-5 pb-10 sm:px-10 xl:px-0">
      <div className="flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-baseline sm:justify-between">
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} Caleb Van Lue. Thanks for visiting.
        </p>
        {aside && (
          <p className="sa-aside text-xl">
            {aside.before}
            <Link href={aside.href} className="sa-link">
              {aside.link}
            </Link>
            {aside.after}
          </p>
        )}
      </div>
    </footer>
  );
}
