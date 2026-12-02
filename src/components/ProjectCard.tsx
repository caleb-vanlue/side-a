// src/components/ProjectCard.tsx
import { motion, AnimatePresence } from "framer-motion";
import { TRACKS } from "../lib/tracks";
import { NOW_PLAYING_URL } from "../lib/nowPlaying";

interface ProjectCardProps {
  isVisible: boolean;
  trackIndex: number;
}

/** While the record plays: what's on, and a way over to what I'm watching. */
export default function ProjectCard({ isVisible, trackIndex }: ProjectCardProps) {
  const track = TRACKS[trackIndex];

  return (
    <AnimatePresence>
      {isVisible && track && (
        <motion.aside
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="sa-card flex w-full flex-col gap-2 px-5 py-4 shadow-[inset_0_0_0_1px_var(--sa-line)] sm:max-w-[280px]"
          aria-live="polite"
        >
          <span className="sa-kicker">Now spinning, A{trackIndex + 1}</span>
          <span className="text-[22px] font-extrabold leading-tight tracking-tight">
            {track.title}
          </span>
          <a
            href={NOW_PLAYING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sa-quiet min-h-8 text-[15px]"
          >
            What I&rsquo;m watching right now ↗
          </a>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
