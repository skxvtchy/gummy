"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { GummyBearIcon } from "@/components/ui/icons";
import { useWaitlist } from "@/components/waitlist/WaitlistProvider";
import { BRAND } from "@/lib/brand";
import { FLAVORS, VARIETY, flavorOptionName, type FlavorOptionId } from "@/lib/catalog";

const VARIETY_BG = `linear-gradient(160deg, ${FLAVORS.map((f, i) => `${f.color} ${i * 25}% ${(i + 1) * 25}%`).join(", ")})`;

const OPTIONS: { id: FlavorOptionId; color: string; label: string }[] = [
  ...FLAVORS.map((f) => ({ id: f.id, color: f.color, label: f.short })),
  { id: VARIETY.id, color: VARIETY.color, label: VARIETY.short },
];

function SuccessBurst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
      {FLAVORS.concat(FLAVORS).map((f, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <motion.div
            key={i}
            className="absolute top-1/2 left-1/2"
            initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{ x: Math.cos(angle) * 260, y: Math.sin(angle) * 150, scale: 1, rotate: 360, opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeOut", delay: i * 0.03 }}
          >
            <GummyBearIcon color={f.color} className="w-10" />
          </motion.div>
        );
      })}
    </div>
  );
}

/** The waitlist signup card. It sits at the top of the page, in the hero. */
export function WaitlistSignup() {
  const { flavor, setFlavor, joined, setJoined, inputRef } = useWaitlist();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, flavor, company: form.get("company") ?? "" }),
      });
      const data = (await res.json().catch(() => ({}))) as { position?: number; error?: string };
      if (!res.ok || typeof data.position !== "number") throw new Error(data.error ?? "Something went wrong. Please try again.");
      setJoined({ position: data.position, flavor });
      setCelebrate(true);
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setStatus("idle");
    }
  }

  async function share() {
    const url = window.location.origin;
    const text = `${BRAND.name} caffeinated gummies are coming. Join the waitlist with me!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: BRAND.name, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // share sheet dismissed
    }
  }

  return (
    <div id="waitlist" className="sticker relative w-full max-w-xl p-5 sm:p-6">
      <AnimatePresence mode="wait" initial={false}>
        {joined ? (
          <motion.div
            key="joined"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative"
            role="status"
          >
            {celebrate ? <SuccessBurst /> : null}
            <p className="text-sm font-extrabold tracking-wider text-apple uppercase">✓ You&apos;re on the list</p>
            <p className="display mt-2 text-4xl sm:text-5xl">
              You&apos;re <span className="candy-text inline-block -rotate-3">#{joined.position}</span> in line!
            </p>
            <p className="mt-3 font-semibold text-ink/75">
              We&apos;ll email you the moment {BRAND.name} drops
              {joined.flavor === "variety" ? ", with every flavor ready to go." : `, with ${flavorOptionName(joined.flavor)} first in your hands.`}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button type="button" onClick={share} className="btn btn-yellow">
                {copied ? "Link copied!" : "Tell a friend ☀️"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCelebrate(false);
                  setJoined(null);
                }}
                className="text-sm font-extrabold underline decoration-2 underline-offset-4"
              >
                Add another email
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={submit}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative"
          >
            <label htmlFor="waitlist-email" className="flex items-center gap-2 text-sm font-extrabold tracking-wider uppercase">
              <span className="size-2 animate-pulse rounded-full bg-cherry" />
              Join the waitlist
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                ref={inputRef}
                id="waitlist-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-w-0 flex-1 rounded-full border-[3px] border-ink bg-cream px-5 py-3 text-lg font-semibold placeholder:text-ink/35 focus:bg-white focus:outline-3 focus:outline-offset-2 focus:outline-razz"
              />
              <button type="submit" disabled={status === "loading"} className="btn btn-primary text-lg whitespace-nowrap">
                {status === "loading" ? "Saving…" : "Save my spot ⚡"}
              </button>
            </div>

            {/* honeypot for bots */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Company
                <input type="text" name="company" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <fieldset className="mt-4">
              <legend className="text-sm font-bold text-ink/70">Which flavor are you most excited for?</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {OPTIONS.map((o) => (
                  <label
                    key={o.id}
                    className={`cursor-pointer rounded-full border-2 px-2.5 py-0.5 text-sm font-extrabold transition-all has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-razz ${
                      flavor === o.id ? "border-ink bg-ink text-white" : "border-ink/20 bg-white hover:border-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="flavor"
                      value={o.id}
                      checked={flavor === o.id}
                      onChange={() => setFlavor(o.id)}
                      className="sr-only"
                    />
                    <span
                      className="mr-1.5 inline-block size-2.5 rounded-full border border-ink align-[-1px]"
                      style={{ background: o.id === "variety" ? VARIETY_BG : o.color }}
                    />
                    {o.label}
                  </label>
                ))}
              </div>
            </fieldset>

            {error ? (
              <p role="alert" className="mt-4 rounded-2xl border-2 border-cherry bg-blush px-4 py-2.5 text-sm font-bold text-[#a3002b]">
                {error}
              </p>
            ) : null}

            <p className="mt-4 text-xs font-medium text-ink/55">
              One email when we launch. No spam, and we never sell your info.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
