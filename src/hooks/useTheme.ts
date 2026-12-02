"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Theme = "night" | "day";

export const THEME_STORAGE_KEY = "theme";

/**
 * Runs in <head> before the first paint (see app/layout.tsx). Day is the default for
 * everyone; night only when it was chosen with the toggle.
 */
export const THEME_SCRIPT = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="night")document.documentElement.setAttribute("data-theme","night")}catch(e){}})()`;

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "night" ? "night" : "day";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

/** The theme as the <html> element says it, kept in step without re-rendering per frame. */
export default function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => "day");

  const setTheme = useCallback((next: Theme) => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (error) {
      // Private mode or storage turned off: the choice lasts until the page closes.
      console.warn("Couldn't save the theme choice:", error);
    }
  }, []);

  const toggleTheme = useCallback(
    () => setTheme(readTheme() === "night" ? "day" : "night"),
    [setTheme]
  );

  return { theme, setTheme, toggleTheme };
}
