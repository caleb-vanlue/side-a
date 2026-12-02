"use client";

import useTheme from "../hooks/useTheme";

/** Shows where it would take you: a sun by night, a moon by day. */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const toDay = theme === "night";

  return (
    <button
      type="button"
      className="sa-icon-btn"
      onClick={toggleTheme}
      aria-label={toDay ? "Switch to day" : "Switch to night"}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {toDay ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        )}
      </svg>
    </button>
  );
}
