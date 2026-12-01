// Fab's wordmark: "fab" in Bricolage Grotesque 800 under its six-stripe pride ribbon and trans marker.
// The letters are outlined paths (from the fifty-thirds site's src/data/fab-wordmark.ts), so no font is
// loaded. The word follows currentColor; the ribbon keeps Fab's neon six and is never recolored.
// 100 units = the word's em, so a height of 1.2528em sets the word at the parent's font size.

const VIEW_BOX = "-1 10.6 190.27 125.28";

const LETTERS = [
  "M8.4 83V50.7H1.1V39.1L17.2 40.2V39.4Q11.1 38.7 8 36.5Q4.9 34.3 3.85 31.5Q2.8 28.7 2.8 26.4Q2.8 21.9 5.25 18.55Q7.7 15.2 12.05 13.4Q16.4 11.6 21.9 11.6Q26.4 11.6 29.95 12.8Q33.5 14 36.4 16.3L35.1 31.1Q32.4 29.2 29.9 28.25Q27.4 27.3 24.8 27.3Q21.8 27.3 19.85 28.6Q17.9 29.9 17.9 32.7Q17.9 34.2 18.7 35.5Q19.5 36.8 21.25 37.55Q23 38.3 26 38.3H36V50.7H24.4V83Z",
  "M50.2 84.4Q46.2 84.4 42.6 83Q39 81.6 36.7 78.45Q34.4 75.3 34.4 70Q34.4 65.1 36.3 62.05Q38.2 59 41.4 57.15Q44.6 55.3 48.4 54.35Q52.2 53.4 55.9 52.7Q61.1 51.7 63.7 51.1Q66.3 50.5 67.25 49.7Q68.2 48.9 68.2 47.5Q68.2 44.6 66.05 43.1Q63.9 41.6 60.4 41.6Q58.2 41.6 56 42.4Q53.8 43.2 52.4 45.25Q51 47.3 51.1 51.1L36.7 50.1Q36.5 43.8 38.6 39.65Q40.7 35.5 44.35 33.15Q48 30.8 52.35 29.8Q56.7 28.8 61 28.8Q68.9 28.8 74 31.75Q79.1 34.7 81.55 40.25Q84 45.8 84 53.7V63.1Q84 66.4 84 69.75Q84 73.1 84 76.4Q84 79.7 84 83H70Q70 79.4 70 75.7Q70 72 70 67.9H69.4Q69 72.4 66.45 76.15Q63.9 79.9 59.75 82.15Q55.6 84.4 50.2 84.4ZM56.9 72.6Q58.6 72.6 60.55 71.95Q62.5 71.3 64.25 69.8Q66 68.3 67.1 65.65Q68.2 63 68.2 59.1V56.7L70.9 56.4Q70.1 57.7 68.25 58.5Q66.4 59.3 64.1 59.75Q61.8 60.2 59.45 60.65Q57.1 61.1 55.1 61.85Q53.1 62.6 51.85 63.85Q50.6 65.1 50.6 67.3Q50.6 69.9 52.45 71.25Q54.3 72.6 56.9 72.6Z",
  "M118.8 84.4Q114.3 84.4 110.9 82.4Q107.5 80.4 105.25 76.45Q103 72.5 101.9 66.7H101.2V83H87.1V64.4V13H103.3V28.5Q103.3 31.2 103.05 34.3Q102.8 37.4 102.35 40.7Q101.9 44 101.3 47.4H102.2Q103.1 40.8 105.4 36.7Q107.7 32.6 111.3 30.7Q114.9 28.8 119.5 28.8Q125.4 28.8 129.75 31.8Q134.1 34.8 136.5 40.8Q138.9 46.8 138.9 55.9Q138.9 65.6 136.25 71.9Q133.6 78.2 129.05 81.3Q124.5 84.4 118.8 84.4ZM113.1 71.5Q116.1 71.5 118.2 69.55Q120.3 67.6 121.4 64.35Q122.5 61.1 122.5 57.2Q122.5 53.3 121.5 49.9Q120.5 46.5 118.4 44.4Q116.3 42.3 113.1 42.3Q111.7 42.3 110.25 42.8Q108.8 43.3 107.55 44.35Q106.3 45.4 105.3 47.05Q104.3 48.7 103.7 51.05Q103.1 53.4 103.1 56.4V57.1Q103.1 60.8 103.95 63.5Q104.8 66.2 106.2 68Q107.6 69.8 109.4 70.65Q111.2 71.5 113.1 71.5Z",
];

const PRIDE = [
  "#FF4D4D",
  "#FF9933",
  "#FFD93D",
  "#3FCF6E",
  "#4D8DFF",
  "#A65BFF",
];

// Each stripe runs under the word, bends up past the "b", and ends under the marker.
const STRIPES = PRIDE.map((color, d) => {
  const y = +(64 + 3.6 * d).toFixed(1);
  const r = +(11 + 3.6 * d).toFixed(1);
  return {
    color,
    d: `M0 ${y} H78 A${r} ${r} 0 0 0 ${+(78 + r).toFixed(1)} 53 V34`,
  };
});

const MARKER = [
  { r: 11, fill: "#6CC9F0" },
  { r: 7.6, fill: "#F5A9C0" },
  { r: 4.4, fill: "#FFFFFF" },
];

export default function FabWordmark({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={VIEW_BOX}
      role="img"
      aria-label="Fab"
    >
      {LETTERS.map((d, i) => (
        <path key={i} fill="currentColor" d={d} />
      ))}
      <g
        transform="translate(0 -9.8636) scale(1.727273)"
        fill="none"
        strokeWidth={3.6}
      >
        {STRIPES.map((s) => (
          <path key={s.color} d={s.d} stroke={s.color} />
        ))}
        <g transform="translate(98 34)">
          {MARKER.map((m) => (
            <circle key={m.fill} r={m.r} fill={m.fill} />
          ))}
        </g>
      </g>
    </svg>
  );
}
