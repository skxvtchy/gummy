"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWaitlist } from "@/components/waitlist/WaitlistProvider";
import { SunBearIcon } from "@/components/ui/icons";
import { BRAND } from "@/lib/brand";

const LINKS = [
  { href: "/#flavors", label: "Flavors" },
  { href: "/#science", label: "What's inside" },
  { href: "/#compare", label: "Compare" },
  { href: "/#faq", label: "FAQ" },
];

/** Height of the announcement bar in px. The header floats just below it until you scroll. */
const BAR_HEIGHT = 38;

export function AnnouncementBar() {
  return (
    <div
      className="flex items-center justify-center bg-sage px-4 text-center font-mono text-[0.72rem] tracking-tight sm:text-[0.8rem]"
      style={{ height: BAR_HEIGHT }}
    >
      <Link href="/#waitlist" className="truncate hover:underline">
        Launching soon. Join the waitlist for first dibs on every flavor.
      </Link>
    </div>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <SunBearIcon className="size-10 transition-transform sm:size-12 duration-700 hover:rotate-[36deg]" />
    </span>
  );
}

export function Header() {
  const { joined, goTo } = useWaitlist();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > BAR_HEIGHT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="pointer-events-none fixed inset-x-0 z-40 px-4 transition-[top] duration-300 sm:px-[50px]"
      style={{ top: scrolled ? 16 : BAR_HEIGHT + 20 }}
    >
      <nav className="flex items-start justify-between" aria-label="Main">
        <Link href="/" aria-label={`${BRAND.name} home`} className="pointer-events-auto rounded-full">
          <Logo />
        </Link>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <ul className="hidden h-14 items-center rounded-2xl bg-white/55 px-3 backdrop-blur-md md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="rounded-xl px-4 py-2 text-[0.95rem] text-ink/75 transition-colors hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          {joined ? (
            <span className="flex h-11 items-center rounded-2xl bg-white/55 px-4 font-mono sm:h-14 sm:px-5 text-sm backdrop-blur-md">
              You&apos;re #{joined.position}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => goTo()}
              className="flex h-11 items-center rounded-2xl bg-wine px-4 text-sm text-cream sm:h-14 sm:px-5 sm:text-[0.95rem] transition-colors hover:bg-wine-deep"
            >
              Join the waitlist
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
