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

export function Marquee({ className = "bg-cream" }: { className?: string }) {
  const row = [...WORDS, ...WORDS];
  return (
    <div className={`overflow-hidden border-b border-ink/10 py-4 ${className}`} aria-label={WORDS.join(", ")}>
      <div className="flex w-max animate-marquee items-center gap-10" aria-hidden="true">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-mono text-sm whitespace-nowrap text-ink/70">
            {w}
            <span className="text-wine">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
