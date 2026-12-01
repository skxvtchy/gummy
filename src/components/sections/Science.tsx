import { BoltIcon, GummyBearIcon } from "@/components/ui/icons";
import { CountUp, Reveal } from "@/components/ui/Reveal";
import { NUTRITION } from "@/lib/catalog";

const STATS = [
  {
    value: NUTRITION.caffeinePerGummy,
    suffix: "mg",
    label: "Natural caffeine",
    body: "From green coffee beans. One gummy is about half a cup of coffee, so you pick your dose.",
    color: "#ff1f4b",
    rotate: "-rotate-2",
  },
  {
    value: NUTRITION.theaninePerGummy,
    suffix: "mg",
    label: "L-theanine",
    body: "The calm-focus amino acid found in green tea. It smooths the edges so you get focus without the shakes.",
    color: "#2b6bff",
    rotate: "rotate-1",
  },
  {
    value: NUTRITION.caloriesPerGummy,
    suffix: "",
    label: "Calories",
    body: `Just ${NUTRITION.sugarPerGummy}g of sugar per gummy, colored with fruit & veggie juice. Nothing neon that shouldn't be.`,
    color: "#ff8c00",
    rotate: "-rotate-1",
  },
  {
    value: 0,
    suffix: "",
    label: "B6 + B12 vitamins",
    body: "B vitamins that help your body turn food into energy.* Vegan, gluten-free, and gelatin-free.",
    color: "#5fcf1f",
    rotate: "rotate-2",
    display: "B12",
  },
];

const STEPS = [
  { time: "0 min", title: "Chew", body: "Pop one (or two) wherever you are. No barista, no can, no line." },
  { time: "~15 min", title: "Feel it", body: "A clean lift kicks in, with L-theanine keeping it smooth." },
  { time: "4–5 hrs", title: "Flow", body: "Steady focus that fades out gently. No 3pm cliff." },
];

export function Science() {
  return (
    <section id="science" className="relative overflow-hidden bg-ink py-24 text-cream sm:py-32">
      <div className="pointer-events-none absolute -top-10 -left-10 opacity-20">
        <GummyBearIcon color="#ff7ac0" className="w-64 rotate-12" />
      </div>
      <div className="pointer-events-none absolute -right-8 bottom-10 opacity-20">
        <BoltIcon color="#ffd23f" className="w-48 -rotate-12" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5">
        <Reveal>
          <p className="eyebrow text-ink">What&apos;s inside</p>
          <h2 className="display mt-4 max-w-3xl text-[clamp(2.6rem,6vw,5rem)]">
            Small gummy. <span className="text-lemon">Big brain energy.</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg font-medium text-cream/75">
            Every gummy is a precise, pocket-sized dose: {NUTRITION.caffeinePerGummy}mg of caffeine paired with{" "}
            {NUTRITION.theaninePerGummy}mg of L-theanine. No sludge at the bottom of the cup, no guessing.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className={`sticker h-full p-6 text-ink ${s.rotate} transition-transform duration-300 hover:rotate-0`} style={{ boxShadow: `6px 6px 0 ${s.color}` }}>
                <p className="display text-6xl" style={{ color: s.color }}>
                  {s.display ?? <CountUp to={s.value} suffix={s.suffix} />}
                </p>
                <p className="mt-2 text-lg font-extrabold">{s.label}</p>
                <p className="mt-2 text-sm leading-relaxed font-medium text-ink/70">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20">
          <h3 className="display text-4xl sm:text-5xl">How it hits</h3>
        </Reveal>
        <div className="relative mt-10">
          <div aria-hidden="true" className="absolute top-7 right-[16%] left-[16%] hidden h-1 rounded-full bg-[repeating-linear-gradient(90deg,var(--color-lemon)_0_14px,transparent_14px_24px)] md:block" />
          <ol className="relative grid gap-8 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title}>
            <Reveal delay={i * 0.12} className="flex flex-col items-start md:items-center md:text-center">
                <span className="grid size-14 place-items-center rounded-full border-[3px] border-cream bg-cherry text-xl font-black">
                  {i + 1}
                </span>
                <p className="mt-4 text-sm font-extrabold tracking-widest text-lemon uppercase">{step.time}</p>
                <p className="display mt-1 text-3xl">{step.title}</p>
                <p className="mt-2 max-w-xs font-medium text-cream/75">{step.body}</p>
            </Reveal>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
