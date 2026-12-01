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
      className="relative isolate min-h-[calc(100svh-38px)] overflow-hidden bg-[linear-gradient(135deg,#f9e6d6_0%,#fff4df_55%,#f6dcc2_100%)]"
    >
      <div className={`absolute inset-0 -z-10 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        <HeroScene eventSource={ref} active={inView} reducedMotion={reduced} onReady={() => setReady(true)} />
      </div>

      <div className="pointer-events-none flex flex-col px-4 pt-32 pb-8 sm:px-[50px] md:min-h-[calc(100svh-38px)] md:justify-center md:pt-36 md:pb-16">
        <div className="max-w-2xl">
          <motion.p variants={fadeUp} initial="hidden" animate="show" custom={0} className="eyebrow text-ink/70">
            Caffeinated gummies · Coming soon
          </motion.p>
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="display mt-5 text-[clamp(3.6rem,min(10vw,14svh),8.5rem)]"
          >
            Bite into
            <br />
            your <em className="text-wine">buzz.</em>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="mt-6 max-w-md text-[1.1rem] leading-relaxed text-ink/80"
          >
            Juicy gummies with {NUTRITION.caffeinePerGummy}mg of natural caffeine and L&#8209;theanine for smooth, focused
            energy. No coffee, no can, no crash.
          </motion.p>
          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="pointer-events-auto mt-8">
            <WaitlistSignup />
          </motion.div>
        </div>
        {/* room for the 3D bear on phones (see MOBILE_BAND in HeroScene) */}
        <div aria-hidden="true" className="h-[44svh] md:hidden" />
      </div>

      <motion.a
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={5}
        href="#flavors"
        className="btn btn-butter absolute bottom-6 left-4 hidden sm:left-[50px] md:inline-flex [@media(max-height:1000px)]:!hidden"
      >
        Meet the flavors
      </motion.a>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="pointer-events-none absolute right-4 bottom-7 hidden font-mono text-xs text-ink/60 sm:right-[50px] lg:block"
      >
        (psst, squish the gummies)
      </motion.p>
    </section>
  );
}
