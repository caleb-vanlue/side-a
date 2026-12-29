import React from "react";

interface ButtonOwnProps {
  /** primary: the one main action, filled. soft: everything else, an outline. */
  variant?: "primary" | "soft";
  size?: "md" | "sm";
  icon?: React.ReactNode;
}

type ButtonProps = ButtonOwnProps &
  (
    | (React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined })
    | (React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  );

/** A flat button (globals.css, `.sa-btn`). Give it `href` for a link. */
export default function Button({
  variant = "primary",
  size = "md",
  icon,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const classes = ["sa-btn", variant === "soft" && "sa-btn-soft", size === "sm" && "sa-btn-sm", className]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {icon && (
        <span className="inline-flex" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </>
  );

  if (rest.href !== undefined) {
    return (
      <a {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      className={classes}
    >
      {content}
    </button>
  );
}
