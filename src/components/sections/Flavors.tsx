"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useInView, usePrefersReducedMotion } from "@/components/three/useInView";
import { useWaitlist } from "@/components/waitlist/WaitlistProvider";
import { FLAVORS } from "@/lib/catalog";

const FlavorScene = dynamic(() => import("@/components/three/FlavorScene"), { ssr: false });

export function Flavors() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const flavor = FLAVORS[index];
  const { goTo } = useWaitlist();

  return (
    <section id="flavors" className="px-4 pt-24 sm:px-[50px] sm:pt-32">
      <h2 className="display text-center text-[clamp(3rem,6vw,5rem)]">Meet the flavors</h2>
      <p className="mx-auto mt-4 max-w-md text-center text-ink/70">Four flavors, one smooth lift. Drag to spin, tap to squish.</p>

      <div
        ref={ref}
        className="relative isolate mt-12 overflow-hidden rounded-[2rem] transition-colors duration-500"
        style={{ backgroundColor: flavor.bg }}
      >
        <div className="absolute inset-0 -z-10">
          {inView || index !== 0 ? <FlavorScene flavor={flavor} eventSource={ref} active={inView} reducedMotion={reduced} /> : null}
        </div>

        <div className="pointer-events-none grid min-h-[min(820px,100svh)] grid-rows-[50svh_auto] px-6 pb-10 sm:px-12 md:grid-cols-2 md:grid-rows-1 md:items-center md:py-16">
          <div aria-hidden="true" />

          <div className="pointer-events-auto">
            <p className="eyebrow text-ink/60">
              0{index + 1} / 0{FLAVORS.length}
            </p>
            <div className="relative mt-4 min-h-[13rem] sm:min-h-[14rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={flavor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="display text-[clamp(3.2rem,6.5vw,5.75rem)]" style={{ color: flavor.deep }}>
                    {flavor.name}
                  </h3>
                  <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-ink/80">{flavor.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.8rem] text-ink/65">
                    {flavor.notes.map((n) => (
                      <li key={n}>· {n}</li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <div role="tablist" aria-label="Choose a flavor" className="mt-8 flex flex-wrap gap-2">
              {FLAVORS.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  onClick={() => setIndex(i)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-[0.95rem] transition-colors ${
                    i === index ? "border-ink bg-ink text-cream" : "border-ink/30 bg-white/40 hover:border-ink"
                  }`}
                >
                  <span className="size-2.5 rounded-full" style={{ background: f.color }} />
                  {f.short}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn mt-8 border-transparent text-cream transition-[background-color]"
              style={{ background: flavor.deep }}
              onClick={() => goTo(flavor.id)}
            >
              I want {flavor.short} first
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
