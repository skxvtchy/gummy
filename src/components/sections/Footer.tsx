import Link from "next/link";
import { WaitlistButton } from "@/components/waitlist/WaitlistProvider";
import { NUTRITION } from "@/lib/catalog";
import { BRAND } from "@/lib/brand";
import { SunBearIcon } from "@/components/ui/icons";

const LINKS = [
  { href: "/#flavors", label: "Flavors" },
  { href: "/#science", label: "What's inside" },
  { href: "/#compare", label: "Compare" },
  { href: "/#waitlist", label: "Waitlist" },
  { href: "/#faq", label: "FAQ" },
];

export function Footer() {
  return (
    <footer className="grain overflow-hidden rounded-t-[3rem] bg-[linear-gradient(180deg,var(--color-cream)_0%,#f1d9c4_22%,#b9585a_55%,var(--color-wine)_80%,var(--color-wine-deep)_100%)] text-cream">
      <div className="px-6 pt-14 pb-8 sm:px-10">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="relative w-fit text-wine">
            <p className="display text-[clamp(6rem,17vw,15rem)] leading-[0.85] italic">{BRAND.name.toLowerCase()}</p>
            <SunBearIcon className="absolute -top-3 -right-8 size-14 sm:-right-10 sm:size-20" />
          </div>
          <div className="max-w-xs text-ink md:pt-6">
            <p className="text-lg leading-snug">Be first in line when {BRAND.name} drops, with a say in which flavor ships first.</p>
            <WaitlistButton className="btn btn-primary mt-5">Join the waitlist</WaitlistButton>
          </div>
        </div>

        <div className="mt-24 flex flex-col justify-between gap-12 md:flex-row md:items-end">
          <nav aria-label="Footer">
            <ul className="flex flex-col gap-2.5 text-[1.05rem]">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link className="hover:underline hover:underline-offset-4" href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a className="hover:underline hover:underline-offset-4" href={`mailto:${BRAND.supportEmail}`}>
                  Contact
                </a>
              </li>
            </ul>
          </nav>

          <div className="max-w-xl space-y-3 text-xs leading-relaxed text-cream/70">
            <p>
              <span className="text-cream">Caffeine warning:</span> Each gummy contains {NUTRITION.caffeinePerGummy}mg of caffeine.
              Not recommended for children, people who are pregnant or nursing, or anyone sensitive to caffeine. Do not exceed{" "}
              {NUTRITION.maxGummiesPerDay} gummies per day. Keep out of reach of children.
            </p>
            <p>
              *These statements have not been evaluated by the Food and Drug Administration. This product is not intended to
              diagnose, treat, cure, or prevent any disease.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-cream/15 pt-6 font-mono text-[0.7rem] text-cream/65 sm:flex-row">
          <p>{BRAND.tagline}</p>
          <p>© {BRAND.name}</p>
        </div>
      </div>
    </footer>
  );
}
