import { Code2, FileText, Globe, Lightbulb } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1];

const DEFAULT_SUGGESTIONS = [
  {
    title: "Write Code",
    description: "Build, debug, and understand code.",
    prompt: "Help me build, debug, or understand this code.",
    mode: "Coding",
    icon: Code2,
  },
  {
    title: "Explore Ideas",
    description: "Research, brainstorm, and explore ideas.",
    prompt: "Help me research and brainstorm ideas around a topic.",
    mode: "Chat",
    icon: Lightbulb,
  },
  {
    title: "Analyze Documents",
    description: "Understand and summarize documents.",
    prompt: "Summarize and explain the key points in the document I attach.",
    mode: "PDF",
    icon: FileText,
  },
  {
    title: "Discover Something",
    description: "Find information and explore topics.",
    prompt: "Find reliable information about a topic.",
    mode: "Search",
    icon: Globe,
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: EASE },
  },
};

const listVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { delayChildren: 0.12, staggerChildren: 0.07 },
  },
};

export default function WelcomeHero({
  userData,
  suggestions = DEFAULT_SUGGESTIONS,
  onSuggestionClick,
}) {
  const reduce = useReducedMotion();
  const greetingName =
    userData?.name?.trim().split(/\s+/)[0] || "Awesome user";

  const enter = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: EASE },
        };

  return (
    <div
      style={{ justifyContent: "safe center" }}
      className="relative flex min-h-[min(54vh,460px)] w-full flex-1 flex-col items-center justify-center overflow-x-clip px-3 py-5 text-center sm:px-6 sm:py-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 z-0 h-64 w-[min(90vw,44rem)] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.11),rgba(99,102,241,0.035)_48%,transparent_72%)] blur-2xl sm:h-72"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[660px] flex-col items-center">
        <motion.h1
          {...enter()}
          className="sw-sans pb-1 text-[clamp(1.75rem,6.1vw,4.2rem)] font-bold leading-none tracking-[-0.055em]"
        >
          <span className="bg-gradient-to-b from-white via-slate-100 to-slate-500 bg-clip-text text-transparent">
            SinceWhen
          </span>
          <span className="bg-gradient-to-r from-indigo-300 to-violet-400 bg-clip-text text-transparent">
            .AI
          </span>
        </motion.h1>

        <motion.p
          {...enter(0.06)}
          className="sw-sans mt-5 text-balance text-[clamp(0.98rem,2.1vw,1.25rem)] font-medium leading-snug tracking-tight text-slate-300"
        >
          How can I help you today,{" "}
          <span className="font-semibold text-slate-100">{greetingName}</span>?
        </motion.p>

        {suggestions?.length > 0 && (
          <motion.ul
            initial={reduce ? false : "hidden"}
            animate={reduce ? undefined : "visible"}
            variants={reduce ? undefined : listVariants}
            className="mt-6 grid w-full grid-cols-1 gap-2.5 text-left sm:mt-7 sm:grid-cols-2"
          >
            {suggestions.map((suggestion) => {
              const Icon = suggestion.icon;
              return (
                <motion.li
                  key={suggestion.title}
                  variants={reduce ? undefined : cardVariants}
                >
                  <motion.button
                    type="button"
                    aria-label={`${suggestion.title}: ${suggestion.description}`}
                    onClick={() =>
                      onSuggestionClick?.({
                        prompt: suggestion.prompt,
                        mode: suggestion.mode,
                      })
                    }
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.99 }}
                    transition={{ duration: 0.18, ease: EASE }}
                    className="group flex min-h-[68px] w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5 text-left transition-[border-color,background-color,box-shadow] duration-200 hover:border-indigo-300/25 hover:bg-white/[0.035] hover:shadow-md hover:shadow-indigo-950/10 active:border-indigo-300/25 active:bg-white/[0.05] focus-visible:border-indigo-300/30 sm:px-4"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-300/[0.07] text-indigo-200/80 transition-colors group-hover:bg-indigo-300/[0.1] group-hover:text-indigo-100">
                      <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-slate-200 transition-colors group-hover:text-white">
                        {suggestion.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                        {suggestion.description}
                      </span>
                    </span>
                  </motion.button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </div>
    </div>
  );
}