/**
 * The record's pressings (docs/adr/0003-record-pressings.md). Each visit gets one, picked
 * before the first paint by PRESSING_SCRIPT, so it holds across page changes and a reload
 * deals a new one. Every pressing has a day and a night cut; the theme picks between them.
 *
 * Only colors change. The grooves, label layout, arm and geometry are the same on every
 * pressing. The colors reach the record as CSS variables (PRESSING_CSS), so switching the
 * theme needs no React state, and the pattern layers in VinylPattern are shown or hidden
 * by the same stylesheet.
 */

export type PressingPattern = "smoke" | "splatter" | "split";

export interface PressingCut {
  /**
   * The vinyl itself, centre to edge. Translucent pressings carry their alpha here. `rim`
   * is laid over the outer edge, where see-through vinyl is thickest and so deepest.
   */
  disc: { center: string; edge: string; rim?: string };
  /** Alternate grooves: the land catching light, and the groove in shadow */
  groove: { light: string; dark: string };
  /** The smooth, glossier bands between tracks */
  gap: string;
  /** The raised rim, and the dark line just inside it */
  rim: { outer: string; inner: string };
  /** Lead-out spiral and locked groove in the dead wax */
  leadOut: string;
  /** The hand-etched matrix number */
  etch: string;
  /** Pattern colors: smoke and splatter use a and b; the split's second half is a */
  pattern?: { a: string; b?: string };
  /** The label's paper (centre, middle, edge) and its printing */
  label: { paper: [string, string, string]; ink: string };
}

export interface Pressing {
  id: string;
  name: string;
  pattern?: PressingPattern;
  day: PressingCut;
  night: PressingCut;
}

// Label papers, shared between pressings
const NAVY_PAPER: [string, string, string] = ["#25426f", "#1c3459", "#0e1b33"];
const CREAM_PAPER: [string, string, string] = ["#f6eedb", "#ede2c6", "#d9c8a0"];
const AGED_CREAM_PAPER: [string, string, string] = ["#eadcb8", "#dcc89c", "#bea677"];
const CREAM_INK = "#f1e8d0";
const GOLD_INK = "#e9cf96";

export const PRESSINGS: readonly Pressing[] = [
  {
    id: "oxblood",
    name: "Oxblood",
    day: {
      disc: { center: "rgba(194, 47, 58, 0.9)", edge: "rgba(134, 20, 34, 0.9)" },
      groove: { light: "#dd5560", dark: "#4f0a13" },
      gap: "#6a0f1a",
      rim: { outer: "#d24a54", inner: "#45070f" },
      leadOut: "#5c0d17",
      etch: "#e98a90",
      label: { paper: CREAM_PAPER, ink: "#6e1424" },
    },
    night: {
      disc: { center: "rgba(116, 24, 39, 0.95)", edge: "rgba(61, 10, 18, 0.95)" },
      groove: { light: "#93283a", dark: "#1d0307" },
      gap: "#28050b",
      rim: { outer: "#a03444", inner: "#1a0306" },
      leadOut: "#22040a",
      etch: "#b0505e",
      label: { paper: AGED_CREAM_PAPER, ink: "#4a0c16" },
    },
  },
  {
    id: "coke-bottle",
    name: "Coke Bottle",
    day: {
      disc: {
        center: "rgba(198, 238, 222, 0.36)",
        edge: "rgba(150, 218, 198, 0.48)",
        rim: "rgba(46, 138, 118, 0.88)",
      },
      groove: { light: "rgba(255, 255, 255, 0.6)", dark: "rgba(24, 110, 94, 0.45)" },
      gap: "rgba(24, 110, 94, 0.2)",
      rim: { outer: "rgba(214, 246, 236, 0.9)", inner: "rgba(24, 100, 86, 0.7)" },
      leadOut: "rgba(24, 110, 94, 0.45)",
      etch: "#2a6f65",
      label: { paper: NAVY_PAPER, ink: CREAM_INK },
    },
    night: {
      disc: {
        center: "rgba(70, 180, 158, 0.3)",
        edge: "rgba(40, 146, 130, 0.46)",
        rim: "rgba(6, 60, 60, 0.92)",
      },
      groove: { light: "rgba(180, 246, 230, 0.24)", dark: "rgba(0, 22, 24, 0.45)" },
      gap: "rgba(0, 22, 24, 0.3)",
      rim: { outer: "rgba(120, 220, 200, 0.7)", inner: "rgba(0, 26, 28, 0.7)" },
      leadOut: "rgba(150, 230, 212, 0.3)",
      etch: "rgba(150, 230, 212, 0.5)",
      label: { paper: CREAM_PAPER, ink: "#0e4a50" },
    },
  },
  {
    id: "galaxy",
    name: "Galaxy",
    pattern: "smoke",
    day: {
      disc: { center: "#f1e9d5", edge: "#e2d7bc" },
      groove: { light: "rgba(255, 255, 255, 0.45)", dark: "rgba(20, 24, 33, 0.26)" },
      gap: "rgba(20, 24, 33, 0.12)",
      rim: { outer: "#c3b48f", inner: "rgba(20, 24, 33, 0.25)" },
      leadOut: "rgba(20, 24, 33, 0.3)",
      etch: "#6e6250",
      pattern: { a: "rgba(28, 52, 89, 0.9)", b: "rgba(201, 143, 42, 0.6)" },
      label: { paper: NAVY_PAPER, ink: CREAM_INK },
    },
    night: {
      disc: { center: "#151821", edge: "#0a0b10" },
      groove: { light: "rgba(255, 255, 255, 0.09)", dark: "rgba(0, 0, 0, 0.55)" },
      gap: "rgba(0, 0, 0, 0.45)",
      rim: { outer: "#3a3e4a", inner: "#050506" },
      leadOut: "#262a33",
      etch: "#6b6f7c",
      pattern: { a: "rgba(233, 207, 150, 0.75)", b: "rgba(91, 79, 179, 0.55)" },
      label: { paper: ["#24262f", "#1a1c23", "#0c0d11"], ink: GOLD_INK },
    },
  },
  {
    id: "clear-splatter",
    name: "Clear Splatter",
    pattern: "splatter",
    day: {
      disc: { center: "rgba(255, 255, 255, 0.35)", edge: "rgba(233, 225, 204, 0.35)" },
      groove: { light: "rgba(255, 255, 255, 0.7)", dark: "rgba(20, 24, 33, 0.1)" },
      gap: "rgba(20, 24, 33, 0.06)",
      rim: { outer: "rgba(20, 24, 33, 0.3)", inner: "rgba(255, 255, 255, 0.8)" },
      leadOut: "rgba(20, 24, 33, 0.2)",
      etch: "rgba(20, 24, 33, 0.4)",
      pattern: { a: "#1c3459", b: "#c22f3a" },
      label: { paper: ["#c8333f", "#a82431", "#6f1521"], ink: CREAM_INK },
    },
    night: {
      disc: { center: "rgba(168, 189, 224, 0.16)", edge: "rgba(93, 115, 152, 0.16)" },
      groove: { light: "rgba(255, 255, 255, 0.14)", dark: "rgba(0, 0, 0, 0.2)" },
      gap: "rgba(0, 0, 0, 0.12)",
      rim: { outer: "rgba(241, 232, 208, 0.4)", inner: "rgba(0, 0, 0, 0.3)" },
      leadOut: "rgba(241, 232, 208, 0.18)",
      etch: "rgba(241, 232, 208, 0.4)",
      pattern: { a: "#f1e8d0", b: "#d2505c" },
      label: { paper: ["#c8333f", "#a82431", "#6f1521"], ink: CREAM_INK },
    },
  },
  {
    id: "half-half",
    name: "Half & Half",
    pattern: "split",
    day: {
      disc: { center: "#f2e8d1", edge: "#e4d6b6" },
      groove: { light: "rgba(255, 255, 255, 0.4)", dark: "rgba(60, 30, 0, 0.22)" },
      gap: "rgba(60, 30, 0, 0.12)",
      rim: { outer: "#c9b68a", inner: "rgba(60, 30, 0, 0.25)" },
      leadOut: "rgba(60, 30, 0, 0.3)",
      etch: "#7a5a2a",
      pattern: { a: "#e58a1f" },
      label: { paper: CREAM_PAPER, ink: "#7a3f06" },
    },
    night: {
      disc: { center: "#0b1d26", edge: "#060f15" },
      groove: { light: "rgba(255, 255, 255, 0.08)", dark: "rgba(0, 0, 0, 0.5)" },
      gap: "rgba(0, 0, 0, 0.4)",
      rim: { outer: "#2c4a55", inner: "#03080b" },
      leadOut: "#1b3640",
      etch: "#4f7f88",
      pattern: { a: "#35a9a3" },
      label: { paper: ["#143340", "#0d2530", "#06141b"], ink: GOLD_INK },
    },
  },
  {
    id: "black",
    name: "Black",
    day: {
      disc: { center: "#1d1e23", edge: "#0a0a0c" },
      groove: { light: "rgba(255, 255, 255, 0.11)", dark: "rgba(0, 0, 0, 0.55)" },
      gap: "rgba(0, 0, 0, 0.5)",
      rim: { outer: "#3c3d43", inner: "#050506" },
      leadOut: "#2a2b31",
      etch: "#6b6c74",
      label: { paper: NAVY_PAPER, ink: CREAM_INK },
    },
    night: {
      disc: { center: "#1d1e23", edge: "#0a0a0c" },
      groove: { light: "rgba(255, 255, 255, 0.11)", dark: "rgba(0, 0, 0, 0.55)" },
      gap: "rgba(0, 0, 0, 0.5)",
      rim: { outer: "#3c3d43", inner: "#050506" },
      leadOut: "#2a2b31",
      etch: "#6b6c74",
      label: { paper: ["#24262f", "#1a1c23", "#0c0d11"], ink: GOLD_INK },
    },
  },
];

/** The disc's fill, shared by the record and the pill's miniature */
export const DISC_BACKGROUND =
  "radial-gradient(circle closest-side, transparent 88%, var(--vinyl-disc-rim) 100%), radial-gradient(circle, var(--vinyl-disc-center) 0%, var(--vinyl-disc-edge) 100%)";

export const PRESSING_STORAGE_KEY = "pressing";

const PRESSING_IDS = PRESSINGS.map((pressing) => pressing.id);

/**
 * Runs in <head> before the first paint (see app/layout.tsx): picks a pressing, never the
 * one from the last visit, and puts it on <html data-pressing>. `?pressing=<id>` picks one
 * on purpose, for checking each pressing.
 */
export const PRESSING_SCRIPT = `(function(){try{var ids=${JSON.stringify(PRESSING_IDS)},key="${PRESSING_STORAGE_KEY}",last=null,pick=null;try{last=localStorage.getItem(key)}catch(e){}try{var asked=new URLSearchParams(location.search).get(key);if(ids.indexOf(asked)>=0)pick=asked}catch(e){}if(!pick){var pool=ids.filter(function(id){return id!==last});pick=pool[Math.floor(Math.random()*pool.length)]}document.documentElement.setAttribute("data-pressing",pick);try{localStorage.setItem(key,pick)}catch(e){}}catch(e){}})()`;

function cutVariables(cut: PressingCut) {
  const vars: Record<string, string> = {
    "--vinyl-disc-center": cut.disc.center,
    "--vinyl-disc-edge": cut.disc.edge,
    "--vinyl-disc-rim": cut.disc.rim ?? "transparent",
    "--vinyl-groove-light": cut.groove.light,
    "--vinyl-groove-dark": cut.groove.dark,
    "--vinyl-gap": cut.gap,
    "--vinyl-rim": cut.rim.outer,
    "--vinyl-rim-inner": cut.rim.inner,
    "--vinyl-lead-out": cut.leadOut,
    "--vinyl-etch": cut.etch,
    "--label-paper-center": cut.label.paper[0],
    "--label-paper-middle": cut.label.paper[1],
    "--label-paper-edge": cut.label.paper[2],
    "--label-ink": cut.label.ink,
  };
  if (cut.pattern) {
    vars["--vinyl-pattern-a"] = cut.pattern.a;
    if (cut.pattern.b) vars["--vinyl-pattern-b"] = cut.pattern.b;
  }
  return Object.entries(vars)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
}

function buildPressingCss() {
  const [fallback] = PRESSINGS;
  // Without JavaScript (or before the script picks), the first pressing by day
  const rules = [
    `:root{${cutVariables(fallback.day)}}`,
    // Pattern layers are drawn only for the pressing that has them
    `[data-vinyl-pattern]{display:none}`,
  ];
  for (const pressing of PRESSINGS) {
    const selector = `[data-pressing="${pressing.id}"]`;
    rules.push(`${selector}{${cutVariables(pressing.day)}}`);
    rules.push(`[data-theme="night"]${selector}{${cutVariables(pressing.night)}}`);
    if (pressing.pattern) {
      rules.push(`${selector} [data-vinyl-pattern="${pressing.pattern}"]{display:inline}`);
    }
  }
  return rules.join("\n");
}

/** Every pressing's colors as CSS variables on <html>, rendered once in app/layout.tsx */
export const PRESSING_CSS = buildPressingCss();
