import React from "react";

// The pressed-in patterns of the patterned pressings (lib/pressings.ts), drawn under the
// grooves so the groove shading still shows over them. Every pattern is in the markup; the
// pressings stylesheet shows only the one the pressing has (data-vinyl-pattern), and its
// colors come from --vinyl-pattern-*, so nothing here depends on the pick or the theme.
// The record rotates as one layer, so a pattern is drawn once and then only spins.

const DISC_RADIUS = 99.4;
/** How much bigger splatter is drawn in the pill's miniature */
const PREVIEW_SPOT_SCALE = 2.5;
const round = (n: number) => Math.round(n * 100) / 100;

/** A small seeded generator, so the splatter is the same on the server and in the browser */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Spot {
  /** Degrees around the record, and distance from its centre, in viewBox units */
  angle: number;
  radius: number;
  size: number;
  /** Specks thrown off a big spot: degrees around it, and how far out */
  specks: { angle: number; distance: number; size: number }[];
}

// Splatter in the grooved area. Placed with rotate() rather than sin and cos, which can
// differ in the last digit between Node and the browser and break hydration.
const SPOTS: Spot[] = (() => {
  const random = seeded(20000905);
  return Array.from({ length: 54 }, () => {
    const angle = round(random() * 360);
    const radius = round(38 + random() * 57);
    const big = random() < 0.25;
    const size = round(big ? 1.6 + random() * 2.6 : 0.4 + random() * 1.1);
    const specks = big
      ? Array.from({ length: 3 }, () => ({
          angle: round(random() * 360),
          distance: round(size + 0.6 + random() * 2.4),
          size: round(0.25 + random() * 0.5),
        }))
      : [];
    return { angle, radius, size, specks };
  });
})();

/** Tapering spiral arms, from the label's edge out past the rim */
function spiralArms(count: number, width: number, twist: number, offset: number) {
  const paths: string[] = [];
  for (let k = 0; k < count; k++) {
    const start = offset + (2 * Math.PI * k) / count;
    const left: string[] = [];
    const right: string[] = [];
    for (let r = 34; r <= 99; r += 1.5) {
      const t = (r - 34) / 65;
      const angle = start + twist * Math.pow(t, 0.85);
      const half = (width * Math.pow(1 - t, 0.8) + 0.5) / r;
      // Rounded because Math.cos and Math.pow can differ in the last digit between Node
      // and the browser, which breaks hydration.
      left.push(`${round(100 + r * Math.cos(angle + half))},${round(100 + r * Math.sin(angle + half))}`);
      right.push(`${round(100 + r * Math.cos(angle - half))},${round(100 + r * Math.sin(angle - half))}`);
    }
    const outline = [...left, ...right.reverse()];
    paths.push(`M ${outline[0]} L ${outline.slice(1).join(" ")} Z`);
  }
  return paths.join(" ");
}

const WIDE_ARMS = spiralArms(4, 11, 2.6, 0.3);
const THIN_ARMS = spiralArms(4, 3.2, 2.6, 0.3 + Math.PI / 4);

/** Fractal smoke, swirled by a second noise, filled with one pattern color */
function SmokeFilter({ id, seed, color }: { id: string; seed: number; color: string }) {
  return (
    // Wider than the record: the swirl pulls smoke from up to 19 units away, and past the
    // filter's edge there's none, which would leave hard edges inside the rim
    <filter id={id} x="-30" y="-30" width="260" height="260" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency="0.011 0.026" numOctaves={4} seed={seed} result="noise" />
      <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves={2} seed={seed} result="warp" />
      <feDisplacementMap in="noise" in2="warp" scale={38} xChannelSelector="R" yChannelSelector="G" result="smoke" />
      {/* The smoke's red channel becomes its coverage, sharpened into wisps */}
      <feColorMatrix
        in="smoke"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -2.05"
        result="coverage"
      />
      <feFlood style={{ floodColor: color }} result="color" />
      <feComposite in="color" in2="coverage" operator="in" />
    </filter>
  );
}

interface VinylPatternProps {
  /**
   * "preview" is the now-spinning pill's miniature, about 32px across: the splatter is
   * drawn bigger and without its specks, which would vanish at that size.
   */
  size?: "record" | "preview";
}

const VinylPattern = React.memo<VinylPatternProps>(({ size = "record" }) => {
  // Each copy needs its own ids: a page can show the pill in the header and in the dock
  // at once, and a url(#id) that resolves into a hidden copy draws nothing.
  const uid = `pressing${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ref = (name: string) => `url(#${uid}-${name})`;
  const preview = size === "preview";

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 200 200"
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      {/* Outside the hidden groups, which some browsers won't resolve references into */}
      <defs>
        <clipPath id={`${uid}-disc`}>
          <circle cx="100" cy="100" r={DISC_RADIUS} />
        </clipPath>
        <SmokeFilter id={`${uid}-smoke-a`} seed={4} color="var(--vinyl-pattern-a)" />
        <SmokeFilter id={`${uid}-smoke-b`} seed={19} color="var(--vinyl-pattern-b)" />
        <filter id={`${uid}-swirl`} x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="soft" />
          <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves={2} seed={3} result="ripple" />
          <feDisplacementMap in="soft" in2="ripple" scale={7} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: "var(--vinyl-pattern-core)" }} />
          <stop offset="55%" style={{ stopColor: "var(--vinyl-pattern-core)" }} />
          <stop offset="100%" style={{ stopColor: "var(--vinyl-pattern-core)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>

      {/* Galaxy: two smokes, the second under the first */}
      <g data-vinyl-pattern="smoke" clipPath={ref("disc")}>
        <rect x="-30" y="-30" width="260" height="260" filter={ref("smoke-b")} />
        <rect x="-30" y="-30" width="260" height="260" filter={ref("smoke-a")} />
      </g>

      {/* Clear Splatter */}
      <g data-vinyl-pattern="splatter" clipPath={ref("disc")}>
        {SPOTS.map((spot, i) => (
          <g
            key={i}
            transform={`rotate(${spot.angle} 100 100)`}
            fill={i % 2 === 0 ? "var(--vinyl-pattern-a)" : "var(--vinyl-pattern-b)"}
          >
            <circle
              cx={100 + spot.radius}
              cy="100"
              r={preview ? round(spot.size * PREVIEW_SPOT_SCALE) : spot.size}
            />
            {!preview &&
              spot.specks.map((speck, j) => (
                <circle
                  key={j}
                  cx={round(100 + spot.radius + speck.distance)}
                  cy="100"
                  r={speck.size}
                  transform={`rotate(${speck.angle} ${100 + spot.radius} 100)`}
                />
              ))}
          </g>
        ))}
      </g>

      {/* Whirlpool: a colored core, swirled out in wide and thin arms */}
      <g data-vinyl-pattern="swirl" clipPath={ref("disc")}>
        <circle cx="100" cy="100" r="64" fill={ref("core")} />
        <g filter={ref("swirl")}>
          <path d={WIDE_ARMS} fill="var(--vinyl-pattern-a)" />
          <path d={THIN_ARMS} fill="var(--vinyl-pattern-b)" />
        </g>
      </g>
    </svg>
  );
});

VinylPattern.displayName = "VinylPattern";

export default VinylPattern;
