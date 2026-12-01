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
      <span className="inline-grid size-8 place-items-center rounded-full border-2 border-ink bg-apple text-lg font-black" aria-label="Yes">
        ✓
      </span>
    ) : (
      <span className="inline-grid size-8 place-items-center rounded-full border-2 border-ink/30 text-lg font-black text-ink/40" aria-label="No">
        ✕
      </span>
    );
  }
  return <span className={highlight ? "font-extrabold" : "font-semibold text-ink/70"}>{value}</span>;
}

export function Compare() {
  return (
    <section className="relative bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-5">
        <Reveal className="text-center">
          <p className="eyebrow">The honest comparison</p>
          <h2 className="display mx-auto mt-4 max-w-3xl text-[clamp(2.4rem,5.5vw,4.5rem)]">
            Ditch the cup. <span className="text-cherry">Keep the kick.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-12">
          <div className="sticker overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b-[3px] border-ink">
                  <th className="p-4 text-sm font-extrabold tracking-wider uppercase sm:p-5">Per serving</th>
                  <th className="bg-blush p-4 text-center sm:p-5">
                    <span className="flex items-center justify-center gap-1.5">
                      <SunBearIcon className="size-7" />
                      <span className="display text-xl">{BRAND.name}</span>
                    </span>
                    <span className="mt-0.5 block text-xs font-bold opacity-60">{serving} gummies</span>
                  </th>
                  <th className="p-4 text-center font-extrabold sm:p-5">
                    Coffee-shop latte
                    <span className="block text-xs font-bold opacity-60">16 oz</span>
                  </th>
                  <th className="p-4 text-center font-extrabold sm:p-5">
                    Energy drink
                    <span className="block text-xs font-bold opacity-60">16 oz can</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r, i) => (
                  <tr key={r.label} className={i < ROWS.length - 1 ? "border-b-2 border-ink/10" : ""}>
                    <th scope="row" className="p-4 font-bold sm:p-5">
                      {r.label}
                    </th>
                    <td className="bg-blush p-4 text-center sm:p-5">
                      <Cell value={r.us} highlight />
                    </td>
                    <td className="p-4 text-center sm:p-5">
                      <Cell value={r.latte} />
                    </td>
                    <td className="p-4 text-center sm:p-5">
                      <Cell value={r.can} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-center text-xs font-medium text-ink/50">
            Latte and energy drink figures are typical values for popular sweetened drinks and vary by brand.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
