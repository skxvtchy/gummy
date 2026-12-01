"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { GummyBearIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { useWaitlist } from "@/components/waitlist/WaitlistProvider";
import { BRAND } from "@/lib/brand";
import { FLAVORS, VARIETY, flavorOptionName, type Flavor, type FlavorOptionId } from "@/lib/catalog";

const VARIETY_BG = `linear-gradient(160deg, ${FLAVORS.map((f, i) => `${f.color} ${i * 25}% ${(i + 1) * 25}%`).join(", ")})`;

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => {
    const v = (n >> s) & 255;
    return Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt));
  };
  return `rgb(${c(16)} ${c(8)} ${c(0)})`;
}

function Pouch({ flavor, active, onClick, style }: { flavor: Flavor; active: boolean; onClick: () => void; style?: React.CSSProperties }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={`Pick ${flavor.name}`}
      aria-pressed={active}
      className="absolute bottom-0 left-1/2 origin-bottom"
      style={style}
      animate={{ y: active ? -28 : 0, scale: active ? 1.06 : 1 }}
      whileHover={{ y: active ? -32 : -12 }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
    >
      <div
        className="relative h-52 w-36 overflow-hidden rounded-[1.2rem_1.2rem_2rem_2rem] border-[3px] border-ink shadow-[5px_5px_0_var(--color-ink)] sm:h-60 sm:w-40"
        style={{ background: `linear-gradient(160deg, ${shade(flavor.color, 0.45)}, ${flavor.color} 55%, ${shade(flavor.color, -0.3)})` }}
      >
        <div className="absolute inset-x-3 top-3 h-1.5 rounded-full bg-ink/25" />
        <div className="absolute inset-x-3 top-8 rounded-xl border-2 border-ink bg-white px-2 py-1.5 text-center">
          <p className="display text-xl leading-none">{BRAND.name}</p>
          <p className="text-[9px] font-extrabold tracking-wide whitespace-nowrap uppercase">{flavor.short}</p>
        </div>
        <div className="absolute bottom-3 left-1/2 grid h-[42%] w-[70%] -translate-x-1/2 place-items-center rounded-[50%] border-2 border-ink bg-white/85">
          <div className="flex -space-x-3">
            <GummyBearIcon color={flavor.color} className="w-11 -rotate-12" />
            <GummyBearIcon color={flavor.color} className="w-11 rotate-12" />
          </div>
        </div>
        <div className="absolute top-20 left-2 h-24 w-2.5 rounded-full bg-white/45" />
      </div>
    </motion.button>
  );
}

function ComingSoonStamp() {
  return (
    <div className="absolute -top-4 right-2 z-10 grid size-28 place-items-center rounded-full border-[3px] border-ink bg-lemon shadow-[4px_4px_0_var(--color-ink)] sm:right-6 sm:size-32">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-[spin_14s_linear_infinite]" aria-hidden="true">
        <defs>
          <path id="stamp-circle" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
        </defs>
        <text className="fill-ink text-[11px] font-extrabold uppercase">
          <textPath href="#stamp-circle" textLength="224" lengthAdjust="spacing">
            Coming soon · Coming soon ·
          </textPath>
        </text>
      </svg>
      <span className="text-3xl" aria-hidden="true">
        ☀️
      </span>
      <span className="sr-only">Coming soon</span>
    </div>
  );
}

function SuccessBurst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
      {FLAVORS.concat(FLAVORS).map((f, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <motion.div
            key={i}
            className="absolute top-1/3 left-1/2"
            initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{ x: Math.cos(angle) * 220, y: Math.sin(angle) * 160, scale: 1, rotate: 360, opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeOut", delay: i * 0.03 }}
          >
            <GummyBearIcon color={f.color} className="w-10" />
          </motion.div>
        );
      })}
    </div>
  );
}

function WaitlistForm() {
  const { flavor, setFlavor, joined, setJoined, inputRef } = useWaitlist();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const options: { id: FlavorOptionId; color: string; label: string }[] = [
    ...FLAVORS.map((f) => ({ id: f.id, color: f.color, label: f.short })),
    { id: VARIETY.id, color: VARIETY.color, label: VARIETY.short },
  ];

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
    <AnimatePresence mode="wait" initial={false}>
      {joined ? (
        <motion.div
          key="joined"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="relative text-center"
          role="status"
        >
          {celebrate ? <SuccessBurst /> : null}
          <p className="eyebrow">You&apos;re on the list</p>
          <p className="display mt-5 text-[clamp(3rem,7vw,4.5rem)]">
            You&apos;re <span className="candy-text inline-block -rotate-3">#{joined.position}</span>
          </p>
          <p className="display mt-1 text-3xl">in line!</p>
          <p className="mx-auto mt-5 max-w-sm text-lg font-semibold text-ink/75">
            We&apos;ll email you the moment {BRAND.name} drops
            {joined.flavor === "variety" ? ", with every flavor ready to go." : `, with ${flavorOptionName(joined.flavor)} first in your hands.`}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={share} className="btn btn-yellow text-lg">
              {copied ? "Link copied!" : "Tell a friend ☀️"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCelebrate(false);
                setJoined(null);
              }}
              className="font-extrabold underline decoration-[3px] underline-offset-4"
            >
              Add another email
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onSubmit={submit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="relative"
          noValidate={false}
        >
          <p className="eyebrow">
            <span className="size-2 animate-pulse rounded-full bg-cherry" /> Waitlist
          </p>
          <h2 className="display mt-4 text-[clamp(2.6rem,6vw,4.25rem)]">
            Be first to <span className="candy-text inline-block rotate-2">bite.</span>
          </h2>
          <p className="mt-4 max-w-md text-lg font-semibold text-ink/75">
            {BRAND.name} isn&apos;t in stores yet. Drop your email and we&apos;ll save you a spot in line for launch day.
          </p>

          <label htmlFor="waitlist-email" className="mt-7 block text-sm font-extrabold">
            Your email
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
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
              className="min-w-0 flex-1 rounded-full border-[3px] border-ink bg-cream px-5 py-3.5 text-lg font-semibold placeholder:text-ink/35 focus:bg-white focus:outline-3 focus:outline-offset-2 focus:outline-razz"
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

          <fieldset className="mt-6">
            <legend className="text-sm font-extrabold">Which flavor are you most excited for?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {options.map((o) => (
                <label
                  key={o.id}
                  className={`cursor-pointer rounded-full border-[3px] px-3 py-1 text-sm font-extrabold transition-all has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-razz ${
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
                    className="mr-1.5 inline-block size-3 rounded-full border border-ink align-[-1px]"
                    style={{ background: o.id === "variety" ? VARIETY_BG : o.color }}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>

          {error ? (
            <p role="alert" className="mt-5 rounded-2xl border-2 border-cherry bg-blush px-4 py-3 text-sm font-bold text-[#a3002b]">
              {error}
            </p>
          ) : null}

          <p className="mt-6 text-sm font-medium text-ink/55">
            We&apos;ll only email you about the {BRAND.name} launch. No spam, and we never sell your info.
          </p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

export function Waitlist() {
  const { flavor, setFlavor } = useWaitlist();
  const fan = [-16, -5.5, 5.5, 16];

  return (
    <section
      id="waitlist"
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,#ffe2e9,var(--color-cream)_65%)] py-24 sm:py-32"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 lg:grid-cols-[1fr_1.1fr]">
        <Reveal className="order-2 lg:order-1">
          <div className="relative mx-auto h-[330px] max-w-md sm:h-[380px]">
            <ComingSoonStamp />
            {FLAVORS.map((f, i) => (
              <Pouch
                key={f.id}
                flavor={f}
                active={flavor === f.id || flavor === "variety"}
                onClick={() => setFlavor(f.id)}
                style={{
                  marginLeft: `calc(${(i - 1.5) * 26}% - 4.5rem)`,
                  rotate: `${fan[i]}deg`,
                  zIndex: flavor === f.id ? 5 : i,
                }}
              />
            ))}
          </div>
          <p className="mt-6 text-center text-sm font-extrabold tracking-wider text-ink/60 uppercase">Tap a pouch to vote</p>
        </Reveal>

        <Reveal delay={0.1} className="order-1 lg:order-2">
          <div className="sticker p-6 sm:p-10">
            <WaitlistForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
