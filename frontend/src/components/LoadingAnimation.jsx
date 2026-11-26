
import { useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

const LABELS = [
  "Thinking",
  "Analyzing",
  "Reasoning",
  "Generating",
  "Almost there",
];

export default function LoadingAnimation() {
  const [labelIndex, setLabelIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const interval = setInterval(() => {
      setLabelIndex((prev) => (prev + 1) % LABELS.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const label = LABELS[labelIndex];

  return (
    <div role="status" aria-live="polite" className="flex max-w-[72%] items-center gap-3 py-2">

      {/* AI CORE */}
      <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">

        {/* Outer rotating ring */}
        <motion.div
          className="absolute inset-0 rounded-full border border-cyan-400/20 border-t-cyan-300/80"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        {/* Second rotating ring */}
        <motion.div
          className="absolute inset-[4px] rounded-full border border-violet-400/20 border-b-violet-300/80"
          animate={reduce ? undefined : { rotate: -360 }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        {/* Pulsing glow */}
        <motion.div
          className="absolute w-6 h-6 rounded-full bg-cyan-400/20 blur-md"
          animate={reduce ? undefined : {
            scale: [0.8, 1.5, 0.8],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Core */}
        <motion.div
          className="relative w-3 h-3 rounded-full bg-gradient-to-br from-cyan-200 via-cyan-400 to-violet-500"
          style={{
            boxShadow:
              "0 0 10px rgba(34,211,238,0.8), 0 0 22px rgba(139,92,246,0.5)",
          }}
          animate={reduce ? undefined : {
            scale: [1, 1.3, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Orbiting particle */}
        <motion.div
          className="absolute w-1.5 h-1.5 rounded-full bg-violet-300"
          style={{
            boxShadow: "0 0 8px rgba(196,181,253,0.9)",
          }}
          animate={reduce ? undefined : {
            rotate: 360,
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <div className="absolute -top-[17px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-cyan-300" />
        </motion.div>
      </div>

      {/* STATUS TEXT */}
      <div className="flex flex-col gap-1 overflow-hidden">

        <div className="flex items-center gap-1.5 h-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={label}
              className="flex"
              initial={reduce ? false : { opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={reduce ? undefined : { opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? undefined : { opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.3 }}
            >
              {label.split("").map((char, i) => (
                <motion.span
                  key={`${label}-${i}`}
                  className="text-[13px] font-medium tracking-wide text-slate-300"
                  animate={reduce ? undefined : {
                    opacity: [0.45, 1, 0.45],
                  }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.055,
                    ease: "easeInOut",
                  }}
                >
                  {char}
                </motion.span>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Animated dots */}
          <div className="flex gap-[3px] ml-0.5">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-[3px] h-[3px] rounded-full bg-cyan-300"
                animate={reduce ? undefined : {
                  opacity: [0.25, 1, 0.25],
                  y: [0, -3, 0],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
        </div>

        {/* Subtle animated progress line */}
        <div className="w-24 h-0.5 rounded-full bg-slate-700/50 overflow-hidden">
          <motion.div
            className="h-full w-1/2 rounded-full bg-linear-to-r from-transparent via-cyan-400 to-violet-400"
            animate={reduce ? undefined : { x: ["-100%", "200%"] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      </div>
    </div>
  );
}
