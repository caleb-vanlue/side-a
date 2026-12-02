"use client";

import { ReactNode } from "react";
import PageLayout from "./PageLayout";

interface CollectionLayoutProps {
  children: ReactNode;
  title?: string;
  aside?: string;
}

export default function CollectionLayout({
  children,
  title = "My Records",
  aside,
}: CollectionLayoutProps) {
  return (
    <PageLayout>
      <div className="flex flex-wrap items-end justify-between gap-6 pt-10 lg:pt-10">
        <div className="flex flex-col gap-2">
          <h1 className="sa-hand text-[56px] leading-none sm:text-[72px]">{title}</h1>
          {aside && <p className="sa-aside text-2xl">{aside}</p>}
        </div>
        <p className="text-sm text-muted">
          From my{" "}
          <a
            href="https://www.discogs.com"
            target="_blank"
            rel="noopener noreferrer"
            className="sa-link"
          >
            Discogs
          </a>
          , through{" "}
          <a
            href="https://discogs-api.calebvanlue.com/api"
            target="_blank"
            rel="noopener noreferrer"
            className="sa-link"
          >
            my own API
          </a>
          .
        </p>
      </div>

      <div className="pt-8 pb-20">{children}</div>
    </PageLayout>
  );
}
