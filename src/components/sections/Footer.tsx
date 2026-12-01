import Link from "next/link";
import { WaitlistButton } from "@/components/waitlist/WaitlistProvider";
import { FLAVORS, NUTRITION } from "@/lib/catalog";
import { BRAND } from "@/lib/brand";
import { GummyBearIcon, SunBearIcon } from "@/components/ui/icons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-cherry text-white">
      <div className="mx-auto max-w-6xl px-5 pt-24 pb-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex -space-x-5">
            {FLAVORS.map((f, i) => (
              <GummyBearIcon
                key={f.id}
                color={f.color}
                className="w-20 animate-wiggle drop-shadow-[3px_3px_0_var(--color-ink)] sm:w-24"
                style={{ animationDelay: `${i * 0.25}s` }}
              />
            ))}
          </div>
          <h2 className="display mt-6 text-[clamp(3rem,9vw,7.5rem)] [text-shadow:6px_6px_0_var(--color-ink)]">Ready to bite?</h2>
          <WaitlistButton className="btn btn-yellow mt-8 text-xl">Join the waitlist ⚡</WaitlistButton>
        </div>

        <div className="mt-24 grid gap-10 border-t-[3px] border-white/30 pt-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <span className="flex items-center gap-2">
              <SunBearIcon className="size-12" />
              <span className="display text-3xl">{BRAND.name}</span>
            </span>
            <p className="mt-3 max-w-xs font-semibold text-white/80">{BRAND.tagline} Caffeinated gummies for people who&apos;d rather chew than sip.</p>
          </div>
          <nav aria-label="Footer">
            <p className="font-extrabold tracking-wider uppercase">Explore</p>
            <ul className="mt-3 flex flex-col gap-2 font-semibold text-white/85">
              <li><Link className="hover:underline" href="/#flavors">Flavors</Link></li>
              <li><Link className="hover:underline" href="/#science">What&apos;s inside</Link></li>
              <li><Link className="hover:underline" href="/#waitlist">Waitlist</Link></li>
              <li><Link className="hover:underline" href="/#faq">FAQ</Link></li>
            </ul>
          </nav>
          <div>
            <p className="font-extrabold tracking-wider uppercase">Say hi</p>
            <ul className="mt-3 flex flex-col gap-2 font-semibold text-white/85">
              <li><a className="hover:underline" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 space-y-3 rounded-2xl bg-ink/25 p-5 text-xs leading-relaxed text-white/80">
          <p>
            <strong>Caffeine warning:</strong> Each gummy contains {NUTRITION.caffeinePerGummy}mg of caffeine. Not recommended for children,
            people who are pregnant or nursing, or anyone sensitive to caffeine. Do not exceed {NUTRITION.maxGummiesPerDay} gummies per day.
            Keep out of reach of children.
          </p>
          <p>
            *These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose,
            treat, cure, or prevent any disease.
          </p>
        </div>
        <p className="mt-8 text-center text-sm font-semibold text-white/70">
          © {BRAND.name}. Made with sunshine and a little too much caffeine.
        </p>
      </div>
    </footer>
  );
}
