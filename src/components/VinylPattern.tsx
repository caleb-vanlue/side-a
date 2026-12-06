import React from "react";

// The pressed-in patterns of the patterned pressings (lib/pressings.ts), drawn under the
// grooves so the groove shading still shows over them. Every pattern is in the markup; the
// pressings stylesheet shows only the one the pressing has (data-vinyl-pattern), and its
// colors come from --vinyl-pattern-*, so nothing here depends on the pick or the theme.
// The record rotates as one layer, so a pattern is drawn once and then only spins.

const DISC_RADIUS = 99.4;
// Coordinates are rounded: Math.cos and Math.sin can differ in the last digit between Node
// and the browser, which would break hydration.
const round = (n: number) => Math.round(n * 10) / 10;

/** A small seeded generator, so a pattern is the same on the server and in the browser */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = [number, number];

/**
 * A smooth closed outline through the midpoints of a ring of points. Written with
 * relative coordinates in tenths, which is about a third less markup than absolute ones
 * for shapes this small, and there are a few hundred of them in every page.
 */
function closedPath(points: Point[]) {
  const count = points.length;
  // Whole tenths, so the steps between points are exact
  const tenths = points.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
  const mid = (a: number[], b: number[]) => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
  const write = (n: number) => (n < 0 ? "-" : " ") + String(Math.abs(n) / 10).replace(/^0\./, ".");
  let at = mid(tenths[count - 1], tenths[0]);
  let d = `M${at[0] / 10} ${at[1] / 10}`;
  for (let i = 0; i < count; i++) {
    const control = tenths[i];
    const next = mid(control, tenths[(i + 1) % count]);
    d += `q${[control[0] - at[0], control[1] - at[1], next[0] - at[0], next[1] - at[1]].map(write).join("").trim()}`;
    at = next;
  }
  return `${d}z`;
}

/**
 * One chip of vinyl after the press: a lumpy blob, stretched along the radius it was
 * pushed out on. `stretch` is how far its tail runs.
 */
function chip(
  random: () => number,
  angle: number,
  radius: number,
  size: number,
  stretch: number,
  lumps: number
) {
  // Most tails run outward, the way the vinyl flowed
  const tail = random() < 0.8 ? 1 : -1;
  const points: Point[] = [];
  for (let i = 0; i < lumps; i++) {
    const around = (2 * Math.PI * i) / lumps;
    const reach = size * (0.62 + 0.76 * random());
    let along = Math.cos(around) * reach;
    let across = Math.sin(around) * reach;
    const tailward = Math.cos(around) * tail;
    if (tailward > 0) {
      along *= stretch;
      across *= 1 - 0.55 * tailward;
    }
    const r = Math.max(1, radius + along);
    const a = angle + across / r;
    points.push([100 + r * Math.cos(a), 100 + r * Math.sin(a)]);
  }
  return closedPath(points);
}

/**
 * Splatter as a press leaves it: uneven, bunched in places, mostly small chips with a few
 * big blots and long thin streaks, and flecks thrown off the bigger ones. Returns one
 * path per color. `scale` enlarges the chips for the pill's miniature.
 */
function splatter(seed: number, count: number, scale: number, flecks: boolean) {
  const random = seeded(seed);
  // Roughly normal, from arithmetic only
  const spread = () => (random() + random() + random() + random() - 2) / 0.58;
  const bunches = Array.from({ length: 7 }, () => random() * Math.PI * 2);
  const paths: [string, string] = ["", ""];

  for (let i = 0; i < count; i++) {
    const angle =
      random() < 0.5
        ? bunches[Math.floor(random() * bunches.length)] + spread() * 0.3
        : random() * Math.PI * 2;
    // Denser toward the rim. sqrt(u * sqrt(u)) is u^0.75 without Math.pow, which isn't
    // guaranteed to round the same everywhere.
    const u = random();
    const radius = 16 + 84 * Math.sqrt(u * Math.sqrt(u));
    const color = random() < 0.55 ? 0 : 1;
    const kind = random();
    let size: number;
    let stretch: number;
    let lumps = 10;
    if (kind < 0.12) {
      size = 0.25 + random() * 0.5;
      stretch = 7 + random() * 12;
    } else if (kind > 0.93) {
      size = 2.6 + random() * 3.6;
      stretch = 1.2 + random() * 1.4;
      lumps = 18;
    } else {
      const v = random();
      size = 0.25 + v * v * 1.9;
      stretch = 1.3 + random() * 2.4 + (radius / 100) * 2.2;
    }
    size *= scale;
    paths[color] += chip(random, angle, radius, size, stretch, lumps);

    if (flecks && size > 1.4) {
      const thrown = 2 + Math.floor(random() * 5);
      for (let j = 0; j < thrown; j++) {
        const distance = (random() < 0.75 ? 1 : -0.6) * (size * stretch * 0.8 + random() * 7);
        paths[color] += chip(
          random,
          angle + spread() * (size / radius) * 1.2,
          radius + distance,
          0.15 + random() * 0.4,
          1.5 + random() * 4,
          6
        );
      }
    }
  }
  return paths;
}

const SPLATTER = splatter(905, 170, 1, true);
// The miniature is about 32px across: fewer, bigger chips, and no flecks
const PREVIEW_SPLATTER = splatter(905, 30, 3, false);

/**
 * Half & Half: two pucks pressed side by side. The second color fills one side of a seam
 * that wanders through the centre, with fingers of it pulled across.
 */
const SPLIT = (() => {
  const random = seeded(6);
  const phase = [random() * 6.28, random() * 6.28, random() * 6.28];
  const seam: string[] = [];
  for (let y = -10; y <= 210; y += 3) {
    const x =
      100 +
      5 * Math.sin(y * 0.045 + phase[0]) +
      3 * Math.sin(y * 0.11 + phase[1]) +
      1.5 * Math.sin(y * 0.27 + phase[2]);
    seam.push(`${round(x)} ${y}`);
  }
  let fingers = "";
  for (let i = 0; i < 40; i++) {
    const y = random() * 200;
    const v = random();
    const length = 4 + v * v * 26;
    const side = random() < 0.5 ? 1 : -1;
    const half = 0.4 + random() * 1.6;
    const tipY = y + (random() - 0.5) * 6;
    fingers += `M${100 - side * 3} ${round(y - half)}L${round(100 + side * length)} ${round(tipY)}L${100 - side * 3} ${round(y + half)}Z`;
  }
  return { half: `M${seam.join("L")}L230 210L230 -10Z`, fingers };
})();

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
   * fewer, bigger chips without flecks, which would vanish at that size.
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
        {/* Roughens the chips' edges, so no two outlines look drawn */}
        <filter id={`${uid}-rough`} x="-20" y="-20" width="240" height="240" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} seed={8} result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale={2.4} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Softens and wanders the seam between the two halves */}
        <filter id={`${uid}-seam`} x="-20" y="-20" width="240" height="240" filterUnits="userSpaceOnUse">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" result="soft" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={21} result="drift" />
          <feDisplacementMap in="soft" in2="drift" scale={9} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      {/* Galaxy: two smokes, the second under the first */}
      <g data-vinyl-pattern="smoke" clipPath={ref("disc")}>
        <rect x="-30" y="-30" width="260" height="260" filter={ref("smoke-b")} />
        <rect x="-30" y="-30" width="260" height="260" filter={ref("smoke-a")} />
      </g>

      {/* Clear Splatter: chips smashed outward by the press */}
      <g data-vinyl-pattern="splatter" clipPath={ref("disc")}>
        <g filter={preview ? undefined : ref("rough")}>
          <path d={(preview ? PREVIEW_SPLATTER : SPLATTER)[0]} fill="var(--vinyl-pattern-a)" />
          <path d={(preview ? PREVIEW_SPLATTER : SPLATTER)[1]} fill="var(--vinyl-pattern-b)" />
        </g>
      </g>

      {/* Half & Half: the second color on one side of a wandering seam */}
      <g data-vinyl-pattern="split" clipPath={ref("disc")}>
        <g filter={ref("seam")} fill="var(--vinyl-pattern-a)">
          <path d={SPLIT.half} />
          <path d={SPLIT.fingers} opacity="0.7" />
        </g>
      </g>
    </svg>
  );
});

VinylPattern.displayName = "VinylPattern";

export default VinylPattern;
