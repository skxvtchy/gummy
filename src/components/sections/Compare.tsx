import { SunBearIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { BRAND } from "@/lib/brand";
import { NUTRITION } from "@/lib/catalog";

const serving = NUTRITION.gummiesPerServing;

const ROWS: { label: string; us: string | boolean; latte: string | boolean; can: string | boolean }[] = [
  { label: "Caffeine per serving", us: `${NUTRITION.caffeinePerGummy * serving}mg`, latte: "~150mg", can: "~160mg" },
  { label: "Sugar", us: `${NUTRITION.sugarPerGummy * serving}g`, latte: "~35g", can: "~54g" },
  { label: "Calories", us: `${NUTRITION.caloriesPerGummy * serving}`, latte: "~250", can: "~220" },
  { label: "L-theanine for smooth focus", us: true, latte: false, can: false },
  { label: "Pick your exact dose", us: true, latte: false, can: false },
  { label: "Fits in your jeans pocket", us: true, latte: false, can: false },
  { label: "Tastes like candy", us: true, latte: false, can: false },
];

function Cell({ value, highlight = false }: { value: string | boolean; highlight?: boolean }) {
  if (typeof value === "boolean") {
    return value ? (
      <span className={`text-xl ${highlight ? "text-cream" : "text-ink"}`} aria-label="Yes">
        ✓
      </span>
    ) : (
      <span className="text-xl text-ink/25" aria-label="No">
        –
      </span>
    );
  }
  return <span className={`font-mono text-[0.95rem] ${highlight ? "text-cream" : "text-ink/65"}`}>{value}</span>;
}

export function Compare() {
  return (
    <section id="compare" className="px-4 py-24 sm:px-[50px] sm:py-32">
      <Reveal className="text-center">
        <h2 className="display mx-auto max-w-3xl text-[clamp(3rem,6vw,5rem)]">
          Ditch the cup. <em className="text-wine">Keep the kick.</em>
        </h2>
        <p className="mx-auto mt-4 max-w-md text-ink/70">The honest comparison, per serving.</p>
      </Reveal>

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-5xl">
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink/10">
                <th className="p-4 align-bottom font-mono text-xs font-normal text-ink/55 sm:p-6">Per serving</th>
                <th className="bg-wine p-4 text-center font-normal text-cream sm:p-6">
                  <span className="flex items-center justify-center gap-2">
                    <SunBearIcon className="size-7" />
                    <span className="display text-3xl">{BRAND.name}</span>
                  </span>
                  <span className="mt-1 block font-mono text-xs text-cream/70">{serving} gummies</span>
                </th>
                <th className="p-4 text-center font-normal sm:p-6">
                  <span className="display text-2xl">Coffee-shop latte</span>
                  <span className="mt-1 block font-mono text-xs text-ink/55">16 oz</span>
                </th>
                <th className="p-4 text-center font-normal sm:p-6">
                  <span className="display text-2xl">Energy drink</span>
                  <span className="mt-1 block font-mono text-xs text-ink/55">16 oz can</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r.label} className={i < ROWS.length - 1 ? "border-b border-ink/10" : ""}>
                  <th scope="row" className="p-4 font-normal sm:px-6">
                    {r.label}
                  </th>
                  <td className="border-b border-cream/10 bg-wine p-4 text-center sm:px-6">
                    <Cell value={r.us} highlight />
                  </td>
                  <td className="p-4 text-center sm:px-6">
                    <Cell value={r.latte} />
                  </td>
                  <td className="p-4 text-center sm:px-6">
                    <Cell value={r.can} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center font-mono text-[0.7rem] text-ink/45">
          Latte and energy drink figures are typical values for popular sweetened drinks and vary by brand.
        </p>
      </Reveal>
    </section>
  );
}
