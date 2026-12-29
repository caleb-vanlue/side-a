"use client";

import { useEffect, useRef, useState } from "react";
import { IconType } from "react-icons";
import { SiJellyfin } from "react-icons/si";
import { FeedStatus, useNowPlayingFeed } from "../hooks/useNowPlayingFeed";
import {
  EmbedKind,
  EmbedRecent,
  EmbedSession,
  EmbedSource,
  NOW_PLAYING_GITHUB_URL,
  NOW_PLAYING_URL,
  thumbUrl,
} from "../lib/nowPlaying";
import { TechList } from "./shared/TechList";

// Now Playing's dashboard palette (now-playing repo, src/app/globals.css)
const NP = {
  ground: "#0d1117",
  surface: "#161b22",
  surfaceHover: "#1f2733",
  line: "#30363d",
  text: "#ffffff",
  muted: "#8b949e",
  live: "#34d399",
  waiting: "#fbbf24",
  offline: "#f87171",
} as const;

// Each server's accent, as on the dashboard's source badges
const SOURCE_COLORS: Record<EmbedSource, string> = {
  plex: "#e5a00d",
  jellyfin: "#00a4dc",
};

const KIND_EMOJI: Record<EmbedKind, string> = {
  track: "🎶",
  movie: "🎬",
  episode: "📺",
};

const MAX_SESSIONS = 3;

const TECHNOLOGIES = [
  "Next.js",
  "Tailwind CSS",
  "Spotify Web API",
  "Plex Media Server",
  "Jellyfin",
  "WebSockets",
  "SSE",
  "Railway",
];

const STATUS_LABELS: Record<FeedStatus, string> = {
  live: "Live",
  connecting: "Connecting…",
  offline: "Offline",
};

const STATUS_COLORS: Record<FeedStatus, string> = {
  live: NP.live,
  connecting: NP.waiting,
  offline: NP.offline,
};

function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

function timeAgo(unixSeconds: number, now: number): string {
  const minutes = Math.max(0, Math.round((now / 1000 - unixSeconds) / 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/** Client clock, ticking once a second while `running`. */
function useNow(running: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return now;
}

function Artwork({
  kind,
  thumb,
  small = false,
}: {
  kind: EmbedKind;
  thumb?: string;
  small?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = thumbUrl(thumb);
  // Album art is square; movie and show posters are 2:3
  const size =
    kind === "track"
      ? small
        ? "h-10 w-10"
        : "h-14 w-14"
      : small
        ? "h-12 w-8"
        : "h-[72px] w-12";

  return (
    <div
      className={`${size} relative shrink-0 overflow-hidden rounded-md flex items-center justify-center`}
      style={{ background: NP.surfaceHover }}
    >
      {src && !failed ? (
        // Already resized by Now Playing's thumbnail proxy
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={small ? "text-base" : "text-xl"} aria-hidden="true">
          {KIND_EMOJI[kind]}
        </span>
      )}
    </div>
  );
}

// Plex's chevron on its own; react-icons' SiPlex is the full wordmark, which
// is unreadable at row size
const PlexMark: IconType = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M5 2h6.5l7.5 10-7.5 10H5l7.5-10z" />
  </svg>
);

const SOURCE_ICONS: Record<EmbedSource, { Icon: IconType; label: string }> = {
  plex: { Icon: PlexMark, label: "Plex" },
  jellyfin: { Icon: SiJellyfin, label: "Jellyfin" },
};

function SourceIcon({ source }: { source: EmbedSource }) {
  const { Icon, label } = SOURCE_ICONS[source];
  return (
    <Icon
      className="h-3.5 w-3.5 shrink-0"
      style={{ color: SOURCE_COLORS[source] }}
      role="img"
      aria-label={`On ${label}`}
      title={label}
    />
  );
}

function SessionRow({
  session,
  elapsed,
}: {
  session: EmbedSession;
  elapsed: number;
}) {
  const playing = session.state === "playing";
  const color = SOURCE_COLORS[session.source];
  const offset = (session.viewOffset ?? 0) + (playing ? elapsed : 0);
  const position = session.duration ? Math.min(offset, session.duration) : offset;
  const percent = session.duration ? (position / session.duration) * 100 : 0;

  return (
    <li
      className="flex items-center gap-3 rounded-lg p-2.5"
      style={{ background: NP.surface }}
    >
      <Artwork kind={session.kind} thumb={session.thumb} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 truncate font-semibold">
            {session.title}
          </p>
          <SourceIcon source={session.source} />
        </div>
        <p className="truncate text-sm" style={{ color: NP.muted }}>
          {session.subtitle}
        </p>
        {session.duration ? (
          <div className="mt-2 flex items-center gap-2">
            <div
              className="h-1 flex-1 overflow-hidden rounded-full"
              style={{ background: NP.line }}
              role="progressbar"
              aria-label={`${session.title} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(percent)}
            >
              <div
                className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-1000 motion-safe:ease-linear"
                style={{
                  width: `${percent}%`,
                  background: playing ? color : NP.muted,
                }}
              />
            </div>
            <span
              className="shrink-0 text-[11px] tabular-nums"
              style={{ color: NP.muted }}
            >
              {playing ? "" : "Paused, "}
              {formatTime(position)} / {formatTime(session.duration)}
            </span>
          </div>
        ) : (
          !playing && (
            <p className="mt-1 text-[11px]" style={{ color: NP.muted }}>
              Paused
            </p>
          )
        )}
      </div>
    </li>
  );
}

function RecentRow({ item, now }: { item: EmbedRecent; now: number }) {
  return (
    <li className="flex items-center gap-3 py-1.5">
      <Artwork kind={item.kind} thumb={item.thumb} small />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.title}</p>
        <p className="truncate text-xs" style={{ color: NP.muted }}>
          {item.subtitle}
        </p>
      </div>
      <span
        className="shrink-0 text-[11px] tabular-nums"
        style={{ color: NP.muted }}
      >
        {timeAgo(item.viewedAt, now)}
      </span>
    </li>
  );
}

function SkeletonRows() {
  return (
    <ul className="space-y-2" aria-hidden="true">
      {[0, 1].map((i) => (
        <li
          key={i}
          className="flex items-center gap-3 rounded-lg p-2.5 motion-safe:animate-pulse"
          style={{ background: NP.surface }}
        >
          <div
            className="h-14 w-14 rounded-md"
            style={{ background: NP.surfaceHover }}
          />
          <div className="flex-1 space-y-2">
            <div
              className="h-3 w-2/3 rounded"
              style={{ background: NP.surfaceHover }}
            />
            <div
              className="h-2.5 w-1/3 rounded"
              style={{ background: NP.surfaceHover }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function NowPlayingFeature() {
  const cardRef = useRef<HTMLElement>(null);
  const { message, receivedAt, status } = useNowPlayingFeed(cardRef);

  const sessions = message?.sessions ?? [];
  const recent = message?.recent ?? [];
  const anyPlaying = sessions.some((s) => s.state === "playing");
  const now = useNow(anyPlaying || recent.length > 0);
  const elapsed = Math.max(0, now - receivedAt);

  const shown = sessions.slice(0, MAX_SESSIONS);
  const hidden = sessions.length - shown.length;

  let body: React.ReactNode;
  if (!message) {
    body =
      status === "offline" ? (
        <p className="py-6 text-center text-sm" style={{ color: NP.muted }}>
          The live feed is taking a break. The dashboard is one click away.
        </p>
      ) : (
        <SkeletonRows />
      );
  } else if (sessions.length > 0) {
    body = (
      <>
        <ul className="space-y-2">
          {shown.map((session) => (
            <SessionRow key={session.id} session={session} elapsed={elapsed} />
          ))}
        </ul>
        {hidden > 0 && (
          <a
            href={NOW_PLAYING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-center text-xs hover:underline"
            style={{ color: NP.muted }}
          >
            +{hidden} more on the dashboard
          </a>
        )}
      </>
    );
  } else {
    body = (
      <div>
        <p className="mb-3 text-sm" style={{ color: NP.muted }}>
          Nothing playing right now.
        </p>
        {recent.length > 0 && (
          <>
            <p
              className="mb-1 text-[13px]"
              style={{ color: NP.muted }}
            >
              Recently played
            </p>
            <ul>
              {recent.map((item) => (
                <RecentRow key={item.id} item={item} now={now} />
              ))}
            </ul>
          </>
        )}
      </div>
    );
  }

  // Its panel and its words are two rows of the pair's grid, so both projects' names line up (FeaturedProjects.tsx)
  return (
    <article ref={cardRef} className="grid grid-cols-[minmax(0,1fr)] gap-5 md:row-span-2 md:grid-rows-subgrid">
      {/* The live feed itself, on the dashboard's own ground */}
      <div className="np-room flex min-h-[300px] flex-col justify-center gap-4 rounded-[10px] p-5 shadow-[inset_0_0_0_1px_var(--sa-line)] sm:p-7">
        <div className="flex items-center gap-2 text-sm" style={{ color: NP.muted }}>
          <span aria-live="polite">{STATUS_LABELS[status]}</span>
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: STATUS_COLORS[status] }}
            aria-hidden="true"
          />
          {message && (
            <span>
              {sessions.length} active session
              {sessions.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div>{body}</div>
      </div>

      <div>
        <h3 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] sm:text-[32px]">
          Now Playing
        </h3>
        <p className="mt-2.5 text-[17px] leading-relaxed">
          What&rsquo;s playing on my servers, as it happens. One WebSocket per Plex or Jellyfin server
          feeds a shared hub, which pushes every change to viewers, including the card above.
        </p>
        <TechList items={TECHNOLOGIES} className="mt-2" />
        <div className="mt-1 flex flex-wrap gap-x-6">
          <a href={NOW_PLAYING_URL} target="_blank" rel="noopener noreferrer" className="sa-quiet">
            Open the dashboard ↗
          </a>
          <a href={NOW_PLAYING_GITHUB_URL} target="_blank" rel="noopener noreferrer" className="sa-quiet">
            Source ↗
          </a>
        </div>
      </div>
    </article>
  );
}
