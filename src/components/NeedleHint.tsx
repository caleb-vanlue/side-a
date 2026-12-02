import { AnimatePresence, motion } from "framer-motion";

/** A handwritten nudge toward the arm, until the record plays. */
export default function NeedleHint({ isVisible }: { isVisible: boolean }) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="sa-hand pointer-events-none flex flex-col items-start text-[26px] leading-tight text-accent"
        >
          <svg
            width="90"
            height="44"
            viewBox="0 0 90 44"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M84 40 C 60 38, 30 30, 10 10" />
            <path d="M10 10 l1 12 M10 10 l12 3" />
          </svg>
          drop the needle.
        </motion.p>
      )}
    </AnimatePresence>
  );
}
