import { BoltIcon } from "@/components/ui/icons";

const WORDS = [
  "40mg natural caffeine",
  "L-theanine for smooth focus",
  "No jitters, no crash",
  "Vegan",
  "Gluten-free",
  "Only 15 calories",
  "Fits in your pocket",
  "Tastes like candy",
];

const COLORS = ["#ff1f4b", "#ff8c00", "#2b6bff", "#5fcf1f"];

export function Marquee({ tilt = -2, className = "bg-lemon" }: { tilt?: number; className?: string }) {
  const row = [...WORDS, ...WORDS];
  return (
    <div className="relative z-10 -my-4 overflow-hidden py-4" aria-label={WORDS.join(", ")}>
      <div className={`border-y-[3px] border-ink py-3 ${className}`} style={{ transform: `rotate(${tilt}deg) scale(1.05)` }}>
        <div className="flex w-max animate-marquee items-center gap-8" aria-hidden="true">
          {row.map((w, i) => (
            <span key={i} className="flex items-center gap-8 text-xl font-extrabold tracking-tight whitespace-nowrap uppercase sm:text-2xl">
              {w}
              <BoltIcon color={COLORS[i % COLORS.length]} className="h-8 w-6" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
