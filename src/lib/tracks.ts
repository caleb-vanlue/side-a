import {
  ALBUM,
  ARTIST,
  GENERATED_TRACKS,
  type GeneratedTrack,
} from "./tracks.generated";

// The audio itself is produced by scripts/encode-audio.mjs; see tracks.generated.ts.
export type Track = GeneratedTrack;

/** Side A, in playing order */
export const TRACKS: readonly Track[] = GENERATED_TRACKS;

export { ALBUM, ARTIST };

/** Lock screen and media notification art */
export const ARTWORK = [
  { src: "/audio/artwork-512.png", sizes: "512x512", type: "image/png" },
];

/** Where each track starts on the side, in seconds from the start of A1 */
const TRACK_STARTS = TRACKS.reduce<number[]>((starts, _track, i) => {
  starts.push(i === 0 ? 0 : starts[i - 1] + TRACKS[i - 1].duration);
  return starts;
}, []);

export const SIDE_DURATION = TRACKS.reduce((sum, track) => sum + track.duration, 0);

/** A point on the side: a track and a position within it, in seconds */
export interface SidePosition {
  trackIndex: number;
  position: number;
}

export const trackStart = (trackIndex: number) => TRACK_STARTS[trackIndex] ?? 0;

export const toSideTime = ({ trackIndex, position }: SidePosition) =>
  trackStart(trackIndex) + position;

/** The track playing at a time on the side; past the end, the end of the last track. */
export function toSidePosition(sideTime: number): SidePosition {
  const time = Math.max(0, Math.min(SIDE_DURATION, sideTime));
  for (let i = TRACKS.length - 1; i >= 0; i--) {
    if (time >= TRACK_STARTS[i]) {
      return {
        trackIndex: i,
        position: Math.min(time - TRACK_STARTS[i], TRACKS[i].duration),
      };
    }
  }
  return { trackIndex: 0, position: 0 };
}
