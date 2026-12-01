"use client";

import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { useInView, usePrefersReducedMotion } from "@/components/three/useInView";
import { WaitlistSignup } from "@/components/sections/Waitlist";
import { NUTRITION } from "@/lib/catalog";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.1, type: "spring" as const, stiffness: 200, damping: 22 } }),
};

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, "0px");
  const reduced = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);

  return (
    <section
      ref={ref}
      className="relative isolate min-h-[100svh] overflow-hidden bg-[linear-gradient(135deg,#ffc9da_0%,#ffe2e6_55%,#ffd9b8_100%)]"
    >
      <div className={`absolute inset-0 -z-10 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        <HeroScene eventSource={ref} active={inView} reducedMotion={reduced} onReady={() => setReady(true)} />
      </div>

      <div className="pointer-events-none mx-auto flex max-w-6xl flex-col px-5 pt-24 pb-6 sm:pt-28 md:min-h-[100svh] md:justify-center md:pt-24 md:pb-14">
        <div className="max-w-xl">
          <motion.p variants={fadeUp} initial="hidden" animate="show" custom={0} className="eyebrow pointer-events-auto">
            <span className="size-2 animate-pulse rounded-full bg-cherry" /> Coming soon · Join the waitlist
          </motion.p>
          <motion.h1 variants={fadeUp} initial="hidden" animate="show" custom={1} className="display mt-4 text-[clamp(2.8rem,min(8vw,11svh),6rem)]">
            Bite into
            <br />
            your <span className="candy-text inline-block -rotate-3">buzz.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="mt-4 max-w-md text-lg leading-snug font-semibold text-ink/80"
          >
            Juicy gummies with {NUTRITION.caffeinePerGummy}mg of natural caffeine and L&#8209;theanine for smooth, focused
            energy. No coffee, no can, no crash.
          </motion.p>
          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="pointer-events-auto mt-6">
            <WaitlistSignup />
          </motion.div>
          <motion.a
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={4}
            href="#flavors"
            className="pointer-events-auto mt-4 inline-block font-extrabold underline decoration-[3px] underline-offset-4"
          >
            Meet the flavors ↓
          </motion.a>
        </div>
        {/* room for the 3D bear on phones (see MOBILE_BAND in HeroScene) */}
        <div aria-hidden="true" className="h-[44svh] md:hidden" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.6, type: "spring" }}
        className="pointer-events-none absolute right-[4%] bottom-[7%] hidden rotate-6 rounded-2xl border-[3px] border-ink bg-lemon px-4 py-2 font-extrabold shadow-[4px_4px_0_var(--color-ink)] lg:block"
      >
        psst… squish the gummies 👆
      </motion.div>

      <a
        href="#flavors"
        aria-label="Scroll to flavors"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs font-extrabold tracking-widest uppercase md:flex [@media(max-height:820px)]:!hidden"
      >
        Scroll
        <span className="flex h-9 w-6 justify-center rounded-full border-[3px] border-ink pt-1.5">
          <span className="h-2 w-1.5 animate-bounce rounded-full bg-ink" />
        </span>
      </a>
    </section>
  );
}
