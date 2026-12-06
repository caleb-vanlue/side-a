import { AnimatePresence, motion } from "framer-motion";
import type { NeedleTaunt } from "../lib/recordPlayerMachine";

const TAUNTS: Record<NeedleTaunt, string> = {
  missed: "on the record, genius 🤦🏻‍♂️",
  closer: "that's it, a little more",
  teasing: "okay now you're just playing with me",
  joke: "is this a joke?",
  "sick-joke": "it is...what a sick joke",
  speechless: "...",
  thanks: "...thanks 😉",
};

/**
 * A handwritten nudge toward the arm, until the record plays. It loses patience
 * each time the arm is set down beside the record. Below `lg` it's mirrored, so
 * the arrow points up and to the right (see HINT_STYLE in app/page.tsx).
 */
export default function NeedleHint({
  isVisible,
  taunt = null,
}: {
  isVisible: boolean;
  taunt?: NeedleTaunt | null;
}) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="sa-hand pointer-events-none flex flex-col items-end text-right text-[22px] leading-tight text-accent lg:items-start lg:text-left lg:text-[26px]"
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
            className="-scale-x-100 lg:scale-x-100"
          >
            <path d="M84 40 C 60 38, 30 30, 10 10" />
            <path d="M10 10 l1 12 M10 10 l12 3" />
          </svg>
          {taunt ? TAUNTS[taunt] : "drop the needle."}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
