// The Now Playing instance whose live feed the portfolio card shows. It must
// list this site in its EMBED_ORIGINS. Override for local development.
export const NOW_PLAYING_URL = (
  process.env.NEXT_PUBLIC_NOW_PLAYING_URL ?? "https://now-playing.calebvanlue.com"
).replace(/\/+$/, "");

export const NOW_PLAYING_GITHUB_URL = "https://github.com/caleb-vanlue/now-playing";

// Mirrors EmbedStreamMessage in the now-playing repo (types/media.ts): media
// only, never who is watching
export type EmbedKind = "track" | "movie" | "episode";
export type EmbedSource = "plex" | "jellyfin";

export interface EmbedSession {
  id: string;
  source: EmbedSource;
  kind: EmbedKind;
  title: string;
  subtitle: string;
  state: "playing" | "paused";
  // Current as of sending; interpolated forward while playing
  viewOffset?: number;
  duration?: number;
  // Path on the Now Playing instance; prefix with NOW_PLAYING_URL
  thumb?: string;
}

export interface EmbedRecent {
  id: string;
  source: EmbedSource;
  kind: EmbedKind;
  title: string;
  subtitle: string;
  thumb?: string;
  viewedAt: number; // unix seconds
}

export interface EmbedStreamMessage {
  sessions: EmbedSession[];
  // Filled only when nothing is playing
  recent: EmbedRecent[];
}

export function thumbUrl(path: string | undefined): string | undefined {
  return path ? `${NOW_PLAYING_URL}${path}` : undefined;
}
