"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { useInView, usePrefersReducedMotion } from "@/components/three/useInView";
import { FLAVORS, formatPrice, getProduct } from "@/lib/catalog";

const FlavorScene = dynamic(() => import("@/components/three/FlavorScene"), { ssr: false });

export function Flavors() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const flavor = FLAVORS[index];
  const { add } = useCart();
  const daily = getProduct("daily")!;

  return (
    <section
      id="flavors"
      ref={ref}
      className="relative isolate min-h-[100svh] overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: flavor.bg }}
    >
      <div className="absolute inset-0 -z-10">
        {inView || index !== 0 ? <FlavorScene flavor={flavor} eventSource={ref} active={inView} reducedMotion={reduced} /> : null}
      </div>

      <div className="pointer-events-none mx-auto grid min-h-[100svh] max-w-6xl grid-rows-[48svh_auto] px-5 pt-16 pb-16 md:grid-cols-2 md:grid-rows-1 md:items-center md:pt-24">
        <div aria-hidden="true" className="relative md:self-stretch">
          <p className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/70 px-3 py-1 text-xs font-extrabold tracking-wider whitespace-nowrap uppercase backdrop-blur md:bottom-[3%]">
            Drag to spin · Tap to squish
          </p>
        </div>

        <div className="pointer-events-auto">
          <p className="eyebrow">Four flavors. Zero boring.</p>
          <div className="relative mt-4 min-h-[8.5rem] sm:min-h-[10rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={flavor.id}
                initial={{ opacity: 0, y: 30, rotate: -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                <h2 className="display text-[clamp(3rem,7vw,5.5rem)]" style={{ color: flavor.deep }}>
                  {flavor.name}
                </h2>
                <p className="mt-4 max-w-md text-lg leading-snug font-semibold text-ink/80">{flavor.description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {flavor.notes.map((n) => (
                    <li key={n} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-bold">
                      {n}
                    </li>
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
                className={`flex items-center gap-2 rounded-full border-[3px] border-ink px-4 py-2 text-sm font-extrabold transition-all ${
                  i === index ? "-translate-y-0.5 bg-ink text-white shadow-[3px_3px_0_rgba(0,0,0,0.25)]" : "bg-white hover:-translate-y-0.5"
                }`}
              >
                <span className="size-4 rounded-full border-2 border-ink" style={{ background: f.color }} />
                {f.short}
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" className="btn btn-primary text-lg transition-colors" style={{ background: flavor.deep }} onClick={() => add("daily", flavor.id)}>
              Add {daily.name} · {formatPrice(daily.price)}
            </button>
            <a href="#shop" className="font-extrabold underline decoration-[3px] underline-offset-4">
              See all sizes →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
