import {
  ALBUM,
  ARTIST,
  ARTWORK,
  TRACKS,
  type SidePosition,
} from "../tracks";

/**
 * idle        – not asked to play
 * loading     – asked to play, not sounding yet
 * playing     – sounding
 * buffering   – was playing, has been waiting on data for a moment
 * blocked     – the browser wants a user gesture before it will play
 * interrupted – paused from outside: the OS, a call, headphones unplugged
 * failed      – no track could be played at all
 */
export type EngineStatus =
  | "idle"
  | "loading"
  | "playing"
  | "buffering"
  | "blocked"
  | "interrupted"
  | "failed";

export interface EngineSnapshot {
  status: EngineStatus;
  trackIndex: number;
}

/**
 * Requests that come from outside the page (lock screen, media keys, other
 * tabs) or from the audio itself. The record player decides what each one
 * means for the arm, then drives the engine.
 */
export interface EngineHandlers {
  onRemotePlay: () => void;
  onRemotePause: () => void;
  onRemoteStop: () => void;
  onRemoteSeek: (target: SidePosition) => void;
  /** Paused from outside without going through the media session */
  onInterrupted: () => void;
  /** Another tab started playing, so this one stopped */
  onTakenOver: () => void;
  /**
   * The last track finished. When the page is hidden the engine has already
   * started A1 (nobody can watch the arm go round, and a background tab may not
   * be allowed to start audio later); otherwise it stopped.
   */
  onSideEnded: (continued: boolean) => void;
}

// Events that grant user activation, i.e. where browsers allow media to start.
// Touch only counts on release, so a drag onto the record can't start audio
// mid-gesture on a first visit; the pending play is retried on release instead.
const ACTIVATION_EVENTS = ["pointerdown", "pointerup", "click", "keydown"];

// Only prime the audio elements for interactions with the player, so a click
// elsewhere on the site doesn't start downloading tracks.
const UNLOCK_SCOPE_SELECTOR = "[data-record-player]";

// How long the playhead may sit still while playing before the track is
// treated as stuck (dropped connection, decoder hang, lost play()).
const STALL_TIMEOUT_MS = 10_000;
const WATCHDOG_INTERVAL_MS = 2_000;
// Reloads of one track before giving up on it and moving to the next
const MAX_RELOAD_ATTEMPTS = 2;
// A wait shorter than this isn't worth stopping the record for
const BUFFERING_GRACE_MS = 400;
// "Previous" restarts the track unless it's this close to the start
const RESTART_THRESHOLD_S = 3;

const CHANNEL_NAME = "side-a-player";

const nextTrackIndex = (index: number) => (index + 1) % TRACKS.length;

type Slot = 0 | 1;

/**
 * Plays the side through two persistent <audio> elements: the active one and a
 * standby preloading the next track. Keeping the same elements (instead of new
 * ones per track) lets iOS remember they were unlocked by a gesture.
 *
 * Rules it keeps:
 * - Only the active element ever plays. Anything else that starts (a stale
 *   element resumed by the OS) is paused on the spot.
 * - Only one tab plays: starting here stops the others.
 * - While asked to play, failures are recovered rather than left silent: a
 *   stalled or errored track is reloaded where it left off, and skipped if it
 *   keeps failing.
 *
 * One instance per page (getAudioEngine), outside React, so remounts and
 * strict-mode effects can never create a second pair of elements.
 */
export class AudioEngine {
  private readonly elements: [HTMLAudioElement, HTMLAudioElement];
  private readonly slotTrack: [number, number] = [0, nextTrackIndex(0)];
  private readonly pendingPosition: [number | null, number | null] = [null, null];
  private active: Slot = 0;

  private snapshot: EngineSnapshot = { status: "idle", trackIndex: 0 };
  private readonly listeners = new Set<() => void>();
  private handlers: EngineHandlers | null = null;

  /** What the player asked for, as opposed to what the elements are doing */
  private wantPlaying = false;
  private waitingOnGesture = false;
  private unlocked = false;
  private sourceIndex: number;
  private volume = 0.5;

  private reloadAttempts = 0;
  // Tracks skipped in a row without any of them playing; stops a skip loop
  // when nothing can play at all.
  private failedTracks = 0;
  private bufferingTimer: number | undefined;
  private watchdogTimer: number | undefined;

  private readonly tabId = Math.random().toString(36).slice(2);
  private readonly channel: BroadcastChannel | null;
  private readonly cleanups: (() => void)[] = [];

  constructor() {
    this.sourceIndex = pickSourceIndex();
    this.elements = [new Audio(), new Audio()];
    this.elements.forEach((element, slot) => {
      element.preload = "none";
      element.volume = this.volume;
      element.src = this.sourceFor(this.slotTrack[slot]);
      this.listen(element, slot as Slot);
    });

    this.channel =
      typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(CHANNEL_NAME);
    if (this.channel) {
      const onMessage = (event: MessageEvent) => this.handleChannelMessage(event.data);
      this.channel.addEventListener("message", onMessage);
      this.cleanups.push(() => {
        this.channel?.removeEventListener("message", onMessage);
        this.channel?.close();
      });
    }

    this.listenForActivation();
    this.listenForLifecycle();
    this.setUpMediaSession();
    this.updateMediaMetadata();
  }

  // --- React-facing store ---------------------------------------------------

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.snapshot;

  setHandlers(handlers: EngineHandlers | null) {
    this.handlers = handlers;
  }

  // --- Commands ---------------------------------------------------------------

  /** Where the needle is: the active track and the playhead in it. */
  position(): SidePosition {
    const element = this.activeElement;
    const pending = this.pendingPosition[this.active];
    return {
      trackIndex: this.slotTrack[this.active],
      position: pending ?? element.currentTime,
    };
  }

  /**
   * Moves the playhead to a point on the side and starts downloading it, so it
   * is ready by the time the needle lands. Doesn't start playback, but if it was
   * already playing it carries on from the new point.
   */
  cue({ trackIndex, position }: SidePosition) {
    const standby: Slot = this.active === 0 ? 1 : 0;
    const wasPlaying = this.wantPlaying;
    // So the pause below isn't mistaken for one from outside
    this.wantPlaying = false;

    if (this.slotTrack[this.active] !== trackIndex) {
      this.activeElement.pause();
      if (this.slotTrack[standby] === trackIndex) {
        this.active = standby;
      } else {
        this.loadSlot(this.active, trackIndex);
      }
      this.reloadAttempts = 0;
    }

    this.seekSlot(this.active, position);
    this.activeElement.preload = "auto";
    this.prepareStandby();
    this.setSnapshot({ trackIndex: this.slotTrack[this.active] });
    this.updateMediaMetadata();
    this.updatePositionState();

    if (wasPlaying) {
      this.wantPlaying = true;
      this.playActive();
    }
  }

  play() {
    if (this.wantPlaying && !this.activeElement.paused) return;
    this.wantPlaying = true;
    this.failedTracks = 0;
    this.reloadAttempts = 0;
    if (this.snapshot.status !== "playing") this.setSnapshot({ status: "loading" });
    this.startWatchdog();
    this.playActive();
  }

  pause() {
    this.wantPlaying = false;
    this.waitingOnGesture = false;
    this.stopWatchdog();
    this.clearBuffering();
    for (const element of this.elements) element.pause();
    this.setSnapshot({ status: "idle" });
    this.updatePlaybackState();
    this.updatePositionState();
  }

  setVolume(volume: number) {
    this.volume = volume;
    for (const element of this.elements) element.volume = volume;
  }

  dispose() {
    this.pause();
    this.cleanups.forEach((cleanup) => cleanup());
    for (const element of this.elements) {
      element.removeAttribute("src");
      element.load();
    }
    this.listeners.clear();
    this.handlers = null;
  }

  // --- Internals --------------------------------------------------------------

  private get activeElement() {
    return this.elements[this.active];
  }

  private setSnapshot(patch: Partial<EngineSnapshot>) {
    const next = { ...this.snapshot, ...patch };
    if (next.status === this.snapshot.status && next.trackIndex === this.snapshot.trackIndex) {
      return;
    }
    this.snapshot = next;
    this.listeners.forEach((listener) => listener());
  }

  private sourceFor(trackIndex: number) {
    const sources = TRACKS[trackIndex].sources;
    return sources[Math.min(this.sourceIndex, sources.length - 1)].src;
  }

  private loadSlot(slot: Slot, trackIndex: number) {
    const element = this.elements[slot];
    element.pause();
    this.slotTrack[slot] = trackIndex;
    this.pendingPosition[slot] = null;
    element.src = this.sourceFor(trackIndex);
  }

  /** Seeks now if the element knows its duration, otherwise once it does. */
  private seekSlot(slot: Slot, position: number) {
    const element = this.elements[slot];
    if (element.readyState >= HTMLMediaElement.HAVE_METADATA) {
      this.pendingPosition[slot] = null;
      element.currentTime = position;
    } else {
      this.pendingPosition[slot] = position;
    }
  }

  /** The standby always holds the track after the active one, from its start. */
  private prepareStandby() {
    const standby: Slot = this.active === 0 ? 1 : 0;
    const next = nextTrackIndex(this.slotTrack[this.active]);
    if (this.slotTrack[standby] !== next) this.loadSlot(standby, next);
    this.seekSlot(standby, 0);
  }

  private preloadStandby() {
    const standby = this.elements[this.active === 0 ? 1 : 0];
    if (standby.preload !== "auto") {
      standby.preload = "auto";
      standby.load();
      // load() forgets any seek, and the standby should start from the top
      this.pendingPosition[this.active === 0 ? 1 : 0] = 0;
    }
  }

  private playActive() {
    const element = this.activeElement;
    const track = TRACKS[this.slotTrack[this.active]];
    this.waitingOnGesture = false;
    element.muted = false;
    element.volume = this.volume;
    element.preload = "auto";

    // play() doesn't restart a load that already failed (e.g. the standby's
    // preload connection dropped while the previous track played), so the
    // element would sit silent; start the load over first.
    if (element.error) {
      const position = this.position().position;
      element.load();
      this.pendingPosition[this.active] = position;
    }

    this.updatePlaybackState();
    element.play().catch((error: unknown) => {
      const name = error instanceof DOMException ? error.name : undefined;
      // Interrupted by pause() or a source change; expected when stopping quickly
      if (name === "AbortError") return;

      if (name === "NotAllowedError") {
        this.waitingOnGesture = this.wantPlaying;
        if (this.wantPlaying) this.setSnapshot({ status: "blocked" });
        console.warn("[AudioEngine] Browser blocked playback until the next user interaction", {
          track: track.title,
        });
        return;
      }

      // NotSupportedError and friends also fire an "error" event on the
      // element, which handles recovery.
      console.error("[AudioEngine] Failed to play track", {
        track: track.title,
        src: element.currentSrc || element.src,
        error,
      });
    });
  }

  /** Swaps to the standby, which already holds the next track, and plays it. */
  private advance() {
    const previous = this.activeElement;
    previous.pause();
    this.active = this.active === 0 ? 1 : 0;
    this.seekSlot(this.active, 0);
    this.reloadAttempts = 0;
    this.prepareStandby();
    this.setSnapshot({ trackIndex: this.slotTrack[this.active] });
    this.updateMediaMetadata();
    this.playActive();
    this.preloadStandby();
  }

  private handleEnded(slot: Slot) {
    if (slot !== this.active || !this.wantPlaying) return;

    const isLastTrack = this.slotTrack[this.active] === TRACKS.length - 1;
    if (!isLastTrack) {
      this.advance();
      return;
    }

    // Side over. A hidden page carries straight on to A1, inside this event,
    // because a background tab may not be allowed to start audio later on.
    if (document.visibilityState === "hidden") {
      this.advance();
      this.handlers?.onSideEnded(true);
      return;
    }

    this.pause();
    this.cue({ trackIndex: 0, position: 0 });
    this.handlers?.onSideEnded(false);
  }

  /** Restarts the active track's download and resumes where it left off. */
  private reloadActive() {
    const position = this.position().position;
    this.activeElement.load();
    this.pendingPosition[this.active] = position > 0 ? position : null;
    this.playActive();
  }

  private recoverActive(reason: string) {
    // Waiting on a user gesture isn't a failure; reloading won't help
    if (!this.wantPlaying || this.waitingOnGesture) return;

    const element = this.activeElement;
    const track = TRACKS[this.slotTrack[this.active]];
    const details = {
      reason,
      track: track.title,
      src: element.currentSrc || element.src,
      position: element.currentTime,
      readyState: element.readyState,
      networkState: element.networkState,
      errorCode: element.error?.code,
    };

    // This browser can't decode the format: fall back to the next one for every track
    if (
      element.error?.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED &&
      this.sourceIndex < track.sources.length - 1
    ) {
      this.sourceIndex += 1;
      console.warn("[AudioEngine] Format not supported; falling back", {
        ...details,
        fallback: this.sourceFor(this.slotTrack[this.active]),
      });
      const position = this.position().position;
      this.elements.forEach((el, slot) => {
        el.src = this.sourceFor(this.slotTrack[slot]);
        this.pendingPosition[slot] = slot === this.active ? position : 0;
      });
      this.playActive();
      return;
    }

    const unsupported = element.error?.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED;
    if (!unsupported && this.reloadAttempts < MAX_RELOAD_ATTEMPTS) {
      this.reloadAttempts += 1;
      console.warn("[AudioEngine] Reloading track", { ...details, attempt: this.reloadAttempts });
      this.reloadActive();
      return;
    }

    this.failedTracks += 1;
    if (this.failedTracks >= TRACKS.length) {
      console.error("[AudioEngine] No track could be played; giving up", details);
      this.wantPlaying = false;
      this.stopWatchdog();
      this.setSnapshot({ status: "failed" });
      return;
    }

    console.error("[AudioEngine] Skipping track that failed to play", details);
    this.advance();
  }

  private listen(element: HTMLAudioElement, slot: Slot) {
    const isActive = () => slot === this.active;

    const on = (type: string, handler: () => void) => {
      element.addEventListener(type, handler);
      this.cleanups.push(() => element.removeEventListener(type, handler));
    };

    on("loadedmetadata", () => {
      const pending = this.pendingPosition[slot];
      if (pending !== null) {
        this.pendingPosition[slot] = null;
        element.currentTime = pending;
      }
      if (isActive()) this.updatePositionState();
    });

    on("canplaythrough", () => {
      if (isActive() && this.wantPlaying) this.preloadStandby();
    });

    on("play", () => {
      // The unlock's play()/pause() has already paused it again
      if (element.paused) return;
      if (isActive() && this.wantPlaying) return;

      element.pause();
      if (isActive()) {
        // Resumed from outside without going through the media session
        // (e.g. some headsets); let the player drop the needle properly.
        this.handlers?.onRemotePlay();
      } else {
        console.warn("[AudioEngine] Paused a standby element that started on its own", {
          src: element.currentSrc || element.src,
        });
      }
    });

    on("playing", () => {
      if (!isActive() || !this.wantPlaying) {
        element.pause();
        return;
      }
      this.clearBuffering();
      this.reloadAttempts = 0;
      this.failedTracks = 0;
      this.setSnapshot({ status: "playing" });
      this.updatePlaybackState();
      this.updatePositionState();
      this.channel?.postMessage({ type: "playing", tabId: this.tabId });
    });

    on("pause", () => {
      // Our own pauses clear wantPlaying first, and a reload or retry calls
      // play() again straight away, so a still-paused active element that
      // hasn't ended was paused from outside.
      if (!isActive() || !this.wantPlaying || this.waitingOnGesture) return;
      if (!element.paused || element.ended) return;

      this.wantPlaying = false;
      this.stopWatchdog();
      this.clearBuffering();
      this.setSnapshot({ status: "interrupted" });
      this.updatePlaybackState();
      this.handlers?.onInterrupted();
    });

    on("waiting", () => {
      if (!isActive() || !this.wantPlaying) return;
      this.clearBuffering();
      this.bufferingTimer = window.setTimeout(() => {
        if (this.wantPlaying && isActive()) this.setSnapshot({ status: "buffering" });
      }, BUFFERING_GRACE_MS);
    });

    on("seeked", () => {
      if (isActive()) this.updatePositionState();
    });

    on("ended", () => this.handleEnded(slot));

    on("error", () => {
      console.error("[AudioEngine] Audio element error", {
        src: element.currentSrc || element.src,
        active: isActive(),
        code: element.error?.code,
        message: element.error?.message,
      });
      // A failed standby is reloaded by playActive() when its turn comes
      if (isActive()) this.recoverActive("error");
    });
  }

  private clearBuffering() {
    window.clearTimeout(this.bufferingTimer);
    this.bufferingTimer = undefined;
  }

  // Catches silent failures that never fire "error": a download that hangs or
  // a play() that never gets going.
  private startWatchdog() {
    if (this.watchdogTimer !== undefined) return;

    let watched: HTMLAudioElement | undefined;
    let lastPosition = -1;
    let lastProgressAt = performance.now();

    this.watchdogTimer = window.setInterval(() => {
      const element = this.activeElement;
      const now = performance.now();

      if (
        element !== watched ||
        element.currentTime !== lastPosition ||
        element.paused ||
        this.waitingOnGesture
      ) {
        watched = element;
        lastPosition = element.currentTime;
        lastProgressAt = now;
        return;
      }

      if (now - lastProgressAt >= STALL_TIMEOUT_MS) {
        lastProgressAt = now;
        this.recoverActive("stalled");
      }
    }, WATCHDOG_INTERVAL_MS);
  }

  private stopWatchdog() {
    window.clearInterval(this.watchdogTimer);
    this.watchdogTimer = undefined;
  }

  private handleChannelMessage(message: unknown) {
    if (
      typeof message !== "object" ||
      message === null ||
      (message as { type?: unknown }).type !== "playing" ||
      (message as { tabId?: unknown }).tabId === this.tabId
    ) {
      return;
    }
    const isSounding = this.elements.some((element) => !element.paused);
    if (!this.wantPlaying && !isSounding) return;

    this.pause();
    this.handlers?.onTakenOver();
  }

  private listenForActivation() {
    const handleActivation = (event: Event) => {
      // e.g. a touch pointerdown, which fires before the gesture counts
      if (navigator.userActivation && !navigator.userActivation.isActive) return;

      const target = event.target;
      const inPlayer = target instanceof Element && target.closest(UNLOCK_SCOPE_SELECTOR);

      if (!this.unlocked && inPlayer) {
        this.unlocked = true;
        // A muted play()/pause() inside a gesture unlocks each element for
        // later programmatic playback (needle landing, track changes) on iOS.
        for (const element of this.elements) {
          if (!element.paused) continue;
          element.muted = true;
          // Rejects with AbortError because of the pause() below; that's expected
          element.play().catch(() => {});
          element.pause();
          element.muted = false;
        }
      }

      if (this.waitingOnGesture && this.wantPlaying) this.playActive();
    };

    // A track change blocked while the tab was hidden may be allowed once
    // it's visible again; if not, the next interaction retries it.
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (this.waitingOnGesture && this.wantPlaying) this.playActive();
    };

    for (const type of ACTIVATION_EVENTS) {
      document.addEventListener(type, handleActivation, { capture: true });
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    this.cleanups.push(() => {
      for (const type of ACTIVATION_EVENTS) {
        document.removeEventListener(type, handleActivation, { capture: true });
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    });
  }

  /**
   * A page restored from the back/forward cache comes back with its audio
   * paused but its React state as it was. Report the pause so the arm lifts.
   */
  private listenForLifecycle() {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || !this.wantPlaying || !this.activeElement.paused) return;
      this.wantPlaying = false;
      this.stopWatchdog();
      this.setSnapshot({ status: "interrupted" });
      this.updatePlaybackState();
      this.handlers?.onInterrupted();
    };
    window.addEventListener("pageshow", handlePageShow);
    this.cleanups.push(() => window.removeEventListener("pageshow", handlePageShow));
  }

  // --- Media Session (lock screen, notifications, media keys) ----------------

  private setUpMediaSession() {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;

    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => this.handlers?.onRemotePlay()],
      ["pause", () => this.handlers?.onRemotePause()],
      ["stop", () => this.handlers?.onRemoteStop()],
      [
        "nexttrack",
        () => {
          const { trackIndex } = this.position();
          this.handlers?.onRemoteSeek({ trackIndex: nextTrackIndex(trackIndex), position: 0 });
        },
      ],
      [
        "previoustrack",
        () => {
          const { trackIndex, position } = this.position();
          const restart = position > RESTART_THRESHOLD_S || trackIndex === 0;
          this.handlers?.onRemoteSeek({
            trackIndex: restart ? trackIndex : trackIndex - 1,
            position: 0,
          });
        },
      ],
      [
        "seekto",
        (details) => {
          if (details.seekTime === undefined) return;
          const { trackIndex } = this.position();
          this.handlers?.onRemoteSeek({ trackIndex, position: details.seekTime });
        },
      ],
      // seekbackward/seekforward are left out on purpose: iOS would swap the
      // lock screen's previous/next buttons for ±10 s skips.
    ];

    for (const [action, handler] of actions) {
      try {
        session.setActionHandler(action, handler);
      } catch {
        // This browser doesn't support the action; leave it out
      }
    }
    this.cleanups.push(() => {
      for (const [action] of actions) {
        try {
          session.setActionHandler(action, null);
        } catch {
          // Unsupported, so never set
        }
      }
    });
  }

  private updateMediaMetadata() {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    const track = TRACKS[this.slotTrack[this.active]];
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: ARTIST,
      album: ALBUM,
      artwork: ARTWORK,
    });
  }

  private updatePlaybackState() {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = this.wantPlaying ? "playing" : "paused";
  }

  private updatePositionState() {
    if (!("mediaSession" in navigator) || !navigator.mediaSession.setPositionState) return;
    const track = TRACKS[this.slotTrack[this.active]];
    const element = this.activeElement;
    const duration = Number.isFinite(element.duration) ? element.duration : track.duration;
    const position = Math.min(this.position().position, duration);
    try {
      navigator.mediaSession.setPositionState({
        duration,
        position,
        playbackRate: element.playbackRate || 1,
      });
    } catch (error) {
      console.warn("[AudioEngine] Could not update media position", { duration, position, error });
    }
  }
}

/** The first source type this browser says it can definitely play, else the last (AAC). */
function pickSourceIndex() {
  const probe = document.createElement("audio");
  const sources = TRACKS[0].sources;
  const index = sources.findIndex((source) => probe.canPlayType(source.type) === "probably");
  return index === -1 ? sources.length - 1 : index;
}

// One engine per page. Kept on globalThis so hot reloads replace it rather
// than leaving an old pair of elements playing.
const globalKey = "__sideAAudioEngine";
type EngineGlobal = typeof globalThis & { [globalKey]?: AudioEngine };

let engine: AudioEngine | null = null;

export function getAudioEngine(): AudioEngine {
  if (engine) return engine;
  const scope = globalThis as EngineGlobal;
  scope[globalKey]?.dispose();
  engine = new AudioEngine();
  scope[globalKey] = engine;
  return engine;
}
