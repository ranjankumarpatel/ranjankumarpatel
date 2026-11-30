"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { profile } from "@/content";

const ease = [0.16, 1, 0.3, 1] as const;

const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
};

const letter = {
  hidden: { y: "110%", rotate: 8 },
  show: { y: 0, rotate: 0, transition: { duration: 0.9, ease } },
};

const nameLines = ["Ranjan", "Kumar Patel"];

/** One line at a time. Words sharpen in one after another, the whole line blurs out. */
function RotatingLine() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % profile.lines.length),
      3400,
    );
    return () => window.clearInterval(id);
  }, [reduce]);

  const line = profile.lines[index];
  return (
    <p
      aria-label={profile.lines.join(". ")}
      className="relative mt-7 h-[2.6em] font-display text-xl font-semibold sm:h-[1.4em] md:text-3xl"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={line}
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 ${index % 2 ? "text-teal" : "text-amber"}`}
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, filter: "blur(8px)", transition: { duration: 0.25 } }}
          transition={{ staggerChildren: 0.07 }}
        >
          {line.split(" ").map((w, i) => (
            <motion.span
              key={`${w}-${i}`}
              className="inline-block whitespace-pre"
              variants={{
                hidden: { opacity: 0, filter: "blur(8px)", y: 10 },
                show: {
                  opacity: 1,
                  filter: "blur(0px)",
                  y: 0,
                  transition: { duration: 0.45, ease },
                },
              }}
            >
              {w}{" "}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </p>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  // The hero sinks back and fades as the visitor scrolls past it.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);


  return (
    <header
      ref={ref}
      className="relative flex min-h-svh flex-col justify-end overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-deep via-deep/55 to-transparent md:bg-linear-to-r md:via-deep/70" />

      <motion.div
        className="relative mx-auto w-full max-w-6xl px-6 pb-16 pt-40 md:px-10 md:pb-24"
        style={{ y, opacity, scale }}
        initial="hidden"
        animate="show"
        transition={{ staggerChildren: 0.14, delayChildren: 0.2 }}
      >
        <motion.h1
          aria-label={profile.name}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }}
          className="font-display text-[clamp(3.25rem,10vw,8.5rem)] font-bold leading-[0.9] tracking-[-0.035em]"
        >
          {nameLines.map((line) => (
            <span
              key={line}
              aria-hidden="true"
              className="-mb-[0.14em] block overflow-hidden pb-[0.14em]"
            >
              {[...line].map((ch, i) => (
                <motion.span
                  key={`${ch}-${i}`}
                  variants={letter}
                  className="inline-block origin-bottom-left whitespace-pre"
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          ))}
        </motion.h1>

        <motion.div variants={rise}>
          <RotatingLine />
        </motion.div>

        <motion.p
          variants={rise}
          className="mt-6 max-w-xl text-lg leading-relaxed text-ink/85 md:text-xl"
        >
          {profile.intro}
        </motion.p>

        <motion.ul
          variants={rise}
          aria-label="Domain"
          className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] text-mute"
        >
          {profile.domain.map((d) => (
            <li key={d} className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber" />
              {d}
            </li>
          ))}
        </motion.ul>

        <motion.div variants={rise} className="mt-9 flex flex-wrap gap-3">
          <motion.a
            href="#skills"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 40 }}
            className="rounded-full bg-teal px-6 py-3 font-medium text-deep transition-colors hover:bg-ink"
          >
            See my skills
          </motion.a>
          <motion.a
            href={profile.links.linkedin}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 40 }}
            className="rounded-full border border-ink/30 px-6 py-3 font-medium transition-colors hover:border-ink"
          >
            Find me on LinkedIn
          </motion.a>
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="absolute bottom-6 right-6 hidden h-12 w-px origin-top bg-ink/50 md:right-10 md:block"
        animate={{ scaleY: [0, 1, 1], opacity: [0, 1, 0], y: [0, 0, 14] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
    </header>
  );
}
