"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWaitlist } from "@/components/waitlist/WaitlistProvider";
import { SunBearIcon } from "@/components/ui/icons";
import { BRAND } from "@/lib/brand";

const LINKS = [
  { href: "/#flavors", label: "Flavors" },
  { href: "/#science", label: "What's inside" },
  { href: "/#waitlist", label: "Waitlist" },
  { href: "/#faq", label: "FAQ" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 ${className}`}>
      <SunBearIcon className="size-10 transition-transform duration-500 hover:rotate-[36deg]" />
      <span className="display text-2xl tracking-tight">{BRAND.name}</span>
    </span>
  );
}

export function Header() {
  const { joined, goTo } = useWaitlist();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      <nav
        className={`pointer-events-auto mx-auto flex max-w-6xl items-center justify-between rounded-full border-[3px] px-3 py-2 transition-all duration-300 sm:px-5 ${
          scrolled
            ? "border-ink bg-white/85 shadow-[4px_4px_0_var(--color-ink)] backdrop-blur-md"
            : "border-transparent bg-transparent"
        }`}
        aria-label="Main"
      >
        <Link href="/" aria-label={`${BRAND.name} home`} className="rounded-full">
          <Logo />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-full px-4 py-2 text-sm font-bold transition-colors hover:bg-ink hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        {joined ? (
          <span className="flex items-center gap-1.5 rounded-full border-[3px] border-ink bg-apple px-4 py-2 text-sm font-extrabold">
            ✓ <span className="hidden sm:inline">You&apos;re</span> #{joined.position}
          </span>
        ) : (
          <button type="button" onClick={() => goTo()} className="btn btn-primary !px-4 !py-2 text-sm">
            Join the waitlist
          </button>
        )}
      </nav>
    </header>
  );
}
