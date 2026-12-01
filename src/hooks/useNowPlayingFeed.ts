import { RefObject, useEffect, useState } from "react";
import { EmbedStreamMessage, NOW_PLAYING_URL } from "../lib/nowPlaying";

// "connecting" covers both the first connection and reconnects after a drop;
// "offline" means the stream refused us (e.g. the embed is turned off)
export type FeedStatus = "connecting" | "live" | "offline";

export interface NowPlayingFeed {
  message: EmbedStreamMessage | null;
  // Client time the message arrived, for interpolating progress
  receivedAt: number;
  status: FeedStatus;
}

/**
 * Live sessions from the Now Playing embed stream. Connects only while
 * `target` is near the viewport and the tab is visible, so the card doesn't
 * hold a connection for visitors who never scroll to it.
 */
export function useNowPlayingFeed(
  target: RefObject<Element | null>
): NowPlayingFeed {
  const [active, setActive] = useState(false);
  const [feed, setFeed] = useState<NowPlayingFeed>({
    message: null,
    receivedAt: 0,
    status: "connecting",
  });

  useEffect(() => {
    const element = target.current;
    if (!element) return;

    let onScreen = false;
    const update = () => setActive(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { rootMargin: "200px" }
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [target]);

  useEffect(() => {
    if (!active) return;

    const source = new EventSource(`${NOW_PLAYING_URL}/api/embed/stream`);
    source.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as EmbedStreamMessage;
        setFeed({ message, receivedAt: Date.now(), status: "live" });
      } catch (error) {
        console.error("Now Playing: unreadable stream message", error, event.data);
      }
    };
    // EventSource retries on its own unless the server refused the request
    source.onerror = () => {
      const status: FeedStatus =
        source.readyState === EventSource.CLOSED ? "offline" : "connecting";
      setFeed((current) => ({ ...current, status }));
    };

    return () => source.close();
  }, [active]);

  return feed;
}
