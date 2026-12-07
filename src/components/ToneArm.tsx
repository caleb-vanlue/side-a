import React from "react";
import { motion, type MotionValue } from "framer-motion";
import {
  TONE_ARM_NEEDLE,
  TONE_ARM_PIVOT,
  TONE_ARM_VIEWBOX,
} from "../lib/recordGeometry";

// An S-shaped arm seen from above: counterweight behind the bearing, a tube that
// leans in, bends out and comes back, and a headshell angled toward the spindle so
// the cartridge sits along the groove.
//
// Colors come from the theme (globals.css, --sa-arm*): dark grays by day, cream
// metal by night so the arm reads on the dark page. Geometry is in SVG units,
// shared with recordGeometry.ts: the bearing is TONE_ARM_PIVOT and the stylus is
// TONE_ARM_NEEDLE, so every part here is placed from those two points.

const VIEWBOX = `0 0 ${TONE_ARM_VIEWBOX.width} ${TONE_ARM_VIEWBOX.height}`;
const { x: PX, y: PY } = TONE_ARM_PIVOT;
const { x: NX, y: NY } = TONE_ARM_NEEDLE;

/** Degrees the tube leans toward the record as it leaves the bearing */
const TUBE_LEAN = 4;
/**
 * Degrees the headshell turns in from the pivot-to-stylus line. The groove under
 * the needle runs 8°–17° off that line across the side, so this keeps the
 * cartridge close to tangent everywhere.
 */
const HEADSHELL_OFFSET = 18;

// The tube runs straight from the bearing, then bends out and back in to meet the
// headshell's collar head-on. These points are offsets from the pivot and stylus
// for the lean and offset above; change those and these need redrawing.
const TUBE = [
  `M${PX} ${PY}`,
  `L${PX - 8.4} ${PY + 119.7}`,
  `C${PX - 10.8} ${PY + 154.6} ${NX + 25.4} ${NY - 78} ${NX + 13} ${NY - 40}`,
].join(" ");

/** Where the parked tube crosses its rest, and the tube's angle there */
const REST = { x: PX + 12, y: PY + 188, angle: -17 };

interface ToneArmProps {
  rotation: MotionValue<number>;
}

/**
 * The arm rotates on an HTML wrapper rather than an SVG <g>, so the browser
 * can move it on the compositor instead of repainting the SVG every frame.
 * Both layers must fill a box with the viewBox's aspect ratio for the
 * transform origin to line up with the pivot.
 */
const ToneArm = React.memo<ToneArmProps>(({ rotation }) => {
  return (
    <>
      {/* The parts fixed to the deck: the bearing's base and the arm rest */}
      <svg
        viewBox={VIEWBOX}
        className="absolute inset-0 w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <circle
          cx={PX}
          cy={PY}
          r="15"
          fill="var(--sa-arm-dark)"
          stroke="var(--sa-arm-stroke)"
          strokeWidth="1"
        />
        <circle
          cx={PX}
          cy={PY}
          r="12"
          fill="none"
          stroke="var(--sa-arm-shine)"
          strokeWidth="0.6"
        />

        <g transform={`rotate(${REST.angle} ${REST.x} ${REST.y})`}>
          <circle
            cx={REST.x}
            cy={REST.y}
            r="5.5"
            fill="var(--sa-arm-dark)"
            stroke="var(--sa-arm-stroke)"
            strokeWidth="1"
          />
          <rect
            x={REST.x - 7}
            y={REST.y - 3}
            width="14"
            height="6"
            rx="1.5"
            fill="var(--sa-arm-light)"
            stroke="var(--sa-arm-stroke)"
            strokeWidth="0.8"
          />
        </g>
      </svg>

      <motion.div
        className="absolute inset-0"
        style={{
          rotate: rotation,
          originX: PX / TONE_ARM_VIEWBOX.width,
          originY: PY / TONE_ARM_VIEWBOX.height,
          willChange: "transform",
        }}
      >
        <svg
          viewBox={VIEWBOX}
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          {/* Counterweight, on a stub in line with the tube */}
          <g transform={`rotate(${TUBE_LEAN} ${PX} ${PY})`}>
            <rect
              x={PX - 2}
              y={PY - 32}
              width="4"
              height="32"
              fill="var(--sa-arm)"
            />
            <rect
              x={PX - 4}
              y={PY - 37}
              width="8"
              height="4"
              rx="1"
              fill="var(--sa-arm-stroke)"
            />
            <rect
              x={PX - 9.5}
              y={PY - 34}
              width="19"
              height="20"
              rx="2.5"
              fill="var(--sa-arm-dark)"
              stroke="var(--sa-arm-stroke)"
              strokeWidth="1"
            />
            {/* Knurling, and the tracking-force dial at the front */}
            {[-30, -27, -24, -21].map((dy) => (
              <line
                key={dy}
                x1={PX - 9}
                x2={PX + 9}
                y1={PY + dy}
                y2={PY + dy}
                stroke="var(--sa-arm-stroke)"
                strokeWidth="0.6"
                opacity="0.7"
              />
            ))}
            <rect
              x={PX - 9.5}
              y={PY - 18}
              width="19"
              height="4"
              rx="1"
              fill="var(--sa-arm-light)"
              stroke="var(--sa-arm-stroke)"
              strokeWidth="0.8"
            />
          </g>

          {/* The tube: an edge, the metal, and the light along its top */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={TUBE} stroke="var(--sa-arm-stroke)" strokeWidth="5.6" />
            <path d={TUBE} stroke="var(--sa-arm)" strokeWidth="4" />
            <path d={TUBE} stroke="var(--sa-arm-shine)" strokeWidth="1" />
          </g>

          {/* Headshell and cartridge, drawn from the stylus back toward the tube */}
          <g transform={`translate(${NX} ${NY}) rotate(${HEADSHELL_OFFSET})`}>
            <rect
              x="-3.4"
              y="-43"
              width="6.8"
              height="11"
              rx="1"
              fill="var(--sa-arm-dark)"
              stroke="var(--sa-arm-stroke)"
              strokeWidth="0.8"
            />
            <line
              x1="-3.4"
              x2="3.4"
              y1="-39"
              y2="-39"
              stroke="var(--sa-arm-shine)"
              strokeWidth="0.6"
            />

            {/* The cartridge shows past the headshell's front and sides */}
            <rect
              x="-6"
              y="-25"
              width="12"
              height="28"
              rx="1.2"
              fill="var(--sa-arm-stroke)"
            />
            <circle cx="0" cy="0" r="1.1" fill="#888" />

            {/* Finger lift */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M4 -10 L13 -8.5 Q16.5 -8 17 -4.5"
                stroke="var(--sa-arm-stroke)"
                strokeWidth="3.4"
              />
              <path
                d="M4 -10 L13 -8.5 Q16.5 -8 17 -4.5"
                stroke="var(--sa-arm-light)"
                strokeWidth="2"
              />
            </g>

            <path
              d="M-5 -4 L5 -4 L5 -27 L3 -33 L-3 -33 L-5 -27 Z"
              fill="var(--sa-arm-light)"
              stroke="var(--sa-arm-stroke)"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            {/* Mounting slots and the cartridge's two screws */}
            {[-2.6, 2.6].map((x) => (
              <React.Fragment key={x}>
                <line
                  x1={x}
                  x2={x}
                  y1="-9"
                  y2="-22"
                  stroke="var(--sa-arm-stroke)"
                  strokeWidth="1"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                <circle cx={x} cy="-15" r="1.3" fill="var(--sa-arm-dark)" />
              </React.Fragment>
            ))}
          </g>

          {/* Bearing housing, over the tube */}
          <circle
            cx={PX}
            cy={PY}
            r="9"
            fill="var(--sa-arm)"
            stroke="var(--sa-arm-stroke)"
            strokeWidth="1"
          />
          <circle cx={PX} cy={PY} r="5.5" fill="var(--sa-arm-light)" />
          <circle cx={PX} cy={PY} r="2" fill="var(--sa-arm-stroke)" />
        </svg>
      </motion.div>
    </>
  );
});

ToneArm.displayName = "ToneArm";

export default ToneArm;
