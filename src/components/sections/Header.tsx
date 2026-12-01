"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { CartIcon, SunBearIcon } from "@/components/ui/icons";
import { BRAND } from "@/lib/brand";

const LINKS = [
  { href: "/#flavors", label: "Flavors" },
  { href: "/#science", label: "What's inside" },
  { href: "/#shop", label: "Shop" },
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
  const { count, open } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // little bounce on the cart badge whenever the count changes
  useEffect(() => {
    if (count === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- trigger a short CSS animation
    setBump(true);
    const t = setTimeout(() => setBump(false), 350);
    return () => clearTimeout(t);
  }, [count]);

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
        <div className="flex items-center gap-2">
          <Link href="/#shop" className="btn btn-primary hidden !px-4 !py-2 text-sm sm:inline-flex">
            Shop now
          </Link>
          <button
            type="button"
            onClick={open}
            className="relative grid size-11 place-items-center rounded-full border-[3px] border-ink bg-lemon shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <CartIcon className="size-5" />
            {count > 0 ? (
              <span
                className={`absolute -top-2 -right-2 grid min-w-6 place-items-center rounded-full border-2 border-ink bg-cherry px-1 text-xs font-extrabold text-white transition-transform ${
                  bump ? "scale-125" : "scale-100"
                }`}
              >
                {count}
              </span>
            ) : null}
          </button>
        </div>
      </nav>
    </header>
  );
}
