"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { shift } from "@/content";

const ease = [0.16, 1, 0.3, 1] as const;
// next.config.ts serves the site from this path, and plain <video> tags do not get it added for them.
const BASE = "/ranjankumarpatel";

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.45, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/** A statement that lights up word by word as the visitor scrolls through it. */
export function ScrollLitText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.5"],
  });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word
            key={`${w}-${i}`}
            progress={scrollYProgress}
            range={[i / words.length, Math.min(1, (i + 2) / words.length)]}
          >
            {w}
          </Word>
        ))}
      </span>
    </p>
  );
}

/**
 * The loop rendered with HyperFrames: a form grid rewiring itself into a network
 * around an AI core. The card opens like a shutter and tilts towards the pointer.
 */
export default function Shift() {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 140, damping: 24 });
  const rotateY = useSpring(ry, { stiffness: 140, damping: 24 });

  return (
    <div className="grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* The outer box is what gets watched: a fully clipped element never counts as in view. */}
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
      >
        <motion.div
          className="[perspective:1100px]"
          variants={{
            hidden: { opacity: 0, clipPath: "inset(0 100% 0 0 round 16px)" },
            show: {
              opacity: 1,
              clipPath: "inset(0 0% 0 0 round 16px)",
              transition: { duration: 1.2, ease },
            },
          }}
        >
          <motion.figure
            className="overflow-hidden rounded-2xl border border-line bg-deep"
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            onPointerMove={(e) => {
              if (reduce) return;
              const box = e.currentTarget.getBoundingClientRect();
              ry.set(((e.clientX - box.left) / box.width - 0.5) * 12);
              rx.set((0.5 - (e.clientY - box.top) / box.height) * 10);
            }}
            onPointerLeave={() => {
              rx.set(0);
              ry.set(0);
            }}
          >
            <video
              className="block aspect-[9/7] w-full"
              src={`${BASE}/rewire.mp4`}
              poster={`${BASE}/rewire.jpg`}
              width={540}
              height={420}
              autoPlay={!reduce}
              controls={!!reduce}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Animation: a rigid grid of points is scanned, then rewires itself into six connected groups around an AI core. The groups are Assessment, Spring Boot, Cloud, QA automation, Security and DevOps."
            />
            <figcaption className="border-t border-line px-5 py-3 text-sm text-mute">
              Built as HTML and rendered to video with HyperFrames.
            </figcaption>
          </motion.figure>
        </motion.div>
      </motion.div>

      <div>
        <motion.h3
          className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8, ease }}
        >
          {shift.title}
        </motion.h3>
        {shift.text.map((p, i) => (
          <motion.p
            key={p}
            className="mt-5 max-w-[56ch] text-lg leading-relaxed text-ink/85"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, ease, delay: 0.1 + i * 0.1 }}
          >
            {p}
          </motion.p>
        ))}
      </div>
    </div>
  );
}
