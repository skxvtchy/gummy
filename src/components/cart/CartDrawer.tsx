"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { GummyBearIcon } from "@/components/ui/icons";
import {
  FREE_SHIPPING_THRESHOLD,
  FLAVORS,
  MAX_QTY_PER_LINE,
  flavorOptionColor,
  flavorOptionName,
  formatPrice,
  getProduct,
} from "@/lib/catalog";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const { items, subtotal, count, isOpen, close, setQuantity, remove } = useCart();
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, close]);

  const remaining = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);
  const progress = Math.min(subtotal / FREE_SHIPPING_THRESHOLD, 1);

  async function checkout() {
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ productId, flavorId, quantity }) => ({ productId, flavorId, quantity })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout failed. Please try again.");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed. Please try again.");
      setStatus("idle");
    }
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 cursor-default bg-ink/40 backdrop-blur-[2px]"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col border-l-[3px] border-ink bg-cream outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
          >
            <div className="flex items-center justify-between border-b-[3px] border-ink px-6 py-5">
              <h2 className="display text-3xl">
                Your stash <span className="text-cherry">({count})</span>
              </h2>
              <button
                type="button"
                onClick={close}
                className="grid size-10 place-items-center rounded-full border-[3px] border-ink bg-white text-xl font-black transition-transform hover:rotate-90"
                aria-label="Close cart"
              >
                ×
              </button>
            </div>

            <div className="border-b-[3px] border-ink bg-white px-6 py-4">
              <p className="text-sm font-bold">
                {remaining > 0 ? (
                  <>
                    You&apos;re <span className="text-cherry">{formatPrice(remaining)}</span> away from free shipping
                  </>
                ) : (
                  <>🎉 You unlocked free shipping!</>
                )}
              </p>
              <div className="mt-2 h-4 overflow-hidden rounded-full border-2 border-ink bg-blush">
                <motion.div
                  className="h-full rounded-full bg-[repeating-linear-gradient(-45deg,var(--color-cherry)_0_10px,#ff4f73_10px_20px)]"
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <div className="flex -space-x-4">
                    {FLAVORS.map((f, i) => (
                      <GummyBearIcon key={f.id} color={f.color} className="w-14 animate-wiggle" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                  <p className="display text-2xl">Your cart is hungry.</p>
                  <Link href="/#shop" onClick={close} className="btn btn-primary">
                    Feed it gummies
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const product = getProduct(item.productId)!;
                      return (
                        <motion.li
                          key={`${item.productId}:${item.flavorId}`}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, x: 60 }}
                          className="flex gap-3 rounded-2xl border-[3px] border-ink bg-white p-3"
                        >
                          <div
                            className="grid size-20 shrink-0 place-items-center rounded-xl border-2 border-ink"
                            style={{ background: `${flavorOptionColor(item.flavorId)}22` }}
                          >
                            {item.flavorId === "variety" ? (
                              <div className="grid grid-cols-2 gap-0.5">
                                {FLAVORS.map((f) => (
                                  <GummyBearIcon key={f.id} color={f.color} className="w-7" />
                                ))}
                              </div>
                            ) : (
                              <GummyBearIcon color={flavorOptionColor(item.flavorId)} className="w-12" />
                            )}
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="leading-tight font-extrabold">{product.name}</p>
                                <p className="text-sm font-semibold opacity-70">
                                  {flavorOptionName(item.flavorId)} · {product.count} gummies
                                </p>
                              </div>
                              <p className="font-extrabold">{formatPrice(product.price * item.quantity)}</p>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="flex items-center rounded-full border-2 border-ink">
                                <button
                                  type="button"
                                  className="grid size-8 place-items-center rounded-full text-lg font-black hover:bg-blush"
                                  onClick={() => setQuantity(item.productId, item.flavorId, item.quantity - 1)}
                                  aria-label={`Decrease quantity of ${product.name}`}
                                >
                                  −
                                </button>
                                <span className="w-7 text-center font-extrabold tabular-nums" aria-live="polite">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  className="grid size-8 place-items-center rounded-full text-lg font-black hover:bg-blush disabled:opacity-30"
                                  onClick={() => setQuantity(item.productId, item.flavorId, item.quantity + 1)}
                                  disabled={item.quantity >= MAX_QTY_PER_LINE}
                                  aria-label={`Increase quantity of ${product.name}`}
                                >
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                className="text-sm font-bold underline decoration-2 underline-offset-2 opacity-60 hover:opacity-100"
                                onClick={() => remove(item.productId, item.flavorId)}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 ? (
              <div className="border-t-[3px] border-ink bg-white px-6 py-5">
                <div className="flex items-center justify-between text-lg font-extrabold">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-1 text-sm font-medium opacity-70">Shipping &amp; promo codes applied at checkout.</p>
                {error ? (
                  <p role="alert" className="mt-3 rounded-xl border-2 border-cherry bg-blush px-3 py-2 text-sm font-bold text-[#a3002b]">
                    {error}
                  </p>
                ) : null}
                <button type="button" onClick={checkout} disabled={status === "loading"} className="btn btn-primary mt-4 w-full !py-4 text-lg">
                  {status === "loading" ? "Heading to checkout…" : "Checkout securely"}
                </button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold opacity-60">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                  Payments processed by Stripe
                </p>
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
