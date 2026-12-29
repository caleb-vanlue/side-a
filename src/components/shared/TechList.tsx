import { Fragment } from "react";
import { getTechUrl } from "./techColors";

/** What something is built with, as one quiet line of words; each links to its own site when it has one. */
export const TechList = ({ items, className = "" }: { items: string[]; className?: string }) => (
  <p className={`text-sm leading-relaxed text-muted ${className}`}>
    {items.map((item, i) => {
      const url = getTechUrl(item);
      return (
        <Fragment key={item}>
          {i > 0 && ", "}
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline underline-offset-[0.18em] hover:text-ink hover:underline"
            >
              {item}
            </a>
          ) : (
            item
          )}
        </Fragment>
      );
    })}
  </p>
);
