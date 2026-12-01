import { CountUp, Reveal } from "@/components/ui/Reveal";
import { NUTRITION } from "@/lib/catalog";

const STATS = [
  {
    value: NUTRITION.caffeinePerGummy,
    suffix: "mg",
    label: "Natural caffeine",
    body: "From green coffee beans. One gummy is about half a cup of coffee, so you pick your dose.",
  },
  {
    value: NUTRITION.theaninePerGummy,
    suffix: "mg",
    label: "L-theanine",
    body: "The calm-focus amino acid found in green tea. It smooths the edges so you get focus without the shakes.",
  },
  {
    value: NUTRITION.caloriesPerGummy,
    suffix: "",
    label: "Calories",
    body: `Just ${NUTRITION.sugarPerGummy}g of sugar per gummy, colored with fruit & veggie juice. Nothing neon that shouldn't be.`,
  },
  {
    value: 0,
    suffix: "",
    label: "B6 + B12 vitamins",
    body: "B vitamins that help your body turn food into energy.* Vegan, gluten-free, and gelatin-free.",
    display: "B12",
  },
];

const STEPS = [
  { time: "0 min", title: "Chew", body: "Pop one (or two) wherever you are. No barista, no can, no line." },
  { time: "~15 min", title: "Feel it", body: "A clean lift kicks in, with L-theanine keeping it smooth." },
  { time: "4–5 hrs", title: "Flow", body: "Steady focus that fades out gently. No 3pm cliff." },
];

// Checkerboard of wine and cream tiles. It works out per layout: 1, 2 or 4 columns.
const DARK = "bg-wine text-cream";
const LIGHT = "bg-paper text-wine";
const TILE = [
  DARK,
  LIGHT,
  `${DARK} sm:bg-paper sm:text-wine lg:bg-wine lg:text-cream`,
  `${LIGHT} sm:bg-wine sm:text-cream lg:bg-paper lg:text-wine`,
];

export function Science() {
  return (
    <section id="science" className="px-4 py-24 sm:px-[50px] sm:py-32">
      <Reveal className="text-center">
        <h2 className="display mx-auto max-w-4xl text-[clamp(3rem,6vw,5rem)]">
          Small gummy. <em className="text-wine">Big brain energy.</em>
        </h2>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed text-ink/70">
          Every gummy is a precise, pocket-sized dose: {NUTRITION.caffeinePerGummy}mg of caffeine paired with{" "}
          {NUTRITION.theaninePerGummy}mg of L-theanine. No sludge at the bottom of the cup, no guessing.
        </p>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s, i) => {
          return (
            <Reveal key={s.label} delay={i * 0.06} y={16}>
              <div className={`group relative flex h-full min-h-[24rem] flex-col justify-between gap-6 p-5 sm:p-6 xl:aspect-[4/5] ${TILE[i]}`}>
                <p className="font-mono text-sm opacity-80">0{i + 1}</p>
                <div className="text-center">
                  <p className="display text-[clamp(5rem,9vw,7.5rem)]">
                    {s.display ?? <CountUp to={s.value} suffix={s.suffix} />}
                  </p>
                  <p className="mt-1 text-lg">{s.label}</p>
                </div>
                <p className="text-sm leading-relaxed opacity-80">{s.body}</p>
              </div>
            </Reveal>
          );
        })}
      </div>

      <div className="mt-28 grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <Reveal>
          <h3 className="display text-[clamp(3rem,5.5vw,4.75rem)]">
            A clean lift,
            <br />
            <em>wherever you are</em>
          </h3>
          <p className="mt-6 max-w-md leading-relaxed text-ink/75">
            Chew one wherever you are: on the train, before the gym, halfway through a long afternoon. Here&apos;s how
            it plays out.
          </p>
        </Reveal>
        <ol className="flex flex-col gap-4">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 0.1} y={16} className="card flex gap-6 p-6 sm:p-7">
                <span className="font-mono text-sm text-wine">0{i + 1}</span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="display text-4xl">{step.title}</p>
                    <p className="font-mono text-sm text-ink/55">{step.time}</p>
                  </div>
                  <p className="mt-2 leading-relaxed text-ink/70">{step.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
